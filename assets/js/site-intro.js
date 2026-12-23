(() => {
  'use strict';
  if (document.body?.dataset.pageKind !== 'home') return;
  if (location.hash && location.hash !== '#home') return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;
  const key = 'mo-home-intro:20261223-v3';
  try { if (sessionStorage.getItem(key)) return; } catch (_) {}
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;

  const ar = document.documentElement.lang === 'ar';
  const wording = ar
    ? { title: 'فيديو تعريفي', skip: 'تخطي', soundOff: 'الصوت: مغلق', soundOn: 'الصوت: مفتوح', loading: 'جارٍ تحميل الفيديو…' }
    : { title: 'Website introduction', skip: 'Skip', soundOff: 'Sound: off', soundOn: 'Sound: on', loading: 'Loading video…' };
  const dialog = document.createElement('dialog');
  dialog.id = 'siteIntro';
  dialog.setAttribute('aria-label', wording.title);
  dialog.innerHTML = '<video playsinline preload="metadata" aria-label=""></video><div class="intro-loading" role="status"></div><div class="intro-controls"><button type="button" class="intro-sound" aria-pressed="true"></button><button type="button" class="intro-skip" autofocus></button></div>';
  const video = dialog.querySelector('video');
  const skip = dialog.querySelector('.intro-skip');
  const sound = dialog.querySelector('.intro-sound');
  const loading = dialog.querySelector('.intro-loading');
  video.setAttribute('aria-label', wording.title);
  skip.textContent = wording.skip;
  sound.textContent = wording.soundOn;
  loading.textContent = wording.loading;

  let timer, closed = false, attempt = 0;
  function clearTimer() { clearTimeout(timer); }
  function waitForVideo() { clearTimer(); timer = setTimeout(dismiss, 15000); }
  function dismiss() { if (dialog.open) dialog.close(); }
  function cleanup() {
    if (closed) return;
    closed = true;
    clearTimer();
    video.pause();
    video.removeAttribute('src');
    video.load();
    document.documentElement.classList.remove('site-intro-open');
    dialog.remove();
    window.removeEventListener('pagehide', dismiss);
  }
  function syncSound() {
    sound.textContent = video.muted ? wording.soundOff : wording.soundOn;
    sound.setAttribute('aria-pressed', String(!video.muted));
  }
  async function start() {
    if (closed || !dialog.open) return;
    const id = ++attempt;
    loading.hidden = false;
    waitForVideo();
    try {
      await video.play();
    } catch (error) {
      if (closed || !dialog.open || id !== attempt) return;
      if (video.error || video.muted) { dismiss(); return; }
      // Browsers may reject audible autoplay. Retry muted rather than
      // present a second play button or falsely claim sound is playing.
      video.muted = true;
      syncSound();
      try { await video.play(); }
      catch (_) { if (!closed && dialog.open && id === attempt) dismiss(); }
    }
  }
  skip.addEventListener('click', dismiss);
  dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
  dialog.addEventListener('close', cleanup);
  video.addEventListener('playing', () => { clearTimer(); loading.hidden = true; });
  video.addEventListener('waiting', () => { if (dialog.open && !video.paused) waitForVideo(); });
  video.addEventListener('ended', dismiss);
  video.addEventListener('error', dismiss);
  video.addEventListener('volumechange', syncSound);
  sound.addEventListener('click', () => {
    video.muted = !video.muted;
    syncSound();
    if (video.paused && !video.ended) start();
  });

  function open() {
    if (location.hash && location.hash !== '#home') return;
    document.body.append(dialog);
    try { dialog.showModal(); } catch (_) { dialog.remove(); return; }
    document.documentElement.classList.add('site-intro-open');
    try { sessionStorage.setItem(key, '1'); } catch (_) {}
    window.addEventListener('pagehide', dismiss);
    video.defaultMuted = false;
    video.muted = false;
    video.src = 'assets/video/site-intro.mp4';
    start();
  }
  if (document.visibilityState === 'hidden') {
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      document.removeEventListener('visibilitychange', onVisible);
      open();
    };
    document.addEventListener('visibilitychange', onVisible);
  } else open();
})();
