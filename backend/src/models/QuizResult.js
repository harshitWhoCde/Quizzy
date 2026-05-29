const mongoose = require('mongoose');

const quizResultSchema = new mongoose.Schema(
    {
        quizId: {
            type: mongoose.Schema.ObjectId,
            ref: 'Quiz',
            required: true
        },
        userId: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true
        },
        roomCode: {
            type: String,
            required: true,
            index: true
        },
        score: {
            type: Number,
            required: true,
            default: 0
        }
    },
    {
        timestamps: true 
    }
);

// PRODUCTION PERFORMANCE CRITICAL: Compound Indexing
// Students will constantly ask: "Show me my scores for this specific quiz."
// A compound index makes looking up a specific user's score on a specific quiz lightning fast.
quizResultSchema.index({ quizId: 1, userId: 1 });
quizResultSchema.index({ userId: 1, createdAt: -1 });
quizResultSchema.index({ userId: 1, quizId: 1 });
quizResultSchema.index(
    { roomCode: 1, userId: 1 },
    { unique: true, partialFilterExpression: { roomCode: { $exists: true } } }
);

module.exports = mongoose.model('QuizResult', quizResultSchema);
