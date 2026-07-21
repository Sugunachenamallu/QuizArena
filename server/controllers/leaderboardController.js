const User = require('../models/User');
const Question = require('../models/Question');
const GameResult = require('../models/GameResult');
const Category = require('../models/Category');

// @desc    Get top players sorted by XP, wins, or accuracy
// @route   GET /api/leaderboard
// @access  Public
exports.getLeaderboard = async (req, res) => {
  try {
    const { sortBy = 'xp', limit = 10, search = '' } = req.query;

    const query = {};
    if (search) {
      query.username = { $regex: search, $options: 'i' };
    }

    let sortOption = {};
    if (sortBy === 'wins') {
      sortOption = { wins: -1, xp: -1 };
    } else if (sortBy === 'accuracy') {
      sortOption = { accuracy: -1, xp: -1 };
    } else {
      sortOption = { xp: -1 };
    }

    const players = await User.find(query)
      .select('username avatar xp wins accuracy country')
      .sort(sortOption)
      .limit(parseInt(limit));

    res.json({ success: true, count: players.length, data: players });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get dashboard analytics (Admin only)
// @route   GET /api/leaderboard/admin/stats
// @access  Private/Admin
exports.getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});
    const totalQuestions = await Question.countDocuments({});
    const totalCategories = await Category.countDocuments({});
    const totalGames = await GameResult.countDocuments({});

    // Category breakdown
    const categoryBreakdown = await Question.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // Mode breakdown
    const modeBreakdown = await GameResult.aggregate([
      { $group: { _id: '$mode', count: { $sum: 1 } } }
    ]);

    // Recent matches (last 5)
    const recentMatches = await GameResult.find({})
      .populate('user', 'username email')
      .sort({ date: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalQuestions,
        totalCategories,
        totalGames,
        categoryBreakdown,
        modeBreakdown,
        recentMatches
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users (Admin only)
// @route   GET /api/leaderboard/admin/users
// @access  Private/Admin
exports.getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';

    const query = {};
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: users
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete user account (Admin only)
// @route   DELETE /api/leaderboard/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot delete an Admin account' });
    }

    // Delete associated game history
    await GameResult.deleteMany({ user: user._id });
    await user.deleteOne();

    res.json({ success: true, message: 'User and their game history deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
