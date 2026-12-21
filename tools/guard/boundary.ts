// Public-boundary guard. CI: node tools/guard/boundary.ts (every tracked file).
// Pre-commit: node tools/guard/boundary.ts --staged (staged files only).
// Both also apply the local, gitignored .local/private-terms.txt when present.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkPath, checkSize, checkText, parsePrivateTerms, type Finding } from './rules.ts';

const rootDirectory = join(dirname(fileURLToPath(import.meta.url)), '../..');
const isStagedOnly = process.argv.includes('--staged');
// --only <file>...: check just these files (the red-proof uses this on a planted file).
const onlyIndex = process.argv.indexOf('--only');
const onlyFiles = onlyIndex === -1 ? undefined : process.argv.slice(onlyIndex + 1);
const SKIPPED_FILES = new Set(['pnpm-lock.yaml']);
const TEXT_EXTENSIONS =
  /\.(md|ts|js|mjs|json|jsonc|json5|yml|yaml|astro|css|html|svg|txt|toml|sh|py)$|_headers$|\.version$/;

function git(...argumentsList: string[]): string {
  return execFileSync('git', argumentsList, {
    cwd: rootDirectory,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  });
}

const listed =
  onlyFiles ??
  (isStagedOnly
    ? git('diff', '--cached', '--name-only', '--diff-filter=ACMR')
    : git('ls-files')
  ).split('\n');
const files = listed.filter((file) => file !== '' && !SKIPPED_FILES.has(file));

const termsPath = join(rootDirectory, '.local/private-terms.txt');
const privateTerms = existsSync(termsPath)
  ? parsePrivateTerms(readFileSync(termsPath, 'utf8'))
  : [];

const findings: Finding[] = [];
for (const file of files) {
  findings.push(...checkPath(file));
  const absolute = join(rootDirectory, file);
  if (!existsSync(absolute)) continue;
  findings.push(...checkSize(file, statSync(absolute).size));
  if (TEXT_EXTENSIONS.test(file)) {
    const text =
      isStagedOnly && onlyFiles === undefined
        ? git('show', `:${file}`)
        : readFileSync(absolute, 'utf8');
    findings.push(...checkText(file, text, privateTerms));
  }
}

if (findings.length > 0) {
  console.error(`${String(findings.length)} public-boundary problem(s):`);
  for (const { file, line, message } of findings) {
    console.error(`  - ${file}${line > 0 ? `:${String(line)}` : ''}: ${message}`);
  }
  process.exit(1);
}
console.log(
  `Public-boundary guard passed (${String(files.length)} files${privateTerms.length > 0 ? ', local term list applied' : ', no local term list found'}).`,
);
