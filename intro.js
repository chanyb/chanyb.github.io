/* Ivory paper → pink handwriting → 1-second pause → existing invitation. */
(() => {
  const root = document.documentElement;
  root.classList.add('intro-active');
  let intro;
  let content = [];
  let previousInert = [];
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(watchdog);
    intro?.remove();
    root.classList.remove('intro-active');
    content.forEach((element, index) => { element.inert = previousInert[index]; });
  };
  // An interrupted animation or slow page must not permanently block the invitation.
  const watchdog = setTimeout(finish, 15000);
  document.addEventListener('DOMContentLoaded', async () => {
    if (finished) return;
    intro = document.getElementById('wedding-intro');
    if (!intro) { finish(); return; }
    content = [...document.body.children].filter(element =>
      element !== intro && !['SCRIPT', 'NOSCRIPT'].includes(element.tagName));
    previousInert = content.map(element => element.inert);
    content.forEach(element => { element.inert = true; });
    const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
    const letters = [...intro.querySelectorAll('.intro-ink')];
    const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      letters.length > 0 && typeof letters[0].animate === 'function';
    window.scrollTo(0, 0);
    try {
      intro.dataset.phase = 'writing';
      if (animate) {
        const writing = letters.map((letter, index) => letter.animate([
          { strokeDashoffset: 1, fillOpacity: 0, offset: 0 },
          { strokeDashoffset: 0, fillOpacity: 0.3, offset: 0.7 },
          { strokeDashoffset: 0, fillOpacity: 1, offset: 1 }
        ], { duration: 360, delay: index * 130, easing: 'linear', fill: 'forwards' }));
        await Promise.all(writing.map(animation => animation.finished));
      } else {
        letters.forEach(letter => { letter.style.strokeDashoffset = '0'; letter.style.fillOpacity = '1'; });
      }
      if (finished) return;
      intro.dataset.phase = 'holding';
      await pause(1000);
      if (finished) return;
      window.scrollTo(0, 0);
      intro.dataset.phase = 'fading';
      if (animate) {
        await intro.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 700, easing: 'ease-in-out', fill: 'forwards'
        }).finished;
      }
    } catch {
      // Fall back to the readable page if the browser cancels an animation.
    } finally {
      finish();
    }
  }, { once: true });
})();
