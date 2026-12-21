// Traceability gate: every criterion covers an Intention item, nothing dangles,
// and every criterion in an enforced area is proven by a tagged test.
// Usage: node tools/trace/check.ts
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureOftJar, runOft } from './oft.ts';
import { checkParent, checkRefs, listReferenceIds, parseFrontMatter } from './front-matter.ts';
import { judge, parseDefects, parseEnforcedAreas, parseItems } from './report.ts';

const rootDirectory = join(dirname(fileURLToPath(import.meta.url)), '../..');
const tracedFolders = ['docs', 'src', 'tools', 'tests'].filter((folder) =>
  existsSync(join(rootDirectory, folder)),
);

const jarPath = await ensureOftJar(rootDirectory);
const inputs = tracedFolders.map((folder) => join(rootDirectory, folder));
const converted = runOft(jarPath, ['convert', '--show-origin', ...inputs]);
const traced = runOft(jarPath, [
  'trace',
  '-v',
  'failure_details',
  '-c',
  'BLACK_AND_WHITE',
  ...inputs,
]);

const enforcedAreas = parseEnforcedAreas(
  readFileSync(join(rootDirectory, 'tools/trace/enforced-areas.txt'), 'utf8'),
);
const items = parseItems(converted.output);
const verdict = judge(items, parseDefects(traced.output), enforcedAreas, rootDirectory);

// Each area spec's front matter must point at a real parent heading and cite
// references that exist in the catalogue (docs/references.yml, once it exists).
const specFiles = items
  .map((item) => item.file.replace(`${rootDirectory}/`, ''))
  .filter((file) => file.endsWith('/SPEC.md'));
const readTarget = (path: string): string | undefined => {
  const absolute = join(rootDirectory, path);
  return existsSync(absolute) ? readFileSync(absolute, 'utf8') : undefined;
};
const catalogue = readTarget('docs/references.yml');
const knownReferences = catalogue === undefined ? undefined : listReferenceIds(catalogue);
const linkProblems = [...new Set(specFiles)].flatMap((file) => {
  const links = parseFrontMatter(readFileSync(join(rootDirectory, file), 'utf8'));
  return [
    ...checkParent(file, links.parent, readTarget),
    ...(knownReferences === undefined ? [] : checkRefs(file, links.refs, knownReferences)),
  ];
});
if (knownReferences === undefined) {
  console.log(
    'docs/references.yml not found yet: references in spec front matter are not checked.',
  );
}

const problems = [...verdict.structural, ...verdict.unproven, ...linkProblems];
console.log(
  `Traced ${String(items.length)} items. ${String(verdict.pending)} criteria wait for proof in areas not yet enforced.`,
);
if (problems.length > 0) {
  console.error(`\n${String(problems.length)} traceability problem(s):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log('Traceability gate passed.');
