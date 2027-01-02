import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { motionTokens } from '../../src/tokens/motion.ts';
import {
  checkModes,
  parseSnapshot,
  renderModule,
  renderStyles,
  STILL_IN_REDUCED,
  type TokenSet,
} from './motion.ts';

const inRepo = (path: string): string => fileURLToPath(new URL(`../../${path}`, import.meta.url));
const read = (path: string): string => readFileSync(inRepo(path), 'utf8');

const snapshot = (mode: 'normal' | 'reduced'): string =>
  read(`src/tokens/motion-${mode}.tokens.json`);
const normal = parseSnapshot(snapshot('normal'));
const reduced = parseSnapshot(snapshot('reduced'));

// The table in the tokens spec, as token, Normal value and Reduced value.
function readTable(): [string, unknown, unknown][] {
  const value = (cell: string): unknown => JSON.parse(cell.replaceAll(/(?<!\d)\./g, '0.'));
  return [...read('src/tokens/SPEC.md').matchAll(/^\| `([a-zA-Z.]+)`\s+\|(.+?)\|(.+?)\|/gm)]
    .filter((row) => Object.hasOwn(motionTokens.normal, row[1]?.split('.')[0] ?? ''))
    .map((row) => [row[1] ?? '', value(row[2]?.trim() ?? ''), value(row[3]?.trim() ?? '')]);
}

const lookUp = (tokens: object, token: string): unknown => {
  const [group = '', name = ''] = token.split('.');
  return (tokens as Record<string, Record<string, unknown>>)[group]?.[name];
};

const count = (tokens: TokenSet): number =>
  Object.values(tokens).reduce((total, group) => total + Object.keys(group).length, 0);

// A copy of one token set with one value changed.
const withValue = (tokens: TokenSet, token: string, value: number): TokenSet => {
  const [group = '', name = ''] = token.split('.');
  return { ...tokens, [group]: { ...tokens[group], [name]: value } };
};

const folders: string[] = [];
afterEach(() => {
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true });
});

// Runs the generator on a copy of the snapshots, changed as asked.
function generate(changeReduced: (text: string) => string = (text) => text) {
  const folder = mkdtempSync(join(tmpdir(), 'motion-tokens-'));
  folders.push(folder);
  copyFileSync(
    inRepo('src/tokens/motion-normal.tokens.json'),
    join(folder, 'motion-normal.tokens.json'),
  );
  writeFileSync(join(folder, 'motion-reduced.tokens.json'), changeReduced(snapshot('reduced')));
  const run = spawnSync(process.execPath, [inRepo('tools/tokens/build.ts'), folder], {
    encoding: 'utf8',
  });
  return { folder, status: run.status, errors: run.stderr };
}

describe('the motion token set', () => {
  // [utest->req~motion-token-both-modes~1]
  it('gives every token a value in both modes', () => {
    expect(count(normal)).toBe(count(reduced));
    expect(checkModes(normal, reduced)).toEqual([]);
  });

  // [utest->req~motion-token-both-modes~1]
  it('is refused when a token has one mode only', () => {
    const short = { ...reduced, clock: {} };
    expect(checkModes(normal, short)).toEqual(['clock.tickMs has no value in Reduced']);
    expect(checkModes({ ...normal, clock: {} }, reduced)).toEqual([
      'clock.tickMs has no value in Normal',
    ]);
  });

  // [utest->req~motion-token-values~4]
  it('holds the tokens and values of the table in the spec, and no others', () => {
    const table = readTable();
    expect(table).toHaveLength(count(normal));
    for (const [token, inNormal, inReduced] of table) {
      expect([token, lookUp(motionTokens.normal, token)]).toEqual([token, inNormal]);
      expect([token, lookUp(motionTokens.reduced, token)]).toEqual([token, inReduced]);
    }
  });
});

describe('the token check', () => {
  // [utest->req~motion-reduced-no-travel~2]
  it.each(STILL_IN_REDUCED)('refuses %s above zero in Reduced', (token) => {
    expect(checkModes(normal, withValue(reduced, token, 1))).toEqual([
      `${token} is 1 in Reduced, and must be 0`,
    ]);
  });

  // [utest->req~motion-reduced-no-travel~2]
  it('refuses a note that shrinks into place in Reduced', () => {
    expect(checkModes(normal, withValue(reduced, 'note.enterScale', 1.04))).toEqual([
      'note.enterScale is not 1 in Reduced',
    ]);
  });

  // [utest->req~motion-reduced-no-travel~2]
  it('fails the build on such a value', { timeout: 30_000 }, () => {
    const run = generate((text) =>
      text.replace(/("liftDeg": \{[^}]*"\$value": )0/, (_match, start: string) => `${start}11`),
    );
    expect(run.status).toBe(1);
    expect(run.errors).toContain('lean.liftDeg is 11 in Reduced');
  });

  it.each([
    ['{"turn":{"durationMs":{"$type":"duration","$value":1}}}', 'not a number or a cubic bezier'],
    ['{"turn":{"easing":{"$type":"cubicBezier","$value":[0,1]}}}', 'four numbers'],
    ['{"ambient":{"isPlaying":{"$type":"number","$value":2}}}', 'must be 0 or 1'],
  ])('refuses %s', (text, reason) => {
    expect(() => parseSnapshot(text)).toThrow(reason);
  });
});

describe('the generator', () => {
  // [utest->req~motion-token-snapshots~1]
  it('is what the build runs first, on the committed snapshots', () => {
    const { scripts } = JSON.parse(read('package.json')) as { scripts: { build: string } };
    expect(scripts.build).toBe('node tools/tokens/build.ts src/tokens && astro build');
  });

  // [utest->req~motion-token-snapshots~1]
  // [utest->req~motion-token-outputs~2]
  it('writes both outputs from the snapshots', { timeout: 30_000 }, () => {
    const { folder, status } = generate();
    expect(status).toBe(0);
    for (const file of ['motion.ts', 'motion.css']) {
      expect(readFileSync(join(folder, file), 'utf8')).toBe(read(`src/tokens/${file}`));
    }
  });

  // [utest->req~motion-token-outputs~2]
  it('has its committed outputs up to date', () => {
    expect(read('src/tokens/motion.ts')).toBe(renderModule(normal, reduced));
    expect(read('src/tokens/motion.css')).toBe(renderStyles(normal, reduced));
  });

  // [utest->req~motion-token-outputs~2]
  it('puts Normal on the root and Reduced inside the media query', () => {
    const [root = '', media = ''] = renderStyles(normal, reduced).split('@media');
    expect(root).toContain('--motion-turn-duration-ms: 760ms;');
    expect(root).toContain('--motion-lean-lift-deg: 11deg;');
    expect(root).toContain('--motion-note-enter-rise-units: 14;');
    expect(root).toContain('--motion-turn-easing: cubic-bezier(0.45, 0.05, 0.3, 1);');
    expect(root).toContain('--motion-ambient-is-playing: 1;');
    expect(media).toContain('(prefers-reduced-motion: reduce)');
    expect(media).toContain('--motion-turn-duration-ms: 0ms;');
    expect(media).toContain('--motion-ambient-is-playing: 0;');
  });
});
