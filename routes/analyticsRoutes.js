const express = require('express');
const {
  getDashboardAnalytics,
  logStudyTime,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, getDashboardAnalytics);
router.post('/study-time', protect, logStudyTime);

module.exports = router;
