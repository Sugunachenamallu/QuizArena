import React, { useEffect, useState, useRef } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useGameSocket } from '../context/SocketContext';
import { playClick, playBeep, playSuccess, playFail, playWin } from '../utils/soundEffects';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Timer, ArrowRight, Award, Trophy, Users, BookOpen, AlertCircle, HelpCircle, CheckCircle, XCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

const QuizPage = () => {
  const { code } = useParams(); // For multiplayer
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Game mode check
  const isMultiplayer = !!code;

  // Socket states for multiplayer
  const {
    room,
    currentQuestion: socketQuestion,
    questionNumber: socketQuestionNumber,
    totalQuestions: socketTotalQuestions,
    timeLeft: socketTimeLeft,
    correctAnswerReveal: socketReveal,
    standings: socketStandings,
    gameEnded: socketGameEnded,
    finalRankings,
    submitAnswer,
    leaveRoom,
    playAgain
  } = useGameSocket();

  // Solo mode local states
  const [soloQuestions, setSoloQuestions] = useState([]);
  const [soloIndex, setSoloIndex] = useState(0);
  const [soloTimeLeft, setSoloTimeLeft] = useState(15);
  const [soloScore, setSoloScore] = useState(0);
  const [soloCorrectCount, setSoloCorrectCount] = useState(0);
  const [soloAnswered, setSoloAnswered] = useState(false);
  const [soloSelectedAnswer, setSoloSelectedAnswer] = useState('');
  const [soloReveal, setSoloReveal] = useState(null);
  const [soloGameEnded, setSoloGameEnded] = useState(false);
  const [soloLoading, setSoloLoading] = useState(!isMultiplayer);
  const [savingSoloResult, setSavingSoloResult] = useState(false);
  const [unlockedAchievements, setUnlockedAchievements] = useState([]);

  // Common UI states
  const [selectedOption, setSelectedOption] = useState('');
  const [fillAnswer, setFillAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const timerRef = useRef(null);

  // Time spent tracking
  const startTimeRef = useRef(Date.now());

  // ==========================================
  // SOLO MODE INITS
  // ==========================================
  useEffect(() => {
if (!isMultiplayer) {
const loadSoloQuestions = async () => {
try {
const category = searchParams.get('category') || 'All';
const difficulty = searchParams.get('difficulty') || 'All';
const limit = searchParams.get('limit') || '10';
const res = await api.get('/quiz/questions', {
  params: {
    category,
    difficulty,
    limit
  }
});

const questions = res.data.data || res.data;

if (questions && questions.length > 0) {
  setSoloQuestions(questions);
  setSoloTimeLeft(15);
} else {
  alert('Not enough questions matching selection. Fetching general questions instead.');

  const generalRes = await api.get('/quiz/questions', {
    params: { limit }
  });

  setSoloQuestions(generalRes.data.data || generalRes.data);
}
} catch (err) {
console.error(err);
} finally {
setSoloLoading(false);
}
};

loadSoloQuestions();
}
}, [isMultiplayer, searchParams]);

  // Solo Mode local timer loop
  useEffect(() => {
    if (!isMultiplayer && soloQuestions.length > 0 && !soloGameEnded && !soloAnswered) {
      startTimeRef.current = Date.now();
      setSoloTimeLeft(15);

      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setSoloTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            // Handle timeout
            handleSoloSubmit('', true); // Timeout submit
            return 0;
          }
          if (prev <= 4) {
            playBeep(); // Beep on last 3 seconds
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timerRef.current);
    }
  }, [isMultiplayer, soloQuestions, soloIndex, soloGameEnded, soloAnswered]);

  // Multiplayer sound trigger on timer low
  useEffect(() => {
    if (isMultiplayer && socketTimeLeft > 0 && socketTimeLeft <= 3 && !submitted) {
      playBeep();
    }
  }, [isMultiplayer, socketTimeLeft, submitted]);

  // Reset local inputs when question changes
  useEffect(() => {
    setSelectedOption('');
    setFillAnswer('');
    setSubmitted(false);
    startTimeRef.current = Date.now();
  }, [isMultiplayer ? socketQuestionNumber : soloIndex]);

  // Handle redirect if room disappears
  useEffect(() => {
    if (isMultiplayer && !room) {
      navigate('/dashboard');
    }
  }, [isMultiplayer, room, navigate]);

  // ==========================================
  // ACTIONS - SUBMIT ANSWER
  // ==========================================
  const handleSoloSubmit = async (answerText, isTimeout = false) => {
    if (soloAnswered) return;
    setSoloAnswered(true);

    const q = soloQuestions[soloIndex];
    const timeSpent = Math.min(15, Math.round((Date.now() - startTimeRef.current) / 1000));
    
    // Validate
    const isCorrect = isTimeout ? false : q.correctAnswer.trim().toLowerCase() === answerText?.trim().toLowerCase();

    if (isCorrect) {
      playSuccess();
      setSoloCorrectCount(prev => prev + 1);
      // Scoring: 100 base + speed bonus
      const speedRatio = Math.max(0, (15 - timeSpent) / 15);
      const speedBonus = Math.round(speedRatio * 50);
      setSoloScore(prev => prev + 100 + speedBonus);
    } else {
      playFail();
    }

    setSoloReveal({
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      isCorrect
    });

    // Wait 4 seconds, then proceed
    setTimeout(() => {
      setSoloReveal(null);
      setSoloAnswered(false);
      
      if (soloIndex + 1 < soloQuestions.length) {
        setSoloIndex(prev => prev + 1);
      } else {
        // End of questions
        endSoloGame();
      }
    }, 4500);
  };

  const handleMultiplayerSubmit = (optionValue) => {
    if (submitted) return;
    setSubmitted(true);
    playClick();
    setSelectedOption(optionValue);

    const timeSpent = Math.min(15, Math.round((Date.now() - startTimeRef.current) / 1000));
    submitAnswer(code, socketQuestionNumber - 1, optionValue, timeSpent);
  };

  const handleFillSubmit = (e) => {
    e.preventDefault();
    if (isMultiplayer) {
      if (submitted || !fillAnswer.trim()) return;
      setSubmitted(true);
      playClick();
      submitAnswer(code, socketQuestionNumber - 1, fillAnswer.trim(), Math.round((Date.now() - startTimeRef.current) / 1000));
    } else {
      handleSoloSubmit(fillAnswer.trim());
    }
  };

  // ==========================================
  // GAME END HANDLERS
  // ==========================================
  const endSoloGame = async () => {
    setSoloGameEnded(true);
    playWin();
    confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });

    // Save to database if logged in
    if (user && !user._id.startsWith('guest_')) {
      setSavingSoloResult(true);
      try {
        const category = searchParams.get('category') || 'All';
        const difficulty = searchParams.get('difficulty') || 'All';

        const res = await api.post('/profile/result', {
          mode: 'solo',
          score: soloScore,
          totalQuestions: soloQuestions.length,
          correctAnswers: soloCorrectCount,
          category: category === 'All' ? 'General Knowledge' : category,
          difficulty: difficulty === 'All' ? 'Medium' : difficulty
        });
if (res.data?.success && res.data.unlockedAchievements) {
  setUnlockedAchievements(res.data.unlockedAchievements);
}
       
      } catch (err) {
        console.error('Failed to save solo game result', err);
      } finally {
        setSavingSoloResult(false);
      }
    }
  };

  // Multiplay play again trigger
  const handlePlayAgainMultiplayer = () => {
    playClick();
    playAgain(code);
  };

  const handleExitGame = () => {
    playClick();
    if (isMultiplayer) {
      leaveRoom(code);
    }
    navigate('/dashboard');
  };

  // ==========================================
  // RENDER HELPERS
  // ==========================================
  const activeQuestion = isMultiplayer ? socketQuestion : soloQuestions[soloIndex];
  const activeNumber = isMultiplayer ? socketQuestionNumber : soloIndex + 1;
  const activeTotal = isMultiplayer ? socketTotalQuestions : soloQuestions.length;
  const activeTime = isMultiplayer ? socketTimeLeft : soloTimeLeft;
  const activeReveal = isMultiplayer ? socketReveal : soloReveal;
  const activeEnded = isMultiplayer ? socketGameEnded : soloGameEnded;

  if (soloLoading) {
    return (
      <div className="flex-grow flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-purple-500 border-t-transparent animate-spin"></div>
      </div>
    );
  }

  // If game complete (Results view)
  if (activeEnded) {
    const finalScore = isMultiplayer ? 0 : soloScore;
    const finalCorrect = isMultiplayer ? 0 : soloCorrectCount;
    const finalAccuracy = isMultiplayer 
      ? 0 
      : Math.round((soloCorrectCount / soloQuestions.length) * 100);

    return (
      <div className="max-w-2xl mx-auto w-full py-4 space-y-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-panel p-8 rounded-3xl text-center space-y-6 relative overflow-hidden"
        >
          {/* Confetti decoration */}
          <div className="absolute -top-12 -right-12 w-28 h-28 bg-purple-600/10 rounded-full blur-2xl"></div>

          <div className="mx-auto w-16 h-16 rounded-2xl bg-accent-gold/20 text-accent-gold flex items-center justify-center animate-bounce">
            <Trophy className="h-8 w-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl font-bold font-['Outfit'] bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              {isMultiplayer ? 'Arena Match Complete!' : 'Solo Session Finished!'}
            </h2>
            <p className="text-sm text-slate-400">Here is your performance breakdown</p>
          </div>

          {/* Stats blocks */}
          {isMultiplayer ? (
            // Multiplayer Standings
            <div className="space-y-4 max-w-md mx-auto">
              <h3 className="font-semibold text-sm text-slate-300">Final Lobbies Standing</h3>
              <div className="divide-y divide-white/5 bg-slate-950/40 rounded-2xl border border-white/5 overflow-hidden">
                {finalRankings.map((player) => (
                  <div key={player.id} className="flex items-center justify-between p-4 text-sm">
                    <div className="flex items-center space-x-3">
                      <span className="font-bold text-slate-400 w-6">#{player.placement}</span>
                      <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-lg">
                        {player.avatar === 'avatar-1' && '🦊'}
                        {player.avatar === 'avatar-2' && '🦁'}
                        {player.avatar === 'avatar-3' && '🐼'}
                        {player.avatar === 'avatar-4' && '🐨'}
                        {player.avatar === 'avatar-5' && '🦖'}
                        {player.avatar === 'avatar-6' && '🦄'}
                      </div>
                      <span className="font-semibold text-slate-200">{player.username}</span>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className="text-slate-400 text-xs">{player.correctAnswers} Correct</span>
                      <span className="font-bold text-purple-400">{player.score} pts</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            // Solo performance stats
            <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
              <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                <span className="text-xxs text-slate-400 block uppercase mb-1">Score</span>
                <span className="font-['Outfit'] text-2xl font-bold text-slate-200">{finalScore}</span>
              </div>
              <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                <span className="text-xxs text-slate-400 block uppercase mb-1">Accuracy</span>
                <span className="font-['Outfit'] text-2xl font-bold text-purple-400">{finalAccuracy}%</span>
              </div>
              <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                <span className="text-xxs text-slate-400 block uppercase mb-1">Correct</span>
                <span className="font-['Outfit'] text-2xl font-bold text-emerald-400">
                  {finalCorrect} / {activeTotal}
                </span>
              </div>
            </div>
          )}

          {/* Unlocked Achievements list */}
          {!isMultiplayer && unlockedAchievements.length > 0 && (
            <div className="space-y-2 max-w-md mx-auto">
              <h4 className="text-xs font-bold text-accent-gold flex items-center justify-center gap-1">
                <Award className="h-4 w-4" /> Achievements Unlocked!
              </h4>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {unlockedAchievements.map((badge) => (
                  <span key={badge} className="px-3 py-1 rounded-full bg-accent-gold/15 text-accent-gold border border-accent-gold/20 text-xxs font-bold">
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex justify-center gap-4 pt-4 border-t border-white/5">
            <button
              onClick={handleExitGame}
              className="px-6 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold transition text-slate-300"
            >
              Exit Arena
            </button>
            {isMultiplayer && room.hostSocketId === room.players.find(p => p.id === user?._id)?.socketId && (
              <button
                onClick={handlePlayAgainMultiplayer}
                className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-neon-primary transition"
              >
                Play Again (Host)
              </button>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  if (!activeQuestion) return null;

  // Render question inputs based on type
  const renderQuestionOptions = () => {
    const isAnswerRevealed = !!activeReveal;
    const isSubmitted = isMultiplayer ? submitted : soloAnswered;

    switch (activeQuestion.questionType) {
      case 'multiple-choice':
      case 'true-false':
      case 'image':
        return (
          <div className="grid sm:grid-cols-2 gap-4">
            {activeQuestion.options.map((option) => {
              const isCorrectOpt = activeReveal?.correctAnswer === option;
              const isSelectedOpt = isMultiplayer 
                ? selectedOption === option 
                : soloSelectedAnswer === option;

              let btnStyle = 'bg-white/5 border-white/5 hover:bg-white/10 text-slate-300';
              if (isAnswerRevealed) {
                if (isCorrectOpt) {
                  btnStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-neon-secondary';
                } else if (isSelectedOpt) {
                  btnStyle = 'bg-rose-500/20 border-rose-500 text-rose-300';
                } else {
                  btnStyle = 'bg-white/5 border-white/5 text-slate-500 opacity-60';
                }
              } else if (isSelectedOpt) {
                btnStyle = 'bg-purple-600/20 border-purple-500 text-purple-300 shadow-neon-primary';
              }

              return (
                <button
                  key={option}
                  disabled={isSubmitted || isAnswerRevealed}
                  onClick={() => {
                    if (isMultiplayer) {
                      handleMultiplayerSubmit(option);
                    } else {
                      setSoloSelectedAnswer(option);
                      handleSoloSubmit(option);
                    }
                  }}
                  className={`p-4 rounded-2xl border text-sm font-semibold text-left transition flex items-center justify-between ${btnStyle}`}
                >
                  <span>{option}</span>
                  {isAnswerRevealed && isCorrectOpt && <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0 ml-2" />}
                  {isAnswerRevealed && isSelectedOpt && !isCorrectOpt && <XCircle className="h-5 w-5 text-rose-400 shrink-0 ml-2" />}
                </button>
              );
            })}
          </div>
        );

      case 'fill-in-blank':
        return (
          <form onSubmit={handleFillSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="Type your answer here..."
              value={fillAnswer}
              onChange={(e) => setFillAnswer(e.target.value)}
              disabled={isSubmitted || isAnswerRevealed}
              className="w-full text-center py-3.5 rounded-2xl glass-input text-base uppercase font-mono tracking-wider"
            />
            {!isSubmitted && !isAnswerRevealed && (
              <button
                type="submit"
                disabled={!fillAnswer.trim()}
                className="w-full py-3 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition disabled:opacity-50"
              >
                Submit Answer
              </button>
            )}
          </form>
        );

      case 'code-output':
        return (
          <div className="space-y-6">
            {/* Show compiler snippet */}
            {activeQuestion.codeSnippet && (
              <div className="bg-slate-950/80 border border-white/5 rounded-2xl p-4 font-mono text-xs text-emerald-400 overflow-x-auto shadow-inner leading-relaxed">
                <pre>{activeQuestion.codeSnippet}</pre>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              {activeQuestion.options.map((option) => {
                const isCorrectOpt = activeReveal?.correctAnswer === option;
                const isSelectedOpt = isMultiplayer 
                  ? selectedOption === option 
                  : soloSelectedAnswer === option;

                let btnStyle = 'bg-white/5 border-white/5 hover:bg-white/10 text-slate-300';
                if (isAnswerRevealed) {
                  if (isCorrectOpt) {
                    btnStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-300';
                  } else if (isSelectedOpt) {
                    btnStyle = 'bg-rose-500/20 border-rose-500 text-rose-300';
                  } else {
                    btnStyle = 'bg-white/5 border-white/5 text-slate-500 opacity-60';
                  }
                } else if (isSelectedOpt) {
                  btnStyle = 'bg-purple-600/20 border-purple-500 text-purple-300';
                }

                return (
                  <button
                    key={option}
                    disabled={isSubmitted || isAnswerRevealed}
                    onClick={() => {
                      if (isMultiplayer) {
                        handleMultiplayerSubmit(option);
                      } else {
                        setSoloSelectedAnswer(option);
                        handleSoloSubmit(option);
                      }
                    }}
                    className={`p-4 rounded-2xl border text-sm font-semibold text-left transition flex items-center justify-between ${btnStyle}`}
                  >
                    <span>{option}</span>
                    {isAnswerRevealed && isCorrectOpt && <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0 ml-2" />}
                    {isAnswerRevealed && isSelectedOpt && !isCorrectOpt && <XCircle className="h-5 w-5 text-rose-400 shrink-0 ml-2" />}
                  </button>
                );
              })}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const progressPercent = Math.round((activeNumber / activeTotal) * 100);

  return (
    <div className="grid lg:grid-cols-3 gap-6 py-4 flex-grow items-start">
      {/* Quiz Panel */}
      <div className="lg:col-span-2 space-y-6">
        {/* Header timer and progress */}
        <div className="glass-panel p-6 rounded-3xl flex items-center justify-between gap-4">
          <div className="flex-grow space-y-2">
            <div className="flex justify-between items-center text-xs text-slate-400">
              <span className="font-semibold uppercase tracking-wider text-purple-400">Question {activeNumber} of {activeTotal}</span>
              <span>{progressPercent}% Complete</span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-purple-500 to-cyan-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>

          {/* Time Counter */}
          <div className={`w-14 h-14 rounded-2xl flex flex-col justify-center items-center shrink-0 border transition ${
            activeTime <= 4 
              ? 'bg-rose-500/20 border-rose-500 text-rose-400 animate-pulse' 
              : 'bg-white/5 border-white/10 text-cyan-400'
          }`}>
            <Timer className="h-4.5 w-4.5" />
            <span className="font-mono font-extrabold text-sm">{activeTime}s</span>
          </div>
        </div>

        {/* Question Panel */}
        <motion.div
          key={activeNumber}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6 relative"
        >
          {/* Image display if image type */}
          {activeQuestion.questionType === 'image' && activeQuestion.imageUrl && (
            <div className="w-full max-h-56 h-48 rounded-2xl overflow-hidden border border-white/5 flex items-center justify-center bg-slate-950/60 shadow-inner">
              <img
                src={activeQuestion.imageUrl}
                alt="Question visual reference"
                className="object-contain w-full h-full p-2"
              />
            </div>
          )}

          <h3 className="font-['Outfit'] font-bold text-lg sm:text-xl text-slate-100 leading-snug">
            {activeQuestion.questionText}
          </h3>

          {/* Rendering Options */}
          {renderQuestionOptions()}
        </motion.div>

        {/* Explanation Overlay */}
        <AnimatePresence>
          {activeReveal && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className={`p-5 rounded-3xl border flex items-start space-x-3.5 ${
                activeReveal.isCorrect || isMultiplayer 
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' 
                  : 'bg-rose-500/10 border-rose-500/20 text-rose-300'
              }`}
            >
              {!isMultiplayer && (
                <div className="shrink-0 pt-0.5">
                  {activeReveal.isCorrect ? (
                    <CheckCircle className="h-6 w-6 text-emerald-400" />
                  ) : (
                    <XCircle className="h-6 w-6 text-rose-400" />
                  )}
                </div>
              )}
              <div className="space-y-1 text-xs">
                <h4 className="font-bold uppercase tracking-wider text-xxs opacity-90">
                  {isMultiplayer ? 'Answer Revealed' : activeReveal.isCorrect ? 'Correct Answer!' : 'Incorrect Answer'}
                </h4>
                <p className="font-semibold">Correct: <span className="underline">{activeReveal.correctAnswer}</span></p>
                {activeReveal.explanation && (
                  <p className="text-slate-400 mt-1 italic">{activeReveal.explanation}</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Standings/Leaderboard Side Panel (Multiplayer) or Stats Panel (Solo) */}
      <div className="glass-panel p-6 rounded-3xl space-y-4">
        {isMultiplayer ? (
          <>
            <h3 className="font-['Outfit'] font-bold text-base text-slate-100 flex items-center space-x-2 border-b border-white/5 pb-2">
              <Users className="h-4.5 w-4.5 text-purple-400" />
              <span>Lobbies Live Standings</span>
            </h3>

            <div className="space-y-3">
              {socketStandings.length > 0 ? (
                socketStandings.map((player, idx) => (
                  <div key={player.username} className="flex items-center justify-between text-xs p-2.5 bg-white/5 rounded-xl border border-white/5">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-500 w-4">#{idx + 1}</span>
                      <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-sm">
                        {player.avatar === 'avatar-1' && '🦊'}
                        {player.avatar === 'avatar-2' && '🦁'}
                        {player.avatar === 'avatar-3' && '🐼'}
                        {player.avatar === 'avatar-4' && '🐨'}
                        {player.avatar === 'avatar-5' && '🦖'}
                        {player.avatar === 'avatar-6' && '🦄'}
                      </div>
                      <span className="font-semibold text-slate-300 truncate max-w-[80px]">{player.username}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      {player.answered ? (
                        <span className="text-xxs px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold uppercase">Done</span>
                      ) : (
                        <span className="text-xxs px-1.5 py-0.5 rounded bg-slate-800 text-slate-500 border border-white/5 font-bold uppercase">Think</span>
                      )}
                      <span className="font-bold text-purple-400">{player.score}</span>
                    </div>
                  </div>
                ))
              ) : (
                // Fallback using room players
                room.players.map((player, idx) => (
                  <div key={player.id} className="flex items-center justify-between text-xs p-2.5 bg-white/5 rounded-xl border border-white/5">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-500 w-4">#{idx + 1}</span>
                      <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-sm">
                        {player.avatar === 'avatar-1' && '🦊'}
                        {player.avatar === 'avatar-2' && '🦁'}
                        {player.avatar === 'avatar-3' && '🐼'}
                        {player.avatar === 'avatar-4' && '🐨'}
                        {player.avatar === 'avatar-5' && '🦖'}
                        {player.avatar === 'avatar-6' && '🦄'}
                      </div>
                      <span className="font-semibold text-slate-300">{player.username}</span>
                    </div>
                    <span className="font-bold text-purple-400">{player.score}</span>
                  </div>
                ))
              )}
            </div>
          </>
        ) : (
          <>
            <h3 className="font-['Outfit'] font-bold text-base text-slate-100 flex items-center space-x-2 border-b border-white/5 pb-2">
              <BookOpen className="h-4.5 w-4.5 text-cyan-400" />
              <span>Solo Stats</span>
            </h3>

            <div className="grid grid-cols-2 gap-3 text-center text-xs">
              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <span className="text-slate-400 text-xxs block">Current Score</span>
                <span className="font-bold text-lg text-slate-200 mt-1 block">{soloScore}</span>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <span className="text-slate-400 text-xxs block">Correct Answers</span>
                <span className="font-bold text-lg text-emerald-400 mt-1 block">{soloCorrectCount}</span>
              </div>
            </div>

            <button
              onClick={handleExitGame}
              className="w-full mt-4 py-2.5 bg-rose-600/10 border border-rose-500/20 hover:bg-rose-600/20 rounded-xl text-rose-300 font-semibold transition text-xs"
            >
              Exit Practice Round
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default QuizPage;
