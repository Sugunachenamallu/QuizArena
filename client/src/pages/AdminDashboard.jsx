import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { playClick } from '../utils/soundEffects';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Users, Database, Play, BarChart3, Plus, Edit, Trash2, Search, ArrowLeft, X, Check, HelpCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('stats'); // stats, users, questions

  // Stats States
  const [stats, setStats] = useState(null);
  
  // Users States
  const [users, setUsers] = useState([]);
  const [usersPage, setUsersPage] = useState(1);
  const [usersTotalPages, setUsersTotalPages] = useState(1);
  const [usersSearch, setUsersSearch] = useState('');

  // Questions States
  const [questions, setQuestions] = useState([]);
  const [questionsPage, setQuestionsPage] = useState(1);
  const [questionsTotalPages, setQuestionsTotalPages] = useState(1);
  const [questionsSearch, setQuestionsSearch] = useState('');
  const [questionsCategory, setQuestionsCategory] = useState('All');
  const [questionsDifficulty, setQuestionsDifficulty] = useState('All');

  // Loading triggers
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingQuestions, setLoadingQuestions] = useState(true);

  // Modal Dialogs
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);

  // React Hook Form for Question Edit/Add
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: {
      category: 'JavaScript',
      difficulty: 'Medium',
      questionType: 'multiple-choice',
      questionText: '',
      codeSnippet: '',
      imageUrl: '',
      options: ['', '', '', ''],
      correctAnswer: '',
      explanation: ''
    }
  });

  const questionTypeWatch = watch('questionType');

  // ==========================================
  // API LOADERS
  // ==========================================
  const loadStats = async () => {
    setLoadingStats(true);
    try {
      const res = await api.get('/leaderboard/admin/stats');
      if (res.success) setStats(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingStats(false);
    }
  };

  const loadUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await api.get('/leaderboard/admin/users', {
        page: usersPage,
        search: usersSearch,
        limit: 10
      });
      if (res.success) {
        setUsers(res.data);
        setUsersTotalPages(res.pages || 1);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingUsers(false);
    }
  };

  const loadQuestions = async () => {
    setLoadingQuestions(true);
    try {
      const res = await api.get('/quiz/admin/questions', {
        page: questionsPage,
        search: questionsSearch,
        category: questionsCategory,
        difficulty: questionsDifficulty,
        limit: 10
      });
      if (res.success) {
        setQuestions(res.data);
        setQuestionsTotalPages(res.pages || 1);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingQuestions(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  useEffect(() => {
    if (activeTab === 'users') loadUsers();
  }, [activeTab, usersPage, usersSearch]);

  useEffect(() => {
    if (activeTab === 'questions') loadQuestions();
  }, [activeTab, questionsPage, questionsSearch, questionsCategory, questionsDifficulty]);

  // ==========================================
  // ACTIONS - USERS CRUD
  // ==========================================
  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user and their match records?')) return;
    playClick();
    try {
      const res = await api.delete(`/leaderboard/admin/users/${userId}`);
      if (res.success) {
        alert(res.message);
        loadUsers();
        loadStats();
      }
    } catch (e) {
      alert(e.message);
    }
  };

  // ==========================================
  // ACTIONS - QUESTIONS CRUD
  // ==========================================
  const handleOpenAddQuestionModal = () => {
    playClick();
    setEditingQuestion(null);
    reset({
      category: 'JavaScript',
      difficulty: 'Medium',
      questionType: 'multiple-choice',
      questionText: '',
      codeSnippet: '',
      imageUrl: '',
      options: ['', '', '', ''],
      correctAnswer: '',
      explanation: ''
    });
    setShowQuestionModal(true);
  };

  const handleOpenEditQuestionModal = (q) => {
    playClick();
    setEditingQuestion(q);
    reset({
      category: q.category,
      difficulty: q.difficulty,
      questionType: q.questionType,
      questionText: q.questionText,
      codeSnippet: q.codeSnippet,
      imageUrl: q.imageUrl,
      options: q.options || ['', '', '', ''],
      correctAnswer: q.correctAnswer,
      explanation: q.explanation
    });
    setShowQuestionModal(true);
  };

  const handleSaveQuestion = async (data) => {
    playClick();
    try {
      let res;
      // Filter out empty options if they are not needed (e.g. fill in blank doesn't need options)
      const payload = { ...data };
      if (payload.questionType === 'true-false') {
        payload.options = ['True', 'False'];
      } else if (payload.questionType === 'fill-in-blank') {
        payload.options = [];
      } else {
        payload.options = payload.options.filter(o => o.trim() !== '');
      }

      if (editingQuestion) {
        res = await api.put(`/quiz/questions/${editingQuestion._id}`, payload);
      } else {
        res = await api.post('/quiz/questions', payload);
      }

      if (res.success) {
        setShowQuestionModal(false);
        loadQuestions();
        loadStats();
      }
    } catch (e) {
      alert(e.message);
    }
  };

  const handleDeleteQuestion = async (qId) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;
    playClick();
    try {
      const res = await api.delete(`/quiz/questions/${qId}`);
      if (res.success) {
        loadQuestions();
        loadStats();
      }
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div className="space-y-6 py-4 w-full max-w-6xl mx-auto">
      <button
        onClick={() => { playClick(); navigate('/dashboard'); }}
        className="flex items-center space-x-1 text-slate-400 hover:text-white transition text-xs font-semibold"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Dashboard</span>
      </button>

      {/* Header title */}
      <div className="flex items-center space-x-2">
        <div className="bg-rose-500/20 text-rose-400 p-2.5 rounded-xl border border-rose-500/20">
          <Shield className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-2xl font-bold font-['Outfit']">Admin Panel Control Center</h2>
          <p className="text-xs text-slate-400">View user bases, construct questions, and track app statistics.</p>
        </div>
      </div>

      {/* Primary tabs */}
      <div className="flex bg-slate-900/60 p-1 rounded-2xl border border-white/5 w-fit">
        <button
          onClick={() => { playClick(); setActiveTab('stats'); }}
          className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition uppercase ${
            activeTab === 'stats' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          <span>Analytics</span>
        </button>
        <button
          onClick={() => { playClick(); setActiveTab('users'); }}
          className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition uppercase ${
            activeTab === 'users' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users className="h-4 w-4" />
          <span>User Profiles</span>
        </button>
        <button
          onClick={() => { playClick(); setActiveTab('questions'); }}
          className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition uppercase ${
            activeTab === 'questions' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Database className="h-4 w-4" />
          <span>Questions Bank</span>
        </button>
      </div>

      {/* TAB CONTENTS */}
      <AnimatePresence mode="wait">
        {activeTab === 'stats' && (
          <motion.div
            key="stats"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {loadingStats ? (
              <div className="py-12 flex justify-center"><div className="w-8 h-8 rounded-full border-2 border-purple-500 border-t-transparent animate-spin"></div></div>
            ) : (
              <>
                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="glass-panel p-5 rounded-2xl border border-white/5">
                    <span className="text-slate-400 text-xxs block uppercase">Total Competitors</span>
                    <span className="font-['Outfit'] text-2xl font-bold text-slate-100 mt-1 block">{stats?.totalUsers}</span>
                  </div>
                  <div className="glass-panel p-5 rounded-2xl border border-white/5">
                    <span className="text-slate-400 text-xxs block uppercase">Total Questions</span>
                    <span className="font-['Outfit'] text-2xl font-bold text-purple-400 mt-1 block">{stats?.totalQuestions}</span>
                  </div>
                  <div className="glass-panel p-5 rounded-2xl border border-white/5">
                    <span className="text-slate-400 text-xxs block uppercase">Active Categories</span>
                    <span className="font-['Outfit'] text-2xl font-bold text-cyan-400 mt-1 block">{stats?.totalCategories}</span>
                  </div>
                  <div className="glass-panel p-5 rounded-2xl border border-white/5">
                    <span className="text-slate-400 text-xxs block uppercase">Games Completed</span>
                    <span className="font-['Outfit'] text-2xl font-bold text-accent-pink mt-1 block">{stats?.totalGames}</span>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {/* Category counts breakdown */}
                  <div className="glass-panel p-6 rounded-3xl space-y-4">
                    <h3 className="font-['Outfit'] font-bold text-sm text-slate-300 uppercase tracking-wider">Category Breakdown</h3>
                    <div className="space-y-3">
                      {stats?.categoryBreakdown.map((cat) => (
                        <div key={cat._id} className="space-y-1">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-semibold text-slate-300">{cat._id || 'Unassigned'}</span>
                            <span className="text-slate-400">{cat.count} Questions</span>
                          </div>
                          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-purple-500 h-full rounded-full"
                              style={{ width: `${Math.min(100, (cat.count / (stats?.totalQuestions || 1)) * 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Mode details breakdown */}
                  <div className="glass-panel p-6 rounded-3xl space-y-4">
                    <h3 className="font-['Outfit'] font-bold text-sm text-slate-300 uppercase tracking-wider">Gameplay Modes Breakdown</h3>
                    <div className="space-y-4">
                      {stats?.modeBreakdown.map((mode) => (
                        <div key={mode._id} className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold text-slate-200 capitalize">{mode._id} Mode</span>
                            <p className="text-xxs text-slate-500 mt-0.5">Sessions logged in DB</p>
                          </div>
                          <span className="font-extrabold text-cyan-400 text-lg">{mode.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}

        {activeTab === 'users' && (
          <motion.div
            key="users"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Search filter row */}
            <div className="glass-panel p-4 rounded-2xl flex items-center justify-between gap-4">
              <div className="relative w-full max-w-md">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search username or email..."
                  value={usersSearch}
                  onChange={(e) => { setUsersSearch(e.target.value); setUsersPage(1); }}
                  className="w-full pl-9 pr-4 py-2 bg-slate-900/60 border border-white/10 rounded-xl text-xs focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            {/* Users listing */}
            <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
              {loadingUsers ? (
                <div className="py-12 flex justify-center"><div className="w-8 h-8 rounded-full border-2 border-purple-500 border-t-transparent animate-spin"></div></div>
              ) : users.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-white/5 text-slate-400 uppercase text-xxs font-bold bg-slate-900/40">
                        <th className="p-3">Username</th>
                        <th className="p-3">Email</th>
                        <th className="p-3">Role</th>
                        <th className="p-3 text-center">XP</th>
                        <th className="p-3 text-center">Coins</th>
                        <th className="p-3 text-center">Games</th>
                        <th className="p-3 text-right pr-6">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-slate-300">
                      {users.map((item) => (
                        <tr key={item._id} className="hover:bg-white/5 transition">
                          <td className="p-3 font-semibold text-slate-200">{item.username}</td>
                          <td className="p-3 text-slate-400">{item.email}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-xxs uppercase font-semibold ${
                              item.role === 'admin' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/20' : 'bg-slate-800 text-slate-400'
                            }`}>
                              {item.role}
                            </span>
                          </td>
                          <td className="p-3 text-center font-bold">{item.xp}</td>
                          <td className="p-3 text-center font-bold text-accent-gold">{item.coins}</td>
                          <td className="p-3 text-center">{item.gamesPlayed}</td>
                          <td className="p-3 text-right pr-6">
                            {item.role !== 'admin' && (
                              <button
                                onClick={() => handleDeleteUser(item._id)}
                                className="p-1.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500 hover:text-white rounded-lg transition"
                                title="Delete User Account"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-12 text-center text-slate-500 text-xs">No users found.</div>
              )}
            </div>

            {/* Pagination Controls */}
            {usersTotalPages > 1 && (
              <div className="flex justify-center items-center space-x-2 pt-2">
                <button
                  disabled={usersPage === 1}
                  onClick={() => setUsersPage(prev => Math.max(1, prev - 1))}
                  className="px-3 py-1.5 bg-white/5 border border-white/5 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition disabled:opacity-50"
                >
                  Prev
                </button>
                <span className="text-xs text-slate-400">Page {usersPage} of {usersTotalPages}</span>
                <button
                  disabled={usersPage === usersTotalPages}
                  onClick={() => setUsersPage(prev => Math.min(usersTotalPages, prev + 1))}
                  className="px-3 py-1.5 bg-white/5 border border-white/5 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'questions' && (
          <motion.div
            key="questions"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Search and filters */}
            <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search question text..."
                  value={questionsSearch}
                  onChange={(e) => { setQuestionsSearch(e.target.value); setQuestionsPage(1); }}
                  className="w-full pl-9 pr-4 py-2 bg-slate-900/60 border border-white/10 rounded-xl text-xs focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex gap-3 w-full md:w-auto">
                <select
                  value={questionsCategory}
                  onChange={(e) => { setQuestionsCategory(e.target.value); setQuestionsPage(1); }}
                  className="bg-slate-900/60 border border-white/10 rounded-xl text-xs px-3 py-2 text-slate-300 focus:outline-none"
                >
                  <option value="All">All Categories</option>
                  <option value="JavaScript">JavaScript</option>
                  <option value="Python">Python</option>
                  <option value="Java">Java</option>
                  <option value="DBMS">DBMS</option>
                  <option value="SQL">SQL</option>
                  <option value="Operating Systems">Operating Systems</option>
                  <option value="Computer Networks">Computer Networks</option>
                  <option value="General Knowledge">General Knowledge</option>
                </select>

                <select
                  value={questionsDifficulty}
                  onChange={(e) => { setQuestionsDifficulty(e.target.value); setQuestionsPage(1); }}
                  className="bg-slate-900/60 border border-white/10 rounded-xl text-xs px-3 py-2 text-slate-300 focus:outline-none"
                >
                  <option value="All">All Difficulty</option>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                  <option value="Expert">Expert</option>
                </select>

                <button
                  onClick={handleOpenAddQuestionModal}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-xl text-xs font-bold text-white transition flex items-center gap-1 shadow-neon-primary shrink-0"
                >
                  <Plus className="h-4 w-4" /> Add Question
                </button>
              </div>
            </div>

            {/* Questions listing */}
            <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
              {loadingQuestions ? (
                <div className="py-12 flex justify-center"><div className="w-8 h-8 rounded-full border-2 border-purple-500 border-t-transparent animate-spin"></div></div>
              ) : questions.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-white/5 text-slate-400 uppercase text-xxs font-bold bg-slate-900/40">
                        <th className="p-3">Category</th>
                        <th className="p-3">Difficulty</th>
                        <th className="p-3">Type</th>
                        <th className="p-3">Question Text</th>
                        <th className="p-3 text-right pr-6">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-slate-300">
                      {questions.map((q) => (
                        <tr key={q._id} className="hover:bg-white/5 transition">
                          <td className="p-3 font-semibold text-slate-200">{q.category}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-xxs font-semibold uppercase ${
                              q.difficulty === 'Easy' && 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10'
                            } ${
                              q.difficulty === 'Medium' && 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/10'
                            } ${
                              q.difficulty === 'Hard' && 'bg-purple-500/10 text-purple-400 border border-purple-500/10'
                            } ${
                              q.difficulty === 'Expert' && 'bg-rose-500/10 text-rose-400 border border-rose-500/10'
                            }`}>
                              {q.difficulty}
                            </span>
                          </td>
                          <td className="p-3 text-xxs capitalize text-slate-400">{q.questionType}</td>
                          <td className="p-3 max-w-xs truncate text-slate-300">{q.questionText}</td>
                          <td className="p-3 text-right pr-6 flex justify-end gap-2">
                            <button
                              onClick={() => handleOpenEditQuestionModal(q)}
                              className="p-1.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 hover:bg-purple-500 hover:text-white rounded-lg transition"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteQuestion(q._id)}
                              className="p-1.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500 hover:text-white rounded-lg transition"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-12 text-center text-slate-500 text-xs">No questions found.</div>
              )}
            </div>

            {/* Pagination Controls */}
            {questionsTotalPages > 1 && (
              <div className="flex justify-center items-center space-x-2 pt-2">
                <button
                  disabled={questionsPage === 1}
                  onClick={() => setQuestionsPage(prev => Math.max(1, prev - 1))}
                  className="px-3 py-1.5 bg-white/5 border border-white/5 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition disabled:opacity-50"
                >
                  Prev
                </button>
                <span className="text-xs text-slate-400">Page {questionsPage} of {questionsTotalPages}</span>
                <button
                  disabled={questionsPage === questionsTotalPages}
                  onClick={() => setQuestionsPage(prev => Math.min(questionsTotalPages, prev + 1))}
                  className="px-3 py-1.5 bg-white/5 border border-white/5 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* QUESTION CREATE/EDIT MODAL DIALOG */}
      <AnimatePresence>
        {showQuestionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-[#0d0f15] border border-white/10 p-6 sm:p-8 rounded-3xl w-full max-w-lg shadow-glass overflow-y-auto max-h-[90vh]"
            >
              <button
                onClick={() => setShowQuestionModal(false)}
                className="absolute right-5 top-5 p-1 bg-white/5 border border-white/5 rounded-lg text-slate-400 hover:text-white transition"
              >
                <X className="h-4 w-4" />
              </button>

              <h3 className="font-['Outfit'] font-bold text-lg text-slate-100 flex items-center gap-2 mb-6 border-b border-white/5 pb-2">
                <HelpCircle className="h-5 w-5 text-purple-400" />
                <span>{editingQuestion ? 'Edit Question Entry' : 'Create New Question'}</span>
              </h3>

              <form onSubmit={handleSubmit(handleSaveQuestion)} className="space-y-4 text-xs">
                {/* Category & Difficulty */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-slate-400 font-semibold block">Category</label>
                    <select
                      className="w-full glass-input text-xs"
                      {...register('category')}
                    >
                      <option value="JavaScript">JavaScript</option>
                      <option value="Python">Python</option>
                      <option value="Java">Java</option>
                      <option value="DBMS">DBMS</option>
                      <option value="SQL">SQL</option>
                      <option value="Operating Systems">Operating Systems</option>
                      <option value="Computer Networks">Computer Networks</option>
                      <option value="General Knowledge">General Knowledge</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400 font-semibold block">Difficulty</label>
                    <select
                      className="w-full glass-input text-xs"
                      {...register('difficulty')}
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                      <option value="Expert">Expert</option>
                    </select>
                  </div>
                </div>

                {/* Type */}
                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold block">Question Format Type</label>
                  <select
                    className="w-full glass-input text-xs"
                    {...register('questionType')}
                  >
                    <option value="multiple-choice">Multiple Choice</option>
                    <option value="true-false">True / False</option>
                    <option value="fill-in-blank">Fill in the Blank</option>
                    <option value="image">Image Question</option>
                    <option value="code-output">Code Output Question</option>
                  </select>
                </div>

                {/* Question Text */}
                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold block">Question Query Text</label>
                  <textarea
                    rows={3}
                    placeholder="Enter the question query text here..."
                    className="w-full glass-input text-xs"
                    {...register('questionText', { required: 'Question text is required' })}
                  />
                  {errors.questionText && <span className="text-rose-400 block mt-0.5">{errors.questionText.message}</span>}
                </div>

                {/* Conditional Fields: Image URL */}
                {questionTypeWatch === 'image' && (
                  <div className="space-y-1">
                    <label className="text-slate-400 font-semibold block">Image Asset URL</label>
                    <input
                      type="text"
                      placeholder="https://images.unsplash.com/..."
                      className="w-full glass-input text-xs"
                      {...register('imageUrl')}
                    />
                  </div>
                )}

                {/* Conditional Fields: Code Snippet */}
                {questionTypeWatch === 'code-output' && (
                  <div className="space-y-1">
                    <label className="text-slate-400 font-semibold block">Code Snippet (Mono Block)</label>
                    <textarea
                      rows={4}
                      placeholder="console.log(typeof null);"
                      className="w-full font-mono bg-slate-950 border border-white/10 rounded-xl p-3 text-emerald-400 focus:outline-none focus:border-purple-500 text-xs"
                      {...register('codeSnippet')}
                    />
                  </div>
                )}

                {/* Conditional Fields: Options for MCQs and Code Output */}
                {(questionTypeWatch === 'multiple-choice' || questionTypeWatch === 'code-output' || questionTypeWatch === 'image') && (
                  <div className="space-y-2">
                    <label className="text-slate-400 font-semibold block">Options Choices</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[0, 1, 2, 3].map((index) => (
                        <input
                          key={index}
                          type="text"
                          placeholder={`Option ${index + 1}`}
                          className="w-full glass-input text-xs"
                          {...register(`options.${index}`, { required: 'Option is required' })}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Correct Answer */}
                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold block">Correct Answer Value</label>
                  <input
                    type="text"
                    placeholder="Enter correct option or precise string..."
                    className="w-full glass-input text-xs"
                    {...register('correctAnswer', { required: 'Correct Answer is required' })}
                  />
                  {errors.correctAnswer && <span className="text-rose-400 block mt-0.5">{errors.correctAnswer.message}</span>}
                </div>

                {/* Explanation */}
                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold block">Explanation (Revealed to players)</label>
                  <textarea
                    rows={2}
                    placeholder="Explain why this answer is correct..."
                    className="w-full glass-input text-xs"
                    {...register('explanation')}
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold transition flex items-center justify-center space-x-1.5 shadow-neon-primary text-slate-100"
                >
                  <Check className="h-4 w-4" />
                  <span>{editingQuestion ? 'Save Updates' : 'Add Question'}</span>
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
