const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const httpError = require('./httpError');

const sanitizeUser = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
});

const registerUser = async ({ name, email, password }) => {
    if (!name || !email || !password) {
        throw httpError(400, 'Please provide name, email, and password');
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
        throw httpError(409, 'User with this email already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    try {
        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        return sanitizeUser(user);
    } catch (error) {
        if (error.code === 11000) {
            throw httpError(409, 'User with this email already exists');
        }

        throw error;
    }
};

const loginUser = async ({ email, password }) => {
    if (!email || !password) {
        throw httpError(400, 'Please provide an email and password');
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
        throw httpError(401, 'Invalid credentials');
    }

    return {
        token: user.getSignedJwtToken(),
        user: sanitizeUser(user)
    };
};

const verifyTokenAndLoadUser = async (token) => {
    if (!token) {
        throw new Error('No token provided');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
        algorithms: ['HS256']
    });

    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
        throw new Error('User no longer exists');
    }

    return user;
};

module.exports = {
    registerUser,
    loginUser,
    verifyTokenAndLoadUser
};
