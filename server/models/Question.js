const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  category: {
    type: String,
    required: [true, 'Please specify a category'],
    trim: true
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard', 'Expert'],
    required: [true, 'Please specify a difficulty level']
  },
  questionType: {
    type: String,
    enum: ['multiple-choice', 'true-false', 'fill-in-blank', 'image', 'code-output'],
    required: [true, 'Please specify the question type']
  },
  questionText: {
    type: String,
    required: [true, 'Please provide the question text']
  },
  codeSnippet: {
    type: String,
    default: ''
  },
  imageUrl: {
    type: String,
    default: ''
  },
  options: {
    type: [String],
    default: []
  },
  correctAnswer: {
    type: String,
    required: [true, 'Please provide the correct answer'],
    trim: true
  },
  explanation: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Question', QuestionSchema);
