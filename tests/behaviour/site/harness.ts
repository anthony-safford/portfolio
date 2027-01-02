// Starts the real shell, input, page turn and notes over stand-in sheets, and
// lets a test see what they did. The stand-ins give way to the real sheets as
// they are built.
import type {
  ClaimedLabels,
  MountedSheet,
  SheetRegistry,
  SideDirection,
} from '../../../src/core/contract.ts';
import { portfolioMap, type SheetId } from '../../../src/core/map.ts';
import type { NavigatorState } from '../../../src/core/navigator.ts';
import { createEdgeLabels } from '../../../src/shell/edge-labels.ts';
import { bindPageInput } from '../../../src/shell/page-input.ts';
import { createPageTurn } from '../../../src/shell/page-turn.ts';
import { createPinnedNote } from '../../../src/shell/pinned-note.ts';
import { createSheetStage } from '../../../src/shell/sheet-stage.ts';
import { createShell } from '../../../src/shell/shell.ts';
import { startMotion } from '../../../src/shell/start-motion.ts';
import { sheetFaces } from '../../../src/tokens/fonts/faces.ts';
import { waitForFaces } from '../../../src/tokens/fonts/load.ts';

/** What a test can read from the page. */
export interface Harness {
  readonly state: () => NavigatorState;
  readonly claimedPresses: SideDirection[];
  /** As a link or the Back button will. */
  readonly arrive: (sheet: SheetId) => void;
}

declare global {
  interface Window {
    harness: Harness;
  }
}

const claimedPresses: SideDirection[] = [];
const query = new URLSearchParams(location.search);
// A sheet that waits for its faces, as it will once it is built.
const waiting = query.get('waits');

// Each stand-in has its name and one of each kind of thing a sheet may keep for
// itself, placed over the press strips.
function mountStandIn(sheet: SheetId, element: HTMLElement): MountedSheet {
  let showLabels: ((labels: ClaimedLabels) => void) | undefined;
  element.innerHTML = `
    <h1 data-testid="name">${sheet}</h1>
    <button type="button" data-testid="control" style="position: absolute; left: 0; top: 20%; width: 120px; height: 120px">
      control
    </button>
    <div data-testid="veil" style="position: absolute; right: 0; top: 70%; width: 30%; height: 20%"></div>
    <input data-testid="field" style="position: absolute; left: 40%; top: 40%" />
  `;
  const listening = new AbortController();
  const { signal } = listening;
  const keep = (event: Event): void => {
    event.preventDefault();
  };
  const veil = element.querySelector('[data-testid="veil"]');
  veil?.addEventListener('pointerdown', keep, { signal });
  veil?.addEventListener('click', keep, { signal });
  // As a sheet does with something lifted; a test sets the mark.
  document.addEventListener(
    'keydown',
    (event) => {
      if (element.dataset['isHolding'] === 'true') keep(event);
    },
    { signal },
  );

  return {
    ready: waitForFaces(sheet === waiting ? (sheetFaces[sheet]?.faces ?? []) : []),
    unmount() {
      listening.abort();
    },
    lean(lean) {
      element.dataset['lean'] = lean === undefined ? '' : lean.direction;
    },
    // As at the two ends of the Exhibition's hall: the pressed label goes.
    pressClaimedEdge(direction) {
      claimedPresses.push(direction);
      showLabels?.(direction === 'west' ? { east: 'NO. 1' } : { west: 'NO. 3' });
    },
    watchClaimedLabels(show) {
      showLabels = show;
      show({ west: 'NO. 3' });
    },
  };
}

const registry: SheetRegistry = Object.fromEntries(
  portfolioMap.sheets.map(({ id }) => [
    id,
    () => Promise.resolve({ mount: (element: HTMLElement) => mountStandIn(id, element) }),
  ]),
);

const stage = document.querySelector<HTMLElement>('#stage');
if (stage === null) throw new Error('There is no stage on the page.');

const reportFailure = (error: unknown): void => {
  console.error(error);
};
const motion = startMotion(reportFailure);
const labels = createEdgeLabels(stage);
const shell = createShell({
  map: portfolioMap,
  registry,
  start: query.get('start') ?? 'crossroads',
  createBox: createSheetStage(stage),
  motion,
  performer: createPageTurn(motion),
  notes: createPinnedNote(stage, motion),
  random: Math.random,
  showEdges: labels.show,
  highlightEdge: labels.highlight,
  onTurn: () => {
    // The stand-in site has one address.
  },
  replaceWithPage: () => {
    // No stand-in can fail.
  },
  reportFailure,
});
bindPageInput({ shell, stage, labelAt: labels.labelAt });

window.harness = {
  state: () => shell.state,
  claimedPresses,
  arrive: (sheet) => {
    shell.arrive(sheet);
  },
};
