const express = require('express');
const {
  analyzeInputText,
  getRecommendations,
  getKnowledgeGraph,
} = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/analyze', protect, analyzeInputText);
router.get('/recommendations', protect, getRecommendations);
router.get('/knowledge-graph', protect, getKnowledgeGraph);

module.exports = router;
