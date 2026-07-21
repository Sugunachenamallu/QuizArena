import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { playClick } from '../utils/soundEffects';
import { motion } from 'framer-motion';
import { User, Globe, Trophy, Award, Edit, Check, AlertCircle, Calendar } from 'lucide-react';

const Profile = () => {
  const { user, refreshUser } = useAuth();
  const [username, setUsername] = useState(user?.username || '');
  const [country, setCountry] = useState(user?.country || 'Global');
  const [avatar, setAvatar] = useState(user?.avatar || 'avatar-1');
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const avatarsList = [
    { key: 'avatar-1', emoji: '🦊' },
    { key: 'avatar-2', emoji: '🦁' },
    { key: 'avatar-3', emoji: '🐼' },
    { key: 'avatar-4', emoji: '🐨' },
    { key: 'avatar-5', emoji: '🦖' },
    { key: 'avatar-6', emoji: '🦄' }
  ];

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const statsRes = await api.get('/profile/stats');
        const historyRes = await api.get('/profile/history');

        if (statsRes.success) {
          setStats(statsRes.stats);
          setUsername(user?.username || '');
          setCountry(statsRes.stats.country || 'Global');
          setAvatar(statsRes.stats.avatar || 'avatar-1');
        }
        if (historyRes.success) {
          setHistory(historyRes.data);
        }
      } catch (err) {
        console.error('Failed to load profile details', err);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchProfileData();
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    playClick();
    setErrorMsg('');
    setSuccessMsg('');
    setSaving(true);

    try {
      const res = await api.put('/profile/update', {
        username,
        country,
        avatar
      });

      if (res.success) {
        setSuccessMsg('Profile updated successfully!');
        await refreshUser();
        setEditing(false);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-purple-500 border-t-transparent animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-4 max-w-5xl mx-auto w-full">
      {/* Upper profile card */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Detail edit panel */}
        <div className="glass-panel p-6 rounded-3xl space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-['Outfit'] font-bold text-lg text-slate-100">Profile Settings</h3>
            <button
              onClick={() => { playClick(); setEditing(!editing); }}
              className="p-2 text-slate-400 hover:text-white transition bg-white/5 rounded-xl border border-white/5"
            >
              {editing ? <Check className="h-4 w-4 text-emerald-400" /> : <Edit className="h-4 w-4" />}
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            {/* Avatar picker */}
            <div className="space-y-2">
              <label className="text-xxs uppercase tracking-wider text-slate-500 font-bold block">Select Character</label>
              
              {editing ? (
                <div className="grid grid-cols-3 gap-2">
                  {avatarsList.map((av) => (
                    <button
                      key={av.key}
                      type="button"
                      onClick={() => { playClick(); setAvatar(av.key); }}
                      className={`text-2xl p-2.5 rounded-xl border transition ${
                        avatar === av.key
                          ? 'bg-purple-600/20 border-purple-500 text-purple-300'
                          : 'bg-white/5 border-white/5 hover:bg-white/10'
                      }`}
                    >
                      {av.emoji}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-500 to-cyan-400 flex items-center justify-center text-4xl shadow-neon-primary mx-auto">
                  {avatarsList.find(a => a.key === avatar)?.emoji}
                </div>
              )}
            </div>

            {/* Username Input */}
            <div className="space-y-1.5">
              <label className="text-xxs uppercase tracking-wider text-slate-500 font-bold block">Username</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={!editing}
                  className="w-full pl-10 glass-input text-xs disabled:opacity-65"
                />
              </div>
            </div>

            {/* Country Input */}
            <div className="space-y-1.5">
              <label className="text-xxs uppercase tracking-wider text-slate-500 font-bold block">Country / Region</label>
              <div className="relative">
                <Globe className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  disabled={!editing}
                  className="w-full pl-10 glass-input text-xs disabled:opacity-65"
                />
              </div>
            </div>

            {editing && (
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 font-bold text-xs rounded-xl transition flex items-center justify-center space-x-1.5"
              >
                <span>Save Configuration</span>
              </button>
            )}

            {errorMsg && (
              <div className="flex items-center space-x-1.5 text-rose-400 text-xxs bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-xl">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="flex items-center space-x-1.5 text-emerald-400 text-xxs bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-xl">
                <Check className="h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}
          </form>
        </div>

        {/* Global stats review */}
        <div className="md:col-span-2 glass-panel p-6 rounded-3xl space-y-6">
          <h3 className="font-['Outfit'] font-bold text-lg text-slate-100">Performance Log</h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white/5 p-4 rounded-2xl border border-white/5 text-center">
              <span className="text-slate-400 text-xxs block">XP Level</span>
              <span className="font-['Outfit'] text-2xl font-bold text-slate-200 mt-1 block">
                {Math.floor((stats?.xp || 0) / 100) + 1}
              </span>
            </div>
            <div className="bg-white/5 p-4 rounded-2xl border border-white/5 text-center">
              <span className="text-slate-400 text-xxs block">Win Ratio</span>
              <span className="font-['Outfit'] text-2xl font-bold text-cyan-400 mt-1 block">
                {stats?.gamesPlayed > 0 ? Math.round((stats.wins / stats.gamesPlayed) * 100) : 0}%
              </span>
            </div>
            <div className="bg-white/5 p-4 rounded-2xl border border-white/5 text-center">
              <span className="text-slate-400 text-xxs block">Games Played</span>
              <span className="font-['Outfit'] text-2xl font-bold text-slate-200 mt-1 block">
                {stats?.gamesPlayed}
              </span>
            </div>
            <div className="bg-white/5 p-4 rounded-2xl border border-white/5 text-center">
              <span className="text-slate-400 text-xxs block">Correct Accuracy</span>
              <span className="font-['Outfit'] text-2xl font-bold text-purple-400 mt-1 block">
                {stats?.accuracy}%
              </span>
            </div>
          </div>

          {/* Badges overview */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1">
              <Award className="h-4 w-4 text-accent-gold" />
              <span>Unlocked Arena Badges ({stats?.achievements.length || 0})</span>
            </h4>

            {stats?.achievements.length > 0 ? (
              <div className="flex flex-wrap gap-2.5">
                {stats.achievements.map((badge) => (
                  <div key={badge} className="px-3.5 py-1.5 bg-accent-gold/10 border border-accent-gold/20 rounded-full text-xxs font-bold text-accent-gold flex items-center gap-1.5">
                    <span className="text-sm">
                      {badge.includes('First Win') && '🏆'}
                      {badge.includes('Matches') && '🔥'}
                      {badge.includes('Perfect') && '💯'}
                      {badge.includes('Completed') && '🎯'}
                      {badge.includes('XP') && '⚡'}
                    </span>
                    <span>{badge}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">No achievements unlocked yet. Finish rounds to earn badges!</p>
            )}
          </div>
        </div>
      </div>

      {/* Historical Games log */}
      <div className="glass-panel p-6 rounded-3xl space-y-4">
        <h3 className="font-['Outfit'] font-bold text-lg text-slate-100 flex items-center space-x-2">
          <Calendar className="h-5 w-5 text-purple-400" />
          <span>Complete Matches History ({history.length})</span>
        </h3>

        {history.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/5 text-slate-400 uppercase text-xxs font-bold pb-2 bg-slate-900/40">
                  <th className="p-3">Date</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Difficulty</th>
                  <th className="p-3">Mode</th>
                  <th className="p-3 text-center">Score</th>
                  <th className="p-3 text-center">Correct Answers</th>
                  <th className="p-3 text-right pr-4">Rewards</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {history.map((match) => (
                  <tr key={match._id} className="hover:bg-white/5 transition">
                    <td className="p-3">
                      {new Date(match.date).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="p-3 font-semibold text-slate-100">{match.category}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-xxs font-semibold uppercase ${
                        match.difficulty === 'Easy' && 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10'
                      } ${
                        match.difficulty === 'Medium' && 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/10'
                      } ${
                        match.difficulty === 'Hard' && 'bg-purple-500/10 text-purple-400 border border-purple-500/10'
                      } ${
                        match.difficulty === 'Expert' && 'bg-rose-500/10 text-rose-400 border border-rose-500/10'
                      }`}>
                        {match.difficulty}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-xxs font-semibold uppercase ${
                        match.mode === 'multiplayer' 
                          ? 'bg-purple-600/15 text-purple-300 border border-purple-500/15'
                          : 'bg-cyan-600/15 text-cyan-300 border border-cyan-500/15'
                      }`}>
                        {match.mode}
                      </span>
                    </td>
                    <td className="p-3 text-center font-bold text-slate-100">{match.score}</td>
                    <td className="p-3 text-center">
                      {match.correctAnswers} / {match.totalQuestions}
                    </td>
                    <td className="p-3 text-right pr-4">
                      <span className="text-accent-gold font-bold">+{match.coinsEarned}c</span>
                      <span className="text-purple-400 font-bold ml-2">+{match.xpEarned}x</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-slate-500 text-xs flex flex-col items-center justify-center space-y-2">
            <Trophy className="h-8 w-8 opacity-45" />
            <span>No match records found. Open create arena and start!</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
