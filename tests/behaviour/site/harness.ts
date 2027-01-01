// Starts the real shell, input and page turn over stand-in sheets, and lets a
// test see what they did. The stand-ins and the instant refusal give way to the
// real ones as they are built.
import type { MountedSheet, SheetRegistry, SideDirection } from '../../../src/core/contract.ts';
import { portfolioMap, type SheetId } from '../../../src/core/map.ts';
import type { NavigatorState } from '../../../src/core/navigator.ts';
import { createEdgeButtons } from '../../../src/shell/edge-buttons.ts';
import { bindPageInput } from '../../../src/shell/page-input.ts';
import { createPageTurn } from '../../../src/shell/page-turn.ts';
import { createSheetStage } from '../../../src/shell/sheet-stage.ts';
import { createShell, type Performer } from '../../../src/shell/shell.ts';
import { prefersReducedMotion } from '../../../src/shell/turn-motion.ts';

/** What a test can read from the page. */
export interface Harness {
  readonly state: () => NavigatorState;
  readonly claimedPresses: SideDirection[];
}

declare global {
  interface Window {
    harness: Harness;
  }
}

// Long enough to be a move, short enough not to slow a test.
const REFUSAL_MILLISECONDS = 30;

const claimedPresses: SideDirection[] = [];

// Each stand-in has its name and one of each kind of thing a sheet may keep for
// itself, placed over the press strips.
function mountStandIn(sheet: SheetId, element: HTMLElement): MountedSheet {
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
    ready: Promise.resolve(),
    unmount() {
      listening.abort();
    },
    lean(lean) {
      element.dataset['lean'] = lean === undefined ? '' : lean.direction;
    },
    pressClaimedEdge(direction) {
      claimedPresses.push(direction);
    },
    // As at the far end of the Exhibition's hall, where one label is hidden.
    watchClaimedLabels(show) {
      show({ west: 'walk west' });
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

const performer: Performer = {
  ...createPageTurn(prefersReducedMotion),
  refuse: (_refusal, done) => {
    const timer = setTimeout(done, REFUSAL_MILLISECONDS);
    return () => {
      clearTimeout(timer);
    };
  },
};

const buttons = createEdgeButtons(stage);
const shell = createShell({
  map: portfolioMap,
  registry,
  start: new URLSearchParams(location.search).get('start') ?? 'crossroads',
  createBox: createSheetStage(stage),
  performer,
  showEdges: buttons.show,
  replaceWithPage: () => {
    // No stand-in can fail.
  },
  reportFailure: (error) => {
    console.error(error);
  },
});
bindPageInput({ shell, stage, labelAt: buttons.labelAt });

window.harness = { state: () => shell.state, claimedPresses };
