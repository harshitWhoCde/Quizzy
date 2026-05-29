const errorHandler = (err, req, res, next) => {
    // Log the error for the developer (in production, we'd send this to a service like Datadog/Sentry)
    console.error(err.stack);

    const statusCode = err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);

    res.status(statusCode).json({
        success: false,
        message: err.message || 'Internal Server Error',
        // Only show the detailed stack trace in development, NEVER in production (security risk)
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
};

module.exports = errorHandler;
