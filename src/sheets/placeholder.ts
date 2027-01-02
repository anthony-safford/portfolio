/**
 * A stand-in for a sheet not yet built: it draws the sheet's name and nothing
 * else.
 *
 * @packageDocumentation
 */
import type { SheetModule } from '../core/contract.ts';
import type { SheetId } from '../core/map.ts';
import { restingFaces, sheetFaces } from '../tokens/fonts/faces.ts';
import { waitForFaces } from '../tokens/fonts/load.ts';

const names: Readonly<Record<SheetId, string>> = {
  crossroads: 'Crossroads',
  workshop: 'Workshop',
  'guild-hall': 'Guild Hall',
  exhibition: 'Exhibition',
  'drawing-room': 'Drawing Room',
  'pumping-station': 'Pumping Station',
};

// A served face, so that the stand-ins read alike in every browser.
const look =
  'position: absolute; inset: 0; display: grid; place-items: center; margin: 0; ' +
  'font: 400 min(4vw, 7dvh) var(--font-goudy-bookletter-1911); color: #161513';

/**
 * What a placeholder draws, for its page to hold before any script runs; throws
 * if the sheet has none.
 */
export function placeholderMarkup(sheet: SheetId): string {
  const name = names[sheet];
  if (name === undefined) throw new Error(`There is no placeholder for "${sheet}".`);
  return `<h1 data-placeholder style="${look}">${name}</h1>`;
}

/** Makes the placeholder for one sheet. */
export function createPlaceholder(sheet: SheetId): SheetModule {
  const markup = placeholderMarkup(sheet);
  return {
    mount(element) {
      // A visit's first sheet is handed what its page already holds.
      if (element.querySelector('[data-placeholder]') === null) {
        element.insertAdjacentHTML('beforeend', markup);
      }
      return {
        // No face until the sheet is built, which then has its own wait.
        ready: waitForFaces(restingFaces(sheetFaces[sheet])),
        unmount() {
          element.querySelector('[data-placeholder]')?.remove();
        },
      };
    },
  };
}
