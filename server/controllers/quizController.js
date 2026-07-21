const Question = require('../models/Question');
const Category = require('../models/Category');

// @desc    Get all categories
// @route   GET /api/quiz/categories
// @access  Public
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find({});
    res.json({ success: true, count: categories.length, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a category
// @route   POST /api/quiz/categories
// @access  Private/Admin
exports.createCategory = async (req, res) => {
  try {
    const { name, description, icon } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    const exists = await Category.findOne({ name });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Category already exists' });
    }

    const category = await Category.create({ name, description, icon });
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a category
// @route   DELETE /api/quiz/categories/:id
// @access  Private/Admin
exports.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    await category.deleteOne();
    res.json({ success: true, message: 'Category removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get random questions for gameplay
// @route   GET /api/quiz/questions
// @access  Public (or Private)
exports.getQuestions = async (req, res) => {
  try {
    const { category, difficulty, limit = 10 } = req.query;
    const matchQuery = {};

    if (category && category !== 'All') {
      matchQuery.category = category;
    }
    if (difficulty && difficulty !== 'All') {
      matchQuery.difficulty = difficulty;
    }

    // Get random questions using mongo aggregation sample
    const questions = await Question.aggregate([
      { $match: matchQuery },
      { $sample: { size: parseInt(limit) } }
    ]);

    res.json({ success: true, count: questions.length, data: questions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all questions (Admin - paginated/filtered)
// @route   GET /api/quiz/admin/questions
// @access  Private/Admin
exports.getAllQuestions = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { search, category, difficulty } = req.query;
    const query = {};

    if (search) {
      query.questionText = { $regex: search, $options: 'i' };
    }
    if (category && category !== 'All') {
      query.category = category;
    }
    if (difficulty && difficulty !== 'All') {
      query.difficulty = difficulty;
    }

    const total = await Question.countDocuments(query);
    const questions = await Question.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      count: questions.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: questions
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a question
// @route   POST /api/quiz/questions
// @access  Private/Admin
exports.createQuestion = async (req, res) => {
  try {
    const {
      category,
      difficulty,
      questionType,
      questionText,
      codeSnippet,
      imageUrl,
      options,
      correctAnswer,
      explanation
    } = req.body;

    const question = await Question.create({
      category,
      difficulty,
      questionType,
      questionText,
      codeSnippet,
      imageUrl,
      options,
      correctAnswer,
      explanation
    });

    res.status(201).json({ success: true, data: question });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update a question
// @route   PUT /api/quiz/questions/:id
// @access  Private/Admin
exports.updateQuestion = async (req, res) => {
  try {
    let question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    question = await Question.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json({ success: true, data: question });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete a question
// @route   DELETE /api/quiz/questions/:id
// @access  Private/Admin
exports.deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    await question.deleteOne();
    res.json({ success: true, message: 'Question removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
