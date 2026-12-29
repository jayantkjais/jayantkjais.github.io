const dynamicToken = /\*|:([A-Za-z]\w*)/gu;
const escapePattern = (value) => value.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');

export function isRequestPath(value) {
  return (
    typeof value === 'string' &&
    value.startsWith('/') &&
    !value.startsWith('//') &&
    !/[?#\\\s\p{Cc}]/u.test(value)
  );
}

function compileDynamic(rule) {
  const { source, destination } = rule;
  // A segment with adjacent captures has ambiguous boundaries. A splat
  // and a named :splat would both write to the same substitution.
  const combined = source.split('/').some((part) => [...part.matchAll(dynamicToken)].length > 1);
  const splats = (source.match(/\*/gu) || []).length;
  if (combined || splats > 1 || (splats && /:splat(?!\w)/u.test(source))) return null;

  const names = [];
  let pattern = '^';
  let start = 0;
  for (const token of source.matchAll(dynamicToken)) {
    const splat = token[0] === '*';
    pattern += escapePattern(source.slice(start, token.index));
    pattern += splat ? '(.*)' : '([^/]+)';
    names.push(splat ? 'splat' : token[1]);
    start = token.index + token[0].length;
  }
  const regex = new RegExp(pattern + escapePattern(source.slice(start)) + '$', 'u');
  const base = destination.match(/^https?:\/\/[^/?#]*/iu)?.[0] ?? '';
  const template = destination.slice(base.length);
  return (path) => {
    const captured = regex.exec(path);
    if (!captured) return null;
    const values = new Map(names.map((name, index) => [name, captured[index + 1]]));
    const resolved = template.replace(
      /:([A-Za-z]\w*)/gu,
      (token, name) => values.get(name) ?? token
    );
    return { ...rule, destination: base + resolved };
  };
}

/** Index exact paths once. Dynamic matches still compete in declaration order. */
export function createPathChecker(rules) {
  const exact = new Map();
  const patterns = [];
  const unknown = [];
  for (const rule of rules) {
    if (!isRequestPath(rule.source)) {
      unknown.push(rule.line);
    } else if (!rule.dynamic) {
      if (!exact.has(rule.source)) exact.set(rule.source, []);
      exact.get(rule.source).push(rule);
    } else {
      const matcher = compileDynamic(rule);
      if (matcher) patterns.push(matcher);
      else unknown.push(rule.line);
    }
  }
  return (path) => {
    const matches = [...(exact.get(path) ?? [])];
    for (const match of patterns) {
      const result = match(path);
      if (result) matches.push(result);
    }
    matches.sort((a, b) => a.line - b.line);
    return { path, matches, unmodeledLines: [...unknown] };
  };
}

export function checkPath(rules, path) {
  return createPathChecker(rules)(path);
}
