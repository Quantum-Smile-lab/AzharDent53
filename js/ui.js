// ===== SHOW SCREEN (home / chapters / quiz / result) =====
function showScreen(id) {
  screens.forEach(s => s.classList.remove('active'));
  $(id).classList.add('active');
  // الاختبار والنتيجة بخلفية فاتحة، باقي الشاشات تبقى بالثيم الغامق
  document.body.classList.toggle('theme-light', id === 'quiz' || id === 'result');
  window.scrollTo(0, 0);
}
