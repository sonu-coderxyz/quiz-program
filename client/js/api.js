/**
 * api.js
 * Thin wrapper around fetch() for talking to the quiz backend.
 * Keeping all network calls here means quiz.js / result.js never
 * touch fetch() directly.
 */

const API_BASE = '/api/quiz';

/**
 * Fetch the quiz questions (answers are stripped server-side).
 * @returns {Promise<Array>} array of { id, question, options, category }
 */
async function fetchQuestions() {
  const res = await fetch(`${API_BASE}/questions`);
  if (!res.ok) {
    throw new Error(`Failed to load questions (status ${res.status})`);
  }
  const data = await res.json();
  return data.questions || [];
}

/**
 * Submit a player's answers for server-side grading.
 * @param {string} name
 * @param {Array<{id: number, selected: number}>} answers
 * @returns {Promise<Object>} the graded result object
 */
async function submitQuizAnswers(name, answers) {
  const res = await fetch(`${API_BASE}/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, answers }),
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.message || `Failed to submit quiz (status ${res.status})`);
  }
  const data = await res.json();
  return data.result;
}

/**
 * Fetch the leaderboard / result history.
 * @returns {Promise<Array>}
 */
async function fetchResults() {
  const res = await fetch(`${API_BASE}/results`);
  if (!res.ok) {
    throw new Error(`Failed to load results (status ${res.status})`);
  }
  const data = await res.json();
  return data.results || [];
}
