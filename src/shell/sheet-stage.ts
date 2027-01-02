/**
 * The paper on the stage: where sheets are mounted, and what shows around and
 * beneath them while one moves.
 *
 * @packageDocumentation
 */
import type { SheetBox } from './shell.ts';

const sheetPaper = '#f1efe8';

/**
 * The blank reverse of a sheet, and the blank paper under a lifted one: the
 * surround's cream-grey, darkened.
 */
export const blankPaper = '#bebaac';

/** Keeps the shadow of a sheet off the flat page, since it only shows once an edge lifts. */
export const leafShadow = '0 0 32px -4px rgb(0 0 0 / 45%)';

/** The same shadow faded away, so that one can ease into the other. */
export const noShadow = '0 0 32px -4px rgb(0 0 0 / 0%)';

/**
 * Makes the part of the stage that holds the sheets, and returns the way to add
 * a box to it.
 *
 * @remarks
 * It clips an inner element and not the stage, so that a shadow around the stage
 * is not cut. The element the page already holds for its sheet, if given, becomes
 * the first box, so what is drawn in it stays on screen; later boxes are new.
 */
export function createSheetStage(stage: HTMLElement, drawn?: HTMLElement): () => SheetBox {
  const clip = document.createElement('div');
  Object.assign(clip.style, {
    position: 'absolute',
    inset: '0',
    overflow: 'hidden',
    // Keeps the leaf's layers below the edge labels.
    isolation: 'isolate',
    background: blankPaper,
  });
  stage.append(clip);

  let unclaimed = drawn;
  return () => {
    const element = unclaimed ?? document.createElement('div');
    unclaimed = undefined;
    Object.assign(element.style, {
      position: 'absolute',
      inset: '0',
      isolation: 'isolate',
      visibility: 'hidden',
      background: sheetPaper,
      boxShadow: leafShadow,
    });
    clip.append(element);
    return {
      element,
      show() {
        element.style.visibility = 'visible';
      },
      remove() {
        element.remove();
      },
    };
  };
}
