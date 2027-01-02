// The real binding over the real library, on an element that only stands in.
import { describe, expect, it } from 'vitest';
import type { AnimationRun } from '../core/motion.ts';
import { animate } from './animate.ts';

interface Started {
  readonly keyframes: Record<string, unknown>;
  readonly options: KeyframeAnimationOptions;
  readonly animation: FakeAnimation;
}

class FakeAnimation {
  onfinish: (() => void) | null = null;
  playState = 'running';
  currentTime = 0;
  playbackRate = 1;

  cancel(): void {
    this.playState = 'idle';
  }

  /** As the browser does when the animation runs its course. */
  end(): void {
    this.playState = 'finished';
    this.onfinish?.();
  }
}

class FakeElement extends EventTarget {
  readonly isConnected = true;
  readonly style: Record<string, string> = { opacity: '', transform: 'rotate(1deg)' };
  readonly started: Started[] = [];

  animate(keyframes: Record<string, unknown>, options: KeyframeAnimationOptions): FakeAnimation {
    const animation = new FakeAnimation();
    this.started.push({ keyframes, options, animation });
    return animation;
  }
}

const run: AnimationRun = {
  keyframes: { opacity: [1, 0], transform: ['rotate(0deg)', 'rotate(90deg)'] },
  durationMs: 760,
  easing: [0.45, 0.05, 0.3, 1],
};

// Lets a finished animation be heard of.
const settle = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 0);
  });

function start(changes: Partial<AnimationRun> = {}) {
  const element = new FakeElement();
  let finishes = 0;
  const cancel = animate(element as unknown as Element, { ...run, ...changes }, () => {
    finishes += 1;
  });
  return {
    element,
    cancel,
    finishes: () => finishes,
    async end() {
      for (const { animation } of element.started) animation.end();
      await settle();
    },
  };
}

describe('an animation through the adapter', () => {
  // [utest->req~motion-finish-once~2]
  it('reports once when it has run its course, and puts the styles back', async () => {
    const world = start();
    await settle();
    expect(world.finishes()).toBe(0);

    await world.end();
    await world.end();
    expect(world.finishes()).toBe(1);
    expect(world.element.style).toEqual({ opacity: '', transform: 'rotate(1deg)' });
  });

  // [utest->req~motion-finish-once~2]
  it('reports nothing once cancelled, and puts the styles back', async () => {
    const world = start();
    world.element.style['transform'] = 'rotate(45deg)';
    world.cancel();
    await world.end();
    expect(world.finishes()).toBe(0);
    expect(world.element.started.map(({ animation }) => animation.playState)).not.toContain(
      'running',
    );
    expect(world.element.style).toEqual({ opacity: '', transform: 'rotate(1deg)' });
  });

  // [utest->req~motion-finish-once~2]
  it('does nothing when cancelled after it has finished', async () => {
    const world = start();
    await world.end();
    world.element.style['transform'] = 'rotate(2deg)';
    world.cancel();
    expect(world.element.style['transform']).toBe('rotate(2deg)');
  });

  it('hands over milliseconds and the easing as it was given', () => {
    const { element } = start({ offsets: [0, 1] });
    expect(element.started).toHaveLength(2);
    for (const { options, keyframes } of element.started) {
      expect(options.duration).toBe(760);
      expect(options.easing).toBe('cubic-bezier(0.45, 0.05, 0.3, 1)');
      expect(keyframes['offset']).toEqual([0, 1]);
    }
  });

  it('eases each step on its own when given one bezier for each', () => {
    const { element } = start({
      keyframes: { opacity: [0, 1, 0] },
      easing: [
        [0, 0, 1, 1],
        [0, 0, 0.58, 1],
      ],
    });
    expect(element.started[0]?.keyframes['easing']).toEqual([
      'cubic-bezier(0, 0, 1, 1)',
      'cubic-bezier(0, 0, 0.58, 1)',
    ]);
    expect(element.started[0]?.options.easing).toBe('linear');
  });
});
