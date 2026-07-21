import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { playClick } from '../utils/soundEffects';
import { motion } from 'framer-motion';
import { Trophy, Search, Sparkles, Medal, Award } from 'lucide-react';

const Leaderboard = () => {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('xp'); // xp, wins, accuracy
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const res = await api.get('/leaderboard', {
          sortBy,
          search: searchQuery,
          limit: 25
        });
        if (res.success) {
          setPlayers(res.data);
        }
      } catch (err) {
        console.error('Failed to load leaderboard', err);
      } finally {
        setLoading(false);
      }
    };

    const debounceFetch = setTimeout(() => {
      fetchLeaderboard();
    }, 300);

    return () => clearTimeout(debounceFetch);
  }, [sortBy, searchQuery]);

  const handleSortChange = (type) => {
    playClick();
    setSortBy(type);
  };

  return (
    <div className="space-y-8 py-4 max-w-4xl mx-auto w-full">
      {/* Header section */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold font-['Outfit'] bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent inline-flex items-center gap-2">
          <Trophy className="h-8 w-8 text-accent-gold" /> Global Arena Standings
        </h2>
        <p className="text-sm text-slate-400">See who dominates the QuizVerse halls of fame.</p>
      </div>

      {/* Filter and Search controls */}
      <div className="glass-panel p-4 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Sort triggers */}
        <div className="flex bg-slate-900/60 p-1.5 rounded-2xl border border-white/5 w-full md:w-auto">
          {['xp', 'wins', 'accuracy'].map((type) => (
            <button
              key={type}
              onClick={() => handleSortChange(type)}
              className={`flex-grow md:flex-none px-4 py-2 rounded-xl text-xs font-bold uppercase transition ${
                sortBy === type
                  ? 'bg-purple-600 text-white shadow-neon-primary'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sort by {type}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search username..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-900/60 border border-white/10 rounded-2xl text-xs focus:outline-none focus:border-purple-500 transition"
          />
        </div>
      </div>

      {/* Podium Top 3 */}
      {!searchQuery && players.length >= 3 && (
        <div className="grid grid-cols-3 gap-4 items-end max-w-2xl mx-auto pt-6 text-center">
          {/* 2nd place */}
          {players[1] && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-panel p-4 rounded-3xl border-white/5 space-y-2 pb-6 order-1"
            >
              <Medal className="h-6 w-6 text-slate-300 mx-auto" />
              <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-slate-400 flex items-center justify-center mx-auto text-xl">
                {players[1].avatar === 'avatar-1' && '🦊'}
                {players[1].avatar === 'avatar-2' && '🦁'}
                {players[1].avatar === 'avatar-3' && '🐼'}
                {players[1].avatar === 'avatar-4' && '🐨'}
                {players[1].avatar === 'avatar-5' && '🦖'}
                {players[1].avatar === 'avatar-6' && '🦄'}
              </div>
              <h4 className="font-bold text-xs truncate text-slate-200">{players[1].username}</h4>
              <span className="text-xxs text-slate-400 block">{players[1].country}</span>
              <span className="text-xs font-extrabold text-cyan-400 block">
                {sortBy === 'xp' && `${players[1].xp} XP`}
                {sortBy === 'wins' && `${players[1].wins} Wins`}
                {sortBy === 'accuracy' && `${players[1].accuracy}% Acc`}
              </span>
            </motion.div>
          )}

          {/* 1st place */}
          {players[0] && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel p-6 rounded-3xl border-purple-500/20 bg-gradient-to-t from-purple-900/10 to-transparent space-y-3 pb-8 order-2 relative shadow-neon-primary"
            >
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent-gold text-slate-900 px-2.5 py-0.5 rounded-full text-xxs font-extrabold flex items-center gap-0.5 uppercase tracking-wide">
                <Sparkles className="h-3 w-3 fill-slate-900" /> Winner
              </div>
              <Trophy className="h-8 w-8 text-accent-gold mx-auto animate-pulse" />
              <div className="w-16 h-16 rounded-full bg-slate-800 border-2 border-accent-gold flex items-center justify-center mx-auto text-3xl">
                {players[0].avatar === 'avatar-1' && '🦊'}
                {players[0].avatar === 'avatar-2' && '🦁'}
                {players[0].avatar === 'avatar-3' && '🐼'}
                {players[0].avatar === 'avatar-4' && '🐨'}
                {players[0].avatar === 'avatar-5' && '🦖'}
                {players[0].avatar === 'avatar-6' && '🦄'}
              </div>
              <h4 className="font-bold text-sm truncate text-slate-100">{players[0].username}</h4>
              <span className="text-xxs text-slate-400 block">{players[0].country}</span>
              <span className="text-sm font-extrabold text-purple-400 block">
                {sortBy === 'xp' && `${players[0].xp} XP`}
                {sortBy === 'wins' && `${players[0].wins} Wins`}
                {sortBy === 'accuracy' && `${players[0].accuracy}% Acc`}
              </span>
            </motion.div>
          )}

          {/* 3rd place */}
          {players[2] && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-panel p-4 rounded-3xl border-white/5 space-y-2 pb-6 order-3"
            >
              <Medal className="h-6 w-6 text-amber-600 mx-auto" />
              <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-amber-600 flex items-center justify-center mx-auto text-xl">
                {players[2].avatar === 'avatar-1' && '🦊'}
                {players[2].avatar === 'avatar-2' && '🦁'}
                {players[2].avatar === 'avatar-3' && '🐼'}
                {players[2].avatar === 'avatar-4' && '🐨'}
                {players[2].avatar === 'avatar-5' && '🦖'}
                {players[2].avatar === 'avatar-6' && '🦄'}
              </div>
              <h4 className="font-bold text-xs truncate text-slate-200">{players[2].username}</h4>
              <span className="text-xxs text-slate-400 block">{players[2].country}</span>
              <span className="text-xs font-extrabold text-accent-pink block">
                {sortBy === 'xp' && `${players[2].xp} XP`}
                {sortBy === 'wins' && `${players[2].wins} Wins`}
                {sortBy === 'accuracy' && `${players[2].accuracy}% Acc`}
              </span>
            </motion.div>
          )}
        </div>
      )}

      {/* Leaderboard list */}
      <div className="glass-panel rounded-3xl overflow-hidden border border-white/5">
        {loading ? (
          <div className="py-12 flex justify-center">
            <div className="w-8 h-8 rounded-full border-2 border-purple-500 border-t-transparent animate-spin"></div>
          </div>
        ) : players.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/5 text-slate-400 font-semibold uppercase tracking-wider text-xxs bg-slate-900/40">
                  <th className="p-4 w-16 text-center">Rank</th>
                  <th className="p-4">Competitor</th>
                  <th className="p-4">Country</th>
                  <th className="p-4 text-center">Wins</th>
                  <th className="p-4 text-center">Accuracy</th>
                  <th className="p-4 text-right pr-6">XP Rank</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {players.map((player, idx) => (
                  <tr key={player._id} className="hover:bg-white/5 transition">
                    <td className="p-4 text-center font-bold text-slate-400">
                      {idx + 1 === 1 && '🥇'}
                      {idx + 1 === 2 && '🥈'}
                      {idx + 1 === 3 && '🥉'}
                      {idx + 1 > 3 && idx + 1}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-lg border border-purple-500/10">
                          {player.avatar === 'avatar-1' && '🦊'}
                          {player.avatar === 'avatar-2' && '🦁'}
                          {player.avatar === 'avatar-3' && '🐼'}
                          {player.avatar === 'avatar-4' && '🐨'}
                          {player.avatar === 'avatar-5' && '🦖'}
                          {player.avatar === 'avatar-6' && '🦄'}
                        </div>
                        <span className="font-semibold text-slate-200">{player.username}</span>
                      </div>
                    </td>
                    <td className="p-4 text-slate-400">{player.country}</td>
                    <td className="p-4 text-center font-bold text-emerald-400">{player.wins}</td>
                    <td className="p-4 text-center font-semibold text-purple-400">{player.accuracy}%</td>
                    <td className="p-4 text-right font-extrabold text-slate-100 pr-6">
                      {player.xp} <span className="text-purple-400 font-bold text-xxs">XP</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-slate-500 text-xs flex flex-col items-center justify-center space-y-2">
            <Award className="h-8 w-8 opacity-45" />
            <span>No competitors found matching that criteria.</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
