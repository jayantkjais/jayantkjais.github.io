import { contributions, checked } from './merges.js';

const size = 6;
export function findChanges(query) {
  const terms = query.toLowerCase().trim().split(/\s+/);
  return contributions.filter(([project, number, title]) => {
    const text = (project + ' #' + number + ' ' + title).toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}

export function setupLog() {
  const get = (id) => document.getElementById(id);
  const query = get('query');
  const list = get('history');
  const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const updated = new Date(checked).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
  const projects = new Set(contributions.map(([name]) => name));
  get('record-count').textContent =
    `${contributions.length} of my pull requests merged across ${projects.size} other projects as of ${updated}.`;
  let offset = 0;
  function render(from) {
    const results = findChanges(query.value);
    offset = Math.max(0, Math.min(from, Math.floor((results.length - 1) / size) * size));
    const end = Math.min(results.length, offset + size);
    list.replaceChildren();
    for (const [project, number, title, merged] of results.slice(offset, end)) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = `https://github.com/${project}/pull/${number}`;
      const name = document.createElement('strong');
      name.textContent = project;
      const numberText = document.createElement('span');
      numberText.textContent = ' #' + number;
      name.append(numberText);
      const change = document.createElement('span');
      change.textContent = title;
      const time = document.createElement('time');
      time.dateTime = merged;
      time.textContent = date.format(new Date(merged));
      link.append(name, change, time);
      item.append(link);
      list.append(item);
    }
    get('total').textContent = results.length
      ? `${offset + 1}–${end} of ${results.length}`
      : 'No matches. Try a project name or a shorter phrase.';
    get('prev').disabled = offset === 0;
    get('next').disabled = end === results.length;
  }
  function advance(delta) {
    render(offset + delta);
    if (get('next').disabled) get('prev').focus({ preventScroll: true });
    if (get('prev').disabled) get('next').focus({ preventScroll: true });
  }
  query.addEventListener('input', () => render(0));
  get('prev').addEventListener('click', () => advance(-size));
  get('next').addEventListener('click', () => advance(size));
  get('clear').addEventListener('click', () => {
    query.value = '';
    render(0);
    query.focus();
  });
  render(0);
  get('directory').hidden = false;
}
