// Frame numbers are zero-based. The overview test uses 30,000 / 1,001 fps.
export function timestamp(frame) {
  const seconds = frame * 1001 / 30000;
  const tenths = Math.round(seconds * 10);
  const stamp = (minutes, remainder) =>
    minutes + ':' + remainder.toFixed(1).padStart(4, '0');
  return {
    time: seconds.toFixed(3),
    before: stamp(Math.floor(seconds / 60), seconds % 60),
    after: stamp(Math.floor(tenths / 600), (tenths % 600) / 10),
  };
}

function clock(minutes) {
  const pad = (n) => String(n).padStart(2, '0');
  return pad(Math.floor(minutes / 60)) + ':' + pad(minutes % 60);
}

// A task with no explicit hour. Use local wall time, as in Daybook.
export function tonight(now) {
  const start = Math.max(18 * 60, now);
  const end = now >= 21 * 60 ? 'midnight' : '21:00';
  return { when: clock(now), window: clock(start) + ' – ' + end };
}

function setupFilm() {
  const range = document.querySelector('#frame');
  const film = document.querySelector('.film');
  const frames = film.querySelectorAll('.frames i');
  const back = document.querySelector('#back-frame');
  const forward = document.querySelector('#forward-frame');
  const reset = document.querySelector('#frame-reset');
  function showFrame() {
    const frame = range.valueAsNumber;
    const { time, before, after } = timestamp(frame);
    const error = before !== after;
    film.dataset.error = String(error);
    document.querySelector('#raw').textContent = time + ' s';
    document.querySelector('#old-stamp').textContent = before;
    document.querySelector('#fixed-stamp').textContent = after;
    document.querySelector('#frame-no').textContent = 'Frame ' + frame;
    back.disabled = frame === Number(range.min);
    forward.disabled = frame === Number(range.max);
    reset.textContent = error ? 'Step back' : 'Find the bug';
    range.setAttribute('aria-valuetext', `Frame ${frame}, ${time} seconds. Before ${before}, after ${after}.`);
    frames.forEach((cell, index) => {
      const f = frame + index - 1;
      const phase = (f - 1797) * Math.PI / 6;
      cell.style.setProperty('--y', (-37 * Math.sin(phase)).toFixed(2) + '%');
      cell.style.setProperty('--x', (1.3 * (f - 1797) + 18 * (index - 1)).toFixed(2) + '%');
      cell.style.setProperty('--angle', (-22 * Math.sin(phase) - 2).toFixed(2) + 'deg');
      cell.dataset.index = f;
    });
  }
  back.addEventListener('click', () => { range.stepDown(); showFrame(); });
  forward.addEventListener('click', () => { range.stepUp(); showFrame(); });
  reset.addEventListener('click', () => {
    if (film.dataset.error === 'true') range.stepDown();
    else range.value = '1797';
    showFrame();
  });
  range.addEventListener('input', showFrame);
  showFrame();
}

function setupEvening() {
  const range = document.querySelector('#sent');
  const time = document.querySelector('#send-time');
  const plan = document.querySelector('#slot');
  const dial = document.querySelector('.dial');
  const toggle = document.querySelector('#late');
  function schedule() {
    const now = range.valueAsNumber;
    const result = tonight(now);
    time.textContent = result.when;
    plan.textContent = result.window;
    range.setAttribute('aria-valuetext', `Sent at ${result.when}. Available from ${result.window.replace(' – ', ' to ')}.`);
    dial.style.setProperty('--hour', now / 2 + 'deg');
    dial.style.setProperty('--minutes', now * 6 + 'deg');
    toggle.textContent = now < 1260 ? 'Try 22:30' : 'Try 15:00';
  }
  toggle.addEventListener('click', () => {
    range.value = range.valueAsNumber < 1260 ? '1350' : '900';
    schedule();
  });
  range.addEventListener('input', schedule);
  schedule();
}

// Keep normal fragment links usable without JavaScript, including old bookmarks.
function setupScenes() {
  const nav = document.querySelector('.views');
  const links = Array.from(nav.querySelectorAll('a'));
  const panels = links.map(link => document.querySelector(link.hash));
  nav.setAttribute('role', 'tablist');
  links.forEach((link, i) => {
    link.setAttribute('role', 'tab');
    link.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', link.id);
    panels[i].tabIndex = 0;
  });

  function select(index) {
    links.forEach((link, i) => {
      link.setAttribute('aria-selected', String(i === index));
      link.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
  }

  function activate(index) {
    select(index);
    const hash = links[index].hash;
    if (location.hash !== hash) history.replaceState(history.state, '', hash);
  }

  links.forEach((link, i) => {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
      event.preventDefault();
      activate(i);
    });
    link.addEventListener('keydown', (event) => {
      const keys = {
        Home: 0, End: links.length - 1, ' ': i,
        ArrowRight: (i + 1) % links.length,
        ArrowLeft: (i + links.length - 1) % links.length,
      };
      if (!Object.hasOwn(keys, event.key)) return;
      const dest = keys[event.key];
      event.preventDefault();
      activate(dest);
      links[dest].focus();
    });
  });

  const navigate = () => {
    const index = links.findIndex((link) => link.hash === location.hash);
    if (index < 0) return;
    select(index);
    nav.scrollIntoView({ block: 'start' });
  };
  select(0);
  navigate();
  window.addEventListener('hashchange', navigate);
  window.addEventListener('pageshow', event => {
    if (!event.persisted) document.fonts.ready.then(navigate);
  });
}

export function setupDemos() {
  setupFilm();
  setupEvening();
  setupScenes();
  for (const controls of document.querySelectorAll('[data-controls]')) controls.hidden = false;
}
