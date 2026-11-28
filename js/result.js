// ============================================================
// result.js - result screen, wrong-answer review, retry / home / back
// ============================================================

// ===== SHOW RESULT =====
function showResult() {
  showScreen('result');

  const total = allQuestions.length;
  const gradedTotal = allQuestions.filter(q => getQuestionType(q) === 'mcq' && typeof q.correct === 'number').length;
  const pct = gradedTotal ? Math.round((score / gradedTotal) * 100) : 0;
  const wrong = gradedTotal - score;

  setTimeout(() => {
    $('ringFill').style.strokeDashoffset = 345 - (pct / 100) * 345;
  }, 100);

  $('scorePct').textContent   = pct + '%';
  $('resCorrect').textContent = score;
  $('resWrong').textContent   = Math.max(0, Math.min(wrong, wrongAnswers.length));
  $('resTotal').textContent   = gradedTotal;
  $('resTotalLabel').textContent = 'MCQ';
  $('resultSubtitle').textContent = gradedTotal ? `${score} correct out of ${gradedTotal} MCQ · ${total - gradedTotal} written for self-review` : 'Written questions completed · self-review';

  const hasMCQ = allQuestions.some(q => getQuestionType(q) === 'mcq');
  if (!gradedTotal) {
    $('resultEmoji').textContent = QS_EMOJI.result.written;
    $('resultTitle').textContent = hasMCQ ? 'Session Complete · Not Scored' : 'Written Session Complete';
    $('resultSubtitle').textContent = hasMCQ ? 'No question in this session has a verified answer key, so no score applies. Review the notes and confirm with the doctor.' : 'Review the answers and notes, and revise the key points.';
    $('scorePct').textContent = '–';
  } else if (pct >= 90) {
    $('resultEmoji').textContent = QS_EMOJI.result.excellent;
    $('resultTitle').textContent = 'Excellent!';
    $('resultSubtitle').textContent = `Outstanding performance · ${score}/${gradedTotal} MCQ`;
  } else if (pct >= 70) {
    $('resultEmoji').textContent = QS_EMOJI.result.good;
    $('resultTitle').textContent = 'Well Done!';
    $('resultSubtitle').textContent = `Great job · ${score}/${gradedTotal} MCQ`;
  } else if (pct >= 50) {
    $('resultEmoji').textContent = QS_EMOJI.result.effort;
    $('resultTitle').textContent = 'Good Effort!';
    $('resultSubtitle').textContent = `Review and try again · ${score}/${gradedTotal} MCQ`;
  } else {
    $('resultEmoji').textContent = QS_EMOJI.result.keep;
    $('resultTitle').textContent = 'Keep Studying!';
    $('resultSubtitle').textContent = `Keep practicing · ${score}/${gradedTotal} MCQ`;
  }

  renderWrongReview();
  { const r=$('result'); r.classList.toggle('has-wrong', wrongAnswers.length>0); r.classList.remove('review-open'); }
}

// ===== WRONG REVIEW =====
function renderWrongReview() {
  const section = $('wrongReviewSection');
  section.innerHTML = '';

  if (wrongAnswers.length === 0) {
    const hasMCQ = allQuestions.some(q => getQuestionType(q) === 'mcq');
    const scoredTotal = allQuestions.filter(q => getQuestionType(q) === 'mcq' && typeof q.correct === 'number').length;
    const st = resultState(scoredTotal, score, 0, hasMCQ);
    const msg = {
      perfect: QS_EMOJI.perfectMessage + ' Perfect Score! No wrong answers!',
      skipped: 'No wrong answers, but ' + (scoredTotal - score) + ' scored question(s) were skipped, so this is not a perfect score.',
      unscored: 'No scored questions in this session (no verified answer keys). Nothing to mark right or wrong.',
      written: QS_EMOJI.writtenDone + ' Written questions completed. Review the answers and notes above.',
      normal: 'No wrong answers recorded.'
    }[st];
    section.innerHTML = '<div class="no-wrong-msg"' + (st === 'perfect' ? '' : ' style="background:rgba(212,175,55,0.14);border-color:rgba(212,175,55,0.5);color:#f3dd8a"') + '>' + msg + '</div>';
    return;
  }

  const title = document.createElement('div');
  title.className = 'wrong-review-title';
  title.innerHTML = `${QS_EMOJI.wrongTitle} Wrong Answers <span>${wrongAnswers.length}</span>`;
  section.appendChild(title);

  wrongAnswers.forEach(item => {
    const div = document.createElement('div');
    div.className = 'wrong-item';
    div.innerHTML = `
      <div class="wrong-item-meta">
        <span class="wrong-item-num">Q${item.qNum}</span>
        <span class="wrong-item-topic">${esc(item.topic)}</span>
      </div>
      <div class="wrong-item-q">${esc(item.question)}</div>${qImgHtml(allQuestions[item.qNum - 1] || {}, "q-imgs")}
      <div class="wrong-item-answers">
        <div class="answer-row user-wrong">
          <span class="answer-row-icon">✗</span>
          <span class="answer-row-label">Your Answer</span>
          <span>${esc(item.userAnswer)}</span>
        </div>
        <div class="answer-row correct-ans">
          <span class="answer-row-icon">✓</span>
          <span class="answer-row-label">Correct</span>
          <span>${esc(item.correctAnswer)}</span>
        </div>
      </div>
    `;
    section.appendChild(div);
  });
}

// ===== RETRY =====
$('restartBtn').addEventListener('click', () => {
  currentQ     = 0;
  score        = 0;
  wrongAnswers = [];
  if (examMode === 'random') allQuestions = shuffle(allQuestions);
  $('ringFill').style.strokeDashoffset = 345;
  showScreen('quiz');
  renderQuestion();
});

// ===== HOME =====
$('homeBtn').addEventListener('click', () => {
  $('ringFill').style.strokeDashoffset = 345;
  showScreen('home');
});

// ===== BACK BUTTONS =====
$('backToHome').addEventListener('click',     () => showScreen('home'));
$('backToChapters').addEventListener('click', () => showScreen('chapters'));

// ===== REVIEW MISTAKES (open / close the review panel) =====
document.addEventListener('click', function (e) {
  const r = document.getElementById('result');
  if (!r) return;
  if (e.target.id === 'reviewBtn')   r.classList.add('review-open');
  if (e.target.id === 'reviewClose') r.classList.remove('review-open');
});
