// ============================================================
// analytics.js - counts devices, site visits and exams started
//
// Each browser gets a random study id the first time it opens the
// site (kept in localStorage). On every site open and on every exam
// start, the study id + visit count + exam count are sent to a Google
// Form in the background. No name, no answers, nothing personal.
// The form address is in js/config.js.
// ============================================================

// ===== STUDY ID =====
function generateStudyID() {
  const now    = new Date();
  const date   = now.toISOString().slice(0,10).replace(/-/g,'');
  const time   = now.toTimeString().slice(0,8).replace(/:/g,'');
  const ms     = String(now.getMilliseconds()).padStart(3,'0');
  const chars  = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let rand = '';
  for (let i = 0; i < 4; i++) {
    rand += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${date}-${time}-${ms}-${rand}`;
}

function getOrCreateStudyID() {
  let id = localStorage.getItem('qs_study_id');
  if (!id) {
    id = generateStudyID();
    localStorage.setItem('qs_study_id', id);
    localStorage.setItem('qs_first_visit', new Date().toISOString());
    localStorage.setItem('qs_visit_count', '0');
    localStorage.setItem('qs_quiz_count',  '0');
  }
  return id;
}

function incrementVisit() {
  const count = parseInt(localStorage.getItem('qs_visit_count') || '0') + 1;
  localStorage.setItem('qs_visit_count', String(count));
  return count;
}

function incrementQuiz() {
  const count = parseInt(localStorage.getItem('qs_quiz_count') || '0') + 1;
  localStorage.setItem('qs_quiz_count', String(count));
  return count;
}

// ===== GOOGLE FORM SUBMIT =====
function submitToForm(studyID, visitCount, quizCount) {
  const formURL = QS_CONFIG.analytics.formURL;
  const data    = new FormData();
  data.append(QS_CONFIG.analytics.entryStudyId, studyID);
  data.append(QS_CONFIG.analytics.entryVisits,  String(visitCount));
  data.append(QS_CONFIG.analytics.entryExams,   String(quizCount));

  // إرسال في الخلفية بدون أي popup
  fetch(formURL, {
    method: 'POST',
    body:   data,
    mode:   'no-cors',
  }).catch(() => {});
}

// ===== ANALYTICS INIT =====
function initAnalytics() {
  const studyID    = getOrCreateStudyID();
  const visitCount = incrementVisit();
  const quizCount  = parseInt(localStorage.getItem('qs_quiz_count') || '0');
  submitToForm(studyID, visitCount, quizCount);
}

