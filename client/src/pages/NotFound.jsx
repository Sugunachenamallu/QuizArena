import React from 'react';
import { Link } from 'react-router-dom';
import { playClick } from '../utils/soundEffects';
import { HelpCircle, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

const NotFound = () => {
  return (
    <div className="flex-grow flex items-center justify-center py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center space-y-6 max-w-md p-8 rounded-3xl glass-panel relative overflow-hidden"
      >
        <div className="mx-auto w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center animate-bounce">
          <HelpCircle className="h-8 w-8" />
        </div>

        <div className="space-y-2">
          <h2 className="text-3xl font-extrabold font-['Outfit'] text-slate-100">404 - Arena Missing</h2>
          <p className="text-sm text-slate-400">The battle room you are looking for has closed, or the coordinates are incorrect.</p>
        </div>

        <Link
          to="/dashboard"
          onClick={playClick}
          className="inline-flex items-center space-x-1.5 bg-purple-600 hover:bg-purple-500 text-white font-bold px-5 py-2.5 rounded-xl transition text-xs shadow-neon-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Dashboard</span>
        </Link>
      </motion.div>
    </div>
  );
};

export default NotFound;
