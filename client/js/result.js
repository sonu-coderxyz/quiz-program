/**
 * result.js
 * Renders the score reveal and per-question breakdown for the most
 * recently submitted quiz attempt (handed off via sessionStorage).
 */

(function () {
  const resultScreen = document.getElementById('result-screen');
  const emptyScreen = document.getElementById('empty-screen');

  const resultName = document.getElementById('result-name');
  const resultScore = document.getElementById('result-score');
  const resultTotal = document.getElementById('result-total');
  const resultVerdict = document.getElementById('result-verdict');
  const breakdownList = document.getElementById('breakdown-list');

  function getVerdict(percentage) {
    if (percentage === 100) return "Perfect score. You're a quiz machine.";
    if (percentage >= 80) return 'Excellent work — that was sharp.';
    if (percentage >= 60) return 'Solid effort. A little more and you\'d have aced it.';
    if (percentage >= 40) return 'Not bad — a few gaps to close.';
    return 'Rough round. Give it another shot.';
  }

  function animateScore(target, durationMs = 700) {
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / durationMs, 1);
      const value = Math.round(progress * target);
      resultScore.firstChild.textContent = value;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function renderBreakdown(breakdown) {
    breakdownList.innerHTML = '';
    breakdown.forEach((item, i) => {
      const row = document.createElement('div');
      row.className = `breakdown-item ${item.correct ? 'correct' : 'wrong'}`;
      row.innerHTML = `
        <span class="breakdown-mark">${item.correct ? '✓' : '✕'}</span>
        <div>
          <div class="breakdown-q">${i + 1}. ${escapeHTML(item.question || 'Question')}</div>
          <div class="breakdown-answer">
            ${item.correct ? 'You got this one right.' : 'You missed this one.'}
          </div>
        </div>
      `;
      breakdownList.appendChild(row);
    });
  }

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function init() {
    const raw = sessionStorage.getItem('quizResult');
    if (!raw) {
      emptyScreen.classList.remove('hidden');
      return;
    }

    let result;
    try {
      result = JSON.parse(raw);
    } catch {
      emptyScreen.classList.remove('hidden');
      return;
    }

    resultScreen.classList.remove('hidden');
    resultName.textContent = result.name || 'Player';
    resultTotal.textContent = `/${result.total}`;
    resultVerdict.textContent = getVerdict(result.percentage);
    animateScore(result.score);
    renderBreakdown(result.breakdown || []);
  }

  init();
})();
