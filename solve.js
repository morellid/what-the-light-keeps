// Node: node solve.js [-v]
// Solves every level by BFS and runs each level's checks, e.g. "unsolvable
// without the camera". Exits non-zero if a level is unsolvable or a check fails.
const LX = require('./engine.js');
const defs = require('./levels.js');

let bad = 0;
for (const def of defs) {
  const L = LX.compile(def);
  const sol = LX.solve(L);
  const out = [`${def.name.padEnd(22)} cycle ${String(L.P).padEnd(3)}`];
  if (!sol) { out.push('UNSOLVABLE'); bad++; }
  else out.push(`par ${sol.film} frames, ${sol.photos} photos, ${sol.steps.length} actions`);
  for (const c of def.checks || []) {
    const ok = (LX.solve(L, c.opts) ? 'solvable' : 'unsolvable') === c.expect;
    out.push(`| ${c.expect} with ${c.label}: ${ok ? 'ok' : 'FAILED'}`);
    if (!ok) bad++;
  }
  console.log(out.join(' '));
  if (process.argv.includes('-v') && sol) console.log('   ', sol.steps.join(', '));
}
process.exit(bad ? 1 : 0);
