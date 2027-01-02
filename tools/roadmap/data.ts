// What the README roadmap map shows, worked out from the epics on GitHub. Pure,
// so it is tested without the network; update.ts does the reading and writing.
import type { Machine, Progress, RoadmapData, Sheet } from './draw.js';

export interface Epic {
  readonly isClosed: boolean;
  readonly total: number;
  readonly completed: number;
}

interface Listed<Key> {
  readonly key: Key;
  readonly issue: number;
  readonly name: string;
}

// Both lists are in build order, which is the order the bench is picked in.
const MACHINES: readonly Listed<Machine>[] = [
  { key: 'foundation', issue: 1, name: 'Foundation' },
  { key: 'shell', issue: 13, name: 'Shell and navigation' },
  { key: 'assets', issue: 25, name: 'Asset pipeline' },
  { key: 'runtime', issue: 30, name: 'Scene runtime' },
];
const SHEETS: readonly Listed<Sheet>[] = [
  { key: 'crossroads', issue: 37, name: 'The Crossroads' },
  { key: 'workshop', issue: 44, name: 'The Workshop' },
  { key: 'guildhall', issue: 45, name: 'The Guild Hall' },
  { key: 'exhibition', issue: 46, name: 'The Exhibition' },
  { key: 'drawing', issue: 47, name: 'The Drawing Room' },
  { key: 'pumping', issue: 48, name: 'The Pumping Station' },
];

export const EPIC_ISSUES: readonly number[] = [...MACHINES, ...SHEETS].map(({ issue }) => issue);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

// Anything unexpected throws, so a bad answer never becomes an empty map.
export function parseEpic(body: unknown): Epic {
  if (isRecord(body)) {
    const { state, sub_issues_summary: summary } = body;
    if ((state === 'open' || state === 'closed') && isRecord(summary)) {
      const { total, completed } = summary;
      if (isCount(total) && isCount(completed) && completed <= total) {
        return { isClosed: state === 'closed', total, completed };
      }
    }
  }
  throw new Error('the answer is not an issue with a state and a sub-issue summary');
}

// An epic with no sub-issues is all done when closed. When open it counts as
// emptyTotal pieces: none for a sheet, one for the machinery, which the drawing
// needs to be above zero.
function tally<Key extends string>(
  listed: readonly Listed<Key>[],
  epics: ReadonlyMap<number, Epic>,
  emptyTotal: number,
): Record<Key, Progress> {
  const entries = listed.map(({ key, issue }): [Key, Progress] => {
    const epic = epics.get(issue);
    if (!epic) throw new Error(`epic #${String(issue)} was not read`);
    if (epic.total > 0) return [key, [epic.completed, epic.total]];
    return [key, epic.isClosed ? [1, 1] : [0, emptyTotal]];
  });
  return Object.fromEntries(entries) as Record<Key, Progress>;
}

function isFinished([done, total]: Progress): boolean {
  return total > 0 && done === total;
}

function countPieces([done, total]: Progress): string {
  return `${String(done)} of ${String(total)} pieces`;
}

function pickBench(
  machines: Record<Machine, Progress>,
  sheets: Record<Sheet, Progress>,
): [string, string] {
  const machine = MACHINES.find(({ key }) => !isFinished(machines[key]));
  if (machine) return [`${machine.name},`, countPieces(machines[machine.key])];

  const begun = SHEETS.find(({ key }) => sheets[key][0] > 0 && !isFinished(sheets[key]));
  if (begun) return [`${begun.name},`, countPieces(sheets[begun.key])];

  const waiting = SHEETS.find(({ key }) => !isFinished(sheets[key]));
  if (waiting) return [`${waiting.name},`, 'not started'];

  return ['Nothing.', 'The map is complete.'];
}

export function buildData(epics: ReadonlyMap<number, Epic>): RoadmapData {
  const machines = tally(MACHINES, epics, 1);
  const sheets = tally(SHEETS, epics, 0);
  const bench = pickBench(machines, sheets);
  const sentence = bench.join(' ');
  const now = sentence.endsWith('.') ? sentence : `${sentence}.`;
  return { ...machines, sheets, bench, now };
}
