import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toggleSounds, getSoundStatus, playClick } from '../utils/soundEffects';
import { Menu, X, Trophy, User as UserIcon, LogOut, Volume2, VolumeX, Shield, LayoutDashboard, Coins, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(getSoundStatus());

  const handleLogout = () => {
    playClick();
    logout();
    setIsOpen(false);
    navigate('/');
  };

  const handleSoundToggle = () => {
    const status = toggleSounds();
    setSoundOn(status);
    playClick();
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Leaderboard', path: '/leaderboard', icon: Trophy },
    { name: 'Profile', path: '/profile', icon: UserIcon },
  ];

  return (
    <nav className="sticky top-0 z-50 glass-panel border-b border-white/5 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2" onClick={playClick}>
            <motion.div
              whileHover={{ rotate: 15, scale: 1.1 }}
              className="bg-gradient-to-tr from-purple-500 to-cyan-400 p-2 rounded-xl text-white shadow-neon-primary"
            >
              <Trophy className="h-5 w-5" />
            </motion.div>
            <span className="font-['Outfit'] font-extrabold text-xl tracking-wider bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              QUIZVERSE
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-6">
            {user && navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={playClick}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive(link.path)
                      ? 'bg-purple-600/20 text-purple-300 border border-purple-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{link.name}</span>
                </Link>
              );
            })}

            {user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={playClick}
                className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive('/admin')
                    ? 'bg-accent-pink/20 text-pink-300 border border-accent-pink/20'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Shield className="h-4 w-4" />
                <span>Admin Panel</span>
              </Link>
            )}

            {/* Sound Toggle */}
            <button
              onClick={handleSoundToggle}
              className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition"
              title="Toggle Sound Effects"
            >
              {soundOn ? <Volume2 className="h-5 w-5 text-cyan-400" /> : <VolumeX className="h-5 w-5 text-slate-500" />}
            </button>

            {/* Auth section */}
            {user ? (
              <div className="flex items-center space-x-4 pl-4 border-l border-white/10">
                {/* Stats */}
                <div className="flex items-center space-x-3 text-xs">
                  <div className="flex items-center space-x-1 text-accent-gold" title="Coins">
                    <Coins className="h-4 w-4" />
                    <span className="font-bold">{user.coins}</span>
                  </div>
                  <div className="flex items-center space-x-1 text-purple-400" title="XP">
                    <Flame className="h-4 w-4 animate-pulse" />
                    <span className="font-bold">{user.xp} XP</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-purple-500/30 text-lg">
                    {user.avatar === 'avatar-1' && '🦊'}
                    {user.avatar === 'avatar-2' && '🦁'}
                    {user.avatar === 'avatar-3' && '🐼'}
                    {user.avatar === 'avatar-4' && '🐨'}
                    {user.avatar === 'avatar-5' && '🦖'}
                    {user.avatar === 'avatar-6' && '🦄'}
                  </div>
                  <span className="text-sm font-medium text-slate-300">{user.username}</span>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 px-3 py-1.5 rounded-lg text-sm transition"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3 pl-4 border-l border-white/10">
                <Link
                  to="/login"
                  onClick={playClick}
                  className="text-slate-300 hover:text-white px-3 py-2 rounded-lg text-sm font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={playClick}
                  className="bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-neon-primary transition duration-300"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center space-x-2">
            <button
              onClick={handleSoundToggle}
              className="p-2 text-slate-400 hover:text-white rounded-lg transition"
            >
              {soundOn ? <Volume2 className="h-5 w-5 text-cyan-400" /> : <VolumeX className="h-5 w-5 text-slate-500" />}
            </button>
            <button
              onClick={() => { playClick(); setIsOpen(!isOpen); }}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass-panel border-t border-white/5 overflow-hidden"
          >
            <div className="px-2 pt-2 pb-4 space-y-1">
              {user && navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    onClick={() => { playClick(); setIsOpen(false); }}
                    className={`flex items-center space-x-2 px-3 py-2.5 rounded-lg text-base font-medium ${
                      isActive(link.path)
                        ? 'bg-purple-600/20 text-purple-300'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{link.name}</span>
                  </Link>
                );
              })}

              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => { playClick(); setIsOpen(false); }}
                  className="flex items-center space-x-2 px-3 py-2.5 rounded-lg text-base font-medium text-pink-300 hover:bg-white/5"
                >
                  <Shield className="h-5 w-5" />
                  <span>Admin Panel</span>
                </Link>
              )}

              {user ? (
                <div className="pt-4 border-t border-white/10 px-3 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-400">User: {user.username}</span>
                    <div className="flex space-x-4">
                      <span className="text-xs text-accent-gold font-bold flex items-center space-x-1">
                        <Coins className="h-4 w-4" /> <span>{user.coins}</span>
                      </span>
                      <span className="text-xs text-purple-400 font-bold flex items-center space-x-1">
                        <Flame className="h-4 w-4" /> <span>{user.xp} XP</span>
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center space-x-2 bg-rose-600/20 text-rose-300 py-2.5 rounded-xl border border-rose-500/20 text-sm font-semibold transition"
                  >
                    <LogOut className="h-5 w-5" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <div className="pt-4 border-t border-white/10 flex flex-col space-y-2 px-2">
                  <Link
                    to="/login"
                    onClick={() => { playClick(); setIsOpen(false); }}
                    className="w-full text-center py-2.5 rounded-xl text-slate-300 hover:text-white border border-white/10 text-sm font-semibold"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => { playClick(); setIsOpen(false); }}
                    className="w-full text-center bg-gradient-to-r from-purple-600 to-cyan-500 py-2.5 rounded-xl text-white text-sm font-semibold"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
