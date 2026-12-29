import { parseTable, inspectTable, schemaFor } from './csv.js';

export function setupTable(download) {
  const get = (id) => document.getElementById(id);
  const input = get('my-csv');
  const output = get('inventory');
  const keys = get('keys');
  const save = get('save-schema');
  const table = get('stock');
  let contract;
  let previousHeader = [];

  const selected = () =>
    [...keys.querySelectorAll('input:checked')].map((el) => previousHeader[Number(el.value)]);

  function columns(header) {
    if (header.length === previousHeader.length && header.every((v, i) => v === previousHeader[i]))
      return;
    const checked = new Set(selected());
    const labels = header.map((value, i) => {
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.value = String(i);
      check.checked = checked.has(value);
      const label = document.createElement('label');
      const text = document.createElement('bdi');
      text.textContent = value;
      label.append(check, text);
      return label;
    });
    keys.replaceChildren(keys.querySelector('legend'), ...labels);
    previousHeader = header.slice();
  }

  function check() {
    output.classList.remove('error');
    save.disabled = keys.hidden = true;
    contract = null;
    get('csv-command').textContent = 'python3 csv_intake_check.py --schema schema.json data.csv';
    const copy = get('csv-command').closest('details').querySelector('button');
    if (copy) copy.disabled = true;
    if (!input.value) {
      columns([]);
      output.textContent = 'Paste your header and rows to check the file.';
      return;
    }
    try {
      const parsed = parseTable(input.value);
      columns(parsed.header);
      const key = selected();
      keys.hidden = false;
      const issues = inspectTable(parsed, key);
      contract = schemaFor(parsed.header, key);
      save.disabled = false;
      if (copy) copy.disabled = false;
      const count = parsed.rows.length;
      output.classList.toggle('error', issues.length > 0);
      if (issues.length === 0) {
        const checked = count === 1 ? '1 record checked.' : count + ' records checked.';
        output.textContent =
          checked +
          (key.length ? ' No duplicate keys.' : ' Select columns to check for duplicates.');
      } else {
        const lines = issues
          .slice(0, 4)
          .map((item) =>
            item.code === 'duplicate_key'
              ? 'Line ' + item.line + ' repeats the key on line ' + item.first + '.'
              : 'Line ' +
                item.line +
                ' has ' +
                item.actual +
                ' fields. Expected ' +
                item.expected +
                '.'
          );
        if (issues.length > 4)
          lines.push('And ' + (issues.length - 4) + ' more. Run the CLI for the full list.');
        output.textContent = lines.join('\n');
      }
    } catch (error) {
      output.classList.add('error');
      output.textContent = error.message;
    }
  }

  function inventory() {
    const view = document.querySelector('[name=csv]:checked').value;
    const custom = view === 'custom';
    table.hidden = get('csv-file').hidden = custom;
    get('paste-area').hidden = !custom;
    get('key-note').hidden = get('stock-title').hidden = custom;
    get('csv-intro').textContent = custom
      ? 'Paste an export and choose the columns that identify a record. Your data stays here.'
      : 'Two boxes can hold the same item. A repeated item and batch together point to a duplicate.';
    if (custom) return check();
    const duplicate = view === 'duplicate';
    const rows = table.querySelectorAll('tbody tr');
    const final = rows[2].cells;
    final[1].textContent = duplicate ? 'notebook' : 'pencil';
    final[3].textContent = duplicate ? '15' : '30';
    const entries = [...rows].map((row) => ({
      start: Number(row.cells[0].textContent),
      fields: [...row.cells].slice(1).map((cell) => cell.textContent),
    }));
    const issues = inspectTable({ header: ['item', 'batch', 'quantity'], rows: entries }, [
      'item',
      'batch',
    ]);
    const first = issues[0];
    for (const row of rows) {
      const number = Number(row.cells[0].textContent);
      row.classList.toggle('duplicate', !!first && [first.line, first.first].includes(number));
    }
    output.classList.toggle('error', !!first);
    output.textContent = first
      ? 'line ' +
        first.line +
        ': duplicate_key: Key duplicates record starting on line ' +
        first.first +
        '.'
      : 'OK: ' + entries.length + ' data record(s) checked.';
    const file = 'examples/inventory' + (duplicate ? '-duplicate' : '') + '.csv';
    get('csv-file').href = 'https://github.com/jayantkjais/csv-intake-check/blob/main/' + file;
    get('csv-command').textContent =
      'python3 csv_intake_check.py ' + file + ' --key item --key batch';
    const copy = get('csv-command').closest('details').querySelector('button');
    if (copy) copy.disabled = false;
  }

  get('custom-tab').hidden = false;
  for (const input of document.querySelectorAll('[name=csv]'))
    input.addEventListener('change', inventory);
  input.addEventListener('input', check);
  keys.addEventListener('change', check);
  save.addEventListener('click', () => {
    if (contract)
      download('schema.json', JSON.stringify(contract, null, 2) + '\n', 'application/json');
  });
  get('clear-csv').addEventListener('click', () => {
    input.value = '';
    check();
    input.focus();
  });
  inventory();
}
