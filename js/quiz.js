// ============================================================
// quiz.js - starting an exam, showing questions, checking answers
// ============================================================

// ===== START EXAM =====
$('startBtn').addEventListener('click', startExam);

async function startExam() {
  if (!selected.size) return;
  loadingOverlay.classList.remove('hidden');
  try {
    const idxs = [...selected].sort((a, b) => a - b);
    const lists = await Promise.all(idxs.map(i =>
      loadData(currentInfo.chapters[i].quiz)
    ));

    allQuestions = [];
    lists.forEach((arr, k) => {
      const name = currentInfo.chapters[idxs[k]].name;
      arr.forEach(q => allQuestions.push({ ...q, topic: name }));
    });
    allQuestions = allQuestions.filter(q => questionTypes.has(getQuestionType(q)));
    if (!allQuestions.length) {
      loadingOverlay.classList.add('hidden');
      alert('No questions of the selected type are available in these chapters.');
      return;
    }
    if (examMode === 'random') allQuestions = shuffle(allQuestions);

    const names = idxs.map(i => currentInfo.chapters[i].name);
    examTitle    = currentSubject.name;
    examChapters = names.join(' • ');

    currentQ     = 0;
    score        = 0;
    wrongAnswers = [];

    // تسجيل حل اختبار جديد
    const studyID    = getOrCreateStudyID();
    const quizCount  = incrementQuiz();
    const visitCount = parseInt(localStorage.getItem('qs_visit_count') || '0');
    submitToForm(studyID, visitCount, quizCount);

    loadingOverlay.classList.add('hidden');
    $('headerSubject').textContent = currentSubject.name;
    $('headerChapter').textContent = names.length > 2 ? names.length + ' chapters' : names.join(' + ');
    showScreen('quiz');
    renderQuestion();
  } catch {
    loadingOverlay.classList.add('hidden');
    alert('Failed to load quiz.');
  }
}

// ===== SHUFFLE (Fisher–Yates) =====
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Strip the "Asked N× in: …" provenance line from explanations (shown with the question now)
function cleanExplanation(exp) {
  if (!exp) return '';
  return String(exp).replace(/^Asked\s*\d+\s*×\s*in:[^.]*\.?\s*/i, '').trim();
}

// ===== RENDER QUESTION =====
function renderQuestion() {
  if (currentQ >= allQuestions.length) {
    showResult();
    return;
  }

  answered = false;
  const q  = allQuestions[currentQ];

  $('qCurrent').textContent  = currentQ + 1;
  $('qTotal').textContent    = allQuestions.length;
  $('qScore').textContent    = score;
  $('qNum').textContent      = currentQ + 1;
  $('qTopicTag').textContent = q.topic || 'General';
  $('progressFill').style.width = ((currentQ / allQuestions.length) * 100) + '%';
  $('questionText').textContent = q.question;
  renderQImages(q);

  const rep = $('qRepeat');
  const repCount = q.repeats || (q.exams && q.exams.length) || 0;
  if (repCount > 0) {
    const years = (q.exams && q.exams.length) ? ' · ' + q.exams.join(' · ') : '';
    rep.style.display = '';
    rep.classList.toggle('with-exams', !!years);
    rep.innerHTML = QS_EMOJI.repeated + ' <span>' + esc((repCount > 1 ? 'Repeated ' + repCount + '×' : 'Asked once') + years) + '</span>';
  } else {
    rep.style.display = 'none';
    rep.classList.remove('with-exams');
  }

  const optionsList = $('optionsList');
  optionsList.innerHTML = '';
  const feedback = $('feedbackBox');
  feedback.className = 'feedback-box';
  feedback.innerHTML = '';
  const isWritten = getQuestionType(q) === 'written';

  if (isWritten) {
    const reveal = document.createElement('button');
    reveal.className = 'reveal-answer-btn';
    reveal.textContent = writtenHasAnswer(q) ? 'Show answer' : 'Show answer status';
    reveal.addEventListener('click', () => {
      if (answered) return;
      answered = true;
      const answer = q.answer || q.definition || q.modelAnswer || q.model_answer || q.correctAnswer || q.correct_answer || cleanExplanation(q.explanation) || 'No verified answer is recorded for this question.';
      feedback.className = 'feedback-box show written-feedback';
      feedback.innerHTML = `<div class="fb-title">✦ ${writtenLabel(q)}</div><div class="fb-exp">${formatAnswerHtml(answer)}</div>${q.note ? `<div class="fb-warn">⚠ ${esc(q.note)}</div>` : ''}${tbHtml(q, answer)}`;
      reveal.disabled = true;
      reveal.innerHTML = '✓ Answer shown';
    });
    optionsList.appendChild(reveal);
    $('btnSkip').style.display = 'none';
    $('btnNext').style.display = '';
    $('btnNext').disabled = false;
    $('btnNext').textContent = currentQ === allQuestions.length - 1 ? 'Finish' : 'Next question →';
  } else {
    const letters = ['A','B','C','D','E','F','G','H','I','J'];
    (q.options || []).forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.innerHTML = `<span class="option-letter">${letters[i] || i+1}</span><span class="option-text">${esc(opt)}</span><span class="option-icon"></span>`;
      btn.addEventListener('click', () => selectAnswer(btn, i, q));
      optionsList.appendChild(btn);
    });
    $('btnSkip').style.display = '';
    $('btnNext').style.display = 'none';
    $('btnNext').disabled = false;
    $('btnNext').textContent = 'Next →';
  }
  const qw = document.querySelector('#quiz .question-wrap');
  if (qw) qw.scrollTop = 0;
  window.scrollTo(0, 0);
}

// ===== SELECT ANSWER =====
function selectAnswer(btn, index, q) {
  if (answered) return;
  answered = true;

  const buttons = document.querySelectorAll('.option-btn');
  buttons.forEach(b => b.disabled = true);

  if (typeof q.correct !== 'number') {
    btn.classList.add('picked');
    $('feedbackBox').className = 'feedback-box show written-feedback';
    $('feedbackBox').innerHTML = '<div class="fb-title">No verified answer</div><div class="fb-exp">' + esc(q.note || 'No verified answer is recorded for this question.') + (typeof q.suggested === 'number' ? '<br><b>Unverified suggestion:</b> ' + esc(q.options[q.suggested]) : '') + ' This question is not scored.' + '</div>' + tbHtml(q);
    $('btnSkip').style.display = 'none';
    $('btnNext').style.display = '';
    $('btnNext').textContent = currentQ === allQuestions.length - 1 ? 'Finish' : 'Next question →';
    return;
  }
  const isCorrect = index === q.correct;

  if (isCorrect) {
    btn.classList.add('correct');
    btn.querySelector('.option-icon').textContent = '✓';
    score++;
    $('qScore').textContent = score;
    showFeedback(true, q, null);
  } else {
    btn.classList.add('wrong');
    btn.querySelector('.option-icon').textContent = '✗';
    buttons[q.correct].classList.add('show-correct');
    buttons[q.correct].querySelector('.option-icon').textContent = '✓';
    showFeedback(false, q, q.options[q.correct]);

    wrongAnswers.push({
      question:      q.question,
      topic:         q.topic,
      userAnswer:    q.options[index],
      correctAnswer: q.options[q.correct],
      explanation:   cleanExplanation(q.explanation),
      qNum:          currentQ + 1,
    });
  }

  $('btnSkip').style.display = 'none';
  $('btnNext').style.display = '';
  $('btnNext').textContent = currentQ === allQuestions.length - 1 ? 'Finish' : 'Next question →';
}

// ===== QUESTION IMAGES =====
function qImgHtml(q, cls) {
  const im = (q && q.images) || [];
  if (!im.length) return '';
  return '<div class="' + cls + '">' + im.map(src => '<img src="' + esc(src) + '" alt="Question image" loading="lazy">').join('') + '</div>';
}
function renderQImages(q) {
  const old = document.getElementById('qImages');
  if (old) old.remove();
  const html = qImgHtml(q, 'q-images');
  if (!html) return;
  const box = document.createElement('div');
  box.id = 'qImages';
  box.innerHTML = html;
  const qt = $('questionText');
  qt.parentNode.insertBefore(box, qt.nextSibling);
}

// ===== FEEDBACK =====
function normCmp(s) { return String(s == null ? '' : s).toLowerCase().replace(/\W+/g, ''); }
function tbHtml(q, mainText) {
  const t = q.textbook;
  if (!t || q.textbook_key) return '';
  const label = t.strength === 'settled' ? 'Textbook finding' : 'Partial textbook support (tentative)';
  let ans = t.answer;
  if (typeof t.option_index === 'number' && q.options && q.options[t.option_index] != null) ans = String.fromCharCode(65 + t.option_index) + '. ' + q.options[t.option_index];
  const src = '<small>' + esc(t.book) + ', p. ' + esc(t.pages) + '. Not a publisher key and not independently verified. Not scored.</small>';
  // If the textbook finding repeats the answer already shown, show only the source.
  const ansBare = String(ans).replace(/^[A-J]\.\s*/, '');
  const dup = !!(mainText && ans && normCmp(ansBare).length > 0 && normCmp(mainText).includes(normCmp(ansBare)));
  let h;
  if (dup) {
    h = '<div class="fb-exp fb-src-only"><b>' + label + ':</b> ' + src;
  } else {
    h = '<div class="fb-exp"><b>' + label + ':</b> ' + esc(ans).replace(/\n/g, '<br>') + '<br>' + src;
    if (t.note) h += '<br><small>Limit: ' + esc(t.note) + '</small>';
    if (t.excerpts && t.excerpts.length) h += '<br><small><i>' + t.excerpts.map(esc).join('<br>') + '</i></small>';
  }
  return h + '</div>';
}
function showFeedback(correct, q, correctText) {
  const box = $('feedbackBox');
  box.className = `feedback-box show ${correct ? 'correct' : 'wrong'}`;
  let h = `<div class="fb-title">${correct ? '✓ Correct!' : '✗ Wrong'}</div>`;
  if (!correct) h += `<div class="fb-line"><b>Correct answer:</b> ${esc(correctText)}</div>`;
  const expText = cleanExplanation(q.explanation);
  if (expText) h += `<div class="fb-exp">${esc(expText)}</div>`;
  if (q.note) h += `<div class="fb-warn">⚠ ${esc(q.note)}</div>`;
  h += tbHtml(q, correct ? '' : correctText);
  box.innerHTML = h;
}

// ===== SKIP / NEXT =====
$('btnSkip').addEventListener('click', () => { currentQ++; renderQuestion(); });
$('btnNext').addEventListener('click', () => { currentQ++; renderQuestion(); });
