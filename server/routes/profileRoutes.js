const express = require('express');
const router = express.Router();
const {
  updateProfile,
  getProfileStats,
  getMatchHistory,
  saveGameResult
} = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');

router.put('/update', protect, updateProfile);
router.get('/stats', protect, getProfileStats);
router.get('/history', protect, getMatchHistory);
router.post('/result', protect, saveGameResult);

module.exports = router;
