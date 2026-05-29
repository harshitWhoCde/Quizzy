const { Worker } = require('bullmq');
const { GoogleGenAI } = require('@google/genai');
const mongoose = require('mongoose');
const { queueConnection } = require('../config/redis');
const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const { assertQuizNotLive } = require('../services/liveQuizLockService');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MAX_AI_RESPONSE_BYTES = 1_000_000;

const responseSchema = `
[
  {
    "prompt": "The question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctOptionIndex": 0,
    "explanation": "Why this is correct."
  }
]
`;

const withTimeout = (promise, ms, label) => {
    let timer;
    const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timed out`)), ms);
        timer.unref?.();
    });

    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
};

const parseAiQuestions = (text) => {
    if (Buffer.byteLength(text || '', 'utf8') > MAX_AI_RESPONSE_BYTES) {
        throw new Error('AI response too large');
    }

    const cleaned = (text || '')
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/```$/i, '')
        .trim();

    const start = cleaned.indexOf('[');
    const end = cleaned.lastIndexOf(']');

    if (start === -1 || end === -1 || end <= start) {
        throw new Error('AI did not return a JSON array');
    }

    const parsed = JSON.parse(cleaned.slice(start, end + 1));

    if (!Array.isArray(parsed)) {
        throw new Error('AI response must be an array');
    }

    return parsed.map((question) => {
        const prompt = typeof question.prompt === 'string' ? question.prompt.trim() : '';
        const options = Array.isArray(question.options)
            ? question.options.map((option) => String(option).trim())
            : [];
        const correctOptionIndex = Number(question.correctOptionIndex);
        const explanation = typeof question.explanation === 'string'
            ? question.explanation.trim()
            : undefined;

        if (
            !prompt ||
            options.length !== 4 ||
            options.some((option) => !option) ||
            !Number.isInteger(correctOptionIndex) ||
            correctOptionIndex < 0 ||
            correctOptionIndex > 3
        ) {
            throw new Error('Invalid AI question schema');
        }

        return {
            prompt,
            options,
            correctOptionIndex,
            explanation
        };
    });
};

const quizWorker = new Worker('quiz-generation', async (job) => {
    const { quizId, sourceText, questionCount } = job.data;
    const requestedCount = Math.min(Math.max(Number(questionCount) || 10, 1), 50);

    if (!sourceText || typeof sourceText !== 'string') {
        throw new Error('sourceText is required');
    }

    console.log(`[Worker] Job ${job.id} started. Generating ${requestedCount} questions for Quiz: ${quizId}`);
    await job.updateProgress(10);
    await assertQuizNotLive(quizId);

    const promptText = `
        You are an expert educational AI.
        Analyze the following source text and generate exactly ${requestedCount} multiple-choice questions.

        STRICT RULES:
        1. You must output ONLY valid JSON.
        2. Do not include any conversational text, introductions, or conclusions.
        3. Do not wrap the JSON in markdown code blocks like \`\`\`json.
        4. The JSON must perfectly match this structure: ${responseSchema}

        SOURCE TEXT:
        ${sourceText}
    `;

    const response = await withTimeout(
        ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: promptText
        }),
        60_000,
        'Gemini generation'
    );
    await job.updateProgress(60);

    const questionsArray = parseAiQuestions(response.text);

    if (questionsArray.length !== requestedCount) {
        throw new Error(`AI returned ${questionsArray.length} questions instead of ${requestedCount}`);
    }

    const questionsToInsert = questionsArray.map((question) => ({
        quizId,
        ...question,
        aiGenerated: true
    }));

    const session = await mongoose.startSession();

    try {
        await session.withTransaction(async () => {
            await assertQuizNotLive(quizId);
            await Question.deleteMany({ quizId, aiGenerated: true }).session(session);
            await Question.insertMany(questionsToInsert, { session, ordered: true });
            await Quiz.findByIdAndUpdate(
                quizId,
                { status: 'published' },
                { session, runValidators: true }
            );
        });
    } finally {
        await session.endSession();
    }

    await job.updateProgress(100);
    console.log(`[Worker] Job ${job.id} completed successfully. Quiz published.`);
    return { success: true, count: questionsToInsert.length };
}, {
    connection: queueConnection,
    concurrency: 5
});

quizWorker.on('completed', (job) => console.log(`Job ${job.id} has completed!`));
quizWorker.on('failed', (job, err) => console.log(`Job ${job.id} has failed with ${err.message}`));

module.exports = quizWorker;
