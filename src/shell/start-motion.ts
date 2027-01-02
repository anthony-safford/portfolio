/**
 * Builds the page's motion object, and is the one place that reads the
 * visitor's reduced-motion setting.
 *
 * @packageDocumentation
 */
import { createMotion, type Motion, type MotionMode } from '../core/motion.ts';
import { motionTokens } from '../tokens/motion.ts';
import { animate } from './animate.ts';

/**
 * Makes the motion object in the mode the visitor's system asks for, and keeps
 * it in step when the setting changes.
 */
export function startMotion(reportFailure: (error: unknown) => void): Motion {
  const setting = window.matchMedia('(prefers-reduced-motion: reduce)');
  const readMode = (): MotionMode => (setting.matches ? 'reduced' : 'normal');
  const motion = createMotion({
    values: motionTokens,
    mode: readMode(),
    frames: {
      request: (frame) => requestAnimationFrame(frame),
      cancel: (handle) => {
        cancelAnimationFrame(handle);
      },
    },
    animate,
    reportFailure,
  });
  setting.addEventListener('change', () => {
    motion.setMode(readMode());
  });
  return motion;
}
