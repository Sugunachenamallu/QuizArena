import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useGameSocket } from '../context/SocketContext';
import { playClick } from '../utils/soundEffects';
import api from '../services/api';
import { motion } from 'framer-motion';
import { Gamepad2, Settings, Users, ArrowLeft, Loader, Globe } from 'lucide-react';

const CreateRoom = () => {
  const { user } = useAuth();
  const { createRoom, room } = useGameSocket();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') || 'multiplayer';

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [mode, setMode] = useState(initialMode); // solo or multiplayer
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('Medium');
  const [questionCount, setQuestionCount] = useState(10);
  const [maxPlayers, setMaxPlayers] = useState(10);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/quiz/categories');
        if (res.success) {
          setCategories(res.data);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  // Listen to Socket room updates for multiplayer redirections
  useEffect(() => {
    if (room && room.code && mode === 'multiplayer' && submitting) {
      setSubmitting(false);
      navigate(`/lobby/${room.code}`);
    }
  }, [room, mode, navigate, submitting]);

  const handleSubmit = (e) => {
    e.preventDefault();
    playClick();
    setSubmitting(true);

    if (mode === 'solo') {
      // For solo mode, navigate to solo quiz page directly with query params
      navigate(`/quiz/solo?category=${selectedCategory}&difficulty=${selectedDifficulty}&limit=${questionCount}`);
    } else {
      // For multiplayer mode, trigger socket emit
      createRoom({
        category: selectedCategory,
        difficulty: selectedDifficulty,
        questionCount,
        maxPlayers
      });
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
    <div className="max-w-2xl mx-auto w-full py-4 space-y-6">
      <button
        onClick={() => { playClick(); navigate('/dashboard'); }}
        className="flex items-center space-x-1 text-slate-400 hover:text-white transition text-xs font-semibold"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Dashboard</span>
      </button>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-8 rounded-3xl relative overflow-hidden"
      >
        <div className="absolute -top-12 -left-12 w-28 h-28 bg-purple-600/10 rounded-full blur-2xl"></div>

        <div className="space-y-2 mb-8">
          <h2 className="text-2xl font-bold font-['Outfit'] flex items-center space-x-2">
            <Settings className="h-6 w-6 text-purple-400" />
            <span>Configure Arena Session</span>
          </h2>
          <p className="text-xs text-slate-400">Choose your game rules to start playing.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Mode Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 block">Game Mode</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => { playClick(); setMode('multiplayer'); }}
                className={`p-4 rounded-2xl border flex flex-col items-center justify-center space-y-2 transition ${
                  mode === 'multiplayer'
                    ? 'bg-purple-600/20 border-purple-500 text-purple-300 shadow-neon-primary'
                    : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                }`}
              >
                <Users className="h-6 w-6" />
                <span className="font-bold text-sm">Multiplayer</span>
                <span className="text-xxs text-center opacity-80">Host room and invite friends</span>
              </button>

              <button
                type="button"
                onClick={() => { playClick(); setMode('solo'); }}
                className={`p-4 rounded-2xl border flex flex-col items-center justify-center space-y-2 transition ${
                  mode === 'solo'
                    ? 'bg-cyan-600/20 border-cyan-500 text-cyan-300 shadow-neon-secondary'
                    : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                }`}
              >
                <Gamepad2 className="h-6 w-6" />
                <span className="font-bold text-sm">Solo Practice</span>
                <span className="text-xxs text-center opacity-80">Play alone and beat your record</span>
              </button>
            </div>
          </div>

          {/* Category selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 block">Trivia Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full glass-input text-sm"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty and Question count */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 block">Difficulty</label>
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="w-full glass-input text-sm"
              >
                <option value="All">Any Difficulty</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
                <option value="Expert">Expert</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 block">Question Count</label>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                className="w-full glass-input text-sm"
              >
                <option value={5}>5 Questions</option>
                <option value={10}>10 Questions</option>
                <option value={15}>15 Questions</option>
                <option value={20}>20 Questions</option>
              </select>
            </div>
          </div>

          {/* Multiplayer Specific options */}
          {mode === 'multiplayer' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-2"
            >
              <label className="text-xs font-bold text-slate-300 block">Max Players</label>
              <input
                type="number"
                min={2}
                max={20}
                value={maxPlayers}
                onChange={(e) => setMaxPlayers(parseInt(e.target.value))}
                className="w-full glass-input text-sm"
              />
              <span className="text-xxs text-slate-500">Allows 2 to 20 concurrent connections</span>
            </motion.div>
          )}

          {/* Submit block */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 font-bold transition flex items-center justify-center space-x-2 shadow-neon-primary disabled:opacity-50"
          >
            {submitting ? (
              <Loader className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <Gamepad2 className="h-5 w-5" />
                <span>{mode === 'solo' ? 'Launch Solo Quiz' : 'Launch Arena Room'}</span>
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateRoom;
