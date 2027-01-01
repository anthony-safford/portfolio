/**
 * The geometry of input: which edge a point is near, and what a movement across
 * the stage means.
 *
 * @remarks
 * Points are measured from the stage's top left corner, in CSS pixels.
 *
 * @packageDocumentation
 */
import type { Lean } from '../core/contract.ts';
import { directions, type Direction } from '../core/map.ts';

/** A place on, or off, the stage. */
export interface Point {
  readonly x: number;
  readonly y: number;
}

/** How big the stage is drawn. */
export interface StageSize {
  readonly width: number;
  readonly height: number;
}

// As parts of the stage's height.
const PRESS_STRIP_DEPTH = 0.08;
// As parts of the stage's width.
const LEAN_ZONE_DEPTH = 0.2;
const SWIPE_LENGTH = 0.1;
const SWIPE_MILLISECONDS = 300;
// How many times further along one axis than across it.
const SWIPE_STRAIGHTNESS = 2;
const TAP_WOBBLE_PIXELS = 8;

// North and south come first, so either wins a tie on a diagonal.
const tieOrder = ['north', 'south', 'east', 'west'] as const;

function distanceFrom(edge: Direction, { x, y }: Point, { width, height }: StageSize): number {
  return { north: y, east: width - x, south: height - y, west: x }[edge];
}

function isOnStage({ x, y }: Point, { width, height }: StageSize): boolean {
  return x >= 0 && y >= 0 && x <= width && y <= height;
}

/** The edge whose press strip holds a point, which in a corner is neither. */
export function pressStripEdge(point: Point, stage: StageSize): Direction | undefined {
  if (!isOnStage(point, stage)) return undefined;
  const depth = PRESS_STRIP_DEPTH * stage.height;
  const [edge, second] = directions.filter(
    (candidate) => distanceFrom(candidate, point, stage) <= depth,
  );
  return second === undefined ? edge : undefined;
}

/**
 * The lean a mouse asks for by being near an edge, rising to 1 at the edge.
 *
 * @remarks
 * Only the nearest edge counts. Whether it can be leaned toward is the
 * navigator's to say.
 */
export function hoverLean(point: Point, stage: StageSize): Lean | undefined {
  if (!isOnStage(point, stage)) return undefined;
  let nearest: Direction = tieOrder[0];
  for (const edge of tieOrder) {
    if (distanceFrom(edge, point, stage) < distanceFrom(nearest, point, stage)) nearest = edge;
  }
  const zone = LEAN_ZONE_DEPTH * stage.width;
  const distance = distanceFrom(nearest, point, stage);
  return distance > zone ? undefined : { direction: nearest, progress: 1 - distance / zone };
}

/** How far a drag inward from an edge has come, as a part of the whole stage. */
export function dragProgress(edge: Direction, from: Point, to: Point, stage: StageSize): number {
  const inward = {
    north: (to.y - from.y) / stage.height,
    east: (from.x - to.x) / stage.width,
    south: (from.y - to.y) / stage.height,
    west: (to.x - from.x) / stage.width,
  }[edge];
  return Math.min(1, Math.max(0, inward));
}

/** Whether a touch has moved too far to still be a tap. */
export function isBeyondTap(from: Point, to: Point): boolean {
  return Math.hypot(to.x - from.x, to.y - from.y) > TAP_WOBBLE_PIXELS;
}

/**
 * The edge a swipe presses, if the movement was quick, long and straight enough
 * to be one.
 *
 * @remarks
 * It is the edge a drag the same way would turn, so a leftward swipe goes east.
 */
export function swipeDirection(
  from: Point,
  to: Point,
  milliseconds: number,
  stage: StageSize,
): Direction | undefined {
  const across = to.x - from.x;
  const down = to.y - from.y;
  const isSideways = Math.abs(across) >= SWIPE_STRAIGHTNESS * Math.abs(down);
  const isUpright = Math.abs(down) >= SWIPE_STRAIGHTNESS * Math.abs(across);
  const length = Math.abs(isSideways ? across : down);
  if (milliseconds > SWIPE_MILLISECONDS || length < SWIPE_LENGTH * stage.width) return undefined;
  if (isSideways) return across < 0 ? 'east' : 'west';
  if (isUpright) return down < 0 ? 'south' : 'north';
  return undefined;
}
