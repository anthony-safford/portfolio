// A pull request cites the criteria it serves, as a line in its description:
//   Criterion: req~map-six-sheets~1, req~map-places-unique~1
// Chore, ci, build and dependency changes are exempt. Usage (CI sets the
// variables): PR_TITLE="..." PR_BODY="..." node tools/trace/pr-cites.ts
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureOftJar, runOft } from './oft.ts';
import { parseItems } from './report.ts';

const EXEMPT_TYPES = /^(chore|ci|build|deps)(\([^)]*\))?!?:/;

export function findCitedIds(body: string): string[] {
  const line = /^Criterion:\s*(.+)$/im.exec(body)?.[1] ?? '';
  return line
    .split(/[,\s]+/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export function judgeCitation(
  title: string,
  body: string,
  knownIds: ReadonlySet<string>,
): string | undefined {
  if (EXEMPT_TYPES.test(title)) return undefined;
  const cited = findCitedIds(body);
  if (cited.length === 0)
    return 'The description needs a line "Criterion: req~name~1" naming what the change serves.';
  const unknown = cited.filter((id) => !knownIds.has(id));
  if (unknown.length > 0) return `Not a criterion at its current revision: ${unknown.join(', ')}`;
  return undefined;
}

if (import.meta.main) {
  const rootDirectory = join(dirname(fileURLToPath(import.meta.url)), '../..');
  const jarPath = await ensureOftJar(rootDirectory);
  const converted = runOft(jarPath, [
    'convert',
    '--show-origin',
    join(rootDirectory, 'docs'),
    join(rootDirectory, 'src'),
    join(rootDirectory, 'tools'),
  ]);
  const knownIds = new Set(parseItems(converted.output).map((item) => item.id));
  const problem = judgeCitation(
    process.env['PR_TITLE'] ?? '',
    process.env['PR_BODY'] ?? '',
    knownIds,
  );
  if (problem !== undefined) {
    console.error(problem);
    process.exit(1);
  }
  console.log('Pull request citation passed.');
}
