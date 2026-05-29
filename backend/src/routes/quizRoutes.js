const express = require('express');
const {
    createQuiz,
    getQuizzes,
    getQuiz,
    updateQuiz,
    deleteQuiz,
    generateQuizQuestions,
    getGenerationJob
} = require('../controllers/quizController');

// Import our security middlewares
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

// ==========================================
// ROUTER MAPPING
// ==========================================

// Public Routes
router.route('/')
    .get(getQuizzes)
    // Protect this route, then ensure they are a creator/admin, THEN run createQuiz
    .post(protect, authorize('creator', 'admin'), createQuiz);

router.post(
    '/:id/generate',
    protect,
    authorize('creator', 'admin'),
    generateQuizQuestions
);

router.get(
    '/generation-jobs/:jobId',
    protect,
    getGenerationJob
);

// Note: router.route() is a clean Express way to chain methods sharing the same path
router.route('/:id')
    .get(getQuiz)
    .put(protect, authorize('creator', 'admin'), updateQuiz)
    .delete(protect, authorize('creator', 'admin'), deleteQuiz);

module.exports = router;
