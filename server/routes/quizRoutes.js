const express = require('express');
const router = express.Router();
const {
  getCategories,
  createCategory,
  deleteCategory,
  getQuestions,
  getAllQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion
} = require('../controllers/quizController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

// Categories
router.get('/categories', getCategories);
router.post('/categories', protect, admin, createCategory);
router.delete('/categories/:id', protect, admin, deleteCategory);

// Questions
router.get('/questions', getQuestions);
router.get('/admin/questions', protect, admin, getAllQuestions);
router.post('/questions', protect, admin, createQuestion);
router.put('/questions/:id', protect, admin, updateQuestion);
router.delete('/questions/:id', protect, admin, deleteQuestion);

module.exports = router;
