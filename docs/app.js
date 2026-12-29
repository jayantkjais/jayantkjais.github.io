import { setupPatches } from './patches.js';
import { setupTheme } from './scene.js';
import { setupInbox, setupPolicy } from './review.js';

const get = (id) => document.getElementById(id);
const choices = [...document.querySelectorAll('.tools a')];
const examples = choices.map((link) => get(link.hash.slice(1)));
const dock = document.querySelector('.tools');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let current = -1;
let motion;

function select(hash, navigation = 'click') {
  const requested = choices.findIndex((link) => link.hash === hash);
  if (requested < 0 && current >= 0 && hash) return;
  const index = Math.max(0, requested);
  const previous = current;
  current = index;
  choices.forEach((link, i) => {
    const selected = i === index;
    link.setAttribute('aria-selected', String(selected));
    if (selected) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
    link.tabIndex = selected ? 0 : -1;
    examples[i].hidden = !selected;
    examples[i].inert = !selected;
  });
  document.body.classList.add('ready');
  const tab = choices[index];
  if (navigation === 'keyboard') tab.focus({ preventScroll: true });

  // Anchor navigation should reveal the controls too. Switching projects in
  // place must leave the selected tab under the user's finger.
  if (navigation === 'link' && requested >= 0) {
    dock.scrollIntoView({ block: 'start' });
  }
  motion?.cancel();
  if (previous !== -1 && index !== previous && !reduced.matches) {
    const paper = examples[index].querySelector('.paper');
    const distance = previous < index ? 12 : -12;
    motion = paper.animate?.(
      [
        { transform: 'translateX(' + distance + 'px)', opacity: 0.65 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 200, easing: 'cubic-bezier(.2,.75,.35,1)' }
    );
  }
}

function activate(link, source) {
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  select(link.hash, source);
}

dock.setAttribute('role', 'tablist');
choices.forEach((link, index) => {
  const panel = examples[index];
  link.setAttribute('role', 'tab');
  link.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', link.id);
  panel.tabIndex = 0;
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    activate(link, 'click');
  });
  link.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const last = choices.length - 1;
    const keys = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
      ' ': index,
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    activate(choices[keys[event.key]], 'keyboard');
  });
});
window.addEventListener('hashchange', () => select(location.hash, 'link'));
reduced.addEventListener('change', () => {
  if (reduced.matches) motion?.cancel();
});

function download(name, content, type) {
  const file = new Blob([content], { type: type + ';charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 15000);
}

function copyDiff() {
  const mode = document.querySelector('[name=diff]:checked').value;
  const policy = mode === 'returns';
  get('policy').hidden = !policy;
  get('day-control').hidden = !policy;
  get('diff-title').textContent = policy ? 'Can I still return it?' : 'What changed on the page?';
  get('delta').parentElement.hidden = policy;
  get('diff-intro').textContent = policy
    ? 'The shop’s old page says 30 days. Its new page says 14. Pick a day to see how the answer changes.'
    : 'The garden shop changed one sentence. Compare the main text with the full page to see what the footer adds.';
  if (policy) {
    get('diff-command').textContent =
      "python3 -m static_copy_diff --html --title 'Returns and exchanges' examples/returns/published.html examples/returns/draft.html > review.html";
    return;
  }
  const full = mode === 'all';
  const rows = [
    ' Welcome to the garden',
    '-Explore our seasonal collection.',
    ...(full ? ['-Cookie preferences', '-Garden shop footer, updated in March'] : []),
    '+Explore our spring collection.',
    ...(full ? ['+Manage cookie settings', '+Garden shop footer, updated in April'] : []),
  ];
  get('delta').replaceChildren(
    ...rows.map((text) => {
      const line = document.createElement('span');
      line.className = text[0] === '+' ? 'added' : text[0] === '-' ? 'removed' : '';
      line.textContent = text;
      return line;
    })
  );
  get('diff-command').textContent =
    'python3 -m static_copy_diff ' +
    (full ? '' : '--include main --exclude .cookie-banner ') +
    'examples/before.html examples/after.html';
}

for (const input of document.querySelectorAll('[name=diff]'))
  input.addEventListener('change', copyDiff);
for (const details of document.querySelectorAll('.actions details')) {
  const copy = document.createElement('button');
  const code = details.querySelector('code');
  copy.type = 'button';
  copy.textContent = 'Copy command';
  copy.setAttribute('aria-live', 'polite');
  let timer;
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      copy.textContent = 'Copied';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(code);
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = 'Selected for copying';
    }
    clearTimeout(timer);
    timer = setTimeout(() => (copy.textContent = 'Copy command'), 2500);
  };
  details.append(copy);
}

copyDiff();
setupTheme();
setupPolicy();
setupInbox(download);
setupPatches();
select(location.hash);
window.addEventListener('pageshow', (event) => {
  if (!event.persisted && choices.some((link) => link.hash === location.hash))
    dock.scrollIntoView({ block: 'start' });
});
