/**
 * The contract between the shell and a sheet: types only, and no code.
 *
 * @remarks
 * It lives in the core so that a sheet can offer it without importing the shell.
 *
 * @packageDocumentation
 */
import type { Direction, SheetId } from './map.ts';
import type { Motion } from './motion.ts';

/** The edge a visitor is leaning toward, and how far, from 0 to 1. */
export interface Lean {
  readonly direction: Direction;
  readonly progress: number;
}

/** The two edges a sheet may claim for its own use. */
export type SideDirection = Extract<Direction, 'east' | 'west'>;

/**
 * The words for the labels on claimed edges, where an edge left out shows none.
 *
 * @remarks
 * Bare words, such as `NO. 3`: the shell puts the parentheses around them.
 */
export type ClaimedLabels = Readonly<Partial<Record<SideDirection, string>>>;

/**
 * One mounted copy of a sheet, as the shell holds it.
 *
 * @remarks
 * The last three members may be left out by a sheet with no use for them.
 */
export interface MountedSheet {
  /** Settles once the sheet can be seen at its best, and rejects if it never can. */
  readonly ready: Promise<void>;
  /**
   * Gives back every timer, loop, listener and piece of memory the sheet took.
   *
   * @remarks
   * May be called before `ready` settles.
   */
  unmount: () => void;
  /** Hears each lean, and `undefined` when the leaning stops. */
  lean?: (lean: Lean | undefined) => void;
  /** Takes a press on a claimed edge. */
  pressClaimedEdge?: (direction: SideDirection) => void;
  /** Calls `show` with the labels' words at once and again after every change. */
  watchClaimedLabels?: (show: (labels: ClaimedLabels) => void) => void;
}

/**
 * What a sheet's module exports to the shell.
 *
 * @remarks
 * A link, button or form field of a sheet's is its own. It keeps any other press
 * or key by preventing the default of the `pointerdown`, `click` or `keydown`,
 * heard on its own elements or, for keys, on the document. A drag or swipe is
 * kept at the `pointerdown`. While something is lifted, it keeps the arrow keys.
 */
export interface SheetModule {
  /**
   * Draws a copy of the sheet into an element the shell owns.
   *
   * @remarks
   * The first sheet of a visit is handed the element its prerendered page holds,
   * already drawn: the sheet takes up what is there and never draws it twice.
   * Everything the sheet moves takes its values, frames and animations from
   * `motion`, and the sheet gives back what it joins or watches.
   */
  mount: (element: HTMLElement, motion: Motion) => MountedSheet;
}

/** Fetches one sheet's module when it is first needed. */
export type SheetLoader = () => Promise<SheetModule>;

/** How to load each sheet, by its name on the map. */
export type SheetRegistry = Readonly<Record<SheetId, SheetLoader>>;
