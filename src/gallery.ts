const SLIDE_MS = 4500;

export function initGallery(motionPaused: boolean) {
  const carousel = document.querySelector<HTMLElement>('.prototype-carousel')!;
  const slides = Array.from(carousel.querySelectorAll<HTMLImageElement>('.prototype-slides img'));
  const playback = carousel.querySelector<HTMLButtonElement>('.prototype-playback')!;
  const stage = carousel.querySelector<HTMLElement>('.prototype-slides')!;
  let index = 0, timer = 0;
  let onScreen = false, manuallyPaused = false;

  function sync() {
    window.clearInterval(timer);
    const paused = motionPaused || manuallyPaused;
    const label = paused ? 'Play slideshow' : 'Pause slideshow';
    playback.toggleAttribute('data-paused', paused);
    playback.setAttribute('aria-label', label);
    playback.title = label;
    if (!paused && onScreen && !document.hidden) {
      timer = window.setInterval(() => {
        const next = (index + 1) % slides.length;
        if (!slides[next].complete || !slides[next].naturalWidth) return;
        slides[index].hidden = true;
        slides[next].hidden = false;
        index = next;
      }, SLIDE_MS);
    }
  }

  function toggle() {
    if (motionPaused) motionPaused = false, manuallyPaused = false;
    else manuallyPaused = !manuallyPaused;
    sync();
  }

  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) slides.forEach(image => { image.loading = 'eager'; });
    sync();
  });
  observer.observe(stage);
  playback.hidden = false;
  playback.addEventListener('click', toggle);
  document.addEventListener('visibilitychange', sync);
  sync();
  return {
    setMotionPaused(value: boolean) { motionPaused = value; sync(); },
    dispose() {
      window.clearInterval(timer);
      observer.disconnect();
      playback.removeEventListener('click', toggle);
      document.removeEventListener('visibilitychange', sync);
    },
  };
}
