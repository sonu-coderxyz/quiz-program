const express = require('express');
const router = express.Router();
const { getQuestions, submitQuiz, getResults } = require('../controllers/quizController');

// GET  /api/quiz/questions -> fetch quiz questions (answers stripped)
router.get('/questions', getQuestions);

// POST /api/quiz/submit    -> submit answers, get graded back
router.post('/submit', submitQuiz);

// GET  /api/quiz/results   -> leaderboard / history
router.get('/results', getResults);

module.exports = router;
