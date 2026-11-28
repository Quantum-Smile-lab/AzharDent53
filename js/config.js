// ============================================================
// config.js - the settings you are most likely to edit by hand
// ============================================================

const QS_CONFIG = {
  // Graduation countdown on the home page (year-month-dayThh:mm:ss)
  graduationDate: '2027-06-22T00:00:00',

  // Visit / exam counter. Every time the site is opened and every time an
  // exam starts, one anonymous row (study id, visit count, exam count)
  // is sent to this Google Form. See js/analytics.js.
  analytics: {
    formURL: 'https://docs.google.com/forms/d/e/1FAIpQLSdM9WeD2E5fO4Flx5WAtH9cjVUs_DttGiEnzZKvXl8Is-ntfQ/formResponse',
    entryStudyId: 'entry.2005968291',
    entryVisits:  'entry.461461508',
    entryExams:   'entry.1641756132'
  }
};

// Emoji that JavaScript puts on the screen. (Subject icons live in
// data/subjects.js. Emoji written directly in index.html are edited there.)
const QS_EMOJI = {
  chapterPageFallback: '\u{1F9B7}',   // tooth, shown on the chapters page if a subject has no icon
  repeated:            '\u{1F501}',   // 🔁  "Repeated 3x"
  perfectMessage:      '\u{1F389}',   // 🎉  "Perfect Score!"
  writtenDone:         '\u{1F4D6}',   // 📖  written-only session
  wrongTitle:          '\u274C',      // ❌  "Wrong Answers"
  graduation:          '\u{1F393}',   // 🎓  graduation message
  graduationEnd:       '\u{1F389}',   // 🎉
  result: {
    excellent: '\u{1F3C6}',           // 🏆  90% and above
    good:      '\u{1F389}',           // 🎉  70% and above
    effort:    '\u{1F4DA}',           // 📚  50% and above
    keep:      '\u{1F4AA}',           // 💪  below 50%
    written:   '\u{1F4D6}'            // 📖  nothing to score
  },
  loadError:           '\u26A0\uFE0F'     // ⚠️
};
