// These are recorded Tableize results from Vim 9.1. See README.md for the revisions.
export const snapshots = [
  {
    input: '"York, PA, USA",24',
    before: ['"York', 'PA, USA"', '24'],
    after: ['"York, PA, USA"', '24'],
    why: 'The city name contains two commas. The old command protected just one of them. The fix reads the full quoted field and splits at the comma before 24.',
  },
  {
    input: "123'456.7, 9'876'543.21",
    before: ["123'456.7, 9'876'543.21"],
    after: ["123'456.7", "9'876'543.21"],
    why: 'The apostrophes group digits. The command treated them as quotes and kept both numbers in a single cell. Now it looks for a quote at the start of the field.',
  },
  {
    input: '"__COMMA__", two',
    before: ['","', 'two'],
    after: ['"__COMMA__"', 'two'],
    why: 'The old command temporarily replaced a comma with __COMMA__. When a cell actually contained those letters it overwrote them. Now a comma inside quotes stays in place.',
  },
];

function replayVim() {
  const example = document.getElementById('vim-table-mode');
  const group = example.querySelector('.examples');
  const controls = Array.from(group.querySelectorAll('button'));
  const fill = (selector, cells) => {
    const row = example.querySelector(selector);
    row.replaceChildren(
      ...cells.map((value) => {
        const cell = document.createElement('samp');
        cell.textContent = value;
        return cell;
      })
    );
  };
  function replay(index) {
    const { input, before, after, why } = snapshots[index];
    controls.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
    example.querySelector('pre code').textContent = input;
    fill('.old', before);
    fill('.new', after);
    example.querySelector('.behavior p').textContent = why;
  }
  controls.forEach((button, i) => button.addEventListener('click', () => replay(i)));
  replay(0);
  group.hidden = false;
}

// Build a fresh select for each check. Reusing the previous one would
// carry the user's selection forward and hide the browser's initial state.
function checkBrowser() {
  const panel = document.querySelector('#cascadia .behavior');
  const options = [' 2 ', '2rows', ' +2 ', ' 01 '];
  const view = document.createElement('div');
  view.className = 'examples';
  view.setAttribute('role', 'group');
  view.setAttribute('aria-label', 'Choose a size attribute');
  const buttons = options.map((value) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = '"' + value + '"';
    view.append(button);
    button.addEventListener('click', () => show(value));
    return button;
  });
  panel.prepend(view);
  const result = document.createElement('p');
  result.className = 'measured';
  result.setAttribute('role', 'status');
  panel.querySelector('.pair').after(result);
  function show(value) {
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(options[i] === value)));
    const menu = document.createElement('select');
    menu.setAttribute('size', value);
    menu.add(new Option('Tea'));
    panel.querySelector('pre code').textContent = menu.outerHTML;
    const selected = menu.querySelector('option:checked')?.textContent || 'No selection';
    panel.querySelector('.new samp').textContent =
      Number.parseInt(value, 10) === 1 ? 'Tea' : 'No selection';
    result.textContent = 'In this browser · ' + selected;
  }
  show(options[0]);
}

export function setupPatches() {
  replayVim();
  checkBrowser();
  const examples = Array.from(document.querySelectorAll('details.patch'));
  const reveal = () => {
    const patch = examples.find((item) => '#' + item.id === location.hash);
    if (!patch) return;
    patch.open = true;
    patch.scrollIntoView({ block: 'start' });
  };
  window.addEventListener('hashchange', reveal);
  // Chromium can restore the old pixel offset at the end of a reload. Once
  // text has settled, re-anchor a deep link below the project examples.
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) return;
    const hash = location.hash;
    document.fonts.ready.then(() =>
      requestAnimationFrame(() => {
        if (hash === location.hash) reveal();
      })
    );
  });
  reveal();
}
