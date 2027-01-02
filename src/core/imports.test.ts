import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

// The project's own lint settings, narrowed to the import rules.
const linter = new ESLint({
  cwd: fileURLToPath(new URL('../..', import.meta.url)),
  ruleFilter: ({ ruleId }) => ruleId.startsWith('no-restricted-'),
});

// The path must be a real file for the type-aware parser; its text is replaced.
async function countRefusals(path: string, code: string): Promise<number> {
  const [outcome] = await linter.lintText(code, { filePath: path });
  if (outcome === undefined || outcome.fatalErrorCount > 0) {
    throw new Error(`Could not lint: ${outcome?.messages[0]?.message ?? path}`);
  }
  return outcome.errorCount;
}

describe('the lint check on the core', { timeout: 60_000 }, () => {
  // [utest->req~core-imports-nothing~1]
  it.each([
    "import { thing } from '../shell/shell.ts';",
    "import type { Thing } from '../tokens/motion.ts';",
    "import { thing } from './../data/sheet-titles.ts';",
    "export * from '../sheets/registry.ts';",
    "export const load = () => import('../data/sheet-titles.ts');",
    'export const load = (name: string) => import(`./${name}.ts`);',
    "export type Thing = import('../shell/shell.ts').Thing;",
  ])('fails on: %s', async (code) => {
    expect(await countRefusals('src/core/motion.ts', code)).toBeGreaterThan(0);
  });

  // [utest->req~core-imports-nothing~1]
  it('passes an import of the core itself', async () => {
    const code = "import { createTicker } from './ticker.ts';";
    expect(await countRefusals('src/core/motion.ts', code)).toBe(0);
  });
});

describe('the lint check on the animation library', { timeout: 60_000 }, () => {
  // [utest->req~motion-adapter-only~1]
  it.each([
    ['src/core/motion.ts', "import { animate } from 'motion/mini';"],
    ['src/shell/shell.ts', "import { animate } from 'motion/mini';"],
    ['src/shell/shell.ts', "export * from 'motion';"],
    ['src/shell/shell.ts', "import { animate } from 'framer-motion/dom';"],
    ['src/shell/shell.ts', "import { frame } from 'motion-dom';"],
    ['src/shell/shell.ts', "export const load = () => import('motion');"],
    ['src/shell/shell.ts', "export type Thing = import('motion').Thing;"],
    ['src/sheets/placeholder.ts', "import { animate } from 'motion';"],
    ['src/sheets/registry.ts', "export const load = () => import('motion');"],
    ['tools/trace/report.ts', "import { animate } from 'motion';"],
  ])('fails in %s on: %s', async (path, code) => {
    expect(await countRefusals(path, code)).toBeGreaterThan(0);
  });

  // [utest->req~motion-adapter-only~1]
  it("passes the adapter's binding", async () => {
    const code = "import { animate } from 'motion/mini';";
    expect(await countRefusals('src/shell/animate.ts', code)).toBe(0);
  });

  it('still keeps the binding from the sheets', async () => {
    const code = "import { sheetRegistry } from '../sheets/registry.ts';";
    expect(await countRefusals('src/shell/animate.ts', code)).toBeGreaterThan(0);
  });
});
