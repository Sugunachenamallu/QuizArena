const User = require('../models/User');
const GameResult = require('../models/GameResult');

// Achievements mapping
const ACHIEVEMENTS_LIST = {
  FIRST_WIN: '🏆 First Win',
  TEN_WINS: '🔥 Win 10 Matches',
  PERFECT_SCORE: '💯 Perfect Score',
  COMPLETED_100: '🎯 100 Questions Completed',
  XP_MASTER: '⚡ XP Master'
};

// @desc    Update user profile details
// @route   PUT /api/profile/update
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const { username, avatar, country } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (username) {
      // Check if username is taken by someone else
      const taken = await User.findOne({ username, _id: { $ne: user._id } });
      if (taken) {
        return res.status(400).json({ success: false, message: 'Username is already taken' });
      }
      user.username = username;
    }

    if (avatar) user.avatar = avatar;
    if (country) user.country = country;

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        username: user.username,
        avatar: user.avatar,
        country: user.country
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get profile stats & history
// @route   GET /api/profile/stats
// @access  Private
exports.getProfileStats = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const history = await GameResult.find({ user: req.user.id })
      .sort({ date: -1 })
      .limit(10);

    res.json({
      success: true,
      stats: {
        gamesPlayed: user.gamesPlayed,
        wins: user.wins,
        losses: user.losses,
        accuracy: user.accuracy,
        xp: user.xp,
        coins: user.coins,
        achievements: user.achievements,
        country: user.country
      },
      history
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get full match history
// @route   GET /api/profile/history
// @access  Private
exports.getMatchHistory = async (req, res) => {
  try {
    const history = await GameResult.find({ user: req.user.id })
      .sort({ date: -1 });

    res.json({ success: true, count: history.length, data: history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Save solo or multiplayer result, calculate XP/coins, check achievements
// @route   POST /api/profile/result
// @access  Private
exports.saveGameResult = async (req, res) => {
  try {
    const { mode, score, totalQuestions, correctAnswers, category, difficulty, placement } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Calculations
    const isWin = mode === 'solo' ? (correctAnswers / totalQuestions >= 0.6) : (placement === 1);
    
    // XP and Coins formulas
    // Solo: XP = correct * 10, Coins = correct * 5
    // Multiplayer: Placement based. 1st: XP + 100, Coins + 50. 2nd: XP + 50, Coins + 25. Others: XP + 20, Coins + 10.
    let xpEarned = correctAnswers * 10;
    let coinsEarned = correctAnswers * 5;

    if (mode === 'multiplayer') {
      if (placement === 1) {
        xpEarned += 100;
        coinsEarned += 50;
      } else if (placement === 2) {
        xpEarned += 50;
        coinsEarned += 25;
      } else {
        xpEarned += 20;
        coinsEarned += 10;
      }
    }

    // Save Game Result
    const gameResult = await GameResult.create({
      user: user._id,
      mode,
      score,
      totalQuestions,
      correctAnswers,
      category,
      difficulty,
      xpEarned,
      coinsEarned,
      placement
    });

    // Update User Stats
    user.gamesPlayed += 1;
    if (isWin) {
      user.wins += 1;
    } else {
      user.losses += 1;
    }

    user.xp += xpEarned;
    user.coins += coinsEarned;

    // Recalculate Overall Accuracy
    const allResults = await GameResult.find({ user: user._id });
    const totalCorrect = allResults.reduce((acc, curr) => acc + curr.correctAnswers, 0);
    const totalQuestionsAsked = allResults.reduce((acc, curr) => acc + curr.totalQuestions, 0);
    user.accuracy = totalQuestionsAsked > 0 ? Math.round((totalCorrect / totalQuestionsAsked) * 100) : 0;

    // Check achievements
    const newlyUnlocked = [];
    
    // 1st achievement: First Win
    if (user.wins >= 1 && !user.achievements.includes(ACHIEVEMENTS_LIST.FIRST_WIN)) {
      user.achievements.push(ACHIEVEMENTS_LIST.FIRST_WIN);
      newlyUnlocked.push(ACHIEVEMENTS_LIST.FIRST_WIN);
    }
    // 2nd achievement: Ten Wins
    if (user.wins >= 10 && !user.achievements.includes(ACHIEVEMENTS_LIST.TEN_WINS)) {
      user.achievements.push(ACHIEVEMENTS_LIST.TEN_WINS);
      newlyUnlocked.push(ACHIEVEMENTS_LIST.TEN_WINS);
    }
    // 3rd achievement: Perfect Score
    if (correctAnswers === totalQuestions && totalQuestions >= 5 && !user.achievements.includes(ACHIEVEMENTS_LIST.PERFECT_SCORE)) {
      user.achievements.push(ACHIEVEMENTS_LIST.PERFECT_SCORE);
      newlyUnlocked.push(ACHIEVEMENTS_LIST.PERFECT_SCORE);
    }
    // 4th achievement: Completed 100 questions
    if (totalQuestionsAsked >= 100 && !user.achievements.includes(ACHIEVEMENTS_LIST.COMPLETED_100)) {
      user.achievements.push(ACHIEVEMENTS_LIST.COMPLETED_100);
      newlyUnlocked.push(ACHIEVEMENTS_LIST.COMPLETED_100);
    }
    // 5th achievement: XP Master
    if (user.xp >= 1000 && !user.achievements.includes(ACHIEVEMENTS_LIST.XP_MASTER)) {
      user.achievements.push(ACHIEVEMENTS_LIST.XP_MASTER);
      newlyUnlocked.push(ACHIEVEMENTS_LIST.XP_MASTER);
    }

    await user.save();

    res.json({
      success: true,
      data: {
        gameResult,
        xpEarned,
        coinsEarned,
        unlockedAchievements: newlyUnlocked,
        userStats: {
          gamesPlayed: user.gamesPlayed,
          wins: user.wins,
          losses: user.losses,
          accuracy: user.accuracy,
          xp: user.xp,
          coins: user.coins,
          achievements: user.achievements
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
