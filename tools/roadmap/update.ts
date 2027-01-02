// Draws the README roadmap map from the epics' sub-issue counts.
// Usage: node tools/roadmap/update.ts   (writes roadmap.svg where it is run)
// GITHUB_TOKEN is used when set; without it GitHub allows 60 requests an hour.
import { writeFileSync } from 'node:fs';
import { buildData, EPIC_ISSUES, parseEpic, type Epic } from './data.ts';
import { roadmap } from './draw.js';

const repository = process.env['GITHUB_REPOSITORY'] ?? 'anthony-safford/portfolio';
const token = process.env['GITHUB_TOKEN'];

async function fetchEpic(issue: number): Promise<[number, Epic]> {
  const path = `repos/${repository}/issues/${String(issue)}`;
  const response = await fetch(`https://api.github.com/${path}`, {
    headers: {
      accept: 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    throw new Error(`GET ${path}: ${String(response.status)} ${response.statusText}`);
  }
  return [issue, parseEpic(await response.json())];
}

// Nothing is written unless every epic was read.
const epics = new Map(await Promise.all(EPIC_ISSUES.map(fetchEpic)));
const data = buildData(epics);
writeFileSync('roadmap.svg', roadmap(data));
console.log(`Wrote roadmap.svg. On the bench: ${data.now}`);
