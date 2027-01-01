/**
 * The values that move a sheet, and the one reading of the visitor's
 * reduced-motion setting.
 *
 * @remarks
 * Temporary. Motion Core and Motion Tokens replaces this file with the motion
 * tokens and the motion mode, and must carry every value here across.
 *
 * @packageDocumentation
 */

/** How the leaf, the lift and the reduced-motion stand-ins move, in milliseconds and degrees. */
export const turnMotion = {
  turn: {
    durationMs: 760,
    easing: 'cubic-bezier(.45,.05,.3,1)',
    /** How dark the sheet beneath starts, from 0 to 1. */
    shade: 0.38,
    shadeEasing: 'ease-out',
  },
  lean: {
    liftDeg: 11,
    /** Held for the motion tokens: a held lean follows the visitor without smoothing. */
    inMs: 260,
    inEasing: 'cubic-bezier(.2,.7,.3,1)',
    releaseMs: 320,
    releaseEasing: 'cubic-bezier(.3,.6,.3,1.25)',
  },
  /** Stands in for a turn under reduced motion. */
  travel: { fadeMs: 200, easing: 'linear' },
  /** Stands in for a spin under reduced motion, over the fade's time. */
  spin: { dipOpacity: 0.6 },
  /** The viewer's distance from the leaf, as a multiple of the stage's longer side. */
  perspective: 2.4,
} as const;

/** Whether the visitor's system asks for reduced motion at this moment. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
