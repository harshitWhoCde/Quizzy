const { cacheConnection } = require('../config/redis');

const buildCacheKeyFromParts = ({ identity = 'public', pathname, params = {} }) => {
    const stableParams = new URLSearchParams();

    Object.keys(params).sort().forEach((key) => {
        if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
            stableParams.set(key, String(params[key]));
        }
    });

    const query = stableParams.toString();
    return `cache:${identity}:${pathname}${query ? `?${query}` : ''}`;
};

const buildCacheKey = (req, varyBy = []) => {
    const url = new URL(req.originalUrl, 'http://internal');
    const params = {};

    varyBy.forEach((param) => {
        if (url.searchParams.has(param)) {
            params[param] = url.searchParams.get(param);
        }
    });

    return buildCacheKeyFromParts({
        identity: req.user ? req.user._id.toString() : 'public',
        pathname: url.pathname,
        params
    });
};

const hasUnknownQueryParams = (req, varyBy = []) => {
    const allowed = new Set(varyBy);
    const url = new URL(req.originalUrl, 'http://internal');

    return Array.from(url.searchParams.keys()).some((param) => !allowed.has(param));
};

const invalidateAnalyticsCacheForUsers = async (userIds) => {
    const keys = [...new Set(userIds.map((userId) => userId.toString()))].flatMap((userId) => [
        buildCacheKeyFromParts({ identity: userId, pathname: '/api/v1/analytics/my-scores' }),
        buildCacheKeyFromParts({ identity: userId, pathname: '/api/v1/analytics/my-stats' })
    ]);

    if (keys.length === 0) {
        return;
    }

    try {
        await cacheConnection.del(...keys);
    } catch (error) {
        console.error('Failed to invalidate analytics cache:', error.message);
    }
};

module.exports = {
    cacheConnection,
    buildCacheKey,
    buildCacheKeyFromParts,
    hasUnknownQueryParams,
    invalidateAnalyticsCacheForUsers
};
