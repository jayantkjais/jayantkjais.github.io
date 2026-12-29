import { createPathChecker, isRequestPath } from './path-check.js';

const statuses = new Set([200, 301, 302, 303, 307, 308]);

/** Check each input once. An explicit null destination asserts no match. */
export function parseExpectations(text) {
  let cases;
  try {
    cases = JSON.parse(text);
  } catch {
    throw new Error('Expected a valid UTF-8 JSON document.');
  }
  if (!Array.isArray(cases) || !cases.length)
    throw new Error('Expected a nonempty array of route cases.');
  const paths = new Set();
  for (const [index, item] of cases.entries()) {
    const invalid = (message) => {
      throw new Error('Case ' + (index + 1) + ': ' + message);
    };
    if (
      !item ||
      typeof item !== 'object' ||
      Array.isArray(item) ||
      Object.keys(item).some((key) => !['path', 'to', 'status'].includes(key))
    ) {
      invalid('Use an object with path, to, and optional status.');
    }
    if (!isRequestPath(item.path)) invalid('Expected a pathname without a query or fragment.');
    if (paths.has(item.path)) invalid('A previous case checks the same path.');
    paths.add(item.path);
    if (
      item.to !== null &&
      (typeof item.to !== 'string' || !item.to || /[\s\p{Cc}]/u.test(item.to))
    ) {
      invalid('Use a nonempty destination or null to require no match.');
    }
    if (Object.hasOwn(item, 'status') && (item.to === null || !statuses.has(item.status))) {
      invalid('Expected a numeric redirect or proxy status with a destination.');
    }
  }
  return cases;
}

export function evaluateExpectations(rules, cases) {
  const checkPath = createPathChecker(rules);
  const results = cases.map((expected) => {
    const { matches, unmodeledLines } = checkPath(expected.path);
    const first = matches[0];
    const actual = first ? { line: first.line, to: first.destination, status: first.status } : null;
    const uncertain = unmodeledLines.filter((line) => !first || line < first.line);
    const matchesExpected =
      expected.to === null
        ? !first
        : first &&
          first.destination === expected.to &&
          (expected.status === undefined || first.status === expected.status);
    const outcome = uncertain.length ? 'review' : matchesExpected ? 'pass' : 'fail';
    return { expected, actual, outcome, uncertain };
  });
  const counts = { pass: 0, fail: 0, review: 0 };
  for (const entry of results) counts[entry.outcome]++;
  return { counts, results };
}
