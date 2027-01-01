import { describe, expect, it } from 'vitest';
import {
  dragProgress,
  hoverLean,
  isBeyondTap,
  pressStripEdge,
  swipeDirection,
  type Point,
} from './gestures.ts';

// The press strip is 72 deep, and the lean zone 320.
const stage = { width: 1600, height: 900 };

describe('the press strip', () => {
  // [utest->req~input-press-strip~1]
  it.each<[Point, string]>([
    [{ x: 800, y: 72 }, 'north'],
    [{ x: 1528, y: 300 }, 'east'],
    [{ x: 800, y: 828 }, 'south'],
    [{ x: 0, y: 300 }, 'west'],
  ])('belongs to the edge within 8 per cent of the height of %o', (point, edge) => {
    expect(pressStripEdge(point, stage)).toBe(edge);
  });

  // [utest->req~input-press-strip~1]
  it.each<Point>([
    { x: 10, y: 10 },
    { x: 1590, y: 10 },
    { x: 1590, y: 890 },
    { x: 10, y: 890 },
    { x: 800, y: 73 },
    { x: 1527, y: 450 },
    { x: -1, y: 450 },
    { x: 800, y: 901 },
  ])('holds nothing in a corner, past its depth or off the stage: %o', (point) => {
    expect(pressStripEdge(point, stage)).toBeUndefined();
  });
});

describe('a hover', () => {
  // [utest->req~input-hover-closeness~1]
  it.each<[number, number]>([
    [1280, 0],
    [1440, 0.5],
    [1600, 1],
  ])('at x = %d leans east by %d', (x, progress) => {
    expect(hoverLean({ x, y: 450 }, stage)).toEqual({ direction: 'east', progress });
  });

  // [utest->req~input-hover-closeness~1]
  it('measures every edge by the width of the stage', () => {
    expect(hoverLean({ x: 800, y: 160 }, stage)).toEqual({ direction: 'north', progress: 0.5 });
  });

  // [utest->req~input-hover-closeness~1]
  it.each<[Point, string]>([
    [{ x: 1500, y: 100 }, 'north'],
    [{ x: 100, y: 800 }, 'south'],
  ])('on the diagonal of a corner goes north or south: %o', (point, edge) => {
    expect(hoverLean(point, stage)?.direction).toBe(edge);
  });

  // [utest->req~input-hover-closeness~1]
  it.each<Point>([
    { x: 800, y: 450 },
    { x: 1279, y: 450 },
    { x: 1601, y: 450 },
    { x: 800, y: -1 },
  ])('asks for nothing outside the lean zone: %o', (point) => {
    expect(hoverLean(point, stage)).toBeUndefined();
  });
});

describe('a drag', () => {
  // [utest->req~input-touch-drag~2]
  it.each<['north' | 'east' | 'south' | 'west', Point]>([
    ['north', { x: 800, y: 675 }],
    ['east', { x: 400, y: 450 }],
    ['south', { x: 800, y: 225 }],
    ['west', { x: 1200, y: 450 }],
  ])('inward from the %s edge is measured against the whole stage', (edge, to) => {
    expect(dragProgress(edge, { x: 800, y: 450 }, to, stage)).toBe(0.25);
  });

  // [utest->req~input-touch-drag~2]
  it.each<[Point, number]>([
    [{ x: 900, y: 450 }, 0],
    [{ x: -2000, y: 450 }, 1],
  ])('is held between 0 and 1: to %o is %d', (to, progress) => {
    expect(dragProgress('east', { x: 800, y: 450 }, to, stage)).toBe(progress);
  });

  it.each<[number, boolean]>([
    [8, false],
    [9, true],
  ])('of %d pixels is more than a tap: %s', (pixels, isDrag) => {
    expect(isBeyondTap({ x: 0, y: 0 }, { x: pixels, y: 0 })).toBe(isDrag);
  });
});

describe('a swipe', () => {
  const from = { x: 800, y: 450 };

  // [utest->req~input-swipe~1]
  it.each<[Point, string]>([
    [{ x: 640, y: 450 }, 'east'],
    [{ x: 960, y: 450 }, 'west'],
    [{ x: 800, y: 290 }, 'south'],
    [{ x: 800, y: 610 }, 'north'],
  ])('to %o presses %s', (to, edge) => {
    expect(swipeDirection(from, to, 300, stage)).toBe(edge);
  });

  // [utest->req~input-swipe~1]
  it.each<[string, Point, number]>([
    ['too short', { x: 641, y: 450 }, 100],
    ['too slow', { x: 400, y: 450 }, 301],
    ['too slanted', { x: 500, y: 250 }, 100],
    ['no movement at all', from, 100],
  ])('is not one when %s', (_why, to, milliseconds) => {
    expect(swipeDirection(from, to, milliseconds, stage)).toBeUndefined();
  });

  // [utest->req~input-swipe~1]
  it('may stray half as far across as it goes along', () => {
    expect(swipeDirection(from, { x: 500, y: 600 }, 100, stage)).toBe('east');
  });
});
