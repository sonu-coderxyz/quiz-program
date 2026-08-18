const path = require('path');
const { readJSON, writeJSON } = require('../utils/fileHandler');

const QUESTIONS_PATH = path.join(__dirname, '..', 'data', 'questions.json');
const RESULTS_PATH = path.join(__dirname, '..', 'data', 'results.json');

/**
 * GET /api/quiz/questions
 * Returns the quiz questions WITHOUT the correct answer index,
 * so the client can't read the answer key out of the network tab.
 */
function getQuestions(req, res) {
  const questions = readJSON(QUESTIONS_PATH);

  const safeQuestions = questions.map(({ id, question, options, category }) => ({
    id,
    question,
    options,
    category,
  }));

  res.json({ success: true, count: safeQuestions.length, questions: safeQuestions });
}

/**
 * POST /api/quiz/submit
 * Body: { name: string, answers: [{ id: number, selected: number }] }
 * Grades the submission server-side against questions.json and stores the result.
 */
function submitQuiz(req, res) {
  const { name, answers } = req.body;

  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ success: false, message: 'A player name is required.' });
  }
  if (!Array.isArray(answers) || answers.length === 0) {
    return res.status(400).json({ success: false, message: 'Answers must be a non-empty array.' });
  }

  const questions = readJSON(QUESTIONS_PATH);
  const answerMap = new Map(questions.map((q) => [q.id, q]));

  let score = 0;
  const breakdown = answers.map(({ id, selected }) => {
    const question = answerMap.get(id);
    if (!question) {
      return { id, correct: false, correctAnswer: null };
    }
    const isCorrect = question.answer === selected;
    if (isCorrect) score += 1;
    return {
      id,
      question: question.question,
      selected,
      correctAnswer: question.answer,
      correct: isCorrect,
    };
  });

  const result = {
    id: Date.now(),
    name: name.trim(),
    score,
    total: questions.length,
    percentage: Math.round((score / questions.length) * 100),
    breakdown,
    submittedAt: new Date().toISOString(),
  };

  const results = readJSON(RESULTS_PATH);
  results.push(result);
  writeJSON(RESULTS_PATH, results);

  res.json({ success: true, result });
}

/**
 * GET /api/quiz/results
 * Returns the leaderboard (most recent scores first).
 */
function getResults(req, res) {
  const results = readJSON(RESULTS_PATH);
  const sorted = [...results].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  res.json({ success: true, results: sorted });
}

module.exports = { getQuestions, submitQuiz, getResults };
