import { demo, examples } from './tools/movelint/demo.mjs';

export function checkMove(destination) {
  const index = { package: 0, service: 1 }[destination];
  if (typeof index !== 'number') throw new Error('Unexpected destination');
  const [result] = demo(examples[index].to).moves;
  const { after, lost } = result;
  return {
    path: after.path,
    owners: after.owners.join(' '),
    tests: after.gates.some(gate => gate.file.endsWith('/payments.yml') && gate.matches),
    guide: after.instructions.includes('services/payments/AGENTS.md'),
    changes: Object.values(lost).filter(rules => rules.length > 0).length,
  };
}
