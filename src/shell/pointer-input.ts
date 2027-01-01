/**
 * Turns what a mouse, finger or pen does into leans and presses.
 *
 * @remarks
 * It touches no page: the caller says where each thing happened and whose it
 * was, so the rules can be tested without a browser.
 *
 * @packageDocumentation
 */
import type { Direction } from '../core/map.ts';
import {
  dragProgress,
  hoverLean,
  isBeyondTap,
  pressStripEdge,
  swipeDirection,
  type Point,
  type StageSize,
} from './gestures.ts';
import type { Shell } from './shell.ts';

/** The part of the shell that input speaks to. */
export type InputTarget = Pick<Shell, 'state' | 'lean' | 'release' | 'press'>;

/** A button going down, or a finger or pen touching the stage. */
export interface PointerStart {
  readonly point: Point;
  /** In milliseconds, on the same clock as the matching lift. */
  readonly time: number;
  readonly isMouse: boolean;
  /** Whether it began on a control of the sheet's, or the sheet marked it as its own. */
  readonly isSheets: boolean;
}

/** A click, whether it came from a pointer or from a key on a focused label. */
export interface Click {
  readonly point: Point;
  /** The edge whose label was clicked, if one was. */
  readonly label: Direction | undefined;
  readonly isSheets: boolean;
  readonly isFromKeyboard: boolean;
}

/** What the page reports about pointers. */
export interface PointerInput {
  /** A mouse has moved over the stage. */
  hover: (point: Point, stage: StageSize) => void;
  /** The mouse has left the stage. */
  endHover: () => void;
  start: (start: PointerStart, stage: StageSize) => void;
  /** A finger or pen has moved while touching. */
  move: (point: Point, stage: StageSize) => void;
  /** A finger or pen has lifted; a swipe is dropped if it would scroll the page. */
  lift: (
    point: Point,
    time: number,
    stage: StageSize,
    wouldScroll: (direction: Direction) => boolean,
  ) => void;
  /** The browser has taken the touch over, or a second finger has landed. */
  cancel: () => void;
  click: (click: Click, stage: StageSize) => void;
}

interface Touch {
  readonly start: Point;
  readonly startTime: number;
  /** The edge whose press strip it started in, which is the one it drags. */
  readonly edge: Direction | undefined;
  hasMoved: boolean;
}

/** Starts reading pointers for a shell. */
export function createPointerInput(shell: InputTarget): PointerInput {
  let touch: Touch | undefined;
  let hovered: Direction | undefined;
  // Set when the click that may follow belongs to a drag, a swipe or the sheet.
  let isClickSpent = false;

  // The navigator turns on a release past halfway, so progress goes to 0 first.
  const letGo = (edge: Direction): void => {
    shell.lean(edge, 0);
    shell.release();
  };

  const endHover = (): void => {
    if (hovered !== undefined && shell.state.kind === 'leaning') letGo(hovered);
    hovered = undefined;
  };

  const move = (point: Point, stage: StageSize): void => {
    if (touch === undefined) return;
    touch.hasMoved ||= isBeyondTap(touch.start, point);
    if (!touch.hasMoved || touch.edge === undefined) return;
    shell.lean(touch.edge, dragProgress(touch.edge, touch.start, point, stage));
  };

  return {
    hover(point, stage) {
      const lean = hoverLean(point, stage);
      if (lean === undefined) {
        endHover();
        return;
      }
      hovered = lean.direction;
      shell.lean(lean.direction, lean.progress);
    },

    endHover,

    start({ point, time, isMouse, isSheets }, stage) {
      isClickSpent = isSheets;
      // A mouse does not drag, since its hover has already set the progress.
      touch =
        isMouse || isSheets
          ? undefined
          : {
              start: point,
              startTime: time,
              edge: pressStripEdge(point, stage),
              hasMoved: false,
            };
    },

    move,

    lift(point, time, stage, wouldScroll) {
      move(point, stage);
      if (touch === undefined) return;
      const { start, startTime, edge, hasMoved } = touch;
      touch = undefined;
      isClickSpent = hasMoved;
      const swipe = swipeDirection(start, point, time - startTime, stage);
      if (swipe !== undefined) {
        if (hasMoved && edge !== undefined) letGo(edge);
        if (!wouldScroll(swipe)) shell.press(swipe);
      } else if (hasMoved && edge !== undefined) {
        shell.release();
      }
    },

    cancel() {
      const dragged = touch?.hasMoved === true ? touch.edge : undefined;
      touch = undefined;
      isClickSpent = true;
      if (dragged !== undefined) letGo(dragged);
    },

    click({ point, label, isSheets, isFromKeyboard }, stage) {
      if (!isFromKeyboard && isClickSpent) return;
      if (label !== undefined) {
        shell.press(label);
        return;
      }
      if (isFromKeyboard || isSheets) return;
      const edge = pressStripEdge(point, stage);
      if (edge !== undefined) shell.press(edge);
    },
  };
}
