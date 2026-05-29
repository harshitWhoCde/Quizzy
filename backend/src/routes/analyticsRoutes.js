const express = require('express');
const { getMyScores, getMyStats } = require('../controllers/analyticsController');
const { protect } = require('../middlewares/authMiddleware');
const cacheResponse = require('../middlewares/cacheMiddleware'); // Import the cache

const router = express.Router();

router.use(protect);

// Apply a 5-minute (300 seconds) cache to the scores
router.get(
    '/my-scores', 
    cacheResponse(300), 
    getMyScores
);

// Apply a 10-minute (600 seconds) cache to the heavy aggregation stats
router.get(
    '/my-stats', 
    cacheResponse(600), 
    getMyStats
);

module.exports = router;