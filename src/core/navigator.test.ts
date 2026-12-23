import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { portfolioMap, type SheetId } from './map.ts';
import { createNavigator } from './navigator.ts';

const createOn = (sheet: SheetId) => createNavigator(portfolioMap, sheet);

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('a new navigator', () => {
  describe('when it is given a sheet from the map', () => {
    // [utest->req~navigator-starts-resting~1]
    it('rests on that sheet', () => {
      expect(createOn('workshop').state).toEqual({ kind: 'resting', sheet: 'workshop' });
    });
  });

  describe('when it is given a sheet that is not on the map', () => {
    // [utest->req~navigator-unknown-start~1]
    it('fails with an error and chooses no sheet of its own', () => {
      expect(() => createOn('attic')).toThrow(/no sheet "attic"/);
    });
  });
});

describe('pressing an edge that leads to a sheet', () => {
  describe('when the navigator is resting', () => {
    // [utest->req~navigator-press-turns~1]
    it('turns toward that sheet in the direction pressed', () => {
      const navigator = createOn('crossroads');
      navigator.press('north');
      expect(navigator.state).toEqual({
        kind: 'turning',
        from: 'crossroads',
        to: 'exhibition',
        direction: 'north',
      });
    });
  });

  describe('when the navigator is leaning toward another edge', () => {
    it('turns toward the edge pressed', () => {
      const navigator = createOn('crossroads');
      navigator.lean('east', 0.3);
      navigator.press('west');
      expect(navigator.state).toEqual({
        kind: 'turning',
        from: 'crossroads',
        to: 'guild-hall',
        direction: 'west',
      });
    });
  });

  describe('when the edge is claimed by the sheet', () => {
    it('does nothing, leaving the press to the sheet', () => {
      const navigator = createOn('exhibition');
      navigator.press('east');
      expect(navigator.state).toEqual({ kind: 'resting', sheet: 'exhibition' });
    });
  });
});

describe('a turn that has finished', () => {
  // [utest->req~navigator-turn-ends~1]
  it('leaves the navigator resting on the sheet it turned to', () => {
    const navigator = createOn('crossroads');
    navigator.press('north');
    navigator.finish();
    expect(navigator.state).toEqual({ kind: 'resting', sheet: 'exhibition' });
  });

  it('is not reported when nothing is playing, so nothing changes', () => {
    const navigator = createOn('crossroads');
    navigator.finish();
    expect(navigator.state).toEqual({ kind: 'resting', sheet: 'crossroads' });
    navigator.lean('east', 0.4);
    navigator.finish();
    expect(navigator.state).toMatchObject({ kind: 'leaning', progress: 0.4 });
  });
});

describe('leaning toward an edge that leads somewhere', () => {
  // [utest->req~navigator-lean-reported~1]
  it('reports the edge, the sheet beyond it and a progress between 0 and 1', () => {
    const navigator = createOn('crossroads');
    navigator.lean('east', 0.3);
    expect(navigator.state).toEqual({
      kind: 'leaning',
      sheet: 'crossroads',
      direction: 'east',
      destination: 'workshop',
      progress: 0.3,
    });
    navigator.lean('east', 0.8);
    expect(navigator.state).toMatchObject({ kind: 'leaning', progress: 0.8 });
  });

  it('keeps the progress between 0 and 1', () => {
    const navigator = createOn('crossroads');
    navigator.lean('east', 7);
    expect(navigator.state).toMatchObject({ progress: 1 });
    navigator.lean('east', -3);
    expect(navigator.state).toMatchObject({ progress: 0 });
  });

  it('can lean toward a spin', () => {
    const navigator = createOn('drawing-room');
    navigator.lean('east', 0.6);
    expect(navigator.state).toMatchObject({ kind: 'leaning', destination: 'drawing-room' });
  });
});

describe('leaning toward an edge that is a dead end', () => {
  // [utest->req~navigator-no-lean-at-dead-end~1]
  it('stays resting and reports no lean', () => {
    const navigator = createOn('exhibition');
    navigator.lean('north', 0.6);
    expect(navigator.state).toEqual({ kind: 'resting', sheet: 'exhibition' });
  });

  it('ends a lean that was under way toward another edge', () => {
    const navigator = createOn('exhibition');
    navigator.lean('south', 0.4);
    navigator.lean('north', 0.4);
    expect(navigator.state).toEqual({ kind: 'resting', sheet: 'exhibition' });
  });

  it('is the same for an edge the sheet has claimed', () => {
    const navigator = createOn('exhibition');
    navigator.lean('west', 0.9);
    expect(navigator.state).toEqual({ kind: 'resting', sheet: 'exhibition' });
  });
});

describe('releasing a lean', () => {
  describe('when it is at no more than halfway', () => {
    // [utest->req~navigator-short-release~1]
    it('returns to resting on the same sheet without turning', () => {
      const navigator = createOn('crossroads');
      navigator.lean('east', 0.5);
      navigator.release();
      expect(navigator.state).toEqual({ kind: 'resting', sheet: 'crossroads' });
      navigator.lean('east', 0.2);
      navigator.release();
      expect(navigator.state).toEqual({ kind: 'resting', sheet: 'crossroads' });
    });
  });

  describe('when it is at more than halfway', () => {
    // [utest->req~navigator-long-release~1]
    it('turns toward the sheet beyond the edge', () => {
      const navigator = createOn('crossroads');
      navigator.lean('east', 0.51);
      navigator.release();
      expect(navigator.state).toEqual({
        kind: 'turning',
        from: 'crossroads',
        to: 'workshop',
        direction: 'east',
      });
    });
  });

  describe('when no lean is under way', () => {
    it('changes nothing', () => {
      const navigator = createOn('crossroads');
      navigator.release();
      expect(navigator.state).toEqual({ kind: 'resting', sheet: 'crossroads' });
      navigator.press('north');
      navigator.release();
      expect(navigator.state).toMatchObject({ kind: 'turning' });
    });
  });
});

describe('pressing an edge that is a dead end', () => {
  // [utest->req~navigator-dead-end-refuses~1]
  it('refuses, staying on the same sheet', () => {
    const navigator = createOn('exhibition');
    navigator.press('north');
    expect(navigator.state).toEqual({
      kind: 'refusing',
      sheet: 'exhibition',
      direction: 'north',
      count: 1,
    });
  });
});

describe('being refused at the same dead end again', () => {
  // [utest->req~navigator-refusals-counted~1]
  it('reports a higher count each time', () => {
    const navigator = createOn('exhibition');
    const counts: unknown[] = [];
    for (let attempt = 0; attempt < 3; attempt += 1) {
      navigator.press('north');
      counts.push(navigator.state.kind === 'refusing' ? navigator.state.count : undefined);
      navigator.finish();
    }
    expect(counts).toEqual([1, 2, 3]);
  });
});

describe('a visitor who has left a sheet and come back', () => {
  // [utest->req~navigator-refusals-reset~2]
  it('is counted from one again at its dead end', () => {
    const navigator = createOn('exhibition');
    navigator.press('north');
    navigator.finish();
    navigator.press('north');
    expect(navigator.state).toMatchObject({ count: 2 });
    navigator.finish();

    navigator.press('south');
    navigator.finish();
    navigator.press('north');
    navigator.finish();
    navigator.press('north');
    expect(navigator.state).toMatchObject({ kind: 'refusing', sheet: 'exhibition', count: 1 });
  });

  it('is counted from one again after arriving elsewhere and back', () => {
    const navigator = createOn('exhibition');
    navigator.press('north');
    navigator.finish();
    navigator.arrive('workshop');
    navigator.finish();
    navigator.arrive('exhibition');
    navigator.finish();
    navigator.press('north');
    expect(navigator.state).toMatchObject({ count: 1 });
  });

  it('keeps the count when an arrival cuts a turn short before it lands', () => {
    const navigator = createOn('exhibition');
    navigator.press('north');
    navigator.finish();
    navigator.press('south');
    navigator.arrive('exhibition');
    navigator.finish();
    navigator.press('north');
    expect(navigator.state).toMatchObject({ count: 2 });
  });

  it('keeps the count when an arrival elsewhere is replaced before it lands', () => {
    const navigator = createOn('exhibition');
    navigator.press('north');
    navigator.finish();
    navigator.arrive('workshop');
    navigator.arrive('exhibition');
    navigator.finish();
    navigator.press('north');
    expect(navigator.state).toMatchObject({ count: 2 });
  });

  it('keeps the count through a spin, which lands on the same sheet', () => {
    const navigator = createOn('pumping-station');
    navigator.press('south');
    navigator.finish();
    navigator.press('east');
    navigator.finish();
    navigator.press('south');
    expect(navigator.state).toMatchObject({ count: 2 });
  });

  it('keeps the count when asked to arrive on the sheet it is already on', () => {
    const navigator = createOn('exhibition');
    navigator.press('north');
    navigator.finish();
    navigator.arrive('exhibition');
    navigator.finish();
    navigator.press('north');
    expect(navigator.state).toMatchObject({ count: 2 });
  });
});

describe('pressing a spin edge', () => {
  // [utest->req~navigator-spin-turns~1]
  it('turns, and on finishing rests on the same sheet', () => {
    const navigator = createOn('drawing-room');
    navigator.press('east');
    expect(navigator.state).toEqual({
      kind: 'turning',
      from: 'drawing-room',
      to: 'drawing-room',
      direction: 'east',
    });
    navigator.finish();
    expect(navigator.state).toEqual({ kind: 'resting', sheet: 'drawing-room' });
  });
});

describe('being asked to arrive at a sheet on the map', () => {
  // [utest->req~navigator-arrives~2]
  it('waits to arrive, holding the sheet showing and the destination', () => {
    const navigator = createOn('crossroads');
    navigator.arrive('pumping-station');
    expect(navigator.state).toEqual({
      kind: 'arriving',
      showing: 'crossroads',
      destination: 'pumping-station',
    });
  });

  // [utest->req~navigator-arrives~2]
  it('cuts a turn short, showing the sheet the turn was leaving', () => {
    const navigator = createOn('crossroads');
    navigator.press('north');
    navigator.arrive('guild-hall');
    expect(navigator.state).toEqual({
      kind: 'arriving',
      showing: 'crossroads',
      destination: 'guild-hall',
    });
  });

  // [utest->req~navigator-arrives~2]
  it('ends a lean and a refusal in progress', () => {
    const navigator = createOn('exhibition');
    navigator.press('north');
    navigator.arrive('crossroads');
    expect(navigator.state).toMatchObject({ kind: 'arriving', showing: 'exhibition' });
    navigator.finish();
    navigator.lean('east', 0.4);
    navigator.arrive('workshop');
    expect(navigator.state).toMatchObject({ kind: 'arriving', showing: 'crossroads' });
  });

  // [utest->req~navigator-arrival-ends~1]
  it('rests on the destination once the shell says it is ready', () => {
    const navigator = createOn('crossroads');
    navigator.arrive('pumping-station');
    navigator.finish();
    expect(navigator.state).toEqual({ kind: 'resting', sheet: 'pumping-station' });
  });

  // [utest->req~navigator-arrival-replaced~1]
  it('replaces the destination of an arrival still waiting, keeping the sheet showing', () => {
    const navigator = createOn('crossroads');
    navigator.arrive('workshop');
    navigator.arrive('guild-hall');
    expect(navigator.state).toEqual({
      kind: 'arriving',
      showing: 'crossroads',
      destination: 'guild-hall',
    });
  });
});

describe('being asked to arrive at a sheet that is not on the map', () => {
  // [utest->req~navigator-unknown-arrival~1]
  it('fails with an error and stays where it is', () => {
    const navigator = createOn('workshop');
    navigator.lean('east', 0.4);
    const before = navigator.state;
    expect(() => {
      navigator.arrive('attic');
    }).toThrow(/no sheet "attic"/);
    expect(navigator.state).toEqual(before);
  });

  // [utest->req~navigator-unknown-arrival~1]
  it('leaves an arrival already waiting as it was', () => {
    const navigator = createOn('crossroads');
    navigator.arrive('workshop');
    const before = navigator.state;
    expect(() => {
      navigator.arrive('attic');
    }).toThrow(/no sheet "attic"/);
    expect(navigator.state).toEqual(before);
  });
});

describe('input while a turn, a refusal or an arrival is under way', () => {
  // [utest->req~navigator-input-locked~2]
  it('is ignored and not queued, during a turn', () => {
    const navigator = createOn('crossroads');
    navigator.press('north');
    const turning = navigator.state;

    navigator.press('east');
    navigator.lean('west', 0.9);
    navigator.release();
    expect(navigator.state).toEqual(turning);

    navigator.finish();
    expect(navigator.state).toEqual({ kind: 'resting', sheet: 'exhibition' });
  });

  it('is ignored and not queued, during a refusal', () => {
    const navigator = createOn('exhibition');
    navigator.press('north');
    const refusing = navigator.state;

    navigator.press('south');
    navigator.lean('south', 0.9);
    expect(navigator.state).toEqual(refusing);

    navigator.finish();
    expect(navigator.state).toEqual({ kind: 'resting', sheet: 'exhibition' });
  });

  // [utest->req~navigator-input-locked~2]
  it('is ignored and not queued, during an arrival', () => {
    const navigator = createOn('crossroads');
    navigator.arrive('workshop');
    const arriving = navigator.state;

    navigator.press('north');
    navigator.lean('west', 0.9);
    navigator.release();
    expect(navigator.state).toEqual(arriving);

    navigator.finish();
    expect(navigator.state).toEqual({ kind: 'resting', sheet: 'workshop' });
  });
});

describe('the navigator and time', () => {
  // [utest->req~navigator-no-timekeeping~1]
  it('changes state only when given an event, and sets no timer', () => {
    vi.useFakeTimers();
    const navigator = createOn('crossroads');
    navigator.lean('east', 0.4);
    navigator.release();
    navigator.press('north');
    const before = navigator.state;

    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(60_000);
    expect(navigator.state).toEqual(before);
  });

  it('never reads the system time or asks for a timer or a frame', () => {
    const source = readFileSync(new URL('navigator.ts', import.meta.url), 'utf8');
    expect(source).not.toMatch(
      /\b(Date|performance|setTimeout|setInterval|requestAnimationFrame)\b/,
    );
  });
});
