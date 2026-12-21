// Reads OpenFastTrace's output. Pure functions, so they are tested without Java.

export interface SpecItem {
  readonly id: string;
  readonly kind: string;
  readonly file: string;
  readonly coversCount: number;
}

export interface Defect {
  readonly id: string;
  readonly missingProofs: readonly string[];
  readonly missingOther: readonly string[];
  readonly badLinks: readonly string[];
}

const PROOF_KINDS = new Set(['utest', 'itest', 'vtest']);
const BAD_LINK_LABELS = /orphaned|outdated|ambiguous|unwanted|duplicate|predecessor/;

/** Items and their origins from `oft convert --show-origin` (specobject XML). */
export function parseItems(xml: string): SpecItem[] {
  const items: SpecItem[] = [];
  for (const group of xml.matchAll(/<specobjects doctype="([^"]+)">([\s\S]*?)<\/specobjects>/g)) {
    const kind = group[1] ?? '';
    for (const block of (group[2] ?? '').matchAll(/<specobject>([\s\S]*?)<\/specobject>/g)) {
      const body = block[1] ?? '';
      const name = /<id>([^<]+)<\/id>/.exec(body)?.[1] ?? '';
      const version = /<version>([^<]+)<\/version>/.exec(body)?.[1] ?? '';
      const file = /<sourcefile>([^<]+)<\/sourcefile>/.exec(body)?.[1] ?? '';
      const coversCount = [...body.matchAll(/<provcov>/g)].length;
      items.push({ id: `${kind}~${name}~${version}`, kind, file, coversCount });
    }
  }
  return items;
}

/** Direct defects from `oft trace` plain output. Transitive ones follow from these. */
export function parseDefects(report: string): Defect[] {
  const defects: Defect[] = [];
  const blocks = report.split(/\n(?=(?:not )?ok )/);
  for (const block of blocks) {
    const header = /^not ok \[[^\]]*\] (\S+) \(([^)]*)\)/m.exec(block);
    if (header === null || block.startsWith('not ok (transitive)')) continue;
    const missing = (header[2] ?? '')
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
    const badLinks = [...block.matchAll(/^\s*\[([a-z ]+?)\s*\]\s*\S+\s+(\S+)/gm)]
      .filter((match) => BAD_LINK_LABELS.test(match[1] ?? ''))
      .map((match) => `${match[1]?.trim() ?? ''} ${match[2] ?? ''}`);
    defects.push({
      id: header[1] ?? '',
      missingProofs: missing.filter(
        (entry) => entry.startsWith('-') && PROOF_KINDS.has(entry.slice(1)),
      ),
      missingOther: missing.filter(
        (entry) => !(entry.startsWith('-') && PROOF_KINDS.has(entry.slice(1))),
      ),
      badLinks,
    });
  }
  return defects;
}

export interface Verdict {
  readonly structural: readonly string[];
  readonly unproven: readonly string[];
  readonly pending: number;
}

/** Splits defects into those that always fail and the proof gaps in enforced areas. */
export function judge(
  items: readonly SpecItem[],
  defects: readonly Defect[],
  enforcedAreas: readonly string[],
  rootDirectory: string,
): Verdict {
  const fileOf = new Map(
    items.map((item) => [item.id, item.file.replace(`${rootDirectory}/`, '')]),
  );
  const structural: string[] = [];
  const unproven: string[] = [];
  let pending = 0;

  for (const item of items) {
    if (item.kind !== 'feat' && item.coversCount === 0) {
      structural.push(`${item.id} covers nothing, so it traces to no Intention item`);
    }
  }
  for (const defect of defects) {
    for (const reason of [...defect.missingOther, ...defect.badLinks]) {
      structural.push(`${defect.id}: ${reason}`);
    }
    if (defect.missingProofs.length === 0) continue;
    const file = fileOf.get(defect.id) ?? '';
    const isEnforced = enforcedAreas.some((area) => file.startsWith(area));
    if (isEnforced)
      unproven.push(
        `${defect.id} has no ${defect.missingProofs.join(', ').replaceAll('-', '')} proof`,
      );
    else pending += 1;
  }
  return { structural, unproven, pending };
}

export function parseEnforcedAreas(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '' && !line.startsWith('#'));
}
