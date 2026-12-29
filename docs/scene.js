export function setupTheme() {
  const mode = document.getElementById('night');
  const prefersNight = matchMedia('(prefers-color-scheme: dark)');
  let choice;
  // A preference may be unavailable in a storage-restricted browser.
  try {
    choice = sessionStorage.getItem('portfolio-theme');
  } catch {}
  function sync() {
    const night = choice ? choice === 'night' : prefersNight.matches;
    document.documentElement.dataset.light = night ? 'night' : 'day';
    mode.setAttribute('aria-pressed', String(night));
    mode.title = night ? 'Switch to light mode' : 'Switch to dark mode';
  }
  mode.addEventListener('click', () => {
    choice = mode.getAttribute('aria-pressed') === 'true' ? 'day' : 'night';
    try {
      sessionStorage.setItem('portfolio-theme', choice);
    } catch {}
    sync();
  });
  prefersNight.addEventListener('change', sync);
  mode.hidden = false;
  sync();
}
