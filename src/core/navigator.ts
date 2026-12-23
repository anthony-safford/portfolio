/**
 * The state machine that turns a visitor's leans and presses into moves between
 * sheets.
 *
 * @remarks
 * It has no timers and never asks for the time: the shell says when a turn or a
 * refusal has finished, because only the shell knows how long that takes.
 *
 * @packageDocumentation
 */
import {
  describeEdge,
  hasDestination,
  hasSheet,
  type Direction,
  type SheetId,
  type SheetMap,
} from './map.ts';

/** What the navigator is doing: resting, leaning, turning, refusing or arriving. */
export type NavigatorState =
  /** Still on one sheet, and open to input. */
  | { readonly kind: 'resting'; readonly sheet: SheetId }
  /**
   * Lifting the sheet's corner toward an edge that leads somewhere.
   *
   * @remarks
   * Progress runs from 0 to 1. The destination is given so that the shell can
   * start loading it early.
   */
  | {
      readonly kind: 'leaning';
      readonly sheet: SheetId;
      readonly direction: Direction;
      readonly destination: SheetId;
      readonly progress: number;
    }
  /**
   * Between two sheets, or going round to the same one for a spin.
   *
   * @remarks
   * Input is locked until the shell says the turn has finished.
   */
  | {
      readonly kind: 'turning';
      readonly from: SheetId;
      readonly to: SheetId;
      readonly direction: Direction;
    }
  /**
   * Playing the failed attempt at a dead end, with input locked.
   *
   * @remarks
   * The count is the tries on this edge since the visitor came to the sheet.
   */
  | {
      readonly kind: 'refusing';
      readonly sheet: SheetId;
      readonly direction: Direction;
      readonly count: number;
    }
  /**
   * Waiting to arrive at a sheet, for a link or the Back button.
   *
   * @remarks
   * The first sheet is still the one showing, and input is locked until the
   * shell says the destination is ready.
   */
  | { readonly kind: 'arriving'; readonly showing: SheetId; readonly destination: SheetId };

/** The events a navigator accepts, and the state they leave it in. */
export interface Navigator {
  /** Replaced, never altered, by each event that changes it. */
  readonly state: NavigatorState;
  /**
   * Leans toward an edge, or settles back to resting if that edge leads nowhere.
   *
   * @remarks
   * Progress is clamped to 0 to 1. Ignored while input is locked.
   */
  lean: (direction: Direction, progress: number) => void;
  /**
   * Ends a lean, committing the turn only if it passed halfway.
   *
   * @remarks
   * Does nothing when no lean is under way.
   */
  release: () => void;
  /**
   * Turns through an edge, or is refused at a dead end.
   *
   * @remarks
   * Ignored while input is locked, and does nothing on a claimed edge.
   */
  press: (direction: Direction) => void;
  /**
   * Rests once the shell has played the turn or refusal, or readied the sheet
   * being arrived at.
   *
   * @remarks
   * Does nothing when none of these is under way. It cannot tell one move's
   * report from another's, so the shell must never pass on a report from a move
   * that was cut short.
   */
  finish: () => void;
  /**
   * Starts an arrival at a sheet, with no turn, for a link or the Back button.
   *
   * @remarks
   * Cuts short whatever is under way; a turn cut short leaves the sheet it was
   * leaving showing. Throws if the sheet is not on the map.
   */
  arrive: (sheet: SheetId) => void;
}

/** A lean released past this progress commits the turn. */
const COMMIT_PROGRESS = 0.5;

function assertOnMap(map: SheetMap, sheet: SheetId): void {
  if (!hasSheet(map, sheet)) throw new Error(`There is no sheet "${sheet}" on the map.`);
}

/**
 * Starts a navigator resting on the sheet the visitor came in on.
 *
 * @remarks
 * Throws if that sheet is not on the map, rather than choosing another.
 */
export function createNavigator(map: SheetMap, start: SheetId): Navigator {
  assertOnMap(map, start);

  let state: NavigatorState = { kind: 'resting', sheet: start };
  // Held outside the state because the count must outlast each refusal: the
  // navigator is back to resting between one try and the next.
  const refusals = new Map<Direction, number>();

  const sheetShowing = (): SheetId => {
    if (state.kind === 'turning') return state.from;
    if (state.kind === 'arriving') return state.showing;
    return state.sheet;
  };
  const isLocked = (): boolean => state.kind !== 'resting' && state.kind !== 'leaning';

  // Refusals are forgotten here and not when a move begins, because a move cut
  // short never takes the visitor anywhere.
  const rest = (sheet: SheetId): void => {
    if (sheet !== sheetShowing()) refusals.clear();
    state = { kind: 'resting', sheet };
  };

  const beginTurn = (from: SheetId, to: SheetId, direction: Direction): void => {
    state = { kind: 'turning', from, to, direction };
  };

  return {
    get state() {
      return state;
    },

    lean(direction, progress) {
      if (isLocked()) return;
      const sheet = sheetShowing();
      const edge = describeEdge(map, sheet, direction);
      state = hasDestination(edge)
        ? {
            kind: 'leaning',
            sheet,
            direction,
            destination: edge.destination,
            progress: Math.min(1, Math.max(0, progress)),
          }
        : { kind: 'resting', sheet };
    },

    release() {
      if (state.kind !== 'leaning') return;
      if (state.progress > COMMIT_PROGRESS) {
        beginTurn(state.sheet, state.destination, state.direction);
      } else {
        state = { kind: 'resting', sheet: state.sheet };
      }
    },

    press(direction) {
      if (isLocked()) return;
      const sheet = sheetShowing();
      const edge = describeEdge(map, sheet, direction);
      if (hasDestination(edge)) {
        beginTurn(sheet, edge.destination, direction);
      } else if (edge.kind === 'dead-end') {
        const count = (refusals.get(direction) ?? 0) + 1;
        refusals.set(direction, count);
        state = { kind: 'refusing', sheet, direction, count };
      }
      // No branch for a claimed edge, because the shell hands that press to the sheet.
    },

    finish() {
      if (state.kind === 'turning') rest(state.to);
      else if (state.kind === 'arriving') rest(state.destination);
      else if (state.kind === 'refusing') rest(state.sheet);
    },

    arrive(sheet) {
      assertOnMap(map, sheet);
      state = { kind: 'arriving', showing: sheetShowing(), destination: sheet };
    },
  };
}
