// ============================================================
// question-helpers.js - what counts as MCQ / written, answer labels, answer formatting
// ============================================================

function getQuestionType(q) {
  const declared = String(q.type || q.questionType || q.question_type || q.kind || q.format || '').toLowerCase();
  return (['written','definition','essay','short-answer','short_answer'].includes(declared) ||
          !Array.isArray(q.options) || q.options.length === 0) ? 'written' : 'mcq';
}

function writtenHasAnswer(q) { return !!(q.answer || q.definition || q.modelAnswer || q.model_answer || q.correctAnswer || q.correct_answer); }
function writtenLabel(q) {
  if (!writtenHasAnswer(q)) return 'No verified answer';
  if (q.external_ref) return 'External reference answer';
  return q.verified === false && !q.answered_by ? 'Unverified suggestion' : 'Model answer';
}
function resultState(scoredTotal, score, wrongCount, hasMCQ) {
  if (!scoredTotal) return hasMCQ ? 'unscored' : 'written';
  if (score === scoredTotal && wrongCount === 0) return 'perfect';
  if (score + wrongCount < scoredTotal) return 'skipped';
  return 'normal';
}

// ===== STRUCTURED ANSWER RENDERING =====
// Answers may use a light markup (see README.txt):
//   ## Heading            -> section heading
//   - point               -> bullet
//   3. point              -> numbered point (number kept)
//   | col | col | rows    -> table (2nd row of dashes optional)
//   Source: ...           -> small source line
// Anything else is a normal paragraph.
function formatAnswerHtml(text) {
  const lines = String(text == null ? '' : text).split('\n');
  let h = '', inUl = false, inOl = false, inTable = false;
  const closeAll = () => {
    if (inUl) { h += '</ul>'; inUl = false; }
    if (inOl) { h += '</ol>'; inOl = false; }
    if (inTable) { h += '</tbody></table>'; inTable = false; }
  };
  const boldLead = s => {
    let m = s.match(/^(\((?:[a-e]|I{1,3}|IV|V|VI{0,3}|IX|X)\))\s+(.*)$/);
    if (m) return '<b>' + esc(m[1]) + '</b> ' + esc(m[2]);
    m = s.match(/^([^:]{2,60}:)\s+(.*)$/);
    if (m && !/\.\s(?!\d)/.test(m[1])) return '<b>' + esc(m[1]) + '</b> ' + esc(m[2]);
    return esc(s);
  };
  for (let li = 0; li < lines.length; li++) {
    const line = lines[li].trim();
    if (!line) { closeAll(); continue; }
    if (line.startsWith('|')) {
      const cells = line.split('|').slice(1, -1).map(c => c.trim());
      const isSep = cells.every(c => /^:?-{2,}:?$/.test(c));
      if (isSep) continue;
      if (!inTable) {
        closeAll();
        h += '<table class="ans-table"><tbody>';
        inTable = true;
        h += '<tr class="ans-thead">' + cells.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr>';
      } else {
        h += '<tr>' + cells.map(c => '<td>' + esc(c) + '</td>').join('') + '</tr>';
      }
      continue;
    }
    if (inTable) closeAll();
    let m;
    if (line.startsWith('## ')) {
      closeAll();
      h += '<div class="ans-h">' + esc(line.slice(3).trim()) + '</div>';
    } else if ((m = line.match(/^(\d{1,2})[.)]\s+(.*)$/))) {
      if (inUl) { h += '</ul>'; inUl = false; }
      if (!inOl) { h += '<ol class="ans-ol" start="' + parseInt(m[1], 10) + '">'; inOl = true; }
      h += '<li>' + boldLead(m[2]) + '</li>';
    } else if (line.startsWith('- ')) {
      if (inOl) { h += '</ol>'; inOl = false; }
      if (!inUl) { h += '<ul class="ans-ul">'; inUl = true; }
      h += '<li>' + boldLead(line.slice(2).trim()) + '</li>';
    } else if (/^Source\s*:/i.test(line)) {
      closeAll();
      h += '<div class="ans-src">' + esc(line) + '</div>';
    } else {
      closeAll();
      h += '<div class="ans-p">' + esc(line) + '</div>';
    }
  }
  closeAll();
  return h;
}
