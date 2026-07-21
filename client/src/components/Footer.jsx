import React from 'react';
import { Github, Twitter, Linkedin, Heart } from 'lucide-react';
import { playClick } from '../utils/soundEffects';

const Footer = () => {
  return (
    <footer className="glass-panel border-t border-white/5 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
          <div>
            <div className="flex items-center space-x-2 justify-center md:justify-start">
              <span className="font-['Outfit'] font-extrabold text-lg tracking-wider bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                QUIZVERSE
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 text-center md:text-left">
              The ultimate real-time multiplayer arena for quiz masters.
            </p>
          </div>

          <div className="flex items-center space-x-1.5 text-xs text-slate-400">
            <span>Made with</span>
            <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500 animate-pulse" />
            <span>for engineering developers portfolio.</span>
          </div>

          <div className="flex items-center space-x-4">
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              onClick={playClick}
              className="text-slate-400 hover:text-white transition"
              aria-label="GitHub"
            >
              <Github className="h-5 w-5" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noreferrer"
              onClick={playClick}
              className="text-slate-400 hover:text-white transition"
              aria-label="Twitter"
            >
              <Twitter className="h-5 w-5" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              onClick={playClick}
              className="text-slate-400 hover:text-white transition"
              aria-label="LinkedIn"
            >
              <Linkedin className="h-5 w-5" />
            </a>
          </div>
        </div>

        <div className="border-t border-white/5 mt-6 pt-4 flex flex-col md:flex-row items-center justify-between text-xxs text-slate-500">
          <span>&copy; {new Date().getFullYear()} QuizVerse. All rights reserved.</span>
          <div className="flex space-x-4 mt-2 md:mt-0">
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
