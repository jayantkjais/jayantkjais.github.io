// The drawing is a decorative control. It always leaves the tools available.
export function setupScene() {
  const mode = document.getElementById('night');
  const ride = document.getElementById('ride');
  const train = document.querySelector('.express');
  const prefersNight = window.matchMedia('(prefers-color-scheme: dark)');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let themeChosen = false;
  let motion;

  const theme = (night) => {
    document.documentElement.dataset.light = night ? 'night' : 'day';
    mode.setAttribute('aria-pressed', String(night));
    mode.title = night ? 'Switch to day' : 'Switch to night';
  };
  const sync = () => {
    if (!themeChosen) theme(prefersNight.matches);
    if (reduce.matches) motion?.cancel();
    ride.hidden = reduce.matches || !train.animate;
  };
  mode.addEventListener('click', () => {
    themeChosen = true;
    theme(mode.getAttribute('aria-pressed') !== 'true');
  });
  prefersNight.addEventListener('change', sync);
  reduce.addEventListener('change', sync);
  mode.hidden = false;
  sync();

  ride.addEventListener('click', () => {
    if (reduce.matches) return;
    if (motion && motion.playState === 'running') {
      motion.pause();
      ride.querySelector('span').textContent = 'Resume';
      ride.setAttribute('aria-label', 'Resume train');
      return;
    }
    if (motion?.playState === 'paused') {
      motion.play();
      ride.querySelector('span').textContent = 'Pause';
      ride.setAttribute('aria-label', 'Pause train');
      return;
    }
    // Leave the frame before looping back from the station on the left.
    const trip = train.animate(
      [
        { transform: 'translateX(0px)' },
        { transform: 'translateX(840px)', offset: 0.45, easing: 'steps(1, end)' },
        { transform: 'translateX(-1024px)', offset: 0.46 },
        { transform: 'translateX(0px)' },
      ],
      { duration: 4300, easing: 'linear' }
    );
    motion = trip;
    ride.querySelector('span').textContent = 'Pause';
    ride.setAttribute('aria-label', 'Pause train');
    const reset = () => {
      if (motion !== trip) return;
      ride.querySelector('span').textContent = 'Run train';
      ride.setAttribute('aria-label', 'Run the train across the bridge');
    };
    motion.onfinish = motion.oncancel = reset;
  });
}
