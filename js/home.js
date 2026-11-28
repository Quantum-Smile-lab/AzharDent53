// ============================================================
// home.js - start-up and the subject cards on the home page
// ============================================================

// ===== INIT =====
async function init() {
  document.querySelectorAll('.screen:not(#home):not(#result)').forEach(screen => {
    if (!screen.querySelector('.screen-signature')) {
      const sig = document.createElement('div');
      sig.className = 'signature screen-signature';
      sig.innerHTML = '<span class="signature-text">Created by</span><span class="signature-name">Quantum Smile</span>';
      screen.appendChild(sig);
    }
  });
  try {
    const subjects = await loadData('data/subjects.js');
    await renderSubjects(subjects);
    loadingOverlay.classList.add('hidden');
    showScreen('home');
  } catch (err) {
    loadingOverlay.querySelector('.loading-text').textContent =
      QS_EMOJI.loadError + ' تعذر تحميل البيانات. تأكد من وجود ملفات المادة داخل مجلد الموقع.';
  }
}

// ===== RENDER SUBJECTS =====
async function renderSubjects(subjects) {
  subjectsGrid.innerHTML = '';
  for (const subject of subjects) {
    let chapCount = 0, bookCount = 0;
    if (subject.file) {
      try {
        const info = await loadData(subject.file);
        const list = info.chapters || [];
        bookCount = list.filter(c => c.book).length;
        chapCount = list.length - bookCount;
      } catch {}
    }

    const available = chapCount + bookCount > 0;
    const card = document.createElement('div');
    card.className = 'subject-card' + (available ? '' : ' subject-unavailable');
    const meta = available
      ? chapCount + ' chapters' + (bookCount ? ' · ' + bookCount + (bookCount > 1 ? ' books' : ' book') : '')
      : 'Content not included';
    card.innerHTML = `
      <span class="subject-icon">${esc(subject.icon)}</span>
      <div class="subject-name">${esc(subject.name)}</div>
      <div class="subject-chapters">${meta}</div>
    `;
    if (available) card.addEventListener('click', () => openSubject(subject));
    subjectsGrid.appendChild(card);
  }
}
