import { describe, expect, it } from 'vitest';
import type { AnimationRun, Motion, MotionMode } from '../core/motion.ts';
import { motionTokens } from '../tokens/motion.ts';
import { createPageTurn } from './page-turn.ts';

interface FakeAnimation {
  readonly element: HTMLElement;
  readonly run: AnimationRun;
  isCancelled: boolean;
  /** Runs it to its end, unless it was cancelled or has ended already. */
  finish: () => void;
}

// Stands in for the motion object, and keeps what was asked of it.
function createMotion(mode: MotionMode) {
  const animations: FakeAnimation[] = [];
  const motion = {
    values: motionTokens[mode],
    animate: (element: Element, run: AnimationRun, onFinish?: () => void) => {
      let isOver = false;
      const animation: FakeAnimation = {
        element: element as HTMLElement,
        run,
        isCancelled: false,
        finish() {
          if (isOver) return;
          isOver = true;
          onFinish?.();
        },
      };
      animations.push(animation);
      return () => {
        if (isOver) return;
        isOver = true;
        animation.isCancelled = true;
      };
    },
  } as unknown as Motion;
  return { motion, animations };
}

function createWorld(isReduced: boolean, move: 'turn' | 'refuse' = 'turn') {
  const { motion, animations } = createMotion(isReduced ? 'reduced' : 'normal');
  const createElement = (parentElement: unknown) => ({
    style: {} as Record<string, string>,
    dataset: {} as Record<string, string>,
    parentElement,
    ownerDocument: { createElement: () => createElement(null) },
    remove: () => undefined,
  });
  const parent = {
    ...createElement(null),
    clientWidth: 1600,
    clientHeight: 900,
    append: () => undefined,
  };
  const leaving = createElement(parent) as unknown as HTMLElement;
  const arriving = createElement(parent) as unknown as HTMLElement;
  let reports = 0;
  const report = (): void => {
    reports += 1;
  };
  const performer = createPageTurn(motion);
  const cancel =
    move === 'turn'
      ? performer.turn({ direction: 'east', leaving, arriving }, report)
      : performer.refuse({ direction: 'north', element: leaving }, report);
  return {
    animations,
    leaving,
    cancel,
    reports: () => reports,
    // Only those running now: one may start another as it ends.
    finishAll() {
      for (const animation of [...animations]) animation.finish();
    },
  };
}

describe.each([
  ['a turning leaf', false],
  ['a fade under reduced motion', true],
])('%s', (_name, isReduced) => {
  // [utest->req~turn-reports-finished~1]
  it('says nothing until it has come to rest', () => {
    const world = createWorld(isReduced);
    expect(world.reports()).toBe(0);
  });

  // [utest->req~turn-reports-finished~1]
  it('says once that it has finished', () => {
    const world = createWorld(isReduced);
    world.finishAll();
    world.finishAll();
    expect(world.reports()).toBe(1);
  });

  // [utest->req~turn-reports-finished~1]
  it('says nothing when it is cancelled', () => {
    const world = createWorld(isReduced);
    world.cancel();
    world.finishAll();
    expect(world.reports()).toBe(0);
  });
});

describe.each([
  ['a failed attempt', false],
  ['a flash under reduced motion', true],
])('%s', (_name, isReduced) => {
  // [utest->req~deadend-reports-finished~1]
  it('says nothing until it has settled', () => {
    const world = createWorld(isReduced, 'refuse');
    expect(world.reports()).toBe(0);
  });

  // [utest->req~deadend-reports-finished~1]
  it('says once that it has finished', () => {
    const world = createWorld(isReduced, 'refuse');
    world.finishAll();
    world.finishAll();
    expect(world.reports()).toBe(1);
  });

  it('says nothing when it is cancelled', () => {
    const world = createWorld(isReduced, 'refuse');
    world.cancel();
    world.finishAll();
    expect(world.reports()).toBe(0);
  });
});

describe('the failed attempt', () => {
  it('shakes only once the strain has finished, and reports after the shake', () => {
    const world = createWorld(false, 'refuse');
    expect(world.animations).toHaveLength(1);
    expect(world.animations[0]?.run.durationMs).toBe(1500);

    world.finishAll();
    expect(world.animations).toHaveLength(2);
    expect(world.animations[1]?.run.durationMs).toBe(460);
    expect(world.leaving.style.transformOrigin).toBe('50% 50%');
    expect(world.reports()).toBe(0);
  });

  it('is cancelled in its shake as in its strain', () => {
    const world = createWorld(false, 'refuse');
    world.finishAll();
    world.cancel();
    expect(world.animations[1]?.isCancelled).toBe(true);
    world.finishAll();
    expect(world.reports()).toBe(0);
  });
});
