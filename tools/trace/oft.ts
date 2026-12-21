// Finds, fetches and runs OpenFastTrace (the traceability tool).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const MAVEN_BASE = 'https://repo1.maven.org/maven2/org/itsallcode/openfasttrace/openfasttrace';

export function readOftVersion(rootDirectory: string): string {
  return readFileSync(join(rootDirectory, 'tools/trace/oft.version'), 'utf8').trim();
}

export async function ensureOftJar(rootDirectory: string): Promise<string> {
  const version = readOftVersion(rootDirectory);
  const directory = join(rootDirectory, '.oft');
  const jarPath = join(directory, `openfasttrace-${version}.jar`);
  if (existsSync(jarPath)) return jarPath;

  const jarUrl = `${MAVEN_BASE}/${version}/openfasttrace-${version}.jar`;
  const [jarResponse, checksumResponse] = await Promise.all([
    fetch(jarUrl),
    fetch(`${jarUrl}.sha512`),
  ]);
  if (!jarResponse.ok || !checksumResponse.ok) {
    throw new Error(`Could not download OpenFastTrace ${version} from Maven Central`);
  }
  const jar = Buffer.from(await jarResponse.arrayBuffer());
  const expected = (await checksumResponse.text()).trim().split(/\s+/)[0] ?? '';
  const actual = createHash('sha512').update(jar).digest('hex');
  if (expected !== actual) {
    throw new Error(
      `OpenFastTrace ${version} failed its checksum (expected ${expected}, got ${actual})`,
    );
  }
  mkdirSync(directory, { recursive: true });
  writeFileSync(jarPath, jar);
  return jarPath;
}

export function runOft(
  jarPath: string,
  argumentsList: readonly string[],
): { status: number; output: string } {
  const result = spawnSync('java', ['-jar', jarPath, ...argumentsList], { encoding: 'utf8' });
  if (result.error) throw result.error;
  // The JVM can print notices about its own options to stderr; they are not results.
  const output = result.stdout;
  return { status: result.status ?? 1, output };
}
