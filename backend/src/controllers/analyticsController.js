const catchAsync = require('../utils/catchAsync');
const analyticsService = require('../services/analyticsService');

const getMyScores = catchAsync(async (req, res) => {
    const results = await analyticsService.getMyScores(req.user.id);

    res.status(200).json({
        success: true,
        count: results.length,
        data: results
    });
});

const getMyStats = catchAsync(async (req, res) => {
    const stats = await analyticsService.getMyStats(req.user._id);

    res.status(200).json({
        success: true,
        data: stats
    });
});

module.exports = {
    getMyScores,
    getMyStats
};
