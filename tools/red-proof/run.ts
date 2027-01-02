// Red-proof: each gate must fail when it should, before anyone trusts it
// passing. For every gate this plants one deliberate violation, runs the gate,
// and requires it to fail; then removes the plant. A gate that stays green
// against its own violation is broken, and this script fails.
// Usage: node tools/red-proof/run.ts   (after `pnpm build` to include the size gate)
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDirectory = join(dirname(fileURLToPath(import.meta.url)), '../..');
const plantFolder = 'tools/red-proof';

interface GateCase {
  readonly gate: string;
  /** Files to plant, relative to the repo root. */
  readonly plant: Readonly<Record<string, string>>;
  readonly command: readonly string[];
  readonly input?: string;
  readonly environment?: Readonly<Record<string, string>>;
  /** Needs `pnpm build` first; skipped when dist/ is missing. */
  readonly needsBuild?: boolean;
}

const snapshotOf = (mode: string): string =>
  readFileSync(join(rootDirectory, `src/tokens/motion-${mode}.tokens.json`), 'utf8');

// The real Reduced snapshot with its edge made to lift, so only that can fail.
const liftingReduced = snapshotOf('reduced').replace(
  /"liftDeg": \{[^}]*"\$value": 0/,
  (entry) => `${entry.slice(0, -1)}11`,
);

// Every planted file is named so a leftover is obvious, and is removed after.
const cases: readonly GateCase[] = [
  {
    gate: 'format (Prettier)',
    plant: { [`${plantFolder}/plant-format.ts`]: 'export const   value   =  1\n' },
    command: ['pnpm', 'exec', 'prettier', '--check', `${plantFolder}/plant-format.ts`],
  },
  {
    gate: 'lint (ESLint naming: an abbreviation)',
    plant: { [`${plantFolder}/plant-lint.ts`]: 'export const btn = 1;\n' },
    command: ['pnpm', 'exec', 'eslint', `${plantFolder}/plant-lint.ts`],
  },
  {
    gate: 'types (astro check)',
    plant: { [`${plantFolder}/plant-types.ts`]: "export const count: number = 'text';\n" },
    command: ['pnpm', 'typecheck'],
  },
  {
    gate: 'tests (Vitest)',
    plant: {
      [`${plantFolder}/plant.test.ts`]:
        "import { expect, it } from 'vitest';\nit('fails on purpose', () => {\n  expect(1).toBe(2);\n});\n",
    },
    command: ['pnpm', 'exec', 'vitest', 'run', `${plantFolder}/plant.test.ts`],
  },
  {
    gate: 'traceability (a criterion that covers nothing)',
    plant: {
      'docs/plant-trace.md':
        '`req~red-proof-orphan~1`\n\nThis criterion covers nothing.\n\nNeeds: utest\n',
    },
    command: ['pnpm', 'trace'],
  },
  {
    gate: 'traceability (a spec whose parent heading does not exist)',
    plant: {
      'docs/plant-parent/SPEC.md':
        '---\nparent: docs/INTENTION.md#no-such-heading\nrefs: []\n---\n# Plant\n\n`req~red-proof-parent~1`\n\nA criterion under a missing heading.\n\nCovers:\n- feat~navigation~1\n',
    },
    command: ['pnpm', 'trace'],
  },
  {
    gate: 'motion tokens (travel in Reduced)',
    plant: {
      [`${plantFolder}/plant-tokens/motion-normal.tokens.json`]: snapshotOf('normal'),
      [`${plantFolder}/plant-tokens/motion-reduced.tokens.json`]: liftingReduced,
    },
    command: ['node', 'tools/tokens/build.ts', `${plantFolder}/plant-tokens`],
  },
  {
    gate: 'public boundary (a stranger email address)',
    plant: {
      [`${plantFolder}/plant-boundary.md`]: `Write to ${['someone', 'gmail.com'].join('@')}\n`,
    },
    command: ['node', 'tools/guard/boundary.ts', '--only', `${plantFolder}/plant-boundary.md`],
  },
  {
    gate: 'commit message (not Conventional Commits)',
    plant: {},
    command: ['pnpm', 'exec', 'commitlint'],
    input: 'fixed some stuff\n',
  },
  {
    gate: 'commit message (co-author trailer)',
    plant: {},
    command: ['pnpm', 'exec', 'commitlint'],
    input: 'feat: add a thing\n\nCo-Authored-By: Someone <someone@example.org>\n',
  },
  {
    gate: 'pull request citation (feature without a criterion)',
    plant: {},
    command: ['node', 'tools/trace/pr-cites.ts'],
    environment: { PR_TITLE: 'feat(core): add the map', PR_BODY: 'No citation here.' },
  },
  {
    gate: 'size budget (a one-byte limit)',
    plant: {
      '.size-limit.plant.json': '[{"path":"dist/**/*.html","limit":"1 B"}]\n',
    },
    command: ['pnpm', 'exec', 'size-limit', '--config', '.size-limit.plant.json'],
    needsBuild: true,
  },
];

function run(testCase: GateCase): number {
  const result = spawnSync(testCase.command[0] ?? '', testCase.command.slice(1), {
    cwd: rootDirectory,
    input: testCase.input,
    env: { ...process.env, ...testCase.environment },
    encoding: 'utf8',
  });
  return result.status ?? 1;
}

const survivors: string[] = [];
for (const testCase of cases) {
  if (testCase.needsBuild === true && !existsSync(join(rootDirectory, 'dist'))) {
    console.log(`SKIP  ${testCase.gate} (no dist/; run pnpm build first)`);
    continue;
  }
  const planted = Object.keys(testCase.plant);
  try {
    for (const [file, content] of Object.entries(testCase.plant)) {
      mkdirSync(dirname(join(rootDirectory, file)), { recursive: true });
      writeFileSync(join(rootDirectory, file), content);
    }
    const status = run(testCase);
    if (status === 0) {
      survivors.push(testCase.gate);
      console.log(`FAIL  ${testCase.gate}: stayed green against its violation`);
    } else {
      console.log(`red   ${testCase.gate}`);
    }
  } finally {
    for (const file of planted) {
      rmSync(join(rootDirectory, file), { force: true });
      // A planted folder is named plant-*, so it is safe to remove whole.
      const folder = dirname(file);
      if (folder.split('/').at(-1)?.startsWith('plant-') === true) {
        rmSync(join(rootDirectory, folder), { recursive: true, force: true });
      }
    }
  }
}

if (survivors.length > 0) {
  console.error(`\n${String(survivors.length)} gate(s) did not fail when they should have.`);
  process.exit(1);
}
console.log('\nEvery gate failed against its violation.');
