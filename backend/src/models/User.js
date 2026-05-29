const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please provide a name'], // Built-in validation
            trim: true,
            maxlength: [50, 'Name cannot be more than 50 characters']
        },
        email: {
            type: String,
            required: [true, 'Please provide an email'],
            unique: true, // Creates an index in MongoDB
            match: [
                /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                'Please add a valid email'
            ]
        },
        password: {
            type: String,
            required: [true, 'Please add a password'],
            minlength: 6,
            // SECURITY BEST PRACTICE: 
            // 'select: false' ensures that when we query a user (e.g., User.find()), 
            // Mongoose will intentionally leave the password out of the result. 
            // This prevents accidentally sending passwords to the React frontend.
            select: false 
        },
        role: {
            type: String,
            enum: ['student', 'creator', 'admin'], // Strict whitelist
            default: 'student'
        }
    },
    {
        // This automatically creates 'createdAt' and 'updatedAt' fields.
        // Crucial for analytics and debugging (e.g., "When did this user register?")
        timestamps: true 
    }
);

// INSTANCE METHOD: Check if password matches
userSchema.methods.matchPassword = async function(enteredPassword) {
    // 'this.password' refers to the hashed password in the current document
    return await bcrypt.compare(enteredPassword, this.password);
};

// INSTANCE METHOD: Generate JWT
userSchema.methods.getSignedJwtToken = function() {
    // We sign the user's ID into the payload.
    // We use a secret key from our .env file.
    // It expires in 30 days, forcing the user to log in again eventually.
    return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
        expiresIn: '30d' 
    });
};

module.exports = mongoose.model('User', userSchema);