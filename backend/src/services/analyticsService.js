const QuizResult = require('../models/QuizResult');

const getMyScores = async (userId) => {
    return QuizResult.find({ userId })
        .populate({
            path: 'quizId',
            select: 'title tags'
        })
        .sort('-createdAt')
        .lean();
};

const getMyStats = async (userId) => {
    const stats = await QuizResult.aggregate([
        {
            $match: { userId }
        },
        {
            $group: {
                _id: '$userId',
                totalQuizzesTaken: { $sum: 1 },
                averageScore: { $avg: '$score' },
                highestScore: { $max: '$score' },
                lowestScore: { $min: '$score' }
            }
        }
    ]);

    return stats[0] || {
        totalQuizzesTaken: 0,
        averageScore: 0,
        highestScore: 0,
        lowestScore: 0
    };
};

module.exports = {
    getMyScores,
    getMyStats
};
