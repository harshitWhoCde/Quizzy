// This is a higher-order function: a function that returns a function.
const catchAsync = (fn) => {
    return (req, res, next) => {
        // Run the controller function. If it throws an error (rejects), 
        // pass it to the 'next' middleware (which will be our global error handler)
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

module.exports = catchAsync;