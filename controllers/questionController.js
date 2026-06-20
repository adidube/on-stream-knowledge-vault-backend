const Question = require('../models/Question');

// @desc    Get all user questions
// @route   GET /api/questions
// @access  Private
const getQuestions = async (req, res, next) => {
  try {
    const questions = await Question.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(questions);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new question
// @route   POST /api/questions
// @access  Private
const createQuestion = async (req, res, next) => {
  const { 
    discipline, 
    questionId, 
    topic, 
    question, 
    solution, 
    finalAnswer, 
    formulaUsed, 
    difficulty, 
    tags 
  } = req.body;

  try {
    const newQuestion = await Question.create({
      user: req.user.id,
      discipline,
      questionId,
      topic,
      question,
      solution,
      finalAnswer,
      formulaUsed,
      difficulty,
      tags,
      isFavorite: false,
      isArchived: false,
    });

    res.status(201).json(newQuestion);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a question
// @route   PUT /api/questions/:id
// @access  Private
const updateQuestion = async (req, res, next) => {
  try {
    const question = await Question.findOne({ _id: req.params.id, user: req.user.id });

    if (!question) {
      res.status(404);
      return next(new Error('Question not found'));
    }

    const updatedQuestion = await Question.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.json(updatedQuestion);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a question
// @route   DELETE /api/questions/:id
// @access  Private
const deleteQuestion = async (req, res, next) => {
  try {
    const question = await Question.findOne({ _id: req.params.id, user: req.user.id });

    if (!question) {
      res.status(404);
      return next(new Error('Question not found'));
    }

    await Question.findByIdAndDelete(req.params.id);
    res.json({ message: 'Question removed successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
};
