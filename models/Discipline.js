const mongoose = require('mongoose');

const DisciplineSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // null means it is a default, system-wide discipline
    },
    name: {
      type: String,
      required: [true, 'Please add a discipline name'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Please add a 2-4 letter prefix code'],
      uppercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Create compound index so discipline name is unique per user
DisciplineSchema.index({ user: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Discipline', DisciplineSchema);
