import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { startMotion } from './start-motion.ts';

const source = fileURLToPath(new URL('..', import.meta.url));

// Written by hand: not a test, and not what the token generator writes.
const handWritten = readdirSync(source, { recursive: true, encoding: 'utf8' }).filter(
  (file) =>
    /\.(ts|astro|css)$/.test(file) &&
    !file.endsWith('.test.ts') &&
    relative('tokens', file) !== 'motion.css',
);

afterEach(() => {
  vi.unstubAllGlobals();
});

// The visitor's setting, which a test can change.
function stubSetting(isReducedAtFirst: boolean) {
  const setting = Object.assign(new EventTarget(), { matches: isReducedAtFirst });
  vi.stubGlobal('window', { matchMedia: () => setting });
  return (isReduced: boolean): void => {
    setting.matches = isReduced;
    setting.dispatchEvent(new Event('change'));
  };
}

describe("the visitor's reduced-motion setting", () => {
  // [utest->req~motion-setting-read-once~2]
  it('is read in one hand-written file only', () => {
    const readers = handWritten.filter((file) =>
      readFileSync(join(source, file), 'utf8').includes('prefers-reduced-motion'),
    );
    expect(readers).toEqual([join('shell', 'start-motion.ts')]);
  });

  it('sets the first mode, and each change after it', () => {
    const change = stubSetting(true);
    const motion = startMotion(() => {
      // Nothing fails here.
    });
    expect(motion.mode).toBe('reduced');
    expect(motion.values.turn.durationMs).toBe(0);

    change(false);
    expect(motion.mode).toBe('normal');
    expect(motion.values.turn.durationMs).toBe(760);
  });
});
