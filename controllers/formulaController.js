const Formula = require('../models/Formula');

// @desc    Get all formulas
// @route   GET /api/formulas
// @access  Private
const getFormulas = async (req, res, next) => {
  try {
    const formulas = await Formula.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(formulas);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new formula
// @route   POST /api/formulas
// @access  Private
const createFormula = async (req, res, next) => {
  const { discipline, name, expression, description, sourceQuestion } = req.body;

  try {
    const newFormula = await Formula.create({
      user: req.user.id,
      discipline,
      name,
      expression,
      description,
      sourceQuestion,
      isFavorite: false,
    });

    res.status(201).json(newFormula);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a formula
// @route   PUT /api/formulas/:id
// @access  Private
const updateFormula = async (req, res, next) => {
  try {
    const formula = await Formula.findOne({ _id: req.params.id, user: req.user.id });

    if (!formula) {
      res.status(404);
      return next(new Error('Formula not found'));
    }

    const updatedFormula = await Formula.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.json(updatedFormula);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a formula
// @route   DELETE /api/formulas/:id
// @access  Private
const deleteFormula = async (req, res, next) => {
  try {
    const formula = await Formula.findOne({ _id: req.params.id, user: req.user.id });

    if (!formula) {
      res.status(404);
      return next(new Error('Formula not found'));
    }

    await Formula.findByIdAndDelete(req.params.id);
    res.json({ message: 'Formula removed successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFormulas,
  createFormula,
  updateFormula,
  deleteFormula,
};
