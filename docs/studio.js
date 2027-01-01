import { setupTheme } from './scene.js';
import { brightenChanges, eagle, inspectBackup, readPhoto, sample } from './samples.js';

const get = id => document.getElementById(id);
const text = (tag, value) => {
  const node = document.createElement(tag);
  node.textContent = value;
  return node;
};

function setupAssay() {
  const stage = get('compare');
  const original = stage.querySelector('.png');
  const copy = stage.querySelector('.jpeg');
  const slider = get('wipe');
  const diff = get('diff');
  const canvas = stage.querySelector('canvas');
  const status = get('image-note');

  function slide() {
    stage.style.setProperty('--cut', slider.value + '%');
    slider.setAttribute('aria-valuetext', slider.value + '% original');
  }

  function drawMap() {
    canvas.width = copy.naturalWidth;
    canvas.height = copy.naturalHeight;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Cannot read pixels');
    const read = image => {
      ctx.drawImage(image, 0, 0);
      return ctx.getImageData(0, 0, canvas.width, canvas.height);
    };
    const source = read(original);
    const result = read(copy);
    brightenChanges(source.data, result.data);
    ctx.putImageData(result, 0, 0);
  }

  function toggle() {
    const useMap = canvas.hidden;
    if (useMap && !canvas.dataset.drawn) {
      try {
        drawMap();
        canvas.dataset.drawn = 'true';
      } catch {
        status.textContent = 'Couldn’t draw the pixel changes.';
        return;
      }
    }
    canvas.hidden = !useMap;
    diff.textContent = useMap ? 'Show JPEG' : 'Show differences';
    status.textContent = useMap ? 'JPEG changes ×10' : 'Drag to compare';
    if (useMap && slider.valueAsNumber > 80) {
      slider.value = '48';
      slide();
    }
  }

  async function load() {
    if (diff.getAttribute('aria-disabled') === 'true') return;
    diff.setAttribute('aria-disabled', 'true');
    status.textContent = 'Loading the original…';
    try {
      const display = async (image, record) => {
        const file = await readPhoto(record);
        const url = URL.createObjectURL(file);
        try {
          image.src = url;
          await image.decode();
          if (image === copy) image.hidden = false;
        } finally {
          URL.revokeObjectURL(url);
        }
      };
      const results = await Promise.allSettled([display(original, eagle[0]), display(copy, eagle[1])]);
      if (results.some(result => result.status === 'rejected')) throw new Error('Incomplete photo pair');
      original.hidden = false;
      const captions = get('records');
      captions.querySelectorAll('span').forEach((el, i) => { el.textContent = eagle[i].label; });
      captions.hidden = false;
      slide();
      slider.disabled = false;
      stage.dataset.ready = 'true';
      diff.onclick = toggle;
      diff.textContent = 'Show differences';
      status.textContent = 'Drag to compare';
    } catch {
      status.textContent = 'Couldn’t verify both files.';
      diff.textContent = 'Retry';
      diff.onclick = load;
    } finally {
      diff.removeAttribute('aria-disabled');
      diff.disabled = false;
    }
  }

  slider.addEventListener('input', slide);
  return load;
}

function setupBackup() {
  const check = get('scan');
  const audit = get('audit');
  const count = get('count');
  const photos = document.querySelector('.prints');
  for (const image of photos.querySelectorAll('img')) image.src = image.dataset.src;
  check.disabled = false;
  check.addEventListener('click', async () => {
    if (!audit.hidden) {
      audit.hidden = true;
      photos.hidden = false;
      count.textContent = '6 files · 5 copies';
      check.textContent = 'Check backup';
      return;
    }
    if (check.getAttribute('aria-disabled') === 'true') return;
    check.setAttribute('aria-disabled', 'true');
    count.textContent = 'Comparing files…';
    try {
      const result = await inspectBackup();
      const details = audit.querySelector('ul');
      const rows = result.filter(row => row.status !== 'same');
      const matches = result.filter(row => row.status === 'same' || row.status === 'renamed');
      details.replaceChildren(...rows.map(row => {
        const item = document.createElement('li');
        const filename = row.path.split('/').pop();
        const label = row.status === 'renamed' ? 'Now ' + row.copy.split('/').pop()
          : row.status === 'missing' ? 'Missing' : 'Caption lost';
        item.dataset.status = row.status;
        item.append(text('span', filename), text('strong', label));
        return item;
      }));
      const changed = result.length - matches.length;
      get('receipt-title').textContent = changed ? 'Keep the card for now.' : 'Every file matches.';
      count.textContent = matches.length + ' of ' + result.length + ' match';
      photos.hidden = true;
      audit.hidden = false;
      check.textContent = 'Show photos';
    } catch {
      count.textContent = 'Couldn’t check the files.';
      check.textContent = 'Retry';
    } finally {
      check.removeAttribute('aria-disabled');
    }
  });
}

function setupTabs({ asBookmarks, missingLinks }) {
  const search = get('find-tabs');
  const save = get('export-tabs');
  const area = get('bookmarks');
  const note = get('tab-note');
  const original = get('lists');
  const heading = document.querySelector('.window-bar strong');
  let folders = new Map();

  function selected() {
    return Array.from(area.querySelectorAll('input:checked')).flatMap(input => folders.get(input.value));
  }
  function update() {
    const total = selected().length;
    note.textContent = total + (total === 1 ? ' link' : ' links') + ' selected';
    save.disabled = total === 0;
  }
  area.addEventListener('change', update);
  save.addEventListener('click', () => {
    const html = asBookmarks(selected());
    const link = document.createElement('a');
    link.download = 'tabspool-sample.html';
    link.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  });
  search.disabled = false;
  search.addEventListener('click', async event => {
    if (search.getAttribute('aria-disabled') === 'true') return;
    if (!area.hidden) {
      original.hidden = false;
      save.hidden = area.hidden = true;
      note.textContent = 'Two sample lists';
      heading.textContent = 'Browser recovery';
      search.textContent = 'Find missing tabs';
      return;
    }
    search.setAttribute('aria-disabled', 'true');
    note.textContent = 'Reading both lists…';
    try {
      const read = async name => (await sample(name + '.txt')).text();
      const [a, b] = await Promise.all([read('reading-list'), read('already-saved')]);
      const links = missingLinks(a, b);
      folders = new Map();
      for (const link of links) {
        if (!folders.has(link.group)) folders.set(link.group, []);
        folders.get(link.group).push(link);
      }
      const field = area.querySelector('fieldset');
      field.replaceChildren(text('legend', 'Select folders to save'));
      for (const [folder, entries] of folders) {
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.value = folder;
        input.checked = true;
        const label = document.createElement('label');
        label.append(input, text('span', folder), text('b', entries.length));
        field.append(label);
      }
      heading.textContent = links.length + ' missing bookmarks';
      original.hidden = true;
      save.hidden = area.hidden = false;
      search.textContent = 'Reset';
      update();
      if (event.detail === 0 && document.activeElement === search) field.querySelector('input')?.focus();
    } catch {
      note.textContent = 'Couldn’t read both lists.';
      search.textContent = 'Retry';
    } finally {
      search.removeAttribute('aria-disabled');
    }
  });
}

function setupFerry({ seatRequest }) {
  const control = get('seats');
  const reset = get('start-again');
  const title = get('seat-title');
  const note = get('seat-note');
  const group = document.querySelector('.seats');
  let phase = 'start';

  function render(state) {
    phase = state;
    get('pass').dataset.view = state;
    reset.hidden = state === 'start';
    group.replaceChildren();
    if (state === 'start') {
      title.textContent = 'Choose a seat';
      note.textContent = 'You have one adult ticket.';
      get('phase').textContent = 'Old tab';
      control.textContent = 'Check seats';
      for (let i = 0; i < 5; i++) group.append(document.createElement('i'));
      return;
    }
    const response = seatRequest(state);
    if (!response.seats) {
      title.textContent = 'The seat map won’t load.';
      note.textContent = response.file + ' is missing.';
      get('phase').textContent = '404';
      control.textContent = 'Keep old file';
      return;
    }
    const restored = state === 'retained';
    title.textContent = restored ? 'Your booking is still open.' : 'You started a new booking.';
    note.textContent = 'Pick a seat on the upper deck.';
    control.textContent = restored ? 'Reload tab' : 'Keep old file';
    get('phase').textContent = '200';
    const [, first, last] = response.seats.match(/(\d+)–(\d+)$/);
    for (let number = Number(first); number <= Number(last); number++) {
      const seat = text('button', number);
      seat.type = 'button';
      seat.setAttribute('aria-label', 'Seat ' + number);
      seat.setAttribute('aria-pressed', 'false');
      seat.addEventListener('click', () => {
        for (const other of group.children) other.setAttribute('aria-pressed', String(other === seat));
        title.textContent = 'Seat ' + number + ' selected';
        note.textContent = 'Sample booking only. No seat was reserved.';
      });
      group.append(seat);
    }
  }
  control.disabled = false;
  control.addEventListener('click', event => {
    render(phase === 'start' ? 'old' : phase === 'retained' ? 'refreshed' : 'retained');
    if (event.detail === 0) group.querySelector('button')?.focus();
  });
  reset.addEventListener('click', () => {
    render('start');
    control.focus({ preventScroll: true });
  });
}

function setupMove({ checkMove }) {
  const toggle = get('move');
  const options = document.querySelectorAll('[data-path]');
  const route = document.querySelector('.route');
  function show(target) {
    const result = checkMove(target);
    route.dataset.lost = String(result.changes !== 0);
    for (const button of options) {
      button.setAttribute('aria-pressed', String(button.dataset.path === target));
    }
    const [owner, tests, guide] = route.querySelectorAll('dd');
    const parts = result.path.split('/');
    const path = document.createDocumentFragment();
    for (const part of parts) {
      if (path.firstChild) path.append('/', document.createElement('wbr'));
      path.append(part);
    }
    get('file-name').replaceChildren(path);
    owner.textContent = result.owners;
    tests.textContent = result.tests ? 'Run' : 'Skipped';
    guide.textContent = result.guide ? 'Kept' : 'Lost';
    toggle.textContent = target === 'package' ? 'Try payments' : 'Try packages';
    get('move-note').textContent = result.changes ? result.changes + ' rules change' : 'All rules kept';
  }
  for (const button of options) {
    button.disabled = false;
    button.addEventListener('click', () => show(button.dataset.path));
  }
  toggle.disabled = false;
  toggle.addEventListener('click', () => show(route.dataset.lost === 'true' ? 'service' : 'package'));
  show('package');
}

// Keep older bookmarks useful even though the home page now opens on the tools.
const archive = new Set([
  '#examples', '#video', '#tonight', '#patches', '#vim-table-mode', '#oh-my-zsh',
  '#kin-openapi', '#cascadia', '#nui', '#tmuxinator', '#vimtex', '#vim-airline',
]);

function setupPortfolio() {
  setupTheme();
  const tasks = new Map([
    ['frameassay', setupAssay()], ['keepsake-check', setupBackup],
    ['tabspool', () => import('./tabs-example.js').then(setupTabs)],
    ['pathlift', () => import('./ticket.js').then(setupFerry)],
    ['movelint', () => import('./move-example.js').then(setupMove)],
  ]);
  const bar = document.querySelector('.projects');
  const tabs = [...bar.children];
  const projects = tabs.map(tab => get(tab.hash.slice(1)));
  const activeIndex = () => tabs.findIndex(tab => tab.hash === location.hash);

  function select(index) {
    for (const [i, tab] of tabs.entries()) {
      const current = i === index;
      tab.setAttribute('aria-selected', String(current));
      tab.tabIndex = current ? 0 : -1;
      projects[i].hidden = !current;
    }
    const id = projects[index].id;
    const start = tasks.get(id);
    if (start) {
      tasks.delete(id);
      const work = projects[index].querySelector('.work');
      work.setAttribute('aria-busy', 'true');
      Promise.resolve().then(start).catch(() => {
        const fallback = text('p', 'This example couldn’t load. ');
        const direct = projects[index].querySelector('h2 a');
        const link = text('a', 'Open ' + direct.textContent.trim());
        link.href = direct.href;
        fallback.append(link);
        fallback.setAttribute('role', 'status');
        work.replaceChildren(fallback);
      }).finally(() => work.removeAttribute('aria-busy'));
    }
  }

  function follow(index, push) {
    if (push && tabs[index].hash !== location.hash) history.pushState(null, '', tabs[index].hash);
    select(index);
    tabs[index].focus({ preventScroll: true });
    const box = bar.getBoundingClientRect();
    const preview = projects[index].querySelector('.work').getBoundingClientRect();
    if (box.top < -2 || box.bottom > innerHeight || (preview.bottom > innerHeight && box.top > 36)) {
      bar.scrollIntoView({ block: 'start' });
    }
  }

  function sync() {
    if (archive.has(location.hash)) {
      location.replace('examples.html' + location.search + location.hash);
      return;
    }
    const index = activeIndex();
    if (index >= 0) select(index);
    else if (!location.hash) select(0);
  }

  bar.setAttribute('role', 'tablist');
  tabs.forEach((tab, i) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', projects[i].id);
    projects[i].setAttribute('role', 'tabpanel');
    projects[i].setAttribute('tabindex', '0');
    projects[i].setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', e => {
      if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      follow(i, true);
    });
    tab.addEventListener('keydown', e => {
      if (e.key === ' ') {
        e.preventDefault();
        follow(i, true);
        return;
      }
      const keys = {ArrowLeft: (i + tabs.length - 1) % tabs.length,
        ArrowRight: (i + 1) % tabs.length, Home: 0, End: tabs.length - 1};
      if (Object.hasOwn(keys, e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        follow(keys[e.key], true);
      }
    });
  });
  window.addEventListener('hashchange', sync);
  const deep = activeIndex();
  if (deep < 0 && !archive.has(location.hash)) select(0);
  else sync();
  if (deep >= 0) {
    const link = location.hash;
    const align = () => {
      if (location.hash === link) get('tools').scrollIntoView({ block: 'start' });
    };
    // Native fragment navigation runs after scripts on a fresh page.
    requestAnimationFrame(align);
    window.addEventListener('load', align, { once: true });
  }
  document.documentElement.classList.add('interactive');
}

setupPortfolio();
