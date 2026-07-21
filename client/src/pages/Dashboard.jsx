import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useGameSocket } from '../context/SocketContext';
import { playClick } from '../utils/soundEffects';
import api from '../services/api';
import { motion } from 'framer-motion';
import { Gamepad2, Plus, Users, User, Trophy, Coins, Flame, Award, ArrowRight, Shield, Play } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const { joinRoom } = useGameSocket();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [roomCode, setRoomCode] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await api.get('/profile/stats');
        if (res.success) {
          setStats(res.stats);
          setHistory(res.history);
        }
      } catch (err) {
        console.error('Failed to fetch dashboard stats', err);
      } finally {
        setLoading(false);
      }
    };
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const handleJoinRoomSubmit = (e) => {
    e.preventDefault();
    playClick();
    if (!roomCode.trim()) return;
    joinRoom(roomCode.trim().toUpperCase());
    navigate(`/lobby/${roomCode.trim().toUpperCase()}`);
  };

  const handleSoloPlay = () => {
    playClick();
    // Navigate to a solo configuration page or launch immediately with random questions
    navigate('/create-room?mode=solo');
  };

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-purple-500 border-t-transparent animate-spin"></div>
      </div>
    );
  }

  // XP calculations for leveling up
  const currentXp = stats?.xp || 0;
  const currentLevel = Math.floor(currentXp / 100) + 1;
  const xpNeededForNextLevel = 100 - (currentXp % 100);
  const progressPercent = currentXp % 100;

  const winPercentage = stats?.gamesPlayed > 0 
    ? Math.round((stats.wins / stats.gamesPlayed) * 100) 
    : 0;

  return (
    <div className="space-y-8 py-4">
      {/* Welcome Card & Stats overview */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 glass-panel p-6 rounded-3xl flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 relative overflow-hidden"
        >
          {/* Subtle decoration */}
          <div className="absolute -top-12 -right-12 w-28 h-28 bg-purple-600/10 rounded-full blur-2xl"></div>

          <div className="flex flex-col sm:flex-row items-center gap-6 w-full">
            {/* Avatar block */}
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-purple-500 to-cyan-400 flex items-center justify-center text-4xl shadow-neon-primary shrink-0">
              {user?.avatar === 'avatar-1' && '🦊'}
              {user?.avatar === 'avatar-2' && '🦁'}
              {user?.avatar === 'avatar-3' && '🐼'}
              {user?.avatar === 'avatar-4' && '🐨'}
              {user?.avatar === 'avatar-5' && '🦖'}
              {user?.avatar === 'avatar-6' && '🦄'}
            </div>

            <div className="space-y-3 w-full text-center sm:text-left">
              <div>
                <h2 className="font-['Outfit'] font-bold text-2xl text-slate-100 flex items-center justify-center sm:justify-start gap-2">
                  <span>Hello, {user?.username}</span>
                  {user?.role === 'admin' && (
                    <span className="bg-rose-500/20 text-rose-300 border border-rose-500/20 px-2 py-0.5 rounded text-xxs font-bold uppercase tracking-wider flex items-center gap-0.5">
                      <Shield className="h-3 w-3" /> Admin
                    </span>
                  )}
                </h2>
                <p className="text-xs text-slate-400">Rank: Level {currentLevel} Trivia Enthusiast</p>
              </div>

              {/* Progress bar */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xxs text-slate-400">
                  <span>Level {currentLevel}</span>
                  <span>{xpNeededForNextLevel} XP to Level {currentLevel + 1}</span>
                </div>
                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/5">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-cyan-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Coins and XP Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel p-6 rounded-3xl grid grid-cols-2 gap-4 relative overflow-hidden"
        >
          <div className="flex flex-col justify-center items-center p-4 bg-white/5 rounded-2xl border border-white/5">
            <Coins className="h-8 w-8 text-accent-gold mb-2" />
            <span className="text-xxs text-slate-400 uppercase tracking-wider font-semibold">Coins</span>
            <span className="font-['Outfit'] text-2xl font-bold text-slate-100">{stats?.coins}</span>
          </div>

          <div className="flex flex-col justify-center items-center p-4 bg-white/5 rounded-2xl border border-white/5">
            <Flame className="h-8 w-8 text-purple-400 mb-2 animate-pulse" />
            <span className="text-xxs text-slate-400 uppercase tracking-wider font-semibold">Total XP</span>
            <span className="font-['Outfit'] text-2xl font-bold text-slate-100">{stats?.xp}</span>
          </div>
        </motion.div>
      </div>

      {/* Main Actions Panel & Room Forms */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Create and Join Rooms */}
        <motion.div
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          className="md:col-span-2 glass-panel p-6 rounded-3xl space-y-6"
        >
          <h3 className="font-['Outfit'] font-bold text-lg text-slate-100">Play multiplayer Arena</h3>

          <div className="grid sm:grid-cols-2 gap-4">
            {/* Join Room Form */}
            <form onSubmit={handleJoinRoomSubmit} className="p-4 bg-white/5 rounded-2xl border border-white/5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <h4 className="font-semibold text-sm flex items-center space-x-1.5 text-cyan-400">
                  <Users className="h-4 w-4" />
                  <span>Join Room</span>
                </h4>
                <p className="text-xs text-slate-400">Enter a 6-character room code to join an active multiplayer room.</p>
              </div>
              <div className="space-y-3">
                <input
                  type="text"
                  maxLength={6}
                  placeholder="CODE12"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value)}
                  className="w-full text-center tracking-widest font-mono uppercase bg-slate-900/60 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  disabled={!roomCode.trim()}
                  className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs transition disabled:opacity-50"
                >
                  Join Match
                </button>
              </div>
            </form>

            {/* Create Room Actions */}
            <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <h4 className="font-semibold text-sm flex items-center space-x-1.5 text-purple-400">
                  <Plus className="h-4 w-4" />
                  <span>Create Room</span>
                </h4>
                <p className="text-xs text-slate-400">Host your own room. Select categories, difficulties, and invite friends.</p>
              </div>
              <button
                onClick={() => { playClick(); navigate('/create-room'); }}
                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition flex items-center justify-center space-x-1"
              >
                <span>Configure Room</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Solo Arena */}
        <motion.div
          initial={{ opacity: 0, x: 15 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-panel p-6 rounded-3xl flex flex-col justify-between"
        >
          <div className="space-y-2">
            <h3 className="font-['Outfit'] font-bold text-lg text-slate-100 flex items-center space-x-1.5 text-accent-pink">
              <Gamepad2 className="h-5 w-5" />
              <span>Solo Training</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Practise on your own without players! Play random questions under timer rules. Results will accumulate XP & Coins.
            </p>
          </div>

          <div className="space-y-4 mt-6">
            <button
              onClick={handleSoloPlay}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-bold text-sm transition flex items-center justify-center space-x-2"
            >
              <Play className="h-4 w-4 fill-white" />
              <span>Play Solo Practice</span>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Stats Cards Row */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-2 md:grid-cols-5 gap-4"
      >
        <div className="glass-panel p-4 rounded-2xl text-center border border-white/5">
          <span className="text-slate-400 text-xxs block mb-1">Played</span>
          <span className="font-['Outfit'] text-xl font-bold text-slate-200">{stats?.gamesPlayed}</span>
        </div>
        <div className="glass-panel p-4 rounded-2xl text-center border border-white/5">
          <span className="text-emerald-400 text-xxs block mb-1">Wins</span>
          <span className="font-['Outfit'] text-xl font-bold text-emerald-400">{stats?.wins}</span>
        </div>
        <div className="glass-panel p-4 rounded-2xl text-center border border-white/5">
          <span className="text-rose-400 text-xxs block mb-1">Losses</span>
          <span className="font-['Outfit'] text-xl font-bold text-rose-400">{stats?.losses}</span>
        </div>
        <div className="glass-panel p-4 rounded-2xl text-center border border-white/5">
          <span className="text-cyan-400 text-xxs block mb-1">Win Ratio</span>
          <span className="font-['Outfit'] text-xl font-bold text-cyan-400">{winPercentage}%</span>
        </div>
        <div className="glass-panel p-4 rounded-2xl text-center border border-white/5 col-span-2 md:col-span-1">
          <span className="text-purple-400 text-xxs block mb-1">Accuracy</span>
          <span className="font-['Outfit'] text-xl font-bold text-purple-400">{stats?.accuracy}%</span>
        </div>
      </motion.div>

      {/* Achievements / Badges & Recent Matches */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Achievements Badge showcase */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-6 rounded-3xl space-y-4"
        >
          <h3 className="font-['Outfit'] font-bold text-lg text-slate-100 flex items-center space-x-2">
            <Award className="h-5 w-5 text-accent-gold" />
            <span>Badges Unlocked</span>
          </h3>

          {stats?.achievements.length > 0 ? (
            <div className="grid grid-cols-1 gap-3">
              {stats.achievements.map((achievement) => (
                <div key={achievement} className="flex items-center space-x-3 p-3 bg-white/5 rounded-xl border border-white/5">
                  <div className="text-2xl">
                    {achievement.includes('First Win') && '🏆'}
                    {achievement.includes('Matches') && '🔥'}
                    {achievement.includes('Perfect') && '💯'}
                    {achievement.includes('Completed') && '🎯'}
                    {achievement.includes('XP') && '⚡'}
                  </div>
                  <span className="text-xs font-semibold text-slate-300">{achievement}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500 text-xs">
              No badges unlocked yet. Keep playing to earn trophies!
            </div>
          )}
        </motion.div>

        {/* Match History Table */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 glass-panel p-6 rounded-3xl space-y-4"
        >
          <h3 className="font-['Outfit'] font-bold text-lg text-slate-100 flex items-center space-x-2">
            <Trophy className="h-5 w-5 text-purple-400" />
            <span>Recent Match History</span>
          </h3>

          {history.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/5 text-slate-400">
                    <th className="pb-2">Date</th>
                    <th className="pb-2">Category</th>
                    <th className="pb-2">Mode</th>
                    <th className="pb-2 text-center">Score</th>
                    <th className="pb-2 text-center">Correct</th>
                    <th className="pb-2 text-right">Coins / XP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300">
                  {history.map((game) => (
                    <tr key={game._id} className="hover:bg-white/5 transition">
                      <td className="py-3">
                        {new Date(game.date).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric'
                        })}
                      </td>
                      <td className="py-3 font-semibold">{game.category}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-xxs font-semibold uppercase ${
                          game.mode === 'multiplayer' 
                            ? 'bg-purple-600/20 text-purple-300 border border-purple-500/20' 
                            : 'bg-cyan-600/20 text-cyan-300 border border-cyan-500/20'
                        }`}>
                          {game.mode}
                        </span>
                      </td>
                      <td className="py-3 text-center font-bold text-slate-100">{game.score}</td>
                      <td className="py-3 text-center">
                        {game.correctAnswers} / {game.totalQuestions}
                      </td>
                      <td className="py-3 text-right">
                        <span className="text-accent-gold font-bold">+{game.coinsEarned}c</span>
                        <span className="text-purple-400 font-bold ml-2">+{game.xpEarned}x</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500 text-xs">
              No recent matches. Enter the arena to write your history!
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
