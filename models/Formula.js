const mongoose = require('mongoose');

const FormulaSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    discipline: {
      type: String,
      required: [true, 'Please specify the discipline for this formula'],
    },
    name: {
      type: String,
      required: [true, 'Please add a formula name'],
      trim: true,
    },
    expression: {
      type: String,
      required: [true, 'Please add the formula expression (e.g. Re = ρVD/μ)'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
    sourceQuestion: {
      type: String, // Question ID reference e.g., 'FM-0023'
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index on user + name to prevent duplicates for the same user
FormulaSchema.index({ user: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Formula', FormulaSchema);
