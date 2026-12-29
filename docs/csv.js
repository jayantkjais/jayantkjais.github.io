// This deliberately small preview accepts the CLI's default comma separator.
// Track physical line numbers so embedded newlines don't hide a duplicate.
export function parseTable(input) {
  if (input.length > 50000) {
    throw new Error('Use the CLI for a table over 50,000 characters.');
  }
  const text = input.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  let closed = false;
  let line = 1;
  let start = 1;
  function finishField() {
    if (row.length >= 64) throw new Error('Use the CLI for more than 64 columns.');
    row.push(field);
    field = '';
    closed = false;
  }
  function finishRecord() {
    if (row.length || field || closed) finishField();
    if (rows.length > 1000) throw new Error('Use the CLI for more than 1,000 records.');
    rows.push({ start, fields: row });
    row = [];
    start = line + 1;
  }
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '\n' || c === '\r') {
      const pair = c === '\r' && text[i + 1] === '\n';
      if (quoted) field += pair ? '\r\n' : c;
      else finishRecord();
      if (pair) i++;
      line++;
    } else if (quoted) {
      if (c !== '"') field += c;
      else if (text[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        quoted = false;
        closed = true;
      }
    } else if (c === ',') {
      finishField();
    } else if (closed) {
      throw new Error('Line ' + line + ' needs a comma after the closing quote.');
    } else if (c === '"' && !field) {
      quoted = true;
    } else {
      field += c;
    }
  }
  if (quoted) throw new Error('Check the unclosed quote in the record on line ' + start + '.');
  if (row.length || field || closed) finishRecord();
  const header = rows.shift()?.fields;
  if (!header?.length) throw new Error('Enter a header row with column names.');
  const seen = new Set();
  for (const [i, name] of header.entries()) {
    if (!name.trim()) throw new Error('Column ' + (i + 1) + ' needs a name.');
    if (name.length > 200)
      throw new Error('Use the CLI for column names longer than 200 characters.');
    if (seen.has(name)) throw new Error('Column ' + (i + 1) + ' repeats an earlier column name.');
    seen.add(name);
  }
  return { header, rows };
}

export function inspectTable({ header, rows }, key) {
  const seen = new Map();
  const issues = [];
  const cols = key.map((name) => header.indexOf(name));
  if (cols.includes(-1)) throw new Error('Select keys from the current column names.');
  for (const { start, fields } of rows) {
    if (fields.length !== header.length) {
      issues.push({
        line: start,
        code: 'row_width',
        expected: header.length,
        actual: fields.length,
      });
    } else if (cols.length) {
      const id = JSON.stringify(cols.map((col) => fields[col]));
      if (seen.has(id)) issues.push({ line: start, code: 'duplicate_key', first: seen.get(id) });
      else seen.set(id, start);
    }
  }
  return issues;
}

export function schemaFor(header, key) {
  return { delimiter: 'comma', exact_header: header, ...(key.length ? { key } : {}) };
}
