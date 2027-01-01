import { describe, expect, it } from 'vitest';
import { portfolioMap, type Direction, type SheetId } from '../core/map.ts';
import { createNavigator } from '../core/navigator.ts';
import type { Point } from './gestures.ts';
import { createPointerInput } from './pointer-input.ts';

const stage = { width: 1600, height: 900 };
const eastStrip = { x: 1590, y: 300 };
const never = (): boolean => false;

// Input speaks to a real navigator, and everything it says is written down.
function createWorld(start: SheetId = 'crossroads') {
  const navigator = createNavigator(portfolioMap, start);
  const said: string[] = [];
  const input = createPointerInput({
    get state() {
      return navigator.state;
    },
    lean(direction, progress) {
      said.push(`lean ${direction} ${String(progress)}`);
      navigator.lean(direction, progress);
    },
    release() {
      said.push('release');
      navigator.release();
    },
    press(direction) {
      said.push(`press ${direction}`);
      navigator.press(direction);
    },
  });

  const touch = (point: Point, { isSheets = false } = {}) => {
    input.start({ point, time: 0, isMouse: false, isSheets }, stage);
  };
  const lift = (point: Point, time = 1000, wouldScroll: () => boolean = never) => {
    input.lift(point, time, stage, wouldScroll);
  };
  const click = (
    point: Point,
    { label, isSheets = false, isFromKeyboard = false }: ClickOptions = {},
  ) => {
    input.click({ point, label, isSheets, isFromKeyboard }, stage);
  };

  return { navigator, said, input, touch, lift, click };
}

interface ClickOptions {
  readonly label?: Direction;
  readonly isSheets?: boolean;
  readonly isFromKeyboard?: boolean;
}

describe('a mouse', () => {
  it('leans by how close it comes', () => {
    const { input, said } = createWorld();
    input.hover({ x: 1440, y: 450 }, stage);
    expect(said).toEqual(['lean east 0.5']);
  });

  // [utest->req~input-hover-never-turns~1]
  it.each<[string, (world: ReturnType<typeof createWorld>) => void]>([
    [
      'it leaves the stage',
      ({ input }) => {
        input.endHover();
      },
    ],
    [
      'it moves out of the lean zone',
      ({ input }) => {
        input.hover({ x: 800, y: 450 }, stage);
      },
    ],
  ])('brings the progress to 0 before letting go, when %s', (_why, end) => {
    const world = createWorld();
    world.input.hover({ x: 1600, y: 450 }, stage);
    end(world);
    expect(world.said).toEqual(['lean east 1', 'lean east 0', 'release']);
    expect(world.navigator.state).toEqual({ kind: 'resting', sheet: 'crossroads' });
  });

  it('says nothing more when a hover that has ended is ended again', () => {
    const { input, said } = createWorld();
    input.hover({ x: 1600, y: 450 }, stage);
    input.endHover();
    input.endHover();
    expect(said).toHaveLength(3);
  });

  it('lets go of nothing once a click has begun a turn', () => {
    const { input, said, click } = createWorld();
    input.hover(eastStrip, stage);
    click(eastStrip);
    input.endHover();
    expect(said.at(-1)).toBe('press east');
  });

  it('does not drag', () => {
    const { input, said } = createWorld();
    input.start({ point: eastStrip, time: 0, isMouse: true, isSheets: false }, stage);
    input.move({ x: 100, y: 300 }, stage);
    expect(said).toEqual([]);
  });
});

describe('a click', () => {
  // [utest->req~input-press-strip~1]
  it('in a press strip presses that edge', () => {
    const { said, click } = createWorld();
    click(eastStrip);
    expect(said).toEqual(['press east']);
  });

  // [utest->req~input-press-strip~1]
  it.each<[string, Point]>([
    ['a corner', { x: 1590, y: 10 }],
    ['the middle', { x: 800, y: 450 }],
  ])('in %s presses nothing', (_where, point) => {
    const { said, click } = createWorld();
    click(point);
    expect(said).toEqual([]);
  });

  // [utest->req~input-press-strip~1]
  it('on a label presses its edge, even in a corner', () => {
    const { said, click } = createWorld();
    click({ x: 10, y: 10 }, { label: 'west' });
    expect(said).toEqual(['press west']);
  });

  // [utest->req~input-press-strip~1]
  it('on a control of the sheet presses nothing', () => {
    const { said, click } = createWorld();
    click(eastStrip, { isSheets: true });
    expect(said).toEqual([]);
  });

  it('made by a key presses only a label', () => {
    const { said, click } = createWorld();
    click(eastStrip, { isFromKeyboard: true });
    click({ x: 0, y: 0 }, { label: 'north', isFromKeyboard: true });
    expect(said).toEqual(['press north']);
  });
});

describe('a finger or pen', () => {
  // [utest->req~input-touch-drag~2]
  it('dragging from a press strip leans by the distance', () => {
    const { input, said, touch } = createWorld();
    touch(eastStrip);
    input.move({ x: 1190, y: 300 }, stage);
    expect(said).toEqual(['lean east 0.25']);
  });

  // [utest->req~input-touch-drag~2]
  it.each<[number, string]>([
    [791, 'resting'],
    [789, 'turning'],
  ])('lifted at x = %d releases, and is left %s', (x, kind) => {
    const { said, navigator, touch, lift } = createWorld();
    touch(eastStrip);
    lift({ x, y: 300 });
    expect(said.at(-1)).toBe('release');
    expect(navigator.state.kind).toBe(kind);
  });

  // [utest->req~input-touch-drag~2]
  it('dragging from anywhere but a strip leans toward nothing', () => {
    const { input, said, touch, lift } = createWorld();
    touch({ x: 1400, y: 300 });
    input.move({ x: 200, y: 300 }, stage);
    lift({ x: 200, y: 300 });
    expect(said).toEqual([]);
  });

  it('that is the sheet’s neither leans nor clicks', () => {
    const { input, said, touch, lift, click } = createWorld();
    touch(eastStrip, { isSheets: true });
    input.move({ x: 200, y: 300 }, stage);
    lift({ x: 200, y: 300 }, 100);
    click(eastStrip);
    expect(said).toEqual([]);
  });

  it('that has not moved far is left to click', () => {
    const { said, touch, lift, click } = createWorld();
    touch(eastStrip);
    lift({ x: 1585, y: 300 });
    click({ x: 1585, y: 300 });
    expect(said).toEqual(['press east']);
  });

  it('does not also click after a drag', () => {
    const { said, touch, lift, click } = createWorld();
    touch(eastStrip);
    lift({ x: 1500, y: 300 });
    click({ x: 1500, y: 300 }, { label: 'east' });
    expect(said.filter((word) => word.startsWith('press'))).toEqual([]);
  });

  // [utest->req~input-swipe~1]
  it('swiping from anywhere presses', () => {
    const { said, touch, lift } = createWorld();
    touch({ x: 800, y: 450 });
    lift({ x: 600, y: 450 }, 200);
    expect(said).toEqual(['press east']);
  });

  // [utest->req~input-swipe~1]
  it('flicking from a strip presses, and is not a short drag', () => {
    const { input, said, touch, lift } = createWorld();
    touch(eastStrip);
    input.move({ x: 1500, y: 300 }, stage);
    lift({ x: 1390, y: 300 }, 200);
    expect(said.slice(-3)).toEqual(['lean east 0', 'release', 'press east']);
  });

  it('swiping where the page would scroll presses nothing', () => {
    const { said, touch, lift } = createWorld();
    touch({ x: 800, y: 450 });
    lift({ x: 600, y: 450 }, 200, () => true);
    expect(said).toEqual([]);
  });

  it('taken over by the browser lets go without turning', () => {
    const { input, navigator, said, touch, lift, click } = createWorld();
    touch(eastStrip);
    input.move({ x: 100, y: 300 }, stage);
    input.cancel();
    lift({ x: 100, y: 300 });
    click(eastStrip);
    expect(said.slice(-2)).toEqual(['lean east 0', 'release']);
    expect(navigator.state.kind).toBe('resting');
  });
});
