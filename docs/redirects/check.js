/** Validate the documented, locally checkable subset of Pages redirects. */
export function checkRedirects(text) {
  if (typeof text !== 'string') throw new TypeError('Expected redirect file contents as a string');

  const diagnostics = [];
  const rules = [];
  const seen = new Map();
  let dynamicSeen = false;
  let staticCount = 0;
  let dynamicCount = 0;
  const report = (severity, code, line, message) => diagnostics.push({ severity, code, line, message });

  for (const [index, raw] of text.split(/\r?\n/).entries()) {
    const line = index + 1;
    const value = raw.trim();
    if (!value || value.startsWith('#')) continue;
    if (/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/u.test(raw)) {
      report('error', 'control-character', line, 'A declaration contains a control character.');
      continue;
    }
    if ([...raw].length > 1000) {
      const severity = /^[\x00-\x7f]*$/u.test(raw) ? 'error' : 'warning';
      report(severity, 'line-length', line, 'The declaration exceeds 1,000 Unicode code points; Cloudflare does not specify its Unicode counting method.');
    }
    const parts = value.split(/\s+/u);
    if (parts.length < 2 || parts.length > 3) {
      report('error', 'field-count', line, 'Expected source, destination, and an optional status code.');
      continue;
    }
    const [source, destination, statusText] = parts;
    const status = statusText === undefined ? 302 : Number(statusText);
    if (/^https?:\/\//iu.test(source)) {
      report('error', 'source-path', line, 'Domain-level redirects are not supported in Pages _redirects.');
    } else if (!source.startsWith('/')) {
      report('warning', 'source-path', line, 'Check this source: the documented Pages examples use paths beginning with /.');
    } else if (source.startsWith('//')) {
      report('warning', 'source-double-slash', line, 'Check this source: Pages does not support domain-level redirects.');
    }
    if (source.includes('#')) {
      report('warning', 'source-fragment', line, 'A source fragment is not evaluated by Cloudflare.');
    }
    if (source.includes('?')) {
      report('warning', 'source-query', line, 'Pages does not support matching query parameters in the source.');
    }
    if (statusText !== undefined && !/^(200|301|302|303|307|308)$/u.test(statusText)) {
      report('error', 'status', line, 'Use 200, 301, 302, 303, 307, or 308; omitted status defaults to 302.');
    }
    if (status === 200 && (!destination.startsWith('/') || destination.startsWith('//'))) {
      report('error', 'proxy-destination', line, 'A 200 proxy destination must be a relative path on this site.');
    } else if (!destination.startsWith('/') && !/^https?:\/\//iu.test(destination)) {
      report('warning', 'destination-format', line, 'Check the destination: use a site path or an external link.');
    }
    const splats = (source.match(/\*/gu) || []).length;
    if (splats > 1) report('error', 'multiple-splats', line, 'A source URL can contain only one splat.');
    const sourceNames = [...source.matchAll(/:([A-Za-z]\w*)/gu)].map((match) => match[1]);
    const names = new Set();
    for (const name of sourceNames) {
      if (names.has(name)) report('error', 'duplicate-placeholder', line, `Source placeholder :${name} appears more than once.`);
      names.add(name);
    }
    if (splats) names.add('splat');
    const dynamic = splats > 0 || sourceNames.length > 0;
    if (dynamic) {
      dynamicCount++;
      dynamicSeen = true;
    } else {
      staticCount++;
      if (dynamicSeen) report('warning', 'static-after-dynamic', line, 'Place static redirects before dynamic redirects.');
    }
    const destinationPath = destination.replace(/^https?:\/\/[^/?#]*/iu, '');
    for (const match of destinationPath.matchAll(/:([A-Za-z]\w*)/gu)) {
      if (!names.has(match[1])) {
        report('warning', 'unmatched-placeholder', line, `Destination placeholder :${match[1]} has no matching source placeholder.`);
      }
    }
    if (seen.has(source)) {
      report('warning', 'duplicate-source', line, `The same source appeared on line ${seen.get(source)}; the earlier rule takes precedence.`);
    } else {
      seen.set(source, line);
    }
    if (!dynamic && status !== 200 && source === destination && !source.includes('#') && !source.includes('?')) {
      report('warning', 'self-redirect', line, 'This rule redirects the path to itself.');
    }
    rules.push({ line, source, destination, status, dynamic });
  }
  if (staticCount > 2000) report('error', 'static-limit', null, `Found ${staticCount} static rules; the limit is 2,000.`);
  if (dynamicCount > 100) report('error', 'dynamic-limit', null, `Found ${dynamicCount} dynamic rules; the limit is 100.`);
  const firstDynamicIndex = rules.findIndex((rule) => rule.dynamic);
  if (firstDynamicIndex !== -1 && dynamicCount <= 100 && rules.length - firstDynamicIndex > 100) {
    const firstAtRisk = rules[firstDynamicIndex + 100];
    report('warning', 'ordered-dynamic-limit', firstAtRisk.line,
      'More than 100 declarations follow the start of the dynamic section. Cloudflare may count later static rules against its dynamic limit and skip this rule and the rest of the file.');
  }
  return { rules, diagnostics, counts: { static: staticCount, dynamic: dynamicCount } };
}
