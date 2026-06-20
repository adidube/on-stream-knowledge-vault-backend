const Question = require('../models/Question');
const Formula = require('../models/Formula');
const Analytics = require('../models/Analytics');

// @desc    Export all user vault data as JSON backup
// @route   GET /api/backup/export
// @access  Private
const exportBackup = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const questions = await Question.find({ user: userId });
    const formulas = await Formula.find({ user: userId });
    const analytics = await Analytics.find({ user: userId });

    const backupData = {
      version: '1.0.0',
      exportedAt: new Date(),
      questions,
      formulas,
      analytics,
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=cheme-vault-backup-${userId}.json`);
    res.json(backupData);
  } catch (error) {
    next(error);
  }
};

// @desc    Import JSON backup and restore user data
// @route   POST /api/backup/import
// @access  Private
const importBackup = async (req, res, next) => {
  const { questions, formulas, analytics } = req.body;

  if (!Array.isArray(questions) || !Array.isArray(formulas)) {
    res.status(400);
    return next(new Error('Invalid backup JSON schema structure'));
  }

  try {
    const userId = req.user.id;

    // Clear existing data before restoring
    await Question.deleteMany({ user: userId });
    await Formula.deleteMany({ user: userId });
    await Analytics.deleteMany({ user: userId });

    // Restore Questions (remap user ObjectId)
    const questionsToInsert = questions.map(q => {
      const { _id, user, ...rest } = q;
      return { ...rest, user: userId };
    });
    if (questionsToInsert.length > 0) {
      await Question.insertMany(questionsToInsert);
    }

    // Restore Formulas (remap user ObjectId)
    const formulasToInsert = formulas.map(f => {
      const { _id, user, ...rest } = f;
      return { ...rest, user: userId };
    });
    if (formulasToInsert.length > 0) {
      await Formula.insertMany(formulasToInsert);
    }

    // Restore Analytics (remap user ObjectId)
    const analyticsToInsert = analytics.map(a => {
      const { _id, user, ...rest } = a;
      return { ...rest, user: userId };
    });
    if (analyticsToInsert.length > 0) {
      await Analytics.insertMany(analyticsToInsert);
    }

    res.json({
      message: 'Vault restored successfully! ✨',
      restoredCounts: {
        questions: questionsToInsert.length,
        formulas: formulasToInsert.length,
        analytics: analyticsToInsert.length,
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  exportBackup,
  importBackup,
};
