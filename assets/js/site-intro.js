(() => {
  'use strict';
  if (document.body?.dataset.pageKind !== 'home') return;
  if (location.hash && location.hash !== '#home') return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;
  const key = 'mo-home-intro:20261223-v2';
  try { if (sessionStorage.getItem(key)) return; } catch (_) {}
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;

  const ar = document.documentElement.lang === 'ar';
  const wording = ar
    ? { title: 'فيديو تعريفي', skip: 'تخطي', soundOff: 'الصوت: مغلق', soundOn: 'الصوت: مفتوح', play: 'تشغيل الفيديو بالصوت', loading: 'جارٍ تحميل الفيديو…' }
    : { title: 'Website introduction', skip: 'Skip', soundOff: 'Sound: off', soundOn: 'Sound: on', play: 'Play with sound', loading: 'Loading video…' };
  const dialog = document.createElement('dialog');
  dialog.id = 'siteIntro';
  dialog.setAttribute('aria-label', wording.title);
  dialog.innerHTML = '<video playsinline preload="metadata" aria-label=""></video><div class="intro-loading" role="status"></div><div class="intro-controls"><button type="button" class="intro-sound" aria-pressed="true"></button><button type="button" class="intro-skip" autofocus></button></div><button type="button" class="intro-play" hidden></button>';
  const video = dialog.querySelector('video');
  const skip = dialog.querySelector('.intro-skip');
  const sound = dialog.querySelector('.intro-sound');
  const play = dialog.querySelector('.intro-play');
  const loading = dialog.querySelector('.intro-loading');
  video.setAttribute('aria-label', wording.title);
  skip.textContent = wording.skip;
  sound.textContent = wording.soundOn;
  play.textContent = wording.play;
  loading.textContent = wording.loading;

  let timer, closed = false;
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
  function start() {
    if (closed) return;
    loading.hidden = false;
    play.hidden = true;
    waitForVideo();
    video.play().catch(() => {
      if (closed) return;
      clearTimer();
      loading.hidden = true;
      if (video.error) dismiss();
      else play.hidden = false;
    });
  }
  skip.addEventListener('click', dismiss);
  dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
  dialog.addEventListener('close', cleanup);
  video.addEventListener('playing', () => { clearTimer(); loading.hidden = true; play.hidden = true; });
  video.addEventListener('waiting', () => { if (dialog.open && !video.paused) waitForVideo(); });
  video.addEventListener('ended', dismiss);
  video.addEventListener('error', dismiss);
  play.addEventListener('click', start);
  sound.addEventListener('click', () => {
    video.muted = !video.muted;
    sound.textContent = video.muted ? wording.soundOff : wording.soundOn;
    sound.setAttribute('aria-pressed', String(!video.muted));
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
