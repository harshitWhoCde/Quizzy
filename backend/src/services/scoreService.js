const QuizResult = require('../models/QuizResult');
const { invalidateAnalyticsCacheForUsers } = require('./cacheService');

const scoreEntriesFrom = (scores) => {
    if (scores instanceof Map) {
        return Array.from(scores.entries());
    }

    if (scores && typeof scores === 'object') {
        return Object.entries(scores);
    }

    return [];
};

const persistRoomScores = async ({ roomCode, quizId, scores }) => {
    const scoreEntries = scoreEntriesFrom(scores);

    if (scoreEntries.length === 0) {
        return { count: 0 };
    }

    await QuizResult.bulkWrite(
        scoreEntries.map(([userId, score]) => ({
            updateOne: {
                filter: { roomCode, userId },
                update: {
                    $set: {
                        quizId,
                        userId,
                        roomCode,
                        score
                    }
                },
                upsert: true
            }
        })),
        { ordered: false }
    );

    await invalidateAnalyticsCacheForUsers(scoreEntries.map(([userId]) => userId));

    return { count: scoreEntries.length };
};

module.exports = {
    scoreEntriesFrom,
    persistRoomScores
};
