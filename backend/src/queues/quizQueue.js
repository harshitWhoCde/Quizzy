const { Queue } = require('bullmq');
const { queueConnection } = require('../config/redis');

// Create a new queue named 'quiz-generation'
const quizQueue = new Queue('quiz-generation', { 
    connection: queueConnection
});

module.exports = quizQueue;
