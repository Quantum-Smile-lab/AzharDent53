// ============================================================
// countdown.js - graduation countdown on the home page
// ============================================================

// ===== COUNTDOWN =====
function startCountdown() {
  // The date is set in js/config.js
  const graduation = new Date(QS_CONFIG.graduationDate);

  function update() {
    const now  = new Date();
    const diff = graduation - now;

    if (diff <= 0) {
      const wrap = document.querySelector('.countdown-wrap');
      if (wrap) {
        wrap.innerHTML = `
          <div class="countdown-finished">
            ${QS_EMOJI.graduation} مبروك التخرج! ${QS_EMOJI.graduationEnd}
          </div>`;
      }
      return;
    }

    const days  = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins  = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs  = Math.floor((diff % (1000 * 60)) / 1000);

    function setVal(id, val) {
      const el = document.getElementById(id);
      if (!el) return;
      const str = String(val).padStart(2, '0');
      if (el.textContent !== str) {
        el.textContent = str;
        el.classList.remove('tick');
        void el.offsetWidth; // restart animation
        el.classList.add('tick');
        setTimeout(() => el.classList.remove('tick'), 300);
      }
    }

    setVal('cdDays',  days);
    setVal('cdHours', hours);
    setVal('cdMins',  mins);
    setVal('cdSecs',  secs);
  }

  update();
  setInterval(update, 1000);
}
