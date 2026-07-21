import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useGameSocket } from '../context/SocketContext';
import { playClick } from '../utils/soundEffects';
import api from '../services/api';
import { Zap, Shield, Users, Trophy, ChevronRight, Gamepad2, ArrowRight } from 'lucide-react';

const LandingPage = () => {
  const { user } = useAuth();
  const { onlineCount } = useGameSocket();
  const navigate = useNavigate();
  const [topPlayers, setTopPlayers] = useState([]);

  useEffect(() => {
    const fetchTopPlayers = async () => {
      try {
        const res = await api.get('/leaderboard', { limit: 3 });
        if (res.success) {
          setTopPlayers(res.data);
        }
      } catch (err) {
        console.error('Failed to fetch top players', err);
      }
    };
    fetchTopPlayers();
  }, []);

  const features = [
    {
      title: 'Real-Time Multiplayer',
      description: 'Host or join rooms with unique codes. Compete instantly with 2–20 players using Socket.IO.',
      icon: Users,
      color: 'from-purple-500 to-indigo-500'
    },
    {
      title: 'Dynamic Scoring & Leaderboards',
      description: 'Answer quickly to earn speed bonuses. Watch standings shift instantly with live updates.',
      icon: Zap,
      color: 'from-cyan-500 to-blue-500'
    },
    {
      title: 'Admin Question Builder',
      description: 'Fully featured CRUD panel to manage questions, filter categories, and analyze game metrics.',
      icon: Shield,
      color: 'from-pink-500 to-rose-500'
    }
  ];

  return (
    <div className="flex flex-col space-y-16 py-8">
      {/* Hero Section */}
      <section className="flex flex-col lg:flex-row items-center justify-between gap-12 pt-8">
        <div className="flex-1 space-y-6 text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center space-x-2 bg-purple-600/10 border border-purple-500/20 px-3.5 py-1.5 rounded-full text-purple-300 text-xs font-semibold"
          >
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
            <span>{onlineCount} Player{onlineCount !== 1 ? 's' : ''} Online Now</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight"
          >
            Enter the Ultimate <br />
            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
              Quiz Arena
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-base sm:text-lg text-slate-400 max-w-xl mx-auto lg:mx-0"
          >
            Test your engineering knowledge in real-time. Join lobbies, answer speed-based code snippets, and unlock rare trophies with friends.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4"
          >
            {user ? (
              <Link
                to="/dashboard"
                onClick={playClick}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-semibold px-6 py-3 rounded-2xl shadow-neon-primary transition"
              >
                <Gamepad2 className="h-5 w-5" />
                <span>Go to Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  onClick={playClick}
                  className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-semibold px-6 py-3 rounded-2xl shadow-neon-primary transition"
                >
                  <span>Start Playing Free</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  onClick={playClick}
                  className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 font-semibold px-6 py-3 rounded-2xl transition"
                >
                  <span>Log In</span>
                </Link>
              </>
            )}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="flex-1 w-full max-w-md bg-gradient-to-tr from-purple-500/10 to-cyan-500/5 p-8 rounded-3xl border border-white/5 glass-panel flex flex-col items-center justify-center relative overflow-hidden"
        >
          {/* Animated decorative bubble */}
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-purple-600/20 rounded-full blur-2xl animate-pulse-glow"></div>
          <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-cyan-600/20 rounded-full blur-2xl animate-pulse-glow"></div>

          <Trophy className="h-16 w-16 text-accent-gold filter drop-shadow-neon-primary mb-6 animate-bounce" />
          <h3 className="font-['Outfit'] font-bold text-2xl text-slate-100 mb-2">Multplayer Lobby</h3>
          <p className="text-sm text-slate-400 text-center mb-6 max-w-xs">
            Enter a code to join your friends or create your own room instantly.
          </p>

          <div className="w-full space-y-3">
            <button
              onClick={() => { playClick(); navigate('/login'); }}
              className="w-full py-3 rounded-2xl bg-purple-600 hover:bg-purple-500 font-bold transition flex items-center justify-center space-x-2"
            >
              <span>Create Arena Room</span>
            </button>
            <button
              onClick={() => { playClick(); navigate('/dashboard'); }}
              className="w-full py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 font-bold transition text-slate-300"
            >
              <span>Join with Code</span>
            </button>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-3xl font-extrabold font-['Outfit'] tracking-tight">
            Built For Speed and Fun
          </h2>
          <p className="text-sm text-slate-400">
            A premium full-stack quiz interface designed for engineering students and tech professionals.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="glass-panel p-6 rounded-2xl space-y-4 hover:border-purple-500/30 transition-all duration-300"
              >
                <div className={`p-3 rounded-xl w-fit bg-gradient-to-tr ${feature.color} text-white`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="font-['Outfit'] font-bold text-lg">{feature.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* How it Works */}
      <section className="space-y-8 glass-panel p-8 rounded-3xl border border-white/5">
        <h2 className="text-2xl font-bold font-['Outfit'] text-center">How It Works</h2>
        <div className="grid md:grid-cols-4 gap-6 text-center">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-full bg-purple-600/20 text-purple-400 font-extrabold flex items-center justify-center mx-auto text-lg border border-purple-500/20">1</div>
            <h3 className="font-semibold text-sm font-['Outfit']">Create Account</h3>
            <p className="text-xs text-slate-400">Sign up in seconds to start tracking stats, achievements, and XP ranks.</p>
          </div>
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-full bg-cyan-600/20 text-cyan-400 font-extrabold flex items-center justify-center mx-auto text-lg border border-cyan-500/20">2</div>
            <h3 className="font-semibold text-sm font-['Outfit']">Configure Arena</h3>
            <p className="text-xs text-slate-400">Choose categories like JavaScript or DBMS, pick a difficulty, and generate a lobby code.</p>
          </div>
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-full bg-pink-600/20 text-pink-400 font-extrabold flex items-center justify-center mx-auto text-lg border border-pink-500/20">3</div>
            <h3 className="font-semibold text-sm font-['Outfit']">Battle Real-Time</h3>
            <p className="text-xs text-slate-400">Answer dynamic fill-in-the-blank or code snippet questions under the timer constraints.</p>
          </div>
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-full bg-accent-gold/20 text-accent-gold font-extrabold flex items-center justify-center mx-auto text-lg border border-accent-gold/20">4</div>
            <h3 className="font-semibold text-sm font-['Outfit']">Unlock Rewards</h3>
            <p className="text-xs text-slate-400">Unlock win-streak achievements, accumulate gold coins, and dominate global leaderboards.</p>
          </div>
        </div>
      </section>

      {/* Leaderboard Showcase */}
      {topPlayers.length > 0 && (
        <section className="space-y-6 max-w-xl mx-auto w-full text-center">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold font-['Outfit']">Top Arena Competitors</h2>
            <p className="text-sm text-slate-400">Top scorers globally based on XP.</p>
          </div>

          <div className="glass-panel rounded-2xl divide-y divide-white/5 overflow-hidden">
            {topPlayers.map((player, idx) => (
              <div key={player._id} className="flex items-center justify-between p-4 hover:bg-white/5 transition">
                <div className="flex items-center space-x-3">
                  <span className="font-bold text-slate-400 w-6">#{idx + 1}</span>
                  <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-purple-500/20 text-base">
                    {player.avatar === 'avatar-1' && '🦊'}
                    {player.avatar === 'avatar-2' && '🦁'}
                    {player.avatar === 'avatar-3' && '🐼'}
                    {player.avatar === 'avatar-4' && '🐨'}
                    {player.avatar === 'avatar-5' && '🦖'}
                    {player.avatar === 'avatar-6' && '🦄'}
                  </div>
                  <span className="font-semibold text-sm text-slate-300">{player.username}</span>
                </div>
                <div className="flex items-center space-x-4 text-xs">
                  <span className="text-slate-400">{player.country}</span>
                  <span className="text-purple-400 font-bold">{player.xp} XP</span>
                </div>
              </div>
            ))}
          </div>

          <Link
            to="/leaderboard"
            onClick={playClick}
            className="inline-flex items-center space-x-1.5 text-xs text-cyan-400 hover:text-cyan-300 font-bold transition"
          >
            <span>View Full Leaderboard</span>
            <ChevronRight className="h-3 w-3" />
          </Link>
        </section>
      )}
    </div>
  );
};

export default LandingPage;
