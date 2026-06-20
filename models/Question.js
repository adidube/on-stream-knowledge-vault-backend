const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    discipline: {
      type: String, // Stored as a string name for ease, or ref, but name is more robust for dynamic sync
      required: [true, 'Please add a discipline name'],
    },
    questionId: {
      type: String,
      required: true,
    },
    topic: {
      type: String,
      required: [true, 'Please add a topic'],
      trim: true,
    },
    question: {
      type: String,
      required: [true, 'Please add the question content'],
    },
    solution: {
      type: String,
      required: [true, 'Please add the step-by-step solution'],
    },
    finalAnswer: {
      type: String,
      required: [true, 'Please add the final answer'],
    },
    formulaUsed: {
      type: String,
      default: '',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    tags: {
      type: [String],
      default: [],
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure questionId is unique per user
QuestionSchema.index({ user: 1, questionId: 1 }, { unique: true });

module.exports = mongoose.model('Question', QuestionSchema);
