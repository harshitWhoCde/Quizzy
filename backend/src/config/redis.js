const { Redis } = require('ioredis');

const createRedisConnection = (name, options) => {
    const connection = process.env.REDIS_URI
        ? new Redis(process.env.REDIS_URI, options)
        : new Redis({
            host: '127.0.0.1',
            port: 6379,
            ...options
        });

    connection.on('connect', () => console.log(`Redis ${name} connected`));
    connection.on('error', (err) => console.error(`Redis ${name} error:`, err.message));

    return connection;
};

const queueConnection = createRedisConnection('queue', {
    maxRetriesPerRequest: null
});

const cacheConnection = createRedisConnection('cache', {
    maxRetriesPerRequest: 2,
    enableOfflineQueue: false,
    commandTimeout: 1000
});

module.exports = {
    queueConnection,
    cacheConnection
};
