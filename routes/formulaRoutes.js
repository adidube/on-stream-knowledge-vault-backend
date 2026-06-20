const express = require('express');
const {
  getFormulas,
  createFormula,
  updateFormula,
  deleteFormula,
} = require('../controllers/formulaController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(protect, getFormulas)
  .post(protect, createFormula);

router.route('/:id')
  .put(protect, updateFormula)
  .delete(protect, deleteFormula);

module.exports = router;
