// Size the entire game, not just its canvas, against the real usable screen.
// The engine retains its original 400×560 coordinate system.
(() => {
  const shell = document.querySelector('.game-shell');
  const layout = document.querySelector('.layout');
  const header = document.querySelector('.topbar');
  const sidebar = document.querySelector('.sidebar');
  const chrome = [shell.querySelector('.game-top'), shell.querySelector('.game-progress'), shell.querySelector('.powers')];
  const compact = matchMedia('(max-width:650px), (max-height:550px) and (orientation:landscape)');
  const visual = window.visualViewport;
  let queued = false;
  function fit() {
    queued = false;
    if (!compact.matches) {
      shell.style.removeProperty('--fitted-game-width');
      return;
    }
    // Do not resize the game while the user is pinch-zooming.
    if (visual && Math.abs(visual.scale - 1) > .02) return;
    const visibleHeight = visual ? visual.height : window.innerHeight;
    const shellTop = shell.getBoundingClientRect().top + window.scrollY;
    const controlsHeight = chrome.reduce((sum, el) => sum + el.getBoundingClientRect().height, 0);
    const bottom = Math.max(8, parseFloat(getComputedStyle(layout).paddingBottom) || 0);
    // Two shell borders; floor the available canvas width to avoid fractional overflow.
    const landscape = matchMedia('(max-height:550px) and (orientation:landscape)').matches;
    const canvasWidth = Math.floor((visibleHeight - shellTop - (landscape ? 0 : controlsHeight) - bottom - 4) * (400 / 560));
    // On extremely short screens, allow normal scrolling rather than tiny unusable buttons.
    const minWidth = landscape ? 160 : 208;
    const width = Math.max(minWidth, canvasWidth) + (landscape ? 174 : 0) + 2;
    const value = width + 'px';
    if (shell.style.getPropertyValue('--fitted-game-width') !== value)
      shell.style.setProperty('--fitted-game-width', value);
  }
  function schedule() {
    if (!queued) { queued = true; requestAnimationFrame(fit); }
  }
  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('orientationchange', schedule, {passive:true});
  visual?.addEventListener('resize', schedule, {passive:true});
  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(schedule);
    [header, sidebar, ...chrome].forEach(el => observer.observe(el));
  }
  document.fonts?.ready.then(schedule);
  schedule();
})();
