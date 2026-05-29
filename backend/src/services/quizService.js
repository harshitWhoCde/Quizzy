const Quiz = require('../models/Quiz');
const quizQueue = require('../queues/quizQueue');
const httpError = require('./httpError');
const { assertQuizNotLive } = require('./liveQuizLockService');

const pickQuizFields = (body) => {
    const allowed = {};

    ['title', 'description', 'status', 'tags'].forEach((field) => {
        if (Object.prototype.hasOwnProperty.call(body, field)) {
            allowed[field] = body[field];
        }
    });

    return allowed;
};

const ownerFilter = (quizId, user) => (
    user.role === 'admin'
        ? { _id: quizId }
        : { _id: quizId, creatorId: user._id }
);

const createQuiz = async ({ body, user }) => {
    return Quiz.create({
        ...pickQuizFields(body),
        creatorId: user.id
    });
};

const listPublishedQuizzes = async ({ page, limit }) => {
    return Quiz.find({ status: 'published' })
        .populate({
            path: 'creatorId',
            select: 'name'
        })
        .sort('-createdAt')
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();
};

const getPublishedQuiz = async (quizId) => {
    const quiz = await Quiz.findOne({ _id: quizId, status: 'published' })
        .populate({ path: 'questions', select: 'prompt options quizId' })
        .populate({ path: 'creatorId', select: 'name' })
        .lean();

    if (!quiz) {
        throw httpError(404, 'Published quiz not found');
    }

    return quiz;
};

const updateQuiz = async ({ quizId, body, user }) => {
    await assertQuizNotLive(quizId);

    const quiz = await Quiz.findOneAndUpdate(ownerFilter(quizId, user), pickQuizFields(body), {
        new: true,
        runValidators: true
    });

    if (!quiz) {
        const exists = await Quiz.exists({ _id: quizId });
        throw httpError(exists ? 403 : 404, exists ? 'User is not authorized to update this quiz' : 'Quiz not found');
    }

    return quiz;
};

const deleteQuiz = async ({ quizId, user }) => {
    await assertQuizNotLive(quizId);

    const quiz = await Quiz.findById(quizId);

    if (!quiz) {
        throw httpError(404, 'Quiz not found');
    }

    if (quiz.creatorId.toString() !== user.id && user.role !== 'admin') {
        throw httpError(403, 'User is not authorized to delete this quiz');
    }

    await quiz.deleteOne();
};

const assertUserCanGenerateQuestions = async ({ quizId, user }) => {
    await assertQuizNotLive(quizId);

    const quiz = await Quiz.findById(quizId);

    if (!quiz) {
        throw httpError(404, 'Quiz not found');
    }

    if (quiz.creatorId.toString() !== user.id && user.role !== 'admin') {
        throw httpError(403, 'Not authorized to generate questions for this quiz');
    }

    return quiz;
};

const enqueueQuestionGeneration = async ({ quiz, sourceText, questionCount }) => {
    const jobId = `generate-${quiz._id}`;
    const existingJob = await quizQueue.getJob(jobId);

    if (existingJob) {
        const state = await existingJob.getState();

        if (['active', 'waiting', 'delayed', 'paused'].includes(state)) {
            return existingJob;
        }

        await existingJob.remove();
    }

    return quizQueue.add(
        'generate-ai-quiz',
        {
            quizId: quiz._id.toString(),
            sourceText,
            questionCount
        },
        {
            jobId,
            attempts: 3,
            backoff: { type: 'exponential', delay: 5000 },
            removeOnComplete: { age: 3600, count: 1000 },
            removeOnFail: { age: 86400, count: 1000 }
        }
    );
};

const getGenerationJobStatus = async ({ jobId, user }) => {
    const job = await quizQueue.getJob(jobId);

    if (!job) {
        throw httpError(404, 'Job not found');
    }

    const quiz = await Quiz.findById(job.data.quizId).select('creatorId').lean();

    if (!quiz) {
        throw httpError(404, 'Quiz not found for this job');
    }

    if (quiz.creatorId.toString() !== user.id && user.role !== 'admin') {
        throw httpError(403, 'User is not authorized to inspect this job');
    }

    return {
        id: job.id,
        state: await job.getState(),
        progress: job.progress,
        failedReason: job.failedReason || null,
        returnvalue: job.returnvalue || null
    };
};

module.exports = {
    createQuiz,
    listPublishedQuizzes,
    getPublishedQuiz,
    updateQuiz,
    deleteQuiz,
    assertUserCanGenerateQuestions,
    enqueueQuestionGeneration,
    getGenerationJobStatus
};
