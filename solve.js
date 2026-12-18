// Node: node solve.js
// Solves every level by BFS and checks each level's lesson: the "mustFail"
// restrictions say which simpler camera would NOT solve it.
const LX = require('./engine.js');
const defs = require('./levels.js');

let bad = 0;
for (const def of defs) {
  const L = LX.compile(def);
  const sol = LX.solve(L);
  const line = [`${def.name.padEnd(28)} P=${String(L.P).padEnd(3)}`];
  if (!sol) { line.push('UNSOLVABLE'); bad++; }
  else line.push(`${sol.steps.length} actions, ${sol.shots} shots`);
  for (const r of def.mustFail || []) {
    const s = LX.solve(L, r.maxShots != null ? { maxShots: r.maxShots } : { allow: r.allow });
    line.push(`| without ${r.label}: ${s ? 'SOLVABLE (lesson leaks!)' : 'unsolvable ok'}`);
    if (s) bad++;
  }
  console.log(line.join(' '));
  if (process.argv.includes('-v') && sol) console.log('   ', sol.steps.join(', '));
}
process.exit(bad ? 1 : 0);
