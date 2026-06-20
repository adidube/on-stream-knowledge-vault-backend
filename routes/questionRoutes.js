const express = require('express');
const {
  getQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
} = require('../controllers/questionController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(protect, getQuestions)
  .post(protect, createQuestion);

router.route('/:id')
  .put(protect, updateQuestion)
  .delete(protect, deleteQuestion);

module.exports = router;
