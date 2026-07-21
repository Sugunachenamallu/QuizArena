const express = require('express');
const router = express.Router();
const {
  getLeaderboard,
  getAdminStats,
  getAllUsers,
  deleteUser
} = require('../controllers/leaderboardController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

// Public leaderboard
router.get('/', getLeaderboard);

// Admin operations
router.get('/admin/stats', protect, admin, getAdminStats);
router.get('/admin/users', protect, admin, getAllUsers);
router.delete('/admin/users/:id', protect, admin, deleteUser);

module.exports = router;
