import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

// The project's own lint settings, narrowed to the two import rules.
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

describe('the lint check on the shell', { timeout: 60_000 }, () => {
  // [utest->req~shell-no-scene-imports~2]
  it.each([
    "import { thing } from '../scene/runtime.ts';",
    "import type { Thing } from '../sheets/workshop/sheet.ts';",
    "import { sheetRegistry } from '../sheets/registry.ts';",
    "export * from '../sheets/registry.ts';",
    "export const load = () => import('../sheets/workshop/sheet.ts');",
    'export const load = (name: string) => import(`../${name}.ts`);',
    "export type Thing = import('../scene/runtime.ts').Thing;",
  ])('fails on: %s', async (code) => {
    expect(await countRefusals('src/shell/shell.ts', code)).toBeGreaterThan(0);
  });

  // [utest->req~shell-no-scene-imports~2]
  it('passes an import of the core', async () => {
    const code = "import { portfolioMap } from '../core/map.ts';";
    expect(await countRefusals('src/shell/shell.ts', code)).toBe(0);
  });
});

describe('the lint check on the registry', { timeout: 60_000 }, () => {
  // [utest->req~shell-registry-lazy~1]
  it.each([
    "import * as workshop from './workshop/sheet.ts';",
    "import './workshop/sheet.ts';",
    "import { type Thing } from './workshop/sheet.ts';",
    "export * from './workshop/sheet.ts';",
    "export { mount } from './workshop/sheet.ts';",
  ])('fails on: %s', async (code) => {
    expect(await countRefusals('src/sheets/registry.ts', code)).toBeGreaterThan(0);
  });

  // [utest->req~shell-registry-lazy~1]
  it('passes a type import and a lazy one', async () => {
    const code = [
      "import type { SheetRegistry } from '../core/contract.ts';",
      "export const registry: SheetRegistry = { workshop: () => import('./workshop/sheet.ts') };",
    ].join('\n');
    expect(await countRefusals('src/sheets/registry.ts', code)).toBe(0);
  });
});
