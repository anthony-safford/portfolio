/**
 * The values that move a sheet and time its pinned note, and the one reading of
 * the visitor's reduced-motion setting.
 *
 * @remarks
 * Temporary. Motion Core and Motion Tokens replaces this file with the motion
 * tokens and the motion mode, and must carry every value here across.
 *
 * @packageDocumentation
 */

/**
 * How the leaf, the lift, the failed attempt, the note and the reduced-motion
 * stand-ins move, in milliseconds, degrees and pixels.
 */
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
  /** The failed attempt at a dead end: the strain, then the shake. */
  refuse: {
    strainMs: 1500,
    /**
     * Each step of the strain: how far through it, from 0 to 1, and the lift
     * there in degrees.
     */
    strain: [
      [0, 0],
      [0.1, 16],
      [0.2, 0],
      [0.32, 44],
      [0.37, 39],
      [0.41, 45],
      [0.45, 39],
      [0.49, 43],
      [0.62, 0],
      [0.69, 10],
      [0.75, 0],
      [0.8, 4],
      [0.84, 0],
      [1, 0],
    ],
    /** A step lifted further than this many degrees eases as a fall, the rest as a push. */
    fallAboveDeg: 20,
    fallEasing: 'cubic-bezier(.5,0,.9,.4)',
    pushEasing: 'cubic-bezier(.2,.6,.4,1)',
    shakeMs: 460,
    /** The head shake, in pixels to one side, with a degree of tilt for every eight. */
    shake: [0, -10, 9, -6, 4, -2, 0],
    shakeEasing: 'ease-out',
    /** Stands in for the attempt under reduced motion, and is used only there. */
    flashMs: 400,
  },
  note: {
    lifeMs: 5200,
    /** Applies to each step of the note's life, so the marks below stay where they are. */
    easing: 'ease-out',
    /** When it is fully in, and when it starts to leave, as parts of its life. */
    inBy: 0.06,
    outFrom: 0.9,
    /** Where it comes from and goes to, in stage units. Reduced motion drops both. */
    enterRise: 14,
    enterScale: 1.04,
    exitDrop: 4,
  },
  /** The viewer's distance from the leaf, as a multiple of the stage's longer side. */
  perspective: 2.4,
} as const;

/** Whether the visitor's system asks for reduced motion at this moment. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
