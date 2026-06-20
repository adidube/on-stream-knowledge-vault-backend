const mongoose = require('mongoose');

const AnalyticsSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    studyTime: {
      type: Number, // In seconds
      default: 0,
    },
    questionsAdded: {
      type: Number,
      default: 0,
    },
    questionsSolved: {
      type: Number,
      default: 0,
    },
    formulasSaved: {
      type: Number,
      default: 0,
    },
    formulasRevised: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Create compound index for one analytics log entry per user per day
AnalyticsSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Analytics', AnalyticsSchema);
