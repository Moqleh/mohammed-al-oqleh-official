(() => {
  const button = document.getElementById('moEmbedToggle');
  const panel = document.getElementById('moEmbed');
  const player = document.getElementById('moGamePlayer');
  if (!button || !panel || !player) return;
  button.addEventListener('click', () => {
    const open = panel.hidden;
    panel.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    button.dataset.ar = open ? 'إغلاق اللعبة' : 'العب داخل الصفحة';
    button.dataset.en = open ? 'Close game' : 'Play on this page';
    button.textContent = document.documentElement.lang === 'en' ? button.dataset.en : button.dataset.ar;
    if (open) {
      player.src = player.dataset.src;
      panel.scrollIntoView({block:'start', behavior:'instant'});
    } else {
      player.removeAttribute('src');
      button.focus();
    }
  });
})();
