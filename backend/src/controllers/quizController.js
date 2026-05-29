const catchAsync = require('../utils/catchAsync');
const quizService = require('../services/quizService');

const createQuiz = catchAsync(async (req, res) => {
    const quiz = await quizService.createQuiz({
        body: req.body,
        user: req.user
    });

    res.status(201).json({
        success: true,
        data: quiz
    });
});

const getQuizzes = catchAsync(async (req, res) => {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const quizzes = await quizService.listPublishedQuizzes({ page, limit });

    res.status(200).json({
        success: true,
        count: quizzes.length,
        page,
        limit,
        data: quizzes
    });
});

const getQuiz = catchAsync(async (req, res) => {
    const quiz = await quizService.getPublishedQuiz(req.params.id);

    res.status(200).json({
        success: true,
        data: quiz
    });
});

const updateQuiz = catchAsync(async (req, res) => {
    const quiz = await quizService.updateQuiz({
        quizId: req.params.id,
        body: req.body,
        user: req.user
    });

    res.status(200).json({
        success: true,
        data: quiz
    });
});

const deleteQuiz = catchAsync(async (req, res) => {
    await quizService.deleteQuiz({
        quizId: req.params.id,
        user: req.user
    });

    res.status(200).json({
        success: true,
        message: 'Quiz and all associated questions removed'
    });
});

const generateQuizQuestions = catchAsync(async (req, res) => {
    const { sourceText, questionCount } = req.body;
    const requestedCount = Math.min(Math.max(Number(questionCount) || 10, 1), 50);

    if (!sourceText || typeof sourceText !== 'string') {
        res.status(400);
        throw new Error('sourceText is required');
    }

    const quiz = await quizService.assertUserCanGenerateQuestions({
        quizId: req.params.id,
        user: req.user
    });

    const job = await quizService.enqueueQuestionGeneration({
        quiz,
        sourceText,
        questionCount: requestedCount
    });

    res.status(202).json({
        success: true,
        message: 'Quiz generation started in the background',
        jobId: job.id
    });
});

const getGenerationJob = catchAsync(async (req, res) => {
    const job = await quizService.getGenerationJobStatus({
        jobId: req.params.jobId,
        user: req.user
    });

    res.status(200).json({
        success: true,
        data: job
    });
});

module.exports = {
    createQuiz,
    getQuizzes,
    getQuiz,
    updateQuiz,
    deleteQuiz,
    generateQuizQuestions,
    getGenerationJob
};
