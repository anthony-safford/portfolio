/**
 * The families and faces the site ships, and who uses which.
 *
 * @packageDocumentation
 */
import type { SheetId } from '../../core/map.ts';

/**
 * The six families, by the name of their licence file.
 *
 * @remarks
 * Each ends in a generic name, which Astro adjusts a fallback's metrics from.
 * For a bold monospace it adjusts nothing, so the labels' family names the face
 * whose letters are as wide as its own.
 */
export const families = {
  archivo: { name: 'Archivo', cssVariable: '--font-archivo', fallbacks: ['sans-serif'] },
  'jetbrains-mono': {
    name: 'JetBrains Mono',
    cssVariable: '--font-jetbrains-mono',
    fallbacks: ['Courier New', 'monospace'],
  },
  'im-fell-english': {
    name: 'IM Fell English',
    cssVariable: '--font-im-fell-english',
    fallbacks: ['serif'],
  },
  'im-fell-english-sc': {
    name: 'IM Fell English SC',
    cssVariable: '--font-im-fell-english-sc',
    fallbacks: ['serif'],
  },
  'goudy-bookletter-1911': {
    name: 'Goudy Bookletter 1911',
    cssVariable: '--font-goudy-bookletter-1911',
    fallbacks: ['serif'],
  },
  'source-sans-3': {
    name: 'Source Sans 3',
    cssVariable: '--font-source-sans-3',
    fallbacks: ['sans-serif'],
  },
} as const;

/** One of the six families. */
export type FamilyId = keyof typeof families;

/** One face, which is one shipped file. */
export interface Face {
  readonly family: FamilyId;
  /** A single weight, or the two ends of a variable file's range. */
  readonly weight: string;
  readonly style: 'normal' | 'italic';
  /** Its file in the folder beside this one. */
  readonly file: string;
}

const archivo: Face = {
  family: 'archivo',
  weight: '600 800',
  style: 'normal',
  file: 'archivo-600-800.woff2',
};
const jetBrainsMono: Face = {
  family: 'jetbrains-mono',
  weight: '700',
  style: 'normal',
  file: 'jetbrains-mono-700.woff2',
};
const imFellRoman: Face = {
  family: 'im-fell-english',
  weight: '400',
  style: 'normal',
  file: 'im-fell-english-400.woff2',
};
const imFellItalic: Face = {
  family: 'im-fell-english',
  weight: '400',
  style: 'italic',
  file: 'im-fell-english-400-italic.woff2',
};
const imFellSmallCaps: Face = {
  family: 'im-fell-english-sc',
  weight: '400',
  style: 'normal',
  file: 'im-fell-english-sc-400.woff2',
};
const goudy: Face = {
  family: 'goudy-bookletter-1911',
  weight: '400',
  style: 'normal',
  file: 'goudy-bookletter-1911-400.woff2',
};
const sourceSans: Face = {
  family: 'source-sans-3',
  weight: '200 900',
  style: 'normal',
  file: 'source-sans-3-200-900.woff2',
};

/** What the shell sets its own words in, on every page. */
export const shellFaces: {
  readonly preloaded: readonly Face[];
  /** Loaded in idle time once the first sheet is ready: the pinned note's face. */
  readonly whenIdle: readonly Face[];
} = {
  preloaded: [jetBrainsMono],
  whenIdle: [imFellItalic],
};

/** One sheet's list, which counts only once the sheet is built. */
export interface SheetFaces {
  /** Porting a sheet sets this. */
  readonly isBuilt: boolean;
  readonly faces: readonly Face[];
}

/** The faces each sheet rests in, beyond the shell's. */
export const sheetFaces: Readonly<Record<SheetId, SheetFaces>> = {
  crossroads: { isBuilt: false, faces: [] },
  workshop: { isBuilt: false, faces: [imFellRoman, imFellItalic, imFellSmallCaps] },
  'guild-hall': { isBuilt: false, faces: [imFellRoman, imFellItalic, imFellSmallCaps] },
  exhibition: { isBuilt: false, faces: [goudy, imFellItalic] },
  'drawing-room': { isBuilt: false, faces: [goudy, imFellItalic] },
  'pumping-station': { isBuilt: false, faces: [goudy] },
};

/** Never preloaded or waited for: the Guild Hall's proof slip, as it lifts. */
export const onDemandFaces: readonly Face[] = [sourceSans, archivo];

/** Every face in any list, once each: what the build ships. */
export function listFaces(): readonly Face[] {
  return [
    ...new Set([
      ...shellFaces.preloaded,
      ...shellFaces.whenIdle,
      ...Object.values(sheetFaces).flatMap(({ faces }) => faces),
      ...onDemandFaces,
    ]),
  ];
}

/** The faces a sheet waits for before it is ready: none until it is built. */
export function restingFaces(sheet: SheetFaces | undefined): readonly Face[] {
  return sheet?.isBuilt === true ? sheet.faces : [];
}

/** The faces a sheet's page preloads. */
export function preloadedFaces(sheet: SheetFaces | undefined): readonly Face[] {
  return [...shellFaces.preloaded, ...restingFaces(sheet)];
}
