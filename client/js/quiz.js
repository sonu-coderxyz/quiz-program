/**
 * quiz.js
 * Drives the quiz screen: loads questions dynamically from the server,
 * tracks the player's answers, renders progress, and submits for grading.
 */

(function () {
  // ---- DOM references ----------------------------------------------------
  const startScreen = document.getElementById('start-screen');
  const loadingScreen = document.getElementById('loading-screen');
  const quizScreen = document.getElementById('quiz-screen');

  const playerNameInput = document.getElementById('player-name');
  const startBtn = document.getElementById('start-btn');
  const startError = document.getElementById('start-error');
  const questionCountChip = document.getElementById('question-count-chip');

  const progressTrack = document.getElementById('progress-track');
  const progressCount = document.getElementById('progress-count');
  const scoreLive = document.getElementById('score-live');
  const categoryTag = document.getElementById('category-tag');
  const questionText = document.getElementById('question-text');
  const optionsList = document.getElementById('options-list');
  const nextBtn = document.getElementById('next-btn');
  const quitBtn = document.getElementById('quit-btn');

  // ---- State ---------------------------------------------------------------
  let questions = [];
  let currentIndex = 0;
  let selectedOption = null;
  let answers = []; // { id, selected }
  let liveScore = 0; // optimistic local count (server re-grades on submit)

  const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  // ---- Init: preload questions so Start is snappy ---------------------------
  function showScreen(screen) {
    [startScreen, loadingScreen, quizScreen].forEach((s) => s.classList.add('hidden'));
    screen.classList.remove('hidden');
  }

  async function init() {
    try {
      questions = await fetchQuestions();
      questionCountChip.textContent = `${questions.length} questions`;
      startBtn.disabled = questions.length === 0;
      if (questions.length === 0) {
        showStartError('No questions are available right now. Please try again later.');
      }
    } catch (err) {
      questionCountChip.textContent = 'Could not load questions';
      showStartError(err.message);
    }
  }

  function showStartError(message) {
    startError.textContent = message;
    startError.classList.remove('hidden');
  }

  // ---- Progress track (signature element) -----------------------------------
  function renderProgressTrack() {
    progressTrack.innerHTML = '';
    questions.forEach((_, i) => {
      const pip = document.createElement('div');
      pip.className = 'progress-pip';
      if (i < currentIndex) pip.classList.add('is-answered');
      if (i === currentIndex) pip.classList.add('is-current');
      progressTrack.appendChild(pip);
    });
  }

  // ---- Render current question ------------------------------------------
  function renderQuestion() {
    const q = questions[currentIndex];
    selectedOption = null;
    nextBtn.disabled = true;
    nextBtn.textContent = currentIndex === questions.length - 1 ? 'Finish Quiz' : 'Next Question';

    progressCount.textContent = `Question ${currentIndex + 1} of ${questions.length}`;
    scoreLive.textContent = `Score: ${liveScore}`;
    categoryTag.textContent = q.category || 'General';
    questionText.textContent = q.question;

    optionsList.innerHTML = '';
    q.options.forEach((optionText, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.dataset.index = i;
      btn.innerHTML = `
        <span class="option-letter">${OPTION_LETTERS[i] || i + 1}</span>
        <span>${escapeHTML(optionText)}</span>
      `;
      btn.addEventListener('click', () => selectOption(i, btn));
      optionsList.appendChild(btn);
    });

    renderProgressTrack();
  }

  function selectOption(index, btnEl) {
    selectedOption = index;
    [...optionsList.children].forEach((el) => el.classList.remove('is-selected'));
    btnEl.classList.add('is-selected');
    nextBtn.disabled = false;
  }

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ---- Navigation ---------------------------------------------------------
  function handleNext() {
    if (selectedOption === null) return;

    const q = questions[currentIndex];
    answers.push({ id: q.id, selected: selectedOption });
    if (q.answer === selectedOption) liveScore += 1; // optimistic; server re-grades

    if (currentIndex < questions.length - 1) {
      currentIndex += 1;
      renderQuestion();
    } else {
      finishQuiz();
    }
  }

  async function finishQuiz() {
    showScreen(loadingScreen);
    loadingScreen.querySelector('.state-message').innerHTML =
      '<div class="spinner"></div>Grading your answers&hellip;';

    try {
      const name = playerNameInput.value.trim() || 'Player';
      const result = await submitQuizAnswers(name, answers);
      sessionStorage.setItem('quizResult', JSON.stringify(result));
      window.location.href = 'result.html';
    } catch (err) {
      showScreen(quizScreen);
      alert(`Could not submit your quiz: ${err.message}`);
    }
  }

  function handleQuit() {
    if (!confirm('Quit the quiz? Your progress will be lost.')) return;
    currentIndex = 0;
    answers = [];
    liveScore = 0;
    showScreen(startScreen);
  }

  // ---- Start ----------------------------------------------------------------
  function handleStart() {
    if (questions.length === 0) return;
    currentIndex = 0;
    answers = [];
    liveScore = 0;
    showScreen(quizScreen);
    renderQuestion();
  }

  // ---- Wire up events ---------------------------------------------------
  startBtn.addEventListener('click', handleStart);
  nextBtn.addEventListener('click', handleNext);
  quitBtn.addEventListener('click', handleQuit);
  playerNameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !startBtn.disabled) handleStart();
  });

  init();
})();
