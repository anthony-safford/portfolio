import { describe, expect, it } from 'vitest';
import { createMotion, type Animate, type MotionMode, type MotionValues } from './motion.ts';

// Only which set is handed out matters here, so one value tells them apart.
const values = {
  normal: { turn: { durationMs: 760 } } as MotionValues,
  reduced: { turn: { durationMs: 0 } } as MotionValues,
};

const animate: Animate = () => () => {
  // Nothing was started.
};

function createWorld(mode: MotionMode = 'normal') {
  const failures: unknown[] = [];
  const frames: ((time: number) => void)[] = [];
  const motion = createMotion({
    values,
    mode,
    animate,
    frames: {
      request: (frame) => frames.push(frame),
      cancel: () => {
        frames.length = 0;
      },
    },
    reportFailure: (error) => failures.push(error),
  });
  return { motion, failures, frames };
}

describe('the motion object', () => {
  // [utest->req~motion-mode-input~2]
  it.each<[MotionMode, number]>([
    ['normal', 760],
    ['reduced', 0],
  ])('holds the mode it is created with: %s', (mode, duration) => {
    const { motion } = createWorld(mode);
    expect(motion.mode).toBe(mode);
    expect(motion.values.turn.durationMs).toBe(duration);
  });

  // [utest->req~motion-mode-input~2]
  // [utest->req~motion-mode-live~2]
  it('uses the new mode from the next read, and tells every watcher', () => {
    const { motion } = createWorld();
    const first: MotionMode[] = [];
    const second: MotionMode[] = [];
    motion.watchMode((mode) => first.push(mode));
    motion.watchMode((mode) => second.push(mode));

    motion.setMode('reduced');
    expect(motion.mode).toBe('reduced');
    expect(motion.values).toBe(values.reduced);
    expect(first).toEqual(['reduced']);
    expect(second).toEqual(['reduced']);
  });

  // [utest->req~motion-mode-live~2]
  it('says nothing when the mode is the same, or to a watcher that has stopped', () => {
    const { motion } = createWorld();
    const heard: MotionMode[] = [];
    const stop = motion.watchMode((mode) => heard.push(mode));
    motion.setMode('normal');
    stop();
    motion.setMode('reduced');
    expect(heard).toEqual([]);
  });

  // [utest->req~motion-mode-live~2]
  it('reports an error from one watcher and still tells the rest', () => {
    const { motion, failures } = createWorld();
    const heard: MotionMode[] = [];
    const error = new Error('broken watcher');
    motion.watchMode(() => {
      throw error;
    });
    motion.watchMode((mode) => heard.push(mode));
    motion.setMode('reduced');
    expect(heard).toEqual(['reduced']);
    expect(failures).toEqual([error]);
  });

  it('subscribes to its ticker and starts animations with what it was given', () => {
    const { motion, frames } = createWorld();
    const heard: number[] = [];
    motion.join((elapsed) => heard.push(elapsed));
    frames.shift()?.(1000);
    expect(heard).toEqual([0]);
    expect(motion.animate).toBe(animate);
  });
});
