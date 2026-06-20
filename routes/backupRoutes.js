const express = require('express');
const {
  exportBackup,
  importBackup,
} = require('../controllers/backupController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/export', protect, exportBackup);
router.post('/import', protect, importBackup);

module.exports = router;
