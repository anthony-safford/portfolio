// Writes motion.ts and motion.css beside the motion token snapshots, and fails
// on a value that travels in Reduced.
// Usage: node tools/tokens/build.ts <snapshot folder>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkModes, parseSnapshot, renderModule, renderStyles } from './motion.ts';

const folder = process.argv[2];
if (folder === undefined) {
  console.error('Name the folder that holds the motion token snapshots.');
  process.exit(1);
}

const read = (mode: string) =>
  parseSnapshot(readFileSync(join(folder, `motion-${mode}.tokens.json`), 'utf8'));
const normal = read('normal');
const reduced = read('reduced');

const problems = checkModes(normal, reduced);
if (problems.length > 0) {
  console.error(`${String(problems.length)} motion token problem(s):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

writeFileSync(join(folder, 'motion.ts'), renderModule(normal, reduced));
writeFileSync(join(folder, 'motion.css'), renderStyles(normal, reduced));
console.log('Wrote motion.ts and motion.css.');
