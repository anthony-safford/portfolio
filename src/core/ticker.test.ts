import { describe, expect, it } from 'vitest';
import { createTicker } from './ticker.ts';

// A frame source wound by hand.
function createWorld() {
  const requested = new Map<number, (time: number) => void>();
  const failures: unknown[] = [];
  let handles = 0;
  let requests = 0;
  const join = createTicker(
    {
      request: (frame) => {
        requests += 1;
        requested.set(handles, frame);
        return handles++;
      },
      cancel: (handle) => {
        requested.delete(handle);
      },
    },
    (error) => failures.push(error),
  );

  return {
    join,
    failures,
    requests: () => requests,
    waiting: () => requested.size,
    frame(time: number): void {
      const frames = [...requested.values()];
      requested.clear();
      for (const frame of frames) frame(time);
    },
  };
}

const createListener = () => {
  const heard: number[] = [];
  return { heard, tick: (elapsed: number) => void heard.push(elapsed) };
};

describe('the shared ticker', () => {
  // [utest->req~motion-single-ticker~2]
  it('asks for one frame a frame, and calls each subscriber once with the gap', () => {
    const world = createWorld();
    const first = createListener();
    const second = createListener();
    world.join(first.tick);
    world.join(second.tick);
    expect(world.requests()).toBe(1);

    world.frame(1000);
    world.frame(1016);
    expect(first.heard).toEqual([0, 16]);
    expect(second.heard).toEqual([0, 16]);
    expect(world.requests()).toBe(3);
    expect(world.waiting()).toBe(1);
  });

  // [utest->req~motion-single-ticker~2]
  it('first calls a subscriber that joins during a frame on the next one', () => {
    const world = createWorld();
    const late = createListener();
    let isJoined = false;
    world.join(() => {
      if (isJoined) return;
      isJoined = true;
      world.join(late.tick);
    });

    world.frame(1000);
    expect(late.heard).toEqual([]);
    world.frame(1016);
    expect(late.heard).toEqual([16]);
    expect(world.waiting()).toBe(1);
  });

  // [utest->req~motion-single-ticker~2]
  it('never calls a subscriber that has left, even later in the same frame', () => {
    const world = createWorld();
    const gone = createListener();
    const leavers: (() => void)[] = [];
    world.join(() => {
      for (const leave of leavers) leave();
    });
    leavers.push(world.join(gone.tick));

    world.frame(1000);
    world.frame(1016);
    expect(gone.heard).toEqual([]);
  });

  // [utest->req~motion-single-ticker~2]
  it('reports an error from one subscriber and still calls the others', () => {
    const world = createWorld();
    const after = createListener();
    const error = new Error('broken sheet');
    world.join(() => {
      throw error;
    });
    world.join(after.tick);

    world.frame(1000);
    world.frame(1016);
    expect(after.heard).toEqual([0, 16]);
    expect(world.failures).toEqual([error, error]);
  });

  // [utest->req~motion-ticker-gap-cap~1]
  it('reports no more than 100 ms after a long gap', () => {
    const world = createWorld();
    const listener = createListener();
    world.join(listener.tick);
    world.frame(1000);
    world.frame(61_000);
    expect(listener.heard).toEqual([0, 100]);
  });

  // [utest->req~motion-ticker-idle~1]
  it('stops asking when the last subscriber leaves, and starts afresh on a new one', () => {
    const world = createWorld();
    const listener = createListener();
    const leave = world.join(listener.tick);
    world.frame(1000);
    leave();
    leave();
    expect(world.waiting()).toBe(0);

    world.join(listener.tick);
    expect(world.waiting()).toBe(1);
    world.frame(5000);
    expect(listener.heard).toEqual([0, 0]);
  });

  // [utest->req~motion-ticker-idle~1]
  it('asks for nothing more when the last subscriber leaves during its own frame', () => {
    const world = createWorld();
    const leave: () => void = world.join(() => {
      leave();
    });
    world.frame(1000);
    expect(world.waiting()).toBe(0);
    expect(world.requests()).toBe(1);
  });
});
