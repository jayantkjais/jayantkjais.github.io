import { parseInput } from './tools/tabspool/importer.js';
import { matchSecondList, plan } from './tools/tabspool/plan.js';
export { asBookmarks } from './tools/tabspool/recovery.js';

export function missingLinks(saved, newer) {
  const list = parseInput(saved);
  list.matched = matchSecondList(list, parseInput(newer));
  return plan(list).queue;
}
