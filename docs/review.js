// This is the return-window example in static-copy-diff/examples/returns.
// These cutoffs illustrate the two drafts. They are not shopping advice.
export function returnWindow(day) {
  if (!Number.isInteger(day) || day < 1 || day > 45) throw new RangeError('Choose day 1 to 45.');
  if (day <= 14) return { result: 'both', text: 'Both versions allow the return.' };
  if (day <= 30)
    return { result: 'changed', text: 'The old policy allows it. The draft does not.' };
  return { result: 'neither', text: 'Both return windows have closed.' };
}

export function setupPolicy() {
  const control = document.getElementById('days');
  const age = document.getElementById('age');
  const verdict = document.getElementById('decision');
  const showWindow = (id, available) => {
    const stamp = document.getElementById(id);
    stamp.querySelector('strong').textContent = available ? 'Accepted' : 'Too late';
    stamp.dataset.open = String(available);
  };
  const review = () => {
    const day = control.valueAsNumber;
    const { result, text } = returnWindow(day);
    age.value = String(day);
    showWindow('old-window', day <= 30);
    showWindow('new-window', day <= 14);
    control.setAttribute(
      'aria-valuetext',
      day + (day === 1 ? ' day' : ' days') + ' since delivery'
    );
    verdict.dataset.result = result;
    verdict.textContent = text;
  };
  control.addEventListener('input', review);
  review();
}

export function reminder(done, phrase) {
  if (!done.has('sent')) {
    if (done.has('arrived') || done.has('reply'))
      return 'Confirm that the test you sent contains this exact phrase.';
    return 'This checklist stays in this tab. It never sends a message.';
  }
  if (!done.has('arrived')) return 'Search the inbox and spam folder for ' + phrase + '.';
  if (!done.has('reply')) return 'Reply from the inbox and check that the sender gets it.';
  if (done.size < 7) return 'Delivery confirmed. Finish the remaining checks on your site.';
  return 'All seven checks passed. Remove the test message from your inbox and CRM.';
}

export function testPhrase() {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return (
    'FORM-TEST-' +
    Array.from(bytes, (x) => x.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function setupInbox(download) {
  const byId = (id) => document.getElementById(id);
  const audit = byId('audit');
  const boxes = [...audit.querySelectorAll('input')];
  const phrase = byId('phrase');
  const reset = byId('clear-checks');
  const undo = byId('undo-checks');
  const save = byId('save-checks');
  const fresh = byId('new-phrase');
  const status = byId('copy-result');
  const complete = () => new Set(boxes.filter((box) => box.checked).map((box) => box.value));
  let saved = null;
  let times = new Map();

  function render() {
    const done = complete();
    const started = ['sent', 'arrived', 'reply'].some((key) => done.has(key));
    fresh.hidden = started;
    byId('tally').textContent = done.size + ' of ' + boxes.length + ' checked';
    byId('audit-progress').value = done.size;
    byId('delivery').textContent = reminder(done, phrase.textContent);
    reset.disabled = !done.size;
    reset.hidden = saved !== null;
    undo.hidden = !reset.hidden;
    save.hidden = false;
    status.textContent = '';
  }
  function replacePhrase() {
    saved = null;
    phrase.textContent = testPhrase();
    render();
  }
  fresh.addEventListener('click', replacePhrase);
  audit.addEventListener('change', (e) => {
    saved = null;
    const box = e.target;
    if (box.checked) times.set(box.value, new Date().toISOString());
    else times.delete(box.value);
    render();
  });
  reset.addEventListener('click', () => {
    saved = { done: complete(), phrase: phrase.textContent, times };
    boxes.forEach((box) => {
      box.checked = false;
    });
    times = new Map();
    phrase.textContent = testPhrase();
    render();
    undo.focus();
  });
  undo.addEventListener('click', () => {
    if (!saved) return;
    boxes.forEach((box) => {
      box.checked = saved.done.has(box.value);
    });
    times = saved.times;
    phrase.textContent = saved.phrase;
    saved = null;
    render();
    reset.focus();
  });
  byId('copy-phrase').addEventListener('click', async () => {
    const text = phrase.textContent;
    try {
      await navigator.clipboard.writeText(text);
      if (phrase.textContent === text) status.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(phrase);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Selected for copying';
    }
  });
  save.addEventListener('click', () => {
    const lines = ['Inbox Run', phrase.textContent, byId('tally').textContent, ''];
    for (const box of boxes) {
      const stamp = times.get(box.value);
      lines.push(
        (box.checked ? '[x] ' : '[ ] ') +
          box.labels[0].textContent.trim() +
          (stamp ? '  ' + stamp : '')
      );
    }
    lines.push('', byId('delivery').textContent, '');
    download('inbox-run.txt', lines.join('\n'), 'text/plain');
  });
  phrase.closest('.phrase').hidden = false;
  replacePhrase();
}
