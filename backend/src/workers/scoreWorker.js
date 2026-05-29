const { Worker } = require('bullmq');
const { queueConnection } = require('../config/redis');
const { persistRoomScores } = require('../services/scoreService');

const scoreWorker = new Worker('score-persistence', async (job) => {
    const { roomCode, quizId, scores } = job.data;

    if (!roomCode || !quizId || !scores) {
        throw new Error('Invalid score persistence payload');
    }

    return persistRoomScores({ roomCode, quizId, scores });
}, {
    connection: queueConnection,
    concurrency: 10
});

scoreWorker.on('completed', (job) => console.log(`Score job ${job.id} completed`));
scoreWorker.on('failed', (job, err) => console.log(`Score job ${job?.id} failed: ${err.message}`));

module.exports = scoreWorker;
