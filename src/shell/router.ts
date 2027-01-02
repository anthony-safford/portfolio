/**
 * Keeps the address and the tab's title in step with travel, over the browser's
 * History API.
 *
 * @packageDocumentation
 */
import type { SheetId } from '../core/map.ts';
import { sheetTitles } from '../data/sheet-titles.ts';
import { pathForSheet, sheetForPath } from './routes.ts';
import type { Shell } from './shell.ts';

function setTitle(sheet: SheetId): void {
  document.title = sheetTitles[sheet] ?? document.title;
}

/** Adds a sheet's address to the history, as a turn to it begins. */
export function pushAddress(sheet: SheetId): void {
  history.pushState(null, '', pathForSheet(sheet));
  setTitle(sheet);
}

/** Loads a sheet's own page in place of the current history entry. */
export function replaceWithPage(sheet: SheetId): void {
  location.replace(pathForSheet(sheet));
}

/** Arrives at the sheet the address names whenever Back or Forward changes it. */
export function followHistory(shell: Pick<Shell, 'arrive'>): void {
  window.addEventListener('popstate', () => {
    const sheet = sheetForPath(location.pathname);
    // An entry under some other path is left to the server to answer.
    if (sheet === undefined) {
      location.reload();
      return;
    }
    setTitle(sheet);
    shell.arrive(sheet);
  });
}
