import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useGameSocket } from '../context/SocketContext';
import { playClick } from '../utils/soundEffects';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, MessageSquare, Send, LogOut, Shield, Play, UserCheck, UserMinus, Sparkles } from 'lucide-react';

const Lobby = () => {
  const { code } = useParams();
  const { user } = useAuth();
  const {
    room,
    isHost,
    messages,
    typingUsers,
    leaveRoom,
    toggleReady,
    sendChatMessage,
    sendTypingStatus,
    startGame
  } = useGameSocket();

  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [localReady, setLocalReady] = useState(false);
  const messagesEndRef = useRef(null);

  // Keyboard typing state
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    // If room is empty or code doesn't match, or they refreshed and room is null, we can try to rejoin or redirect.
    // If room is null, it means they might have reloaded. Let's redirect to dashboard
    if (!room) {
      navigate('/dashboard');
    }
  }, [room, navigate]);

  // Handle redirect when game starts
  useEffect(() => {
    if (room && (room.status === 'countdown' || room.status === 'quiz')) {
      navigate(`/quiz/multiplayer/${room.code}`);
    }
  }, [room, navigate]);

  // Scroll chat to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleCopyCode = () => {
    playClick();
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReadyToggle = () => {
    playClick();
    const newReady = !localReady;
    setLocalReady(newReady);
    toggleReady(code, newReady);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    playClick();
    sendChatMessage(code, chatInput.trim());
    setChatInput('');
    // Stop typing immediately on send
    sendTypingStatus(code, false);
  };

  const handleChatInputChange = (e) => {
    setChatInput(e.target.value);
    
    // Emit typing true
    sendTypingStatus(code, true);

    // Debounce typing status resets
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      sendTypingStatus(code, false);
    }, 2000);
  };

  const handleStartGame = () => {
    playClick();
    startGame(code);
  };

  const handleLeaveRoom = () => {
    playClick();
    leaveRoom(code);
    navigate('/dashboard');
  };

  if (!room) return null;

  const totalPlayers = room.players.length;
  const readyCount = room.players.filter(p => p.ready).length;
  const isStartable = readyCount === totalPlayers; // Everyone must be ready

  // Format typing indicators string
  const typingNames = Object.keys(typingUsers).filter(name => typingUsers[name] && name !== user?.username);

  return (
    <div className="grid lg:grid-cols-3 gap-6 py-4 flex-grow">
      {/* Players List Section */}
      <div className="lg:col-span-2 glass-panel p-6 rounded-3xl flex flex-col justify-between space-y-6">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-white/5 pb-4">
            <div>
              <h2 className="text-xl font-bold font-['Outfit'] flex items-center space-x-2">
                <span>Multiplayer Lobby</span>
                <span className="bg-purple-600/20 text-purple-300 border border-purple-500/20 px-2 py-0.5 rounded text-xxs font-bold uppercase tracking-wider">
                  {room.category}
                </span>
              </h2>
              <p className="text-xs text-slate-400">Settings: {room.questionCount} Questions | {room.difficulty} Difficulty</p>
            </div>

            {/* Room Code Display */}
            <div className="flex items-center space-x-2 bg-slate-900/60 border border-white/10 px-4 py-2 rounded-2xl">
              <span className="text-xxs text-slate-500 uppercase font-semibold">Code:</span>
              <span className="font-mono font-bold text-slate-100 tracking-wider text-sm select-all">{code}</span>
              <button
                onClick={handleCopyCode}
                className="p-1 text-slate-400 hover:text-white transition"
                title="Copy Room Code"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Connected players count */}
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span>Players: {totalPlayers} / {room.maxPlayers}</span>
            <span>Ready: {readyCount} / {totalPlayers}</span>
          </div>

          {/* Players grid */}
          <div className="grid sm:grid-cols-2 gap-4">
            {room.players.map((player) => {
              const isHostPlayer = player.id === room.hostId;
              return (
                <div
                  key={player.socketId}
                  className={`flex items-center justify-between p-4 rounded-2xl border transition ${
                    player.ready
                      ? 'bg-purple-600/5 border-purple-500/30'
                      : 'bg-white/5 border-white/5'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center border border-white/5 text-2xl relative">
                      {player.avatar === 'avatar-1' && '🦊'}
                      {player.avatar === 'avatar-2' && '🦁'}
                      {player.avatar === 'avatar-3' && '🐼'}
                      {player.avatar === 'avatar-4' && '🐨'}
                      {player.avatar === 'avatar-5' && '🦖'}
                      {player.avatar === 'avatar-6' && '🦄'}
                    </div>

                    <div>
                      <span className="font-bold text-xs text-slate-200 block flex items-center gap-1">
                        {player.username}
                        {isHostPlayer && (
                          <Shield className="h-3.5 w-3.5 text-accent-gold fill-accent-gold" title="Room Host" />
                        )}
                      </span>
                      <span className="text-xxs text-slate-500">{isHostPlayer ? 'Lobby Host' : 'Challenger'}</span>
                    </div>
                  </div>

                  <div>
                    {player.ready ? (
                      <span className="flex items-center space-x-1 text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded text-xxs font-bold uppercase tracking-wider">
                        <UserCheck className="h-3.5 w-3.5" />
                        <span>Ready</span>
                      </span>
                    ) : (
                      <span className="flex items-center space-x-1 text-slate-500 bg-slate-500/10 border border-slate-500/20 px-2 py-0.5 rounded text-xxs font-bold uppercase tracking-wider">
                        <UserMinus className="h-3.5 w-3.5" />
                        <span>Waiting</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Lobby Controls */}
        <div className="flex flex-col sm:flex-row gap-4 border-t border-white/5 pt-6">
          <button
            onClick={handleLeaveRoom}
            className="flex items-center justify-center space-x-1.5 bg-rose-600/10 text-rose-300 hover:bg-rose-600/20 border border-rose-500/20 py-3 px-6 rounded-2xl text-sm font-semibold transition"
          >
            <LogOut className="h-4.5 w-4.5" />
            <span>Leave Lobby</span>
          </button>

          {isHost ? (
            <button
              onClick={handleStartGame}
              disabled={!isStartable}
              className="flex-grow flex items-center justify-center space-x-1.5 bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-bold py-3 rounded-2xl shadow-neon-primary disabled:opacity-50 transition"
            >
              <Play className="h-4.5 w-4.5 fill-white" />
              <span>Start Arena Battle</span>
            </button>
          ) : (
            <button
              onClick={handleReadyToggle}
              className={`flex-grow py-3 rounded-2xl font-bold transition ${
                localReady
                  ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-neon-primary'
                  : 'bg-purple-600 hover:bg-purple-500 text-white shadow-neon-primary'
              }`}
            >
              {localReady ? 'Cancel Ready Status' : 'Mark Ready'}
            </button>
          )}
        </div>
      </div>

      {/* Chat Section */}
      <div className="glass-panel rounded-3xl p-6 flex flex-col justify-between h-[500px] lg:h-auto">
        <div className="space-y-4 flex-grow flex flex-col justify-between overflow-hidden">
          <h3 className="font-['Outfit'] font-bold text-base text-slate-100 flex items-center space-x-2 border-b border-white/5 pb-2 shrink-0">
            <MessageSquare className="h-4.5 w-4.5 text-purple-400" />
            <span>Room Chat</span>
          </h3>

          {/* Chat scrolling panel */}
          <div className="flex-grow overflow-y-auto space-y-3 pr-2 py-2 text-xs scrollbar">
            {messages.map((msg, idx) => {
              const isSys = msg.sender === 'System';
              const isMe = msg.sender === user?.username;
              return (
                <div
                  key={idx}
                  className={`flex flex-col ${
                    isSys ? 'items-center text-center' : isMe ? 'items-end' : 'items-start'
                  }`}
                >
                  {isSys ? (
                    <div className="bg-white/5 px-3 py-1 rounded-full text-slate-400 text-xxs border border-white/5 italic">
                      {msg.message}
                    </div>
                  ) : (
                    <div className="space-y-0.5 max-w-[85%]">
                      <span className="text-xxs text-slate-500 block px-1">
                        {isMe ? 'You' : msg.sender}
                      </span>
                      <div
                        className={`p-2.5 rounded-2xl leading-relaxed ${
                          isMe
                            ? 'bg-purple-600 text-white rounded-tr-none'
                            : 'bg-white/5 border border-white/5 text-slate-300 rounded-tl-none'
                        }`}
                      >
                        {msg.message}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Chat input form */}
        <div className="space-y-2 shrink-0 pt-4 border-t border-white/5">
          {/* Typing Indicator */}
          <AnimatePresence>
            {typingNames.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                className="text-xxs text-cyan-400 flex items-center space-x-1 italic"
              >
                <Sparkles className="h-3 w-3 animate-spin" />
                <span>{typingNames.join(', ')} {typingNames.length === 1 ? 'is' : 'are'} typing...</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              placeholder="Send message..."
              value={chatInput}
              onChange={handleChatInputChange}
              className="flex-grow glass-input text-xs"
            />
            <button
              type="submit"
              disabled={!chatInput.trim()}
              className="p-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white transition flex items-center justify-center"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Lobby;
