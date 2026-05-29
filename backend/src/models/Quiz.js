const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Please add a quiz title'],
            trim: true,
            maxlength: [100, 'Title cannot be more than 100 characters']
        },
        description: {
            type: String,
            maxlength: [500, 'Description cannot exceed 500 characters']
        },
        // THE RELATIONSHIP (Referencing the User)
        creatorId: {
            type: mongoose.Schema.ObjectId,
            ref: 'User', // Tells Mongoose: "This ID points to the User collection"
            required: true
        },
        status: {
            type: String,
            enum: ['draft', 'published', 'archived'],
            default: 'draft'
        },
        tags: {
            type: [String], // Array of strings (e.g., ['Science', 'Biology'])
            index: true // We index this so users can rapidly search quizzes by tag
        }
    },
    {
        timestamps: true,
        // We must tell Mongoose to include virtuals when converting documents to JSON
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

// ==========================================
// Mongoose Virtuals (Reverse Population)
// ==========================================
// We didn't store an array of Question IDs in the Quiz document. 
// But when we query a Quiz, we often WANT to see its questions. 
// A 'Virtual' is a fake field. It doesn't exist in the database. Mongoose 
// creates it on-the-fly when you query by looking at the Question collection.
quizSchema.virtual('questions', {
    ref: 'Question',          // The model to look at
    localField: '_id',        // Find Questions where Question.quizId === Quiz._id
    foreignField: 'quizId',
    justOne: false            // We expect an array of questions, not just one
});

quizSchema.index({ status: 1, createdAt: -1 });
quizSchema.index({ creatorId: 1, createdAt: -1 });

// ==========================================
// Cascade Delete Middleware
// ==========================================
// If a user deletes a Quiz, we don't want orphaned Questions floating in our DB forever.
// This 'pre' hook runs right before 'Quiz.deleteOne()' executes.
quizSchema.pre('deleteOne', { document: true, query: false }, async function(next) {
    console.log(`Cascade deleting questions for quiz ${this._id}`);
    
    // 'this' refers to the Quiz document being deleted.
    // We tell the Question model to delete all documents that reference this Quiz's ID.
    await this.model('Question').deleteMany({ quizId: this._id });
    next();
});

module.exports = mongoose.model('Quiz', quizSchema);
