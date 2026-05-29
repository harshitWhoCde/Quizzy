const catchAsync = require('../utils/catchAsync');
const authService = require('../services/authService');

const registerUser = catchAsync(async (req, res) => {
    const user = await authService.registerUser(req.body);

    res.status(201).json({
        success: true,
        data: user
    });
});

const loginUser = catchAsync(async (req, res) => {
    const { token, user } = await authService.loginUser(req.body);

    res.status(200).json({
        success: true,
        token,
        data: user
    });
});

module.exports = {
    registerUser,
    loginUser
};
