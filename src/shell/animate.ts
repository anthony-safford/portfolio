/**
 * The animation adapter's binding to Motion, and the only file that imports it.
 *
 * @packageDocumentation
 */
import type { Easing } from 'motion';
import { animate as animateWithMotion } from 'motion/mini';
import type { Animate } from '../core/motion.ts';

/**
 * Runs the keyframes through Motion, and leaves the element's inline styles as
 * they were, since Motion writes the final value into them.
 */
export const animate: Animate = (element, run, onFinish) => {
  const { keyframes, offsets, durationMs, easing } = run;
  const style = (element as HTMLElement).style as unknown as Record<string, string>;
  const before = Object.fromEntries(Object.keys(keyframes).map((name) => [name, style[name]]));
  const restore = (): void => {
    Object.assign(style, before);
  };

  // Copies, since Motion fills in and rewrites the arrays it is given.
  const copies = Object.fromEntries(
    Object.entries(keyframes).map(([name, values]) => [name, [...values]]),
  );
  const controls = animateWithMotion(element, copies, {
    duration: durationMs / 1000,
    // Always given, since Motion would ease out. Four numbers, never the CSS
    // function, which it would take as linear without a word.
    ease: easing as Easing | Easing[],
    ...(offsets === undefined ? {} : { times: [...offsets] }),
  });

  let isOver = false;
  void controls.finished.then(() => {
    if (isOver) return;
    isOver = true;
    restore();
    onFinish?.();
  });

  return () => {
    if (isOver) return;
    isOver = true;
    controls.cancel();
    restore();
  };
};
