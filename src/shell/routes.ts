/**
 * Each sheet's address, and the sheet each address names.
 *
 * @packageDocumentation
 */
import type { SheetId } from '../core/map.ts';

const addresses: readonly (readonly [path: string, sheet: SheetId])[] = [
  ['/', 'crossroads'],
  ['/workshop', 'workshop'],
  ['/guild-hall', 'guild-hall'],
  ['/exhibition', 'exhibition'],
  ['/drawing-room', 'drawing-room'],
  ['/pumping-station', 'pumping-station'],
];

/** The sheet at an address's path, if it names one: only an exact match does. */
export function sheetForPath(path: string): SheetId | undefined {
  return addresses.find(([address]) => address === path)?.[1];
}

/** The path of a sheet's page; throws if the sheet has none. */
export function pathForSheet(sheet: SheetId): string {
  const path = addresses.find(([, named]) => named === sheet)?.[0];
  if (path === undefined) throw new Error(`There is no address for "${sheet}".`);
  return path;
}
