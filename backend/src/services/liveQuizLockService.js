const { cacheConnection } = require('../config/redis');
const httpError = require('./httpError');

const DEFAULT_LIVE_LOCK_TTL_SEC = 10 * 60;

const keyForQuiz = (quizId) => `livequiz:${quizId}`;

const markQuizLive = async (quizId, roomCode, ttlSec = DEFAULT_LIVE_LOCK_TTL_SEC) => {
    const ok = await cacheConnection.set(keyForQuiz(quizId), roomCode, 'EX', ttlSec, 'NX');

    if (!ok) {
        throw httpError(409, 'Quiz is already live');
    }
};

const releaseQuizLive = async (quizId, roomCode) => {
    const key = keyForQuiz(quizId);
    const existingRoomCode = await cacheConnection.get(key);

    if (existingRoomCode === roomCode) {
        await cacheConnection.del(key);
    }
};

const refreshQuizLive = async (quizId, roomCode, ttlSec = DEFAULT_LIVE_LOCK_TTL_SEC) => {
    const key = keyForQuiz(quizId);
    const existingRoomCode = await cacheConnection.get(key);

    if (existingRoomCode === roomCode) {
        await cacheConnection.expire(key, ttlSec);
    }
};

const assertQuizNotLive = async (quizId) => {
    if (await cacheConnection.exists(keyForQuiz(quizId))) {
        throw httpError(409, 'Quiz is currently live and cannot be changed');
    }
};

module.exports = {
    DEFAULT_LIVE_LOCK_TTL_SEC,
    markQuizLive,
    releaseQuizLive,
    refreshQuizLive,
    assertQuizNotLive
};
