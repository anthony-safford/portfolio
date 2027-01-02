/**
 * The persistent frame: it mounts, shows and unmounts sheets as the navigator
 * moves between them.
 *
 * @remarks
 * Everything that touches the page or takes time is handed in, so the order of
 * events can be tested without a browser. It knows sheets only through the
 * contract.
 *
 * @packageDocumentation
 */
import type {
  ClaimedLabels,
  Lean,
  MountedSheet,
  SheetRegistry,
  SideDirection,
} from '../core/contract.ts';
import {
  describeEdge,
  directions,
  type Direction,
  type SheetId,
  type SheetMap,
} from '../core/map.ts';
import type { Motion } from '../core/motion.ts';
import { createNavigator, type NavigatorState } from '../core/navigator.ts';
import { createNoteChoice } from './note-choice.ts';

/** A place on the page for one mounted sheet, hidden until shown. */
export interface SheetBox {
  readonly element: HTMLElement;
  show: () => void;
  remove: () => void;
}

/** Stops a performance from reporting that it has finished. */
export type Cancel = () => void;

/** Moves the paper: it follows a lean, and plays the moves that take time. */
export interface Performer {
  /** Holds an edge of the showing sheet up as far as the lean has come. */
  lift: (lean: Lean & { readonly element: HTMLElement }) => void;
  /** Lets a lifted edge fall back, and does nothing if the sheet has none. */
  lower: (element: HTMLElement) => void;
  /**
   * Turns the leaf, starting from any lift toward the same edge, and reports when
   * it has come to rest.
   *
   * @remarks
   * For a spin, `leaving` and `arriving` are the same element.
   */
  turn: (
    turn: {
      readonly direction: Direction;
      readonly leaving: HTMLElement;
      readonly arriving: HTMLElement;
    },
    done: () => void,
  ) => Cancel;
  /** Plays the failed attempt at a dead end, and reports when it has settled. */
  refuse: (
    refusal: { readonly direction: Direction; readonly element: HTMLElement },
    done: () => void,
  ) => Cancel;
}

/** The one pinned note of the stage. */
export interface Notes {
  /** Pins a note beside an edge, in place of any other. */
  pin: (note: { readonly edge: Direction; readonly words: string }) => void;
  /** Takes the note away at once, if there is one. */
  clear: () => void;
}

/** An edge of the showing sheet that has a label. */
export type ShownEdge =
  | { readonly kind: 'turn'; readonly destination: SheetId }
  /** A claimed edge, with the words its sheet gives it. */
  | { readonly kind: 'claimed'; readonly words: string };

/** The labelled edges, where an edge left out shows no label. */
export type ShownEdges = Readonly<Partial<Record<Direction, ShownEdge>>>;

/** Everything the shell is handed when the page starts. */
export interface ShellOptions {
  readonly map: SheetMap;
  readonly registry: SheetRegistry;
  /** The sheet whose address the visitor opened. */
  readonly start: SheetId;
  readonly createBox: () => SheetBox;
  readonly performer: Performer;
  /** Handed to each sheet as it is mounted. */
  readonly motion: Motion;
  readonly notes: Notes;
  /** Picks among the sets of notes: a number from 0 up to but not including 1. */
  readonly random: () => number;
  /** Draws the labels, at once and again whenever the showing sheet's edges change. */
  readonly showEdges: (edges: ShownEdges) => void;
  /** Marks the label of the edge leaned toward, and none once the leaning stops. */
  readonly highlightEdge: (direction: Direction | undefined) => void;
  /**
   * Hears of each turn to another sheet as it begins, before the destination has
   * loaded.
   *
   * @remarks
   * Not called for a spin, a refusal or an arrival.
   */
  readonly onTurn: (destination: SheetId) => void;
  /**
   * Loads a sheet's own page in place of the current history entry.
   *
   * @remarks
   * The way out when a destination fails, so it must add no history entry.
   */
  readonly replaceWithPage: (sheet: SheetId) => void;
  readonly reportFailure: (error: unknown) => void;
  /** Hears once, when the first sheet of the visit to be ready is ready. */
  readonly onFirstReady?: () => void;
}

/** What input and routing tell the shell. */
export interface Shell {
  readonly state: NavigatorState;
  lean: (direction: Direction, progress: number) => void;
  release: () => void;
  press: (direction: Direction) => void;
  /** Goes to a sheet with no turn; throws if it is not on the map. */
  arrive: (sheet: SheetId) => void;
}

/** One mounted sheet, from the start of its loading until its release. */
interface HeldSheet {
  readonly sheet: SheetId;
  readonly box: SheetBox;
  /** The latest words the sheet has given for its claimed edges. */
  claimedLabels: ClaimedLabels;
  lean: (lean: Lean | undefined) => void;
  pressClaimedEdge: (direction: SideDirection) => void;
  release: () => void;
}

/** A turn, refusal or arrival that has not finished yet. */
interface Move {
  destination?: HeldSheet;
  /** The edge pressed, if this move is a spin. */
  spun?: Direction;
  cancel?: Cancel;
}

/**
 * Starts the shell resting on the sheet the visitor opened.
 *
 * @remarks
 * That first sheet is shown as it loads, and if it fails nothing is loaded in
 * its place, since reloading the same page could repeat without end.
 */
export function createShell(options: ShellOptions): Shell {
  const { map, registry, createBox, performer, notes, showEdges, highlightEdge } = options;
  const { motion } = options;
  const { onTurn, replaceWithPage, reportFailure } = options;
  const navigator = createNavigator(map, options.start);
  const noteChoice = createNoteChoice(options.random);

  const edgesOf = ({ sheet, claimedLabels }: HeldSheet): ShownEdges => {
    const edges: Partial<Record<Direction, ShownEdge>> = {};
    for (const direction of directions) {
      const edge = describeEdge(map, sheet, direction);
      if (edge.kind === 'turn') {
        edges[direction] = { kind: 'turn', destination: edge.destination };
      } else if (edge.kind === 'claimed' && (direction === 'east' || direction === 'west')) {
        const words = claimedLabels[direction];
        if (words !== undefined) edges[direction] = { kind: 'claimed', words };
      }
    }
    return edges;
  };

  // The sheets whose modules have been asked for.
  const requested = new Set<SheetId>();

  // Starts loading a sheet that may be turned to, so a press finds it ready.
  const warm = (sheet: SheetId): void => {
    const loader = registry[sheet];
    if (loader === undefined || requested.has(sheet)) return;
    requested.add(sheet);
    loader().catch(() => {
      // A turn to the sheet asks again, and reports the failure then.
    });
  };

  // A turn may release the first sheet before it is ready, so any sheet counts.
  let hasBeenReady = false;
  const tellFirstReady = (): void => {
    if (hasBeenReady) return;
    hasBeenReady = true;
    options.onFirstReady?.();
  };

  const holdSheet = (sheet: SheetId, onReady: () => void, onFailure: () => void): HeldSheet => {
    requested.add(sheet);
    const box = createBox();
    let mounted: MountedSheet | undefined;
    let isReleased = false;

    const load = async (): Promise<void> => {
      const loader = registry[sheet];
      if (loader === undefined) throw new Error(`No module is registered for "${sheet}".`);
      const sheetModule = await loader();
      // A sheet released while its module was on the way is never mounted.
      if (isReleased) return;
      mounted = sheetModule.mount(box.element, motion);
      mounted.watchClaimedLabels?.((labels) => {
        held.claimedLabels = labels;
        // A sheet that is not showing keeps its words until it is.
        if (!isReleased && held === showing) showEdges(edgesOf(held));
      });
      await mounted.ready;
    };

    // Neither outcome of a released sheet is heard, so one that was cut short
    // can never finish, or fail, the move that replaced it.
    void load().then(
      () => {
        if (isReleased) return;
        tellFirstReady();
        onReady();
      },
      (error: unknown) => {
        if (isReleased) return;
        reportFailure(error);
        onFailure();
      },
    );

    const held: HeldSheet = {
      sheet,
      box,
      claimedLabels: {},
      lean: (lean) => mounted?.lean?.(lean),
      pressClaimedEdge: (direction) => mounted?.pressClaimedEdge?.(direction),
      release() {
        isReleased = true;
        mounted?.unmount();
        box.remove();
      },
    };
    return held;
  };

  const ignore = (): void => {
    // The first sheet is already showing, and has no fallback.
  };
  let showing = holdSheet(options.start, ignore, ignore);
  showing.box.show();
  showEdges(edgesOf(showing));

  let underWay: Move | undefined;
  let isLeaning = false;

  const complete = (move: Move): void => {
    // The navigator cannot tell one move's report from another's.
    if (move !== underWay) return;
    underWay = undefined;
    navigator.finish();
    if (move.spun !== undefined) notes.pin({ edge: move.spun, words: noteChoice.spin() });
    if (move.destination === undefined) return;
    // The visitor has now left the sheet, and its notes stay behind.
    notes.clear();
    noteChoice.leave();
    const leaving = showing;
    showing = move.destination;
    showing.box.show();
    showEdges(edgesOf(showing));
    leaving.release();
  };

  const cutShort = (): void => {
    underWay?.cancel?.();
    underWay?.destination?.release();
    underWay = undefined;
    // A turn still waiting for its destination has left the edge lifted.
    performer.lower(showing.box.element);
  };

  const loadDestination = (
    sheet: SheetId,
    onReady: (destination: HeldSheet) => void,
  ): HeldSheet => {
    const destination: HeldSheet = holdSheet(
      sheet,
      () => {
        onReady(destination);
      },
      () => {
        destination.release();
        // The navigator stays locked, because this page is being replaced.
        replaceWithPage(sheet);
      },
    );
    return destination;
  };

  const startTurn = ({ from, to, direction }: NavigatorState & { kind: 'turning' }): void => {
    const move: Move = {};
    underWay = move;
    notes.clear();
    const playLeaf = (arriving: HeldSheet): void => {
      move.cancel = performer.turn(
        { direction, leaving: showing.box.element, arriving: arriving.box.element },
        () => {
          complete(move);
        },
      );
    };
    // A spin lands on the sheet already mounted.
    if (to === from) {
      move.spun = direction;
      playLeaf(showing);
    } else {
      onTurn(to);
      move.destination = loadDestination(to, playLeaf);
    }
  };

  const startRefusal = ({ direction, count }: NavigatorState & { kind: 'refusing' }): void => {
    const move: Move = {};
    underWay = move;
    // Pinned as the attempt begins.
    notes.pin({ edge: direction, words: noteChoice.refusal(direction, count) });
    move.cancel = performer.refuse({ direction, element: showing.box.element }, () => {
      complete(move);
    });
  };

  const tellLean = (): void => {
    const { state } = navigator;
    if (state.kind === 'leaning') {
      isLeaning = true;
      warm(state.destination);
      const lean = { direction: state.direction, progress: state.progress };
      showing.lean(lean);
      highlightEdge(state.direction);
      performer.lift({ ...lean, element: showing.box.element });
    } else if (isLeaning) {
      isLeaning = false;
      showing.lean(undefined);
      highlightEdge(undefined);
      // A turn starts from wherever the lean left the edge.
      if (state.kind !== 'turning') performer.lower(showing.box.element);
    }
  };

  const follow = (): void => {
    tellLean();
    // Input during a move changes nothing, so there is nothing new to play.
    if (underWay !== undefined) return;
    const { state } = navigator;
    if (state.kind === 'turning') startTurn(state);
    else if (state.kind === 'refusing') startRefusal(state);
  };

  return {
    get state() {
      return navigator.state;
    },

    lean(direction, progress) {
      navigator.lean(direction, progress);
      follow();
    },

    release() {
      navigator.release();
      follow();
    },

    press(direction) {
      const { state } = navigator;
      if (
        (direction === 'east' || direction === 'west') &&
        (state.kind === 'resting' || state.kind === 'leaning') &&
        describeEdge(map, state.sheet, direction).kind === 'claimed'
      ) {
        showing.pressClaimedEdge(direction);
        return;
      }
      navigator.press(direction);
      follow();
    },

    arrive(sheet) {
      const awaited = navigator.state.kind === 'arriving' ? navigator.state.destination : undefined;
      // First, so that an unknown sheet throws before anything is cut short.
      navigator.arrive(sheet);
      // Asked for again, an arrival carries on loading.
      if (sheet === awaited) return;
      tellLean();
      cutShort();
      if (sheet === showing.sheet) {
        navigator.finish();
        return;
      }
      const move: Move = {};
      underWay = move;
      move.destination = loadDestination(sheet, () => {
        complete(move);
      });
    },
  };
}
