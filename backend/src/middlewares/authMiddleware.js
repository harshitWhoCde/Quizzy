const catchAsync = require('../utils/catchAsync');
const { verifyTokenAndLoadUser } = require('../services/authService');

/**
 * @desc    Middleware to protect routes against unauthenticated requests
 */
const protect = catchAsync(async (req, res, next) => {
    let token;

    // 1. Check if the Authorization header exists and starts with 'Bearer'
    // Standard convention: Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            // Split the string by space: ["Bearer", "eyJhbGci..."] and grab the token index 1
            token = req.headers.authorization.split(' ')[1];

            req.user = await verifyTokenAndLoadUser(token);

            // 4. Everything is valid! Call next() to pass execution to the next controller
            next();

        } catch (error) {
            console.error('Token verification crash:', error.message);
            res.status(401); // 401 Unauthorized
            throw new Error('Not authorized: Token verification failed');
        }
    }

    // If no token was found at all
    if (!token) {
        res.status(401);
        throw new Error('Not authorized: No token provided in headers');
    }
});


/**
 * @desc    Grant access to specific roles
 * @usage   authorize('creator', 'admin')
 */
const authorize = (...roles) => {
    // We return a standard Express middleware function.
    // Because of JavaScript closures, this inner function remembers the 'roles' array
    // that was passed to the outer function when the server started.
    return (req, res, next) => {
        
        // At this point, the 'protect' middleware has already run and attached req.user.
        // We check if their role exists in the allowed roles array.
        if (!roles.includes(req.user.role)) {
            res.status(403); // 403 Forbidden
            // Note: We use next(new Error(...)) instead of throw because we are inside 
            // a synchronous closure, so we pass it directly to the global error handler.
            return next(
                new Error(`User role '${req.user.role}' is not authorized to access this route`)
            );
        }
        
        // If they have the right role, pass them to the controller
        next();
    };
};

module.exports = { protect, authorize };
