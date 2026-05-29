const { Queue } = require('bullmq');
const { queueConnection } = require('../config/redis');

const scoreQueue = new Queue('score-persistence', {
    connection: queueConnection,
    defaultJobOptions: {
        attempts: 10,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: true,
        removeOnFail: 1000
    }
});

module.exports = scoreQueue;
