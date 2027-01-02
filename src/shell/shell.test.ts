import { describe, expect, it } from 'vitest';
import type {
  ClaimedLabels,
  Lean,
  MountedSheet,
  SheetRegistry,
  SideDirection,
} from '../core/contract.ts';
import { portfolioMap, type Direction, type SheetId } from '../core/map.ts';
import type { Motion } from '../core/motion.ts';
import { deadEndNoteSets, rowSpinNotes } from '../data/dead-end-notes.ts';
import {
  createShell,
  type Performer,
  type Shell,
  type SheetBox,
  type ShownEdges,
} from './shell.ts';

interface FakeSheet {
  readonly sheet: SheetId;
  readonly box: FakeBox;
  readonly motion: Motion;
  readonly leans: (Lean | undefined)[];
  readonly claimedPresses: SideDirection[];
  isUnmounted: boolean;
  relabel?: (labels: ClaimedLabels) => void;
  becomeReady: () => void;
  fail: () => void;
}

interface FakeBox extends SheetBox {
  isShown: boolean;
  isRemoved: boolean;
}

interface Performance {
  readonly kind: 'turn' | 'refuse';
  readonly isSameElement: boolean;
  isCancelled: boolean;
  done: () => void;
}

// The shell only hands it on, so nothing of it is used.
const motion = {} as Motion;

// Lets every pending load and ready report run.
const settle = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 0);
  });

function createWorld(start: SheetId, unloadable: readonly SheetId[] = []) {
  const mounted: FakeSheet[] = [];
  const boxes: FakeBox[] = [];
  const performances: Performance[] = [];
  const replaced: SheetId[] = [];
  const failures: unknown[] = [];
  const shownEdges: ShownEdges[] = [];
  let firstReadies = 0;
  const highlights: (Direction | undefined)[] = [];
  const pinned: { edge: Direction; words: string }[] = [];
  const loads: SheetId[] = [];
  const turns: SheetId[] = [];
  // The note on the stage, if any.
  let note: string | undefined;

  const createBox = (): FakeBox => {
    const box: FakeBox = {
      element: {} as HTMLElement,
      isShown: false,
      isRemoved: false,
      show() {
        box.isShown = true;
      },
      remove() {
        box.isRemoved = true;
      },
    };
    boxes.push(box);
    return box;
  };

  const mount = (sheet: SheetId, element: HTMLElement, handed: Motion): MountedSheet => {
    const box = boxes.find((candidate) => candidate.element === element);
    if (box === undefined) throw new Error('Mounted outside a box.');
    const { promise, resolve, reject } = Promise.withResolvers<undefined>();
    const fake: FakeSheet = {
      sheet,
      box,
      motion: handed,
      leans: [],
      claimedPresses: [],
      isUnmounted: false,
      becomeReady: () => {
        resolve(undefined);
      },
      fail: () => {
        reject(new Error(`${sheet} could not draw`));
      },
    };
    mounted.push(fake);
    return {
      // Only the Exhibition claims edges, and only it gives words for them.
      watchClaimedLabels(show) {
        if (sheet !== 'exhibition') return;
        fake.relabel = show;
        show({ west: 'NO. 3' });
      },
      ready: promise,
      unmount() {
        fake.isUnmounted = true;
      },
      lean(lean) {
        fake.leans.push(lean);
      },
      pressClaimedEdge(direction) {
        fake.claimedPresses.push(direction);
      },
    };
  };

  const registry: SheetRegistry = Object.fromEntries(
    portfolioMap.sheets.map(({ id }) => [
      id,
      () => {
        loads.push(id);
        return unloadable.includes(id)
          ? Promise.reject(new Error(`${id} did not arrive`))
          : Promise.resolve({
              mount: (element: HTMLElement, handed: Motion) => mount(id, element, handed),
            });
      },
    ]),
  );

  const perform = (kind: Performance['kind'], isSameElement: boolean, done: () => void) => {
    const performance: Performance = { kind, isSameElement, isCancelled: false, done };
    performances.push(performance);
    return () => {
      performance.isCancelled = true;
    };
  };

  const lifts: ({ direction: Direction; progress: number } | 'lowered')[] = [];
  const performer: Performer = {
    lift: ({ direction, progress }) => lifts.push({ direction, progress }),
    lower: () => {
      // Only a lifted edge has anywhere to fall.
      if (lifts.length > 0 && lifts.at(-1) !== 'lowered') lifts.push('lowered');
    },
    turn: ({ leaving, arriving }, done) => perform('turn', leaving === arriving, done),
    refuse: (_refusal, done) => perform('refuse', true, done),
  };

  const shell = createShell({
    map: portfolioMap,
    registry,
    start,
    createBox,
    performer,
    motion,
    notes: {
      pin: (next) => {
        pinned.push(next);
        note = next.words;
      },
      clear: () => {
        note = undefined;
      },
    },
    // Always the first set.
    random: () => 0,
    showEdges: (edges) => shownEdges.push(edges),
    highlightEdge: (direction) => highlights.push(direction),
    onTurn: (sheet) => turns.push(sheet),
    replaceWithPage: (sheet) => replaced.push(sheet),
    reportFailure: (error) => failures.push(error),
    onFirstReady: () => {
      firstReadies += 1;
    },
  });

  const latest = (sheet: SheetId): FakeSheet => {
    const found = mounted.findLast((candidate) => candidate.sheet === sheet);
    if (found === undefined) throw new Error(`${sheet} was never mounted.`);
    return found;
  };

  return {
    shell,
    mounted,
    performances,
    lifts,
    replaced,
    failures,
    shownEdges,
    firstReadies: () => firstReadies,
    highlights,
    pinned,
    loads,
    turns,
    note: () => note,
    latest,
    stillMounted: () => mounted.filter((fake) => !fake.isUnmounted).map((fake) => fake.sheet),
    lastPerformance: (): Performance => {
      const performance = performances.at(-1);
      if (performance === undefined) throw new Error('Nothing was performed.');
      return performance;
    },
    /** Marks a sheet ready and lets the shell hear of it. */
    async ready(sheet: SheetId) {
      latest(sheet).becomeReady();
      await settle();
    },
  };
}

// A shell resting on a sheet that has loaded.
async function createRestingWorld(start: SheetId, unloadable: readonly SheetId[] = []) {
  const world = createWorld(start, unloadable);
  await settle();
  await world.ready(start);
  return world;
}

describe('the sheet a visitor opens', () => {
  it('is mounted and shown, with no turn', async () => {
    const world = await createRestingWorld('workshop');
    expect(world.stillMounted()).toEqual(['workshop']);
    expect(world.latest('workshop').box.isShown).toBe(true);
    expect(world.performances).toEqual([]);
  });

  it('is handed the motion object as it mounts, as every sheet after it is', async () => {
    const world = await createRestingWorld('workshop');
    world.shell.arrive('crossroads');
    await settle();
    expect(world.mounted.map((fake) => fake.motion)).toEqual([motion, motion]);
    expect(world.latest('crossroads').motion).toBe(motion);
  });
});

describe('the first sheet to be ready', () => {
  it('is told once, however many follow', async () => {
    const world = createWorld('workshop');
    await settle();
    expect(world.firstReadies()).toBe(0);
    await world.ready('workshop');
    world.shell.arrive('crossroads');
    await settle();
    await world.ready('crossroads');
    expect(world.firstReadies()).toBe(1);
  });

  it('may be the one arrived at, if the visitor left before', async () => {
    const world = createWorld('workshop');
    await settle();
    world.shell.arrive('crossroads');
    await settle();
    await world.ready('crossroads');
    expect(world.firstReadies()).toBe(1);
  });
});

describe('a turn to another sheet', () => {
  // [utest->req~shell-mount-before-turn~2]
  it('starts the leaf only once the destination is mounted and ready', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.press('north');
    await settle();
    expect(world.stillMounted()).toEqual(['crossroads', 'exhibition']);
    expect(world.performances).toEqual([]);

    await world.ready('exhibition');
    expect(world.performances).toHaveLength(1);
  });

  // [utest->req~shell-mount-before-turn~2]
  it('keeps input locked while it waits', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.press('north');
    world.shell.press('east');
    await settle();
    expect(world.shell.state).toMatchObject({ kind: 'turning', to: 'exhibition' });
    expect(world.stillMounted()).toEqual(['crossroads', 'exhibition']);
  });

  // [utest->req~shell-unmount-after-turn~2]
  it('releases the sheet that left once the leaf is down', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.press('north');
    await settle();
    await world.ready('exhibition');
    expect(world.latest('crossroads').isUnmounted).toBe(false);

    world.lastPerformance().done();
    expect(world.stillMounted()).toEqual(['exhibition']);
    expect(world.latest('crossroads').box.isRemoved).toBe(true);
    expect(world.latest('exhibition').box.isShown).toBe(true);
    expect(world.shell.state).toEqual({ kind: 'resting', sheet: 'exhibition' });
  });

  it('starts the same way when a long lean is released', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.lean('east', 0.8);
    world.shell.release();
    await settle();
    await world.ready('workshop');
    expect(world.lastPerformance().kind).toBe('turn');
  });
});

describe('an arrival at another sheet', () => {
  // [utest->req~shell-mount-before-turn~2]
  it('keeps the current sheet showing until the destination is ready', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.arrive('workshop');
    await settle();
    expect(world.latest('crossroads').box.isRemoved).toBe(false);
    expect(world.latest('workshop').box.isShown).toBe(false);

    await world.ready('workshop');
    expect(world.latest('workshop').box.isShown).toBe(true);
    expect(world.performances).toEqual([]);
  });

  // [utest->req~shell-unmount-after-turn~2]
  it('releases the sheet that left', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.arrive('workshop');
    await settle();
    await world.ready('workshop');
    expect(world.stillMounted()).toEqual(['workshop']);
    expect(world.shell.state).toEqual({ kind: 'resting', sheet: 'workshop' });
  });

  it('carries on loading when it is asked for again', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.arrive('workshop');
    await settle();
    world.shell.arrive('workshop');
    await settle();
    expect(world.mounted).toHaveLength(2);
    await world.ready('workshop');
    expect(world.stillMounted()).toEqual(['workshop']);
  });

  it('changes nothing when the sheet is not on the map', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.press('north');
    await settle();
    expect(() => {
      world.shell.arrive('attic');
    }).toThrow(/no sheet "attic"/);
    expect(world.stillMounted()).toEqual(['crossroads', 'exhibition']);
  });
});

describe('a spin', () => {
  // [utest->req~shell-spin-stays-mounted~1]
  it('turns the sheet already mounted, mounting no copy and releasing nothing', async () => {
    const world = await createRestingWorld('drawing-room');
    world.shell.press('east');
    await settle();
    expect(world.lastPerformance()).toMatchObject({ kind: 'turn', isSameElement: true });

    world.lastPerformance().done();
    expect(world.mounted).toHaveLength(1);
    expect(world.stillMounted()).toEqual(['drawing-room']);
  });
});

describe('a refusal', () => {
  it('plays on the sheet and opens input again when it is over', async () => {
    const world = await createRestingWorld('exhibition');
    world.shell.press('north');
    world.shell.press('south');
    expect(world.performances).toHaveLength(1);
    expect(world.lastPerformance().kind).toBe('refuse');

    world.lastPerformance().done();
    expect(world.shell.state).toEqual({ kind: 'resting', sheet: 'exhibition' });
  });
});

describe('the pinned note', () => {
  const first = (position: number, direction: Direction): string =>
    (deadEndNoteSets[0]?.[position] ?? 'missing').replaceAll('{direction}', direction);

  // [utest->req~deadend-notes-escalate~1]
  it('is pinned as the attempt begins, and moves on with each refusal', async () => {
    const world = await createRestingWorld('workshop');
    world.shell.press('north');
    expect(world.pinned).toEqual([{ edge: 'north', words: first(0, 'north') }]);
    world.lastPerformance().done();
    world.shell.press('north');
    expect(world.note()).toBe(first(1, 'north'));
  });

  // [utest->req~deadend-reports-finished~1]
  it('outlasts the attempt, whose second report finishes nothing else', async () => {
    const world = await createRestingWorld('workshop');
    world.shell.press('north');
    const refusal = world.lastPerformance();
    expect(world.shell.state.kind).toBe('refusing');
    refusal.done();
    expect(world.note()).toBe(first(0, 'north'));

    world.shell.press('south');
    refusal.done();
    expect(world.shell.state).toMatchObject({ kind: 'refusing', direction: 'south' });
  });

  it('is taken away as a turn begins, before the destination is ready', async () => {
    const world = await createRestingWorld('workshop');
    world.shell.press('north');
    world.lastPerformance().done();
    world.shell.press('west');
    expect(world.note()).toBeUndefined();
  });

  it('is taken away once an arrival has left the sheet, and not before', async () => {
    const world = await createRestingWorld('workshop');
    world.shell.press('north');
    world.shell.arrive('crossroads');
    await settle();
    expect(world.note()).toBe(first(0, 'north'));
    await world.ready('crossroads');
    expect(world.note()).toBeUndefined();
  });

  // Spins the sheet and lets it land.
  const spin = (world: ReturnType<typeof createWorld>): void => {
    world.shell.press('east');
    world.lastPerformance().done();
  };

  // [utest->req~deadend-spin-note~1]
  it('is a row note once a spin has landed, the two in turn', async () => {
    const world = await createRestingWorld('drawing-room');
    world.shell.press('east');
    expect(world.note()).toBeUndefined();
    world.lastPerformance().done();
    expect(world.pinned).toEqual([{ edge: 'east', words: rowSpinNotes[0] }]);
    spin(world);
    expect(world.note()).toBe(rowSpinNotes[1]);
  });

  // [utest->req~deadend-spin-note~1]
  it('starts the row notes again after the visitor has left', async () => {
    const world = await createRestingWorld('drawing-room');
    spin(world);
    world.shell.press('north');
    await settle();
    await world.ready('crossroads');
    world.lastPerformance().done();
    world.shell.press('south');
    await settle();
    await world.ready('drawing-room');
    world.lastPerformance().done();

    spin(world);
    expect(world.note()).toBe(rowSpinNotes[0]);
  });

  // [utest->req~deadend-spin-note~1]
  it('is not pinned by a spin that is cut short, which keeps its place', async () => {
    const world = await createRestingWorld('drawing-room');
    world.shell.press('east');
    const cut = world.lastPerformance();
    world.shell.arrive('drawing-room');
    cut.done();
    expect(world.pinned).toEqual([]);
    spin(world);
    expect(world.note()).toBe(rowSpinNotes[0]);
  });
});

describe('a leaning sheet', () => {
  // [utest->req~shell-passes-lean~2]
  it('hears the edge and the progress', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.lean('east', 0.3);
    world.shell.lean('east', 0.4);
    expect(world.latest('crossroads').leans).toEqual([
      { direction: 'east', progress: 0.3 },
      { direction: 'east', progress: 0.4 },
    ]);
  });

  // [utest->req~shell-passes-lean~2]
  it.each<[string, (shell: Shell) => void]>([
    [
      'a release',
      (shell) => {
        shell.release();
      },
    ],
    [
      'a press',
      (shell) => {
        shell.press('north');
      },
    ],
    [
      'an arrival',
      (shell) => {
        shell.arrive('workshop');
      },
    ],
    [
      'an arrival at itself',
      (shell) => {
        shell.arrive('crossroads');
      },
    ],
  ])('is told once that the leaning stopped, after %s', async (_cause, stop) => {
    const world = await createRestingWorld('crossroads');
    world.shell.lean('east', 0.3);
    stop(world.shell);
    stop(world.shell);
    expect(world.latest('crossroads').leans).toEqual([
      { direction: 'east', progress: 0.3 },
      undefined,
    ]);
  });
});

describe('a lifted edge', () => {
  it('follows the lean, and falls back when it is let go', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.lean('east', 0.3);
    world.shell.release();
    expect(world.lifts).toEqual([{ direction: 'east', progress: 0.3 }, 'lowered']);
  });

  it('stays up for the turn to start from', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.lean('east', 0.8);
    world.shell.release();
    await settle();
    expect(world.lifts).toEqual([{ direction: 'east', progress: 0.8 }]);
  });

  it('falls back when its turn is cut short before the leaf moves', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.lean('east', 0.8);
    world.shell.release();
    world.shell.arrive('crossroads');
    expect(world.lifts.at(-1)).toBe('lowered');
  });
});

describe('a claimed edge', () => {
  // [utest->req~shell-claimed-edge-press~1]
  it('hands its press to the sheet and begins no turn', async () => {
    const world = await createRestingWorld('exhibition');
    world.shell.press('east');
    world.shell.press('west');
    expect(world.latest('exhibition').claimedPresses).toEqual(['east', 'west']);
    expect(world.shell.state).toEqual({ kind: 'resting', sheet: 'exhibition' });
    expect(world.performances).toEqual([]);
  });

  // [utest->req~shell-claimed-edge-press~1]
  it('hands nothing over while a turn, a refusal or an arrival is under way', async () => {
    const world = await createRestingWorld('exhibition');
    world.shell.press('north');
    world.shell.press('east');
    world.lastPerformance().done();

    world.shell.press('south');
    world.shell.press('east');

    world.shell.arrive('workshop');
    world.shell.press('east');
    expect(world.latest('exhibition').claimedPresses).toEqual([]);
  });
});

describe('a move that is cut short', () => {
  // [utest->req~shell-abandoned-sheet-released~1]
  it('releases a destination that was not yet ready, and mounts nothing again', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.press('north');
    await settle();
    world.shell.arrive('crossroads');

    expect(world.latest('exhibition').isUnmounted).toBe(true);
    expect(world.latest('exhibition').box.isRemoved).toBe(true);
    expect(world.mounted.map((fake) => fake.sheet)).toEqual(['crossroads', 'exhibition']);
    expect(world.stillMounted()).toEqual(['crossroads']);
    expect(world.shell.state).toEqual({ kind: 'resting', sheet: 'crossroads' });
  });

  // [utest->req~shell-abandoned-sheet-released~1]
  it('releases a destination that was ready', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.press('north');
    await settle();
    await world.ready('exhibition');
    world.shell.arrive('crossroads');
    expect(world.stillMounted()).toEqual(['crossroads']);
  });

  // [utest->req~shell-abandoned-sheet-released~1]
  it('never mounts a destination whose module was still on the way', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.arrive('workshop');
    world.shell.arrive('guild-hall');
    await settle();
    expect(world.mounted.map((fake) => fake.sheet)).toEqual(['crossroads', 'guild-hall']);
  });

  // [utest->req~shell-cut-move-never-finishes~1]
  it('cancels the leaf, whose late report does not complete the arrival', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.press('north');
    await settle();
    await world.ready('exhibition');
    const leaf = world.lastPerformance();
    world.shell.arrive('workshop');
    expect(leaf.isCancelled).toBe(true);

    leaf.done();
    expect(world.shell.state).toEqual({
      kind: 'arriving',
      showing: 'crossroads',
      destination: 'workshop',
    });
  });

  // [utest->req~shell-cut-move-never-finishes~1]
  it('cancels a refusal, whose late report does not complete the arrival', async () => {
    const world = await createRestingWorld('exhibition');
    world.shell.press('north');
    const refusal = world.lastPerformance();
    world.shell.arrive('workshop');
    expect(refusal.isCancelled).toBe(true);

    refusal.done();
    expect(world.shell.state).toMatchObject({ kind: 'arriving', destination: 'workshop' });
  });

  // [utest->req~shell-cut-move-never-finishes~1]
  it('ignores a replaced destination that reports ready late', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.arrive('workshop');
    await settle();
    world.shell.arrive('guild-hall');
    await world.ready('workshop');
    expect(world.shell.state).toMatchObject({ kind: 'arriving', destination: 'guild-hall' });
    expect(world.latest('crossroads').box.isRemoved).toBe(false);
  });
});

describe('a destination that fails', () => {
  // [utest->req~shell-failed-turn-loads-page~1]
  it('has its page loaded in place, when a turn was going to it', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.press('north');
    await settle();
    world.latest('exhibition').fail();
    await settle();
    expect(world.replaced).toEqual(['exhibition']);
    expect(world.performances).toEqual([]);
    expect(world.failures).toHaveLength(1);
  });

  // [utest->req~shell-failed-turn-loads-page~1]
  it('has its page loaded in place, when an arrival was going to it', async () => {
    const world = await createRestingWorld('crossroads', ['workshop']);
    world.shell.arrive('workshop');
    await settle();
    expect(world.replaced).toEqual(['workshop']);
  });

  // [utest->req~shell-failed-turn-loads-page~1]
  it('counts as a destination when it is the first sheet, visited again', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.arrive('workshop');
    await settle();
    await world.ready('workshop');
    world.shell.arrive('crossroads');
    await settle();
    world.latest('crossroads').fail();
    await settle();
    expect(world.replaced).toEqual(['crossroads']);
  });

  // [utest->req~shell-cut-move-never-finishes~1]
  it('loads nothing once its move has been cut short', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.arrive('workshop');
    await settle();
    world.shell.arrive('crossroads');
    world.latest('workshop').fail();
    await settle();
    expect(world.replaced).toEqual([]);
  });
});

describe('a first sheet that fails', () => {
  // [utest->req~shell-first-load-no-fallback~1]
  it('has no page loaded in its place', async () => {
    const world = createWorld('crossroads');
    await settle();
    world.latest('crossroads').fail();
    await settle();
    expect(world.replaced).toEqual([]);
    expect(world.failures).toHaveLength(1);
  });

  // [utest->req~shell-first-load-no-fallback~1]
  it('has no page loaded in its place when its module never arrives', async () => {
    const world = createWorld('crossroads', ['crossroads']);
    await settle();
    expect(world.replaced).toEqual([]);
    expect(world.failures).toHaveLength(1);
  });
});

describe('the edges that show a label', () => {
  // [utest->req~label-per-edge~2]
  it('are the ones that turn, never a dead end or a spin', async () => {
    const world = await createRestingWorld('drawing-room');
    expect(world.shownEdges.at(-1)).toEqual({
      north: { kind: 'turn', destination: 'crossroads' },
      south: { kind: 'turn', destination: 'pumping-station' },
    });
  });

  // [utest->req~label-swap-on-finish~1]
  it('change to the destination only once the turn is over', async () => {
    const world = await createRestingWorld('crossroads');
    const before = world.shownEdges.length;
    world.shell.press('north');
    await settle();
    await world.ready('exhibition');
    expect(world.shownEdges).toHaveLength(before);

    world.lastPerformance().done();
    expect(world.shownEdges.at(-1)).toEqual({
      south: { kind: 'turn', destination: 'crossroads' },
      west: { kind: 'claimed', words: 'NO. 3' },
    });
  });

  // [utest->req~label-swap-on-finish~1]
  it('change only once an arrival is over', async () => {
    const world = await createRestingWorld('crossroads');
    const before = world.shownEdges.length;
    world.shell.arrive('workshop');
    await settle();
    expect(world.shownEdges).toHaveLength(before);

    await world.ready('workshop');
    expect(world.shownEdges.at(-1)).toEqual({
      east: { kind: 'turn', destination: 'guild-hall' },
      west: { kind: 'turn', destination: 'crossroads' },
    });
  });

  it('have the leaned one marked until the leaning stops', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.lean('east', 0.5);
    expect(world.highlights.at(-1)).toBe('east');

    world.shell.press('east');
    expect(world.highlights.at(-1)).toBeUndefined();
  });

  it('follow a sheet that changes its words', async () => {
    const world = await createRestingWorld('exhibition');
    world.latest('exhibition').relabel?.({ east: 'NO. 3' });
    expect(world.shownEdges.at(-1)).toEqual({
      south: { kind: 'turn', destination: 'crossroads' },
      east: { kind: 'claimed', words: 'NO. 3' },
    });
  });
});

describe('a lean warms the sheet beyond', () => {
  // [utest->req~route-lean-prefetch~1]
  it('starts loading it, and mounts nothing', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.lean('north', 0.2);
    await settle();
    expect(world.loads).toEqual(['crossroads', 'exhibition']);
    expect(world.stillMounted()).toEqual(['crossroads']);
  });

  // [utest->req~route-lean-prefetch~1]
  it('asks once, however long and often the lean', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.lean('north', 0.2);
    world.shell.lean('north', 0.4);
    world.shell.release();
    world.shell.lean('north', 0.1);
    expect(world.loads).toEqual(['crossroads', 'exhibition']);
  });

  // [utest->req~route-lean-prefetch~1]
  it('asks for nothing it has loaded already', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.press('north');
    await settle();
    await world.ready('exhibition');
    world.lastPerformance().done();
    world.shell.lean('south', 0.2);
    expect(world.loads).toEqual(['crossroads', 'exhibition']);
  });

  // [utest->req~route-lean-prefetch~1]
  it.each<[string, SheetId, Direction]>([
    ['a spin', 'drawing-room', 'east'],
    ['a dead end', 'workshop', 'north'],
    ['a claimed edge', 'exhibition', 'east'],
  ])('asks for nothing toward %s', async (_kind, start, direction) => {
    const world = await createRestingWorld(start);
    world.shell.lean(direction, 0.5);
    expect(world.loads).toEqual([start]);
  });

  // [utest->req~route-lean-prefetch~1]
  it('says nothing if that load fails, leaving the turn to report it', async () => {
    const world = await createRestingWorld('crossroads', ['exhibition']);
    world.shell.lean('north', 0.2);
    await settle();
    expect(world.failures).toEqual([]);
    expect(world.replaced).toEqual([]);

    world.shell.press('north');
    await settle();
    expect(world.failures).toHaveLength(1);
    expect(world.replaced).toEqual(['exhibition']);
  });
});

describe('the report of a turn', () => {
  it('names the destination as the turn begins, before it has loaded', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.press('north');
    expect(world.turns).toEqual(['exhibition']);
  });

  it('comes from a released lean as from a press', async () => {
    const world = await createRestingWorld('crossroads');
    world.shell.lean('east', 0.8);
    world.shell.release();
    expect(world.turns).toEqual(['workshop']);
  });

  it.each<[string, SheetId, (shell: Shell) => void]>([
    [
      'a spin',
      'drawing-room',
      (shell) => {
        shell.press('east');
      },
    ],
    [
      'a refusal',
      'workshop',
      (shell) => {
        shell.press('north');
      },
    ],
    [
      'an arrival',
      'crossroads',
      (shell) => {
        shell.arrive('workshop');
      },
    ],
    [
      'a claimed edge',
      'exhibition',
      (shell) => {
        shell.press('east');
      },
    ],
  ])('does not come from %s', async (_move, start, move) => {
    const world = await createRestingWorld(start);
    move(world.shell);
    await settle();
    expect(world.turns).toEqual([]);
  });
});
