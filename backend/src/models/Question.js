const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
    {
        // PARENT REFERENCE
        quizId: {
            type: mongoose.Schema.ObjectId,
            ref: 'Quiz',
            required: true
        },
        prompt: {
            type: String,
            required: [true, 'Please provide the question prompt']
        },
        // EMBEDDING: A simple array of strings. 
        // We enforce a strict length of 4 options (standard multiple choice)
        options: {
            type: [String],
            required: true,
            validate: [arrayLimit, '{PATH} must have exactly 4 options']
        },
        // Stores the index (0, 1, 2, or 3) of the correct option.
        // Hidden by default so public quiz reads cannot leak answers.
        correctOptionIndex: {
            type: Number,
            required: true,
            min: 0,
            max: 3,
            select: false
        },
        explanation: {
            type: String,
            select: false
        },
        // AI Metadata: Crucial for Phase 6. We want to know if a human wrote this
        // or if our OpenAI pipeline generated it.
        aiGenerated: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

// Custom validator function for the options array
function arrayLimit(val) {
    return val.length === 4;
}

// ==========================================
// PRODUCTION PERFORMANCE CRITICAL: Indexing
// ==========================================
// In a live room, 50 users will simultaneously request the questions for Quiz "123".
// If we don't index 'quizId', MongoDB has to scan every question in the database.
// By creating an index, MongoDB builds a highly optimized lookup table.
questionSchema.index({ quizId: 1 });

module.exports = mongoose.model('Question', questionSchema);
