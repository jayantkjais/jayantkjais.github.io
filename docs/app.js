import { setupScene } from './scene.js';
import { setupTable } from './inventory.js';
import { checkRedirects } from './redirects/check.js';
import { createPathChecker, isRequestPath } from './redirects/path-check.js';
import { evaluateExpectations } from './redirects/expectations.js';

const get = (id) => document.getElementById(id);
const choices = [...document.querySelectorAll('.tools a[href^="#"]')];
const examples = choices.map((link) => get(link.hash.slice(1)));

function select(hash, focus = false) {
  const active = choices.findIndex((item) => item.hash === hash);
  if (active < 0 && document.body.classList.contains('ready')) return;
  const index = Math.max(0, active);
  choices.forEach((link, i) => {
    if (index === i) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
    examples[i].hidden = i !== index;
  });
  document.body.classList.add('ready');
  if (focus) {
    const heading = examples[index].querySelector('h3');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
  if (active >= 0) {
    const target = window.matchMedia('(max-width: 719px)').matches ? examples[index] : get('tools');
    const rect = target.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > innerHeight) target.scrollIntoView({ block: 'start' });
  }
}

for (const link of choices)
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    select(link.hash, event.detail === 0);
  });
window.addEventListener('hashchange', () => select(location.hash));

const path = get('pathname');
const editor = get('rule-edit');
const sample = [...get('rule-list').querySelectorAll('[data-line]')]
  .map((node) => node.textContent)
  .join('\n');
const feedback = get('rule-status');
const saveRules = get('save-rules');
editor.value = sample;
get('edit').hidden = false;
let parsed = checkRedirects(sample);
let previewLimit = '';
let checkPath = null;
let currentCase = null;
const saved = new Map();
const keep = get('keep');
keep.hidden = false;

function updateTests() {
  const panel = get('case-list');
  const list = get('cases');
  panel.hidden = saved.size === 0;
  if (!saved.size) {
    list.replaceChildren();
    return;
  }
  const cases = Array.from(saved.values());
  const suite = checkPath ? evaluateExpectations(parsed.rules, cases) : null;
  get('case-count').textContent = suite
    ? suite.counts.pass +
      ' passed, ' +
      suite.counts.fail +
      ' changed, ' +
      suite.counts.review +
      ' to review'
    : 'Fix the rules to run these tests.';
  list.replaceChildren(
    ...cases.map((entry, index) => {
      const item = document.createElement('li');
      const test = document.createElement('button');
      test.className = 'jump';
      test.type = 'button';
      test.textContent = entry.path;
      test.setAttribute('aria-label', 'Preview ' + entry.path);
      test.addEventListener('click', () => {
        path.value = entry.path;
        redirect();
        path.focus();
      });
      const note = document.createElement('span');
      const result = suite?.results[index];
      const outcome = result?.outcome;
      const expected = entry.to === null ? 'no match' : entry.status + ' ' + entry.to;
      const actual = result?.actual;
      const decision = actual ? actual.status + ' ' + actual.to : 'no match';
      note.textContent =
        outcome === 'pass'
          ? 'Pass · ' + expected
          : outcome === 'fail'
            ? 'Expected ' + expected + ' · now ' + decision
            : outcome === 'review'
              ? 'Review line ' + result.uncertain[0] + ' · expected ' + expected
              : 'Waiting · ' + expected;
      note.className = outcome || 'pending';
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'remove';
      remove.textContent = 'Remove';
      remove.setAttribute('aria-label', 'Remove test for ' + entry.path);
      remove.addEventListener('click', () => {
        saved.delete(entry.path);
        updateTests();
        redirect();
        const actions = list.querySelectorAll('.remove');
        (actions[Math.min(index, actions.length - 1)] || (!keep.disabled ? keep : path)).focus();
      });
      item.append(test, note, remove);
      return item;
    })
  );
}

keep.addEventListener('click', () => {
  if (!currentCase || keep.disabled) return;
  saved.set(currentCase.path, currentCase);
  updateTests();
  redirect();
  path.focus();
});

get('cases-file').addEventListener('click', () => {
  download(
    'routes.json',
    JSON.stringify(Array.from(saved.values()), null, 2) + '\n',
    'application/json'
  );
});

function showRules() {
  if (previewLimit) {
    get('rule-list').replaceChildren();
    get('rule-list').hidden = true;
    return;
  }
  get('rule-list').replaceChildren(
    ...editor.value.split(/\r?\n/).map((text, index) => {
      const row = document.createElement('code');
      row.dataset.line = String(index + 1);
      row.textContent = text || ' ';
      if (text.trimStart().startsWith('#')) row.className = 'comment';
      return row;
    })
  );
}
function inspectRules() {
  document.querySelector('.presets').hidden = editor.value !== sample;
  // Bound both the parsing work and the number of rendered line nodes.
  previewLimit =
    editor.value.length > 16000
      ? 'The preview accepts up to 16,000 characters.'
      : editor.value.split('\n').length > 2100
        ? 'The preview accepts up to 2,100 lines.'
        : '';
  parsed = previewLimit
    ? { rules: [], diagnostics: [{ line: null, severity: 'error', message: previewLimit }] }
    : checkRedirects(editor.value);
  const notes = parsed.diagnostics;
  const entries = notes.slice(0, 4).map((note) => {
    const row = document.createElement('p');
    row.textContent = (note.line === null ? 'File' : 'Line ' + note.line) + ' · ' + note.message;
    return row;
  });
  feedback.hidden = !notes.length;
  if (notes.length > entries.length) {
    const other = document.createElement('p');
    other.textContent = 'And ' + (notes.length - entries.length) + ' more. Fix these first.';
    entries.push(other);
  }
  feedback.replaceChildren(...entries);
  editor.setAttribute('aria-invalid', String(notes.some((note) => note.severity === 'error')));
  const changed = editor.value !== sample;
  saveRules.hidden = !changed;
  get('rule-file').hidden = changed;
  const invalid = notes.some((note) => note.severity === 'error');
  const tooLong = !previewLimit && editor.value.split('\n').some((line) => line.length > 1000);
  checkPath = invalid || tooLong ? null : createPathChecker(parsed.rules);
  updateTests();
  redirect();
}
function redirect() {
  const value = path.value;
  const valid = isRequestPath(value);
  const route = get('route');
  const errors = parsed.diagnostics.some((note) => note.severity === 'error');
  const tooLong = !errors && !checkPath;
  const preview = valid && checkPath?.(value);
  const result = preview && preview.matches[0];
  const unknown =
    preview && preview.unmodeledLines.some((number) => !result || number < result.line);
  const issue = !valid || errors || tooLong || unknown;
  currentCase = issue
    ? null
    : result
      ? { path: value, to: result.destination, status: result.status }
      : { path: value, to: null };
  const recorded = saved.get(value);
  const same =
    currentCase &&
    recorded &&
    currentCase.to === recorded.to &&
    currentCase.status === recorded.status;
  const full = !recorded && saved.size >= 50;
  keep.disabled = !currentCase || !!same || full;
  keep.textContent = full
    ? '50 tests saved'
    : same
      ? 'Test saved'
      : recorded
        ? 'Update test'
        : 'Save as test';
  const list = get('rule-list');
  const last = list.querySelector('.matched');
  const next = !issue && result ? list.children[result.line - 1] : null;
  if (last !== next) {
    last?.classList.remove('matched');
    next?.classList.add('matched');
    if (!list.hidden && next && list.scrollHeight > list.clientHeight) {
      list.scrollTop =
        next.offsetTop - list.offsetTop - (list.clientHeight - next.offsetHeight) / 2;
    }
  }
  path.setAttribute('aria-invalid', String(!valid));
  route.classList.toggle('error', !!issue || !result);
  route.closest('.verdict').classList.toggle('miss', !!issue || !result);
  for (const preset of document.querySelectorAll('[data-route]'))
    preset.setAttribute('aria-pressed', String(preset.dataset.route === value));
  route.textContent = !valid
    ? 'Enter a path starting with / and omit spaces, queries and fragments.'
    : previewLimit
      ? 'Use the command below to check the full file.'
      : errors
        ? 'Fix the file errors before previewing this path.'
        : tooLong
          ? 'Shorten lines to 1,000 characters for this preview.'
          : unknown
            ? 'An earlier rule uses syntax the preview cannot evaluate.'
            : result
              ? result.status +
                (result.status === 200 ? ' proxy to ' : ' redirect to ') +
                result.destination
              : 'No rule matches this path.';
  get('route-command').textContent = valid
    ? 'node bin/pages-redirect-check.js --path ' +
      "'" +
      value.replaceAll("'", "'\\''") +
      "' " +
      (saved.size ? '--expect routes.json ' : '') +
      (editor.value === sample ? 'examples/_redirects' : './_redirects')
    : 'Enter a valid path first.';
  const copy = get('route-command').closest('details').querySelector('button');
  if (copy) copy.disabled = !valid;
}
function toggleEditor(edit, focus = true) {
  editor.hidden = get('edit-note').hidden = !edit;
  get('rule-list').hidden = edit;
  get('edit').textContent = edit ? 'Show match' : 'Edit rules';
  get('edit').setAttribute('aria-expanded', String(edit));
  if (!edit) {
    showRules();
    redirect();
  } else if (focus) editor.focus();
}

get('edit').addEventListener('click', () => toggleEditor(editor.hidden));
editor.addEventListener('input', inspectRules);
editor.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    toggleEditor(false);
    get('edit').focus();
  }
});
path.addEventListener('input', redirect);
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
saveRules.addEventListener('click', () => download('_redirects', editor.value, 'text/plain'));
get('restore').addEventListener('click', () => {
  path.value = path.defaultValue;
  editor.value = sample;
  document.querySelector('.presets').hidden = false;
  inspectRules();
  toggleEditor(false);
  path.focus();
});

function copyDiff() {
  const mode = document.querySelector('[name=diff]:checked').value;
  const policy = mode === 'returns';
  get('policy').hidden = !policy;
  get('delta').parentElement.hidden = policy;
  get('diff-intro').textContent = policy
    ? 'A shop shortened its return window. Open any line to see it in the policy.'
    : 'Compare two garden shop pages. Switch to the main text to skip the cookie banner and footer.';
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

toggleEditor(false);
inspectRules();
for (const item of document.querySelectorAll('[data-route]')) {
  item.addEventListener('click', () => {
    path.value = item.dataset.route;
    redirect();
  });
}
setupTable(download);
copyDiff();
setupScene();
select(location.hash);
