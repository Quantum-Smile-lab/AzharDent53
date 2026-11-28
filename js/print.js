// ============================================================
// print.js - "Print / Save as PDF": builds the printable exam
// ============================================================

// ===== PRINT / SAVE AS PDF =====
$('btnPrint').addEventListener('click',   () => $('printModal').classList.add('show'));
$('printCancel').addEventListener('click',() => $('printModal').classList.remove('show'));
$('printModal').addEventListener('click', e => { if (e.target.id === 'printModal') $('printModal').classList.remove('show'); });
$('printQ').addEventListener('click',  () => printExam(false));
$('printQA').addEventListener('click', () => printExam(true));

function printExam(withKey) {
  $('printModal').classList.remove('show');
  const L = ['A','B','C','D','E','F','G','H','I','J'];
  const today = new Date().toLocaleDateString('en-GB');
  const repLine = q => {
    const c = q.repeats || (q.exams && q.exams.length) || 0;
    if (!c) return '';
    const years = (q.exams && q.exams.length) ? ' · ' + esc(q.exams.join(' · ')) : '';
    return `<div class="p-repeat">${c > 1 ? 'Repeated ' + c + '×' : 'Asked once'}${years}</div>`;
  };
  let h = `<div class="print-brand"><div class="print-brand-kicker">CREATED BY</div><div class="print-brand-name">Quantum Smile</div><div class="print-brand-line"></div></div>
    <div class="p-head"><h1>${esc(examTitle)} — Exam</h1><div class="p-sub">${esc(examChapters)}</div>
    <div class="p-meta"><span>Name: ______________________</span><span>Date: ${today}</span><span>Questions: ${allQuestions.length}</span></div></div>`;
  allQuestions.forEach((q, i) => {
    if (getQuestionType(q) === 'written') {
      h += `<div class="p-q p-written"><div class="p-type">WRITTEN / DEFINITION</div><div class="p-qt"><b>${i+1}.</b> ${esc(q.question)}</div>${qImgHtml(q, 'p-imgs')}${repLine(q)}${withKey ? `<div class="p-answer"><b>${writtenLabel(q)}:</b> ${formatAnswerHtml(q.answer || q.definition || q.modelAnswer || q.model_answer || q.correctAnswer || q.correct_answer || cleanExplanation(q.explanation) || 'No verified answer recorded')}</div>` : '<div class="p-writing-space"></div>'}${withKey && q.explanation && (q.answer || q.definition || q.modelAnswer || q.model_answer) ? `<div class="p-explain"><b>Explanation:</b> ${esc(cleanExplanation(q.explanation))}</div>` : ''}${withKey && q.note ? `<div class="p-explain p-note"><b>Note:</b> ${esc(q.note)}</div>` : ''}</div>`;
    } else {
      h += `<div class="p-q"><div class="p-type">MULTIPLE CHOICE</div><div class="p-qt"><b>${i+1}.</b> ${esc(q.question)}</div>${qImgHtml(q, 'p-imgs')}${repLine(q)}<div class="p-opts">` +
        (q.options || []).map((o,k)=>`<div class="p-opt"><b>${L[k] || k+1}.</b> ${esc(o)}</div>`).join('') + `</div>${withKey ? `<div class="p-answer"><b>Correct answer:</b> ${typeof q.correct === 'number' ? esc(q.options[q.correct] || '') : '<i>No verified answer recorded' + (typeof q.suggested === 'number' ? ' (unverified suggestion: ' + esc(q.options[q.suggested]) + ')' : '') + '</i>'}</div>` : ''}${withKey && q.explanation ? `<div class="p-explain"><b>Explanation:</b> ${esc(cleanExplanation(q.explanation))}</div>` : ''}${withKey && q.note ? `<div class="p-explain p-note"><b>Note:</b> ${esc(q.note)}</div>` : ''}</div>`;
    }
  });
  h += `<div class="print-footer"><span>Quantum Smile</span><span>Knowledge • Precision • Excellence</span></div>`;
  $('printArea').innerHTML = h;
  setTimeout(() => window.print(), 50);
}
