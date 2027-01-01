import { describe, expect, it } from 'vitest';
import { createPageTurn } from './page-turn.ts';

interface FakeAnimation {
  readonly finished: Promise<void>;
  finish: () => void;
  cancel: () => void;
}

// Lets a settled animation be heard.
const settle = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 0);
  });

// As the browser's: cancelling an animation that has not finished rejects it.
function createAnimation(): FakeAnimation {
  const { promise, resolve, reject } = Promise.withResolvers<undefined>();
  const finished = promise.then(() => undefined);
  // The browser marks the rejection as handled, whether or not anyone listens.
  finished.catch(() => undefined);
  return {
    finished,
    finish: () => {
      resolve(undefined);
    },
    cancel: () => {
      reject(new Error('cancelled'));
    },
  };
}

function createWorld(isReduced: boolean) {
  const animations: FakeAnimation[] = [];
  const createElement = (parentElement: unknown) => ({
    style: {} as Record<string, string>,
    parentElement,
    ownerDocument: { createElement: () => createElement(null) },
    remove: () => undefined,
    animate: () => {
      const animation = createAnimation();
      animations.push(animation);
      return animation;
    },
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
  const cancel = createPageTurn(() => isReduced).turn(
    { direction: 'east', leaving, arriving },
    () => {
      reports += 1;
    },
  );
  return {
    animations,
    cancel,
    reports: () => reports,
    async finishAll() {
      for (const animation of animations) animation.finish();
      await settle();
    },
  };
}

describe.each([
  ['a turning leaf', false],
  ['a fade under reduced motion', true],
])('%s', (_name, isReduced) => {
  // [utest->req~turn-reports-finished~1]
  it('says nothing until it has come to rest', async () => {
    const world = createWorld(isReduced);
    await settle();
    expect(world.reports()).toBe(0);
  });

  // [utest->req~turn-reports-finished~1]
  it('says once that it has finished', async () => {
    const world = createWorld(isReduced);
    await world.finishAll();
    await world.finishAll();
    expect(world.reports()).toBe(1);
  });

  // [utest->req~turn-reports-finished~1]
  it('says nothing when it is cancelled', async () => {
    const world = createWorld(isReduced);
    world.cancel();
    await world.finishAll();
    expect(world.reports()).toBe(0);
  });
});
