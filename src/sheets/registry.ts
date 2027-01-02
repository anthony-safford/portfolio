/**
 * Each sheet's lazy import, which the page hands to the shell.
 *
 * @remarks
 * Lazy imports only, because a static one would put that sheet in the first
 * script every visitor downloads; lint enforces it.
 *
 * @packageDocumentation
 */
import type { SheetLoader, SheetRegistry } from '../core/contract.ts';
import type { SheetId } from '../core/map.ts';

function loadPlaceholder(sheet: SheetId): SheetLoader {
  return async () => (await import('./placeholder.ts')).createPlaceholder(sheet);
}

/**
 * The loaders for the sheets that have a module.
 *
 * @remarks
 * Each is a placeholder until its sheet is built, which then changes its line.
 */
export const sheetRegistry: SheetRegistry = {
  crossroads: loadPlaceholder('crossroads'),
  workshop: loadPlaceholder('workshop'),
  'guild-hall': loadPlaceholder('guild-hall'),
  exhibition: loadPlaceholder('exhibition'),
  'drawing-room': loadPlaceholder('drawing-room'),
  'pumping-station': loadPlaceholder('pumping-station'),
};
