const express = require('express');
const { registerUser, loginUser } = require('../controllers/authController');

// Create a mini-application router
const router = express.Router();

// Map the POST request to our controller function
router.post('/register', registerUser);
router.post('/login', loginUser);

module.exports = router;