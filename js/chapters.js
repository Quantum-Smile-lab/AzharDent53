// ============================================================
// chapters.js - chapter list, multi-select, question-type and mode toggles
// ============================================================

// ===== OPEN SUBJECT → CHAPTERS (multi-select) =====
let rootInfo = null;
function renderChapterList(title, chapters, backFn) {
  selected = new Set();
  $('chapterSubjectName').textContent = title;
  const grid = $('chaptersGrid');
  grid.innerHTML = '';
  if (backFn) {
    const back = document.createElement('div');
    back.className = 'chapter-card back-card';
    back.style.cursor = 'pointer';
    back.innerHTML = '<div class="chapter-num">←</div><div class="chapter-info"><div class="chapter-name">Back to all chapters</div></div>';
    back.addEventListener('click', backFn);
    grid.appendChild(back);
  }
  let n = 0;
  chapters.forEach((ch, i) => {
    if (ch.book) {
      const card = document.createElement('div');
      card.className = 'chapter-card book-card';
      card.style.cursor = 'pointer';
      card.innerHTML = `
        <div class="chapter-num">📖</div>
        <div class="chapter-info">
          <div class="chapter-name">${esc(ch.name)}</div>
          <div class="chapter-q">Question book · ${ch.children.length} chapters · ${ch.mcq || 0} MCQ · ${ch.written || 0} Written</div>
        </div>`;
      card.addEventListener('click', () => {
        currentInfo = { ...rootInfo, chapters: ch.children };
        renderChapterList(currentSubject.name + ' · ' + ch.name, ch.children, () => {
          currentInfo = rootInfo;
          renderChapterList(currentSubject.name, rootInfo.chapters, null);
        });
      });
      card.dataset.idx = i;
      grid.appendChild(card);
      return;
    }
    n++;
    const ready = !!ch.quiz;
    const card = document.createElement('div');
    card.className = 'chapter-card' + (ready ? '' : ' disabled');
    card.dataset.idx = i;
    card.innerHTML = `
      <div class="chapter-num">${n}</div>
      <div class="chapter-info">
        <div class="chapter-name">${esc(ch.name)}</div>
        <div class="chapter-q">${ready ? (ch.questions ? (ch.mcq || 0) + ' MCQ · ' + (ch.written || 0) + ' Written' : 'Quiz') : 'Coming soon'}</div>
      </div>
      <div class="chapter-check">✓</div>
    `;
    if (ready) card.addEventListener('click', () => toggleChapter(i, card));
    grid.appendChild(card);
  });
  updateStartBar();
}
async function openSubject(subject) {
  loadingOverlay.classList.remove('hidden');
  currentSubject = subject;
  try {
    currentInfo = await loadData(subject.file);
    rootInfo = currentInfo;
    $('chapterIcon').textContent = subject.icon || QS_EMOJI.chapterPageFallback;
    renderChapterList(subject.name, currentInfo.chapters, null);
    loadingOverlay.classList.add('hidden');
    showScreen('chapters');
  } catch {
    loadingOverlay.classList.add('hidden');
    alert('Failed to load subject.');
  }
}

function toggleChapter(i, card) {
  if (selected.has(i)) { selected.delete(i); card.classList.remove('selected'); }
  else                 { selected.add(i);    card.classList.add('selected'); }
  updateStartBar();
}

function updateStartBar() {
  let mq = 0, wq = 0;
  selected.forEach(i => { mq += currentInfo.chapters[i].mcq || 0; wq += currentInfo.chapters[i].written || 0; });
  $('selCount').textContent = selected.size;
  $('selQs').textContent    = mq;
  if ($('selWr')) $('selWr').textContent = wq;
  $('startBtn').disabled    = selected.size === 0 || questionTypes.size === 0;
}

$('selAll').addEventListener('click', () => {
  document.querySelectorAll('#chaptersGrid .chapter-card').forEach(card => {
    if (!card.classList.contains('disabled') && !card.classList.contains('book-card') && !card.classList.contains('back-card')) { selected.add(+card.dataset.idx); card.classList.add('selected'); }
  });
  updateStartBar();
});
$('selNone').addEventListener('click', () => {
  selected.clear();
  document.querySelectorAll('#chaptersGrid .chapter-card').forEach(c => c.classList.remove('selected'));
  updateStartBar();
});

// ===== QUESTION TYPES =====
document.querySelectorAll('#typeToggle button').forEach(btn => {
  btn.addEventListener('click', () => {
    const type = btn.dataset.type;
    if (questionTypes.has(type)) questionTypes.delete(type);
    else questionTypes.add(type);
    btn.classList.toggle('active', questionTypes.has(type));
    updateStartBar();
  });
});

// ===== MODE (random / ordered) =====
document.querySelectorAll('#modeToggle button').forEach(btn => {
  btn.addEventListener('click', () => {
    examMode = btn.dataset.mode;
    document.querySelectorAll('#modeToggle button')
      .forEach(b => b.classList.toggle('active', b === btn));
  });
});
