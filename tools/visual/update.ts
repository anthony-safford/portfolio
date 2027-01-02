// Visual baselines are made only in CI. Run locally, this refuses; the
// "Visual baselines" workflow runs it inside the pinned Playwright image and
// uploads the result for the author to review and commit.
import { spawnSync } from 'node:child_process';

if (process.env['CI'] !== 'true') {
  console.error(
    'Refusing to update visual baselines outside CI. Run the "Visual baselines" workflow on GitHub.',
  );
  process.exit(1);
}

// Every baseline, since one that still passes within the tolerance may be stale.
const result = spawnSync('pnpm', ['exec', 'playwright', 'test', '--update-snapshots=all'], {
  stdio: 'inherit',
});
process.exit(result.status ?? 1);
