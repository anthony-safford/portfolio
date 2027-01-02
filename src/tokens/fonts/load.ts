/**
 * The one wait for fonts, which each sheet makes before it reports ready.
 *
 * @packageDocumentation
 */
import { families, type Face } from './faces.ts';

const GIVE_UP_AFTER_MS = 3000;

// The build renames each family, and holds the new name first in the family's
// CSS variable, ahead of the fallbacks. Only that name may be asked for: asked
// for the whole stack, a browser can reject over a fallback it does not have.
function readFamilyName(face: Face): string {
  const { cssVariable } = families[face.family];
  const stack = getComputedStyle(document.documentElement).getPropertyValue(cssVariable);
  const [first = ''] = stack.split(',');
  return `"${first.trim().replaceAll(/^["']|["']$/g, '')}"`;
}

function load(face: Face): Promise<unknown> {
  // A variable file is one face, so asking for either end of its range loads it.
  const [lightest = face.weight] = face.weight.split(' ');
  return document.fonts.load(`${face.style} ${lightest} 1em ${readFamilyName(face)}`);
}

/**
 * Settles once every face has loaded or failed, or after 3 seconds.
 *
 * @remarks
 * It never rejects: a sheet whose font is late or lost is shown in its fallback.
 */
export async function waitForFaces(faces: readonly Face[]): Promise<void> {
  if (faces.length === 0) return;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, GIVE_UP_AFTER_MS);
  });
  await Promise.race([Promise.allSettled(faces.map(load)), limit]);
  clearTimeout(timer);
}
