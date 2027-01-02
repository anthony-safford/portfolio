/**
 * Starts the shell on a sheet's page: its labels, input, page turn, notes and
 * router.
 *
 * @packageDocumentation
 */
import type { SheetRegistry } from '../core/contract.ts';
import { portfolioMap } from '../core/map.ts';
import { createEdgeLabels } from './edge-labels.ts';
import { bindPageInput } from './page-input.ts';
import { createPageTurn } from './page-turn.ts';
import { createPinnedNote } from './pinned-note.ts';
import { followHistory, pushAddress, replaceWithPage } from './router.ts';
import { createSheetStage } from './sheet-stage.ts';
import { createShell } from './shell.ts';
import { prefersReducedMotion } from './turn-motion.ts';

/**
 * Starts the shell resting on the sheet the page was made for.
 *
 * @remarks
 * The sheet is read from the page and not from the address, which need not be
 * the sheet's own: a built file can be opened by its file name.
 */
export function startSite(registry: SheetRegistry): void {
  const stage = document.querySelector<HTMLElement>('#stage');
  const start = stage?.dataset['sheet'];
  const firstBox = stage?.querySelector<HTMLElement>(':scope > .sheet-box');
  if (!stage || start === undefined || !firstBox) {
    throw new Error('The page holds no stage with a sheet.');
  }

  const labels = createEdgeLabels(stage);
  const shell = createShell({
    map: portfolioMap,
    registry,
    start,
    createBox: createSheetStage(stage, firstBox),
    performer: createPageTurn(prefersReducedMotion),
    notes: createPinnedNote(stage, prefersReducedMotion),
    random: Math.random,
    showEdges: labels.show,
    highlightEdge: labels.highlight,
    onTurn: pushAddress,
    replaceWithPage,
    reportFailure: (error) => {
      console.error(error);
    },
  });
  bindPageInput({ shell, stage, labelAt: labels.labelAt });
  followHistory(shell);
}
