/**
 * The motion object: the mode, the token values it selects, the shared ticker
 * and the way to start an animation, handed to everything that moves.
 *
 * @packageDocumentation
 */
import { createTicker, type FrameSource, type Join } from './ticker.ts';

/** Whether motion travels, or keeps its meaning without the travel. */
export type MotionMode = 'normal' | 'reduced';

/** A cubic bezier, as its four numbers. */
export type Bezier = readonly [number, number, number, number];

/** The motion tokens of one mode. */
export interface MotionValues {
  readonly turn: {
    readonly durationMs: number;
    readonly easing: Bezier;
    readonly shadeEasing: Bezier;
  };
  readonly travel: { readonly fadeMs: number; readonly easing: Bezier };
  readonly lean: {
    readonly liftDeg: number;
    readonly releaseMs: number;
    readonly releaseEasing: Bezier;
  };
  readonly refuse: {
    readonly strainMs: number;
    readonly shakeMs: number;
    readonly flashMs: number;
    readonly fallEasing: Bezier;
    readonly pushEasing: Bezier;
    readonly shakeEasing: Bezier;
  };
  readonly note: {
    readonly lifeMs: number;
    readonly easing: Bezier;
    readonly enterRiseUnits: number;
    readonly enterScale: number;
    readonly exitDropUnits: number;
  };
  readonly seep: { readonly fillHalfLifeMs: number; readonly drainHalfLifeMs: number };
  readonly arrival: {
    readonly popMs: number;
    readonly staggerMs: number;
    readonly firstDelayMs: number;
    readonly foldDeg: number;
  };
  readonly depth: { readonly travelScale: number; readonly driftScale: number };
  readonly pointer: { readonly halfLifeMs: number };
  readonly rule: { readonly bendPx: number };
  readonly ambient: { readonly isPlaying: boolean };
  readonly lift: {
    readonly letterMs: number;
    readonly recordMs: number;
    readonly closeMs: number;
    readonly veilMs: number;
  };
  readonly hover: { readonly riseMs: number };
  readonly clock: { readonly tickMs: number };
}

/** One run of keyframes on one element. */
export interface AnimationRun {
  /** One array of values for each style property, such as `opacity`. */
  readonly keyframes: Readonly<Record<string, readonly (string | number)[]>>;
  /** Where each keyframe falls, from 0 to 1; evenly spaced when left out. */
  readonly offsets?: readonly number[];
  readonly durationMs: number;
  /** One bezier for the whole run, or one for each step between keyframes. */
  readonly easing: Bezier | readonly Bezier[];
}

/**
 * Starts an animation, and returns the way to cancel it.
 *
 * @remarks
 * `onFinish` is called once, and never after a cancel. Either way the element's
 * inline styles end as they were before. Cancel an animation before animating
 * the same property of the same element again.
 */
export type Animate = (element: Element, run: AnimationRun, onFinish?: () => void) => () => void;

/** What everything that moves is handed. */
export interface Motion {
  readonly mode: MotionMode;
  /** The values of the mode at this moment. */
  readonly values: MotionValues;
  readonly setMode: (mode: MotionMode) => void;
  /** Calls `watcher` after each change of mode, and returns the way to stop. */
  readonly watchMode: (watcher: (mode: MotionMode) => void) => () => void;
  /** Subscribes to the shared ticker, and returns the way to leave. */
  readonly join: Join;
  readonly animate: Animate;
}

/** Everything a motion object is made from. */
export interface MotionOptions {
  readonly values: Readonly<Record<MotionMode, MotionValues>>;
  readonly mode: MotionMode;
  readonly frames: FrameSource;
  readonly animate: Animate;
  readonly reportFailure: (error: unknown) => void;
}

/** Makes the motion object, which the page does once. */
export function createMotion(options: MotionOptions): Motion {
  const { values, animate, reportFailure } = options;
  let { mode } = options;
  const watchers = new Set<{ readonly watcher: (mode: MotionMode) => void }>();

  return {
    get mode() {
      return mode;
    },
    get values() {
      return values[mode];
    },
    setMode(next) {
      if (next === mode) return;
      mode = next;
      for (const entry of watchers) {
        try {
          entry.watcher(mode);
        } catch (error) {
          reportFailure(error);
        }
      }
    },
    watchMode(watcher) {
      const entry = { watcher };
      watchers.add(entry);
      return () => {
        watchers.delete(entry);
      };
    },
    join: createTicker(options.frames, reportFailure),
    animate,
  };
}
