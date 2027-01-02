import { describe, expect, it } from 'vitest';
import { portfolioMap } from '../core/map.ts';
import { pathForSheet, sheetForPath } from './routes.ts';

const addresses = [
  ['/', 'crossroads'],
  ['/workshop', 'workshop'],
  ['/guild-hall', 'guild-hall'],
  ['/exhibition', 'exhibition'],
  ['/drawing-room', 'drawing-room'],
  ['/pumping-station', 'pumping-station'],
] as const;

describe('a sheet address', () => {
  // [utest->req~route-addresses~1]
  it.each(addresses)('maps %s to %s, and back', (path, sheet) => {
    expect(sheetForPath(path)).toBe(sheet);
    expect(pathForSheet(sheet)).toBe(path);
  });

  // [utest->req~route-addresses~1]
  it('is held by every sheet on the map', () => {
    expect(addresses.map(([, sheet]) => sheet).toSorted()).toEqual(
      portfolioMap.sheets.map(({ id }) => id).toSorted(),
    );
  });

  // [utest->req~route-addresses~1]
  it.each(['', '//', '/crossroads', '/workshop/', '/Workshop', '/workshop.html', '/nowhere'])(
    'maps "%s" to no sheet',
    (path) => {
      expect(sheetForPath(path)).toBeUndefined();
    },
  );

  it('is not made up for a sheet that has none', () => {
    expect(() => pathForSheet('attic')).toThrow('attic');
  });
});
