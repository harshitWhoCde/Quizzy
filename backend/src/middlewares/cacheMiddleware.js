const {
    cacheConnection,
    buildCacheKey,
    hasUnknownQueryParams
} = require('../services/cacheService');

/**
 * @desc    Generic caching middleware for Express routes
 * @param   {number} ttlSeconds - Time to live in seconds
 * @param   {object} options - Cache key options
 */
const cacheResponse = (ttlSeconds, options = {}) => {
    const varyBy = options.varyBy || [];
    const rejectUnknownQuery = options.rejectUnknownQuery !== false;

    return async (req, res, next) => {
        if (rejectUnknownQuery && hasUnknownQueryParams(req, varyBy)) {
            return next();
        }

        const key = buildCacheKey(req, varyBy);

        if (Buffer.byteLength(key, 'utf8') > 512) {
            return next();
        }

        try {
            const cachedData = await cacheConnection.get(key);

            if (cachedData) {
                try {
                    return res.status(200).json(JSON.parse(cachedData));
                } catch (error) {
                    await cacheConnection.del(key);
                    console.error('Invalid Redis cache payload removed:', error.message);
                }
            }

            const originalJson = res.json.bind(res);

            res.json = (body) => {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    cacheConnection
                        .set(key, JSON.stringify(body), 'EX', ttlSeconds)
                        .catch((error) => console.error('Redis cache set failed:', error.message));
                }

                return originalJson(body);
            };

            next();
        } catch (error) {
            console.error('Redis Cache Error:', error.message);
            next();
        }
    };
};

module.exports = cacheResponse;
