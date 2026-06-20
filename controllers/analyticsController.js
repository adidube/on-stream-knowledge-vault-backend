const Analytics = require('../models/Analytics');
const Question = require('../models/Question');
const Formula = require('../models/Formula');
const User = require('../models/User');

// @desc    Get dashboard study analytics
// @route   GET /api/analytics
// @access  Private
const getDashboardAnalytics = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Retrieve user for streak data
    const user = await User.findById(userId);
    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }

    // Aggregate counts
    const totalQuestions = await Question.countDocuments({ user: userId });
    const solvedQuestions = await Question.countDocuments({ user: userId, isArchived: false }); // active/solved
    const totalFormulas = await Formula.countDocuments({ user: userId });
    
    // Retrieve activity history
    const history = await Analytics.find({ user: userId }).sort({ date: -1 }).limit(30);

    // Calculate discipline distribution
    const disciplineStats = await Question.aggregate([
      { $match: { user: new require('mongoose').Types.ObjectId(userId) } },
      { $group: { _id: '$discipline', count: { $sum: 1 } } }
    ]);

    const distribution = disciplineStats.map(stat => ({
      discipline: stat._id,
      count: stat.count
    }));

    // Weak / Strong discipline logic
    let weakDiscipline = 'None';
    let strongDiscipline = 'None';

    if (distribution.length > 0) {
      // Sort distribution
      const sorted = [...distribution].sort((a, b) => b.count - a.count);
      strongDiscipline = sorted[0].discipline;
      weakDiscipline = sorted[sorted.length - 1].discipline;
    }

    // GATE Readiness Score
    // Formula: (solvedQuestions / (totalQuestions || 1) * 60) + (streak * 2) + (totalFormulas * 0.5)
    const streakFactor = user.currentStreak * 2.5;
    const questionFactor = totalQuestions > 0 ? (solvedQuestions / totalQuestions) * 60 : 0;
    const formulaFactor = Math.min(totalFormulas * 0.8, 15);
    
    const gateScore = Math.min(Math.round(questionFactor + streakFactor + formulaFactor), 100);

    res.json({
      streak: user.currentStreak,
      totalQuestions,
      solvedQuestions,
      totalFormulas,
      gateScore: totalQuestions > 0 ? gateScore : 0,
      weakDiscipline,
      strongDiscipline,
      distribution,
      activityHistory: history.reverse(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update study time log
// @route   POST /api/analytics/study-time
// @access  Private
const logStudyTime = async (req, res, next) => {
  const { seconds } = req.body;

  if (typeof seconds !== 'number' || seconds <= 0) {
    res.status(400);
    return next(new Error('Valid study seconds value is required'));
  }

  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find or create analytics entry for today
    let log = await Analytics.findOne({ user: req.user.id, date: today });

    if (!log) {
      log = new Analytics({
        user: req.user.id,
        date: today,
        studyTime: seconds,
        questionsAdded: 0,
        questionsSolved: 0,
        formulasSaved: 0,
        formulasRevised: 0,
      });
    } else {
      log.studyTime += seconds;
    }

    await log.save();
    res.json(log);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardAnalytics,
  logStudyTime,
};
