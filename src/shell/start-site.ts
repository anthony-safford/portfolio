/**
 * Starts the shell on a sheet's page: its motion, labels, input, page turn,
 * notes and router.
 *
 * @packageDocumentation
 */
import type { SheetRegistry } from '../core/contract.ts';
import { portfolioMap } from '../core/map.ts';
import { shellFaces } from '../tokens/fonts/faces.ts';
import { waitForFaces } from '../tokens/fonts/load.ts';
import { createEdgeLabels } from './edge-labels.ts';
import { bindPageInput } from './page-input.ts';
import { createPageTurn } from './page-turn.ts';
import { createPinnedNote } from './pinned-note.ts';
import { followHistory, pushAddress, replaceWithPage } from './router.ts';
import { createSheetStage } from './sheet-stage.ts';
import { createShell } from './shell.ts';
import { startMotion } from './start-motion.ts';
import { runWhenIdle } from './run-when-idle.ts';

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

  const reportFailure = (error: unknown): void => {
    console.error(error);
  };
  const motion = startMotion(reportFailure);
  const labels = createEdgeLabels(stage);
  const shell = createShell({
    map: portfolioMap,
    registry,
    start,
    createBox: createSheetStage(stage, firstBox),
    motion,
    performer: createPageTurn(motion),
    notes: createPinnedNote(stage, motion),
    random: Math.random,
    showEdges: labels.show,
    highlightEdge: labels.highlight,
    onTurn: pushAddress,
    replaceWithPage,
    reportFailure,
    onFirstReady: () => {
      runWhenIdle(() => void waitForFaces(shellFaces.whenIdle));
    },
  });
  bindPageInput({ shell, stage, labelAt: labels.labelAt });
  followHistory(shell);
}
