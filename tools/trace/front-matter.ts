// Checks what a spec's front matter points at: its parent (a file, and a heading
// in it) and the references it cites (ids in the references catalogue).
// Pure functions, so they are tested without the file system.

export interface SpecLinks {
  readonly parent: string | undefined;
  readonly refs: readonly string[];
}

export function parseFrontMatter(text: string): SpecLinks {
  const block = /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? '';
  const parent = /^parent:\s*(\S+)\s*$/m.exec(block)?.[1];
  const refsText = /^refs:\s*\[([^\]]*)\]\s*$/m.exec(block)?.[1] ?? '';
  const refs = refsText
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  return { parent, refs };
}

/** The anchor GitHub gives a heading: lower case, punctuation dropped, spaces to hyphens. */
export function headingAnchor(heading: string): string {
  return heading
    .trim()
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{N}\s-]/gu, '')
    .replaceAll(/\s/g, '-');
}

export function listAnchors(markdown: string): Set<string> {
  const anchors = new Set<string>();
  for (const match of markdown.matchAll(/^#{1,6}\s+(.+?)\s*$/gm)) {
    anchors.add(headingAnchor(match[1] ?? ''));
  }
  return anchors;
}

/** Ids in a references file, written as `id: name` or `- id: name`. */
export function listReferenceIds(catalogue: string): Set<string> {
  return new Set(
    [...catalogue.matchAll(/^\s*-?\s*id:\s*(\S+)\s*$/gm)].map((match) => match[1] ?? ''),
  );
}

export function checkParent(
  specFile: string,
  parent: string | undefined,
  readTarget: (path: string) => string | undefined,
): string[] {
  if (parent === undefined) return [`${specFile}: front matter has no parent`];
  const [path = '', anchor] = parent.split('#');
  const target = readTarget(path);
  if (target === undefined) return [`${specFile}: parent ${path} does not exist`];
  if (anchor !== undefined && !listAnchors(target).has(anchor)) {
    return [`${specFile}: parent ${path} has no heading #${anchor}`];
  }
  return [];
}

export function checkRefs(
  specFile: string,
  refs: readonly string[],
  known: ReadonlySet<string>,
): string[] {
  return refs
    .filter((id) => !known.has(id))
    .map((id) => `${specFile}: reference ${id} is not in the catalogue`);
}
