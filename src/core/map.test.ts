import { describe, expect, it } from 'vitest';
import { createMap, describeEdge, directions, hasDestination, portfolioMap } from './map.ts';

const sheetNames = portfolioMap.sheets.map((sheet) => sheet.id);

describe('the portfolio map', () => {
  describe('when it is read', () => {
    // [utest->req~map-six-sheets~1]
    it('holds exactly six sheets at their places', () => {
      const places = Object.fromEntries(
        portfolioMap.sheets.map((sheet) => [sheet.id, [sheet.x, sheet.y]]),
      );
      expect(places).toEqual({
        crossroads: [0, 0],
        workshop: [1, 0],
        'guild-hall': [-1, 0],
        exhibition: [0, 1],
        'drawing-room': [0, -1],
        'pumping-station': [0, -2],
      });
      expect(portfolioMap.sheets).toHaveLength(6);
    });

    // [utest->req~map-places-unique~1]
    it('holds no two sheets at the same place', () => {
      const places = portfolioMap.sheets.map((sheet) => `${String(sheet.x)},${String(sheet.y)}`);
      expect(new Set(places).size).toBe(places.length);
    });
  });

  describe('when it is built from sheets that share a place', () => {
    // Supports req~map-places-unique~1: the builder refuses what the data must not hold.
    it('refuses them', () => {
      expect(() =>
        createMap([
          { id: 'one', x: 0, y: 0 },
          { id: 'two', x: 0, y: 0 },
        ]),
      ).toThrow(/share the place/);
    });
  });

  describe('when it is built from sheets that share an id', () => {
    it('refuses them', () => {
      expect(() =>
        createMap([
          { id: 'one', x: 0, y: 0 },
          { id: 'one', x: 1, y: 0 },
        ]),
      ).toThrow(/share the id/);
    });
  });
});

describe('an edge to the north or south', () => {
  describe('when a sheet lies in the neighbouring cell', () => {
    // [utest->req~edge-vertical-neighbour~1]
    it('leads to that sheet', () => {
      expect(describeEdge(portfolioMap, 'crossroads', 'north')).toEqual({
        kind: 'turn',
        destination: 'exhibition',
      });
      expect(describeEdge(portfolioMap, 'crossroads', 'south')).toEqual({
        kind: 'turn',
        destination: 'drawing-room',
      });
      expect(describeEdge(portfolioMap, 'drawing-room', 'south')).toEqual({
        kind: 'turn',
        destination: 'pumping-station',
      });
      expect(describeEdge(portfolioMap, 'pumping-station', 'north')).toEqual({
        kind: 'turn',
        destination: 'drawing-room',
      });
      expect(describeEdge(portfolioMap, 'exhibition', 'south')).toEqual({
        kind: 'turn',
        destination: 'crossroads',
      });
    });
  });

  describe('when no sheet lies in the neighbouring cell', () => {
    // [utest->req~edge-vertical-dead-end~1]
    it('is a dead end', () => {
      expect(describeEdge(portfolioMap, 'exhibition', 'north')).toEqual({ kind: 'dead-end' });
      expect(describeEdge(portfolioMap, 'pumping-station', 'south')).toEqual({ kind: 'dead-end' });
      expect(describeEdge(portfolioMap, 'workshop', 'north')).toEqual({ kind: 'dead-end' });
    });
  });
});

describe('an edge to the east or west', () => {
  describe('when the sheet shares its row with others', () => {
    // [utest->req~edge-row-wraps~1]
    it('leads along the row and wraps round past its end', () => {
      expect(describeEdge(portfolioMap, 'crossroads', 'east')).toEqual({
        kind: 'turn',
        destination: 'workshop',
      });
      expect(describeEdge(portfolioMap, 'crossroads', 'west')).toEqual({
        kind: 'turn',
        destination: 'guild-hall',
      });
      expect(describeEdge(portfolioMap, 'workshop', 'east')).toEqual({
        kind: 'turn',
        destination: 'guild-hall',
      });
      expect(describeEdge(portfolioMap, 'guild-hall', 'west')).toEqual({
        kind: 'turn',
        destination: 'workshop',
      });
      expect(describeEdge(portfolioMap, 'workshop', 'west')).toEqual({
        kind: 'turn',
        destination: 'crossroads',
      });
    });

    it('wraps to the other sheet when the row holds two', () => {
      const pair = createMap([
        { id: 'left', x: 0, y: 0 },
        { id: 'right', x: 1, y: 0 },
      ]);
      expect(describeEdge(pair, 'right', 'east')).toEqual({ kind: 'turn', destination: 'left' });
      expect(describeEdge(pair, 'left', 'west')).toEqual({ kind: 'turn', destination: 'right' });
    });
  });

  describe('when the sheet is alone in its row', () => {
    // [utest->req~edge-row-of-one-spins~1]
    it('spins onto the sheet itself, or is claimed when the sheet claims it', () => {
      expect(describeEdge(portfolioMap, 'drawing-room', 'east')).toEqual({
        kind: 'spin',
        destination: 'drawing-room',
      });
      expect(describeEdge(portfolioMap, 'pumping-station', 'west')).toEqual({
        kind: 'spin',
        destination: 'pumping-station',
      });
      expect(describeEdge(portfolioMap, 'exhibition', 'east')).toEqual({ kind: 'claimed' });
      expect(describeEdge(portfolioMap, 'exhibition', 'west')).toEqual({ kind: 'claimed' });
    });

    it('reports a claimed edge with no destination, to be neither a turn nor a spin', () => {
      const edge = describeEdge(portfolioMap, 'exhibition', 'east');
      expect(hasDestination(edge)).toBe(false);
      expect(edge).not.toHaveProperty('destination');
    });
  });

  describe('when a sheet in a shared row claims its side edges', () => {
    it('reports them as claimed, whatever the row holds', () => {
      const claimed = createMap([
        { id: 'hall', x: 0, y: 0, hasClaimedSideEdges: true },
        { id: 'next', x: 1, y: 0 },
      ]);
      expect(describeEdge(claimed, 'hall', 'east')).toEqual({ kind: 'claimed' });
      expect(describeEdge(claimed, 'next', 'west')).toEqual({ kind: 'turn', destination: 'hall' });
    });
  });
});

describe('the directions of travel', () => {
  // [utest->req~edge-no-diagonals~1]
  it('are north, east, south and west, and every move stays in a column or a row', () => {
    expect(directions).toEqual(['north', 'east', 'south', 'west']);
    for (const id of sheetNames) {
      const origin = portfolioMap.sheets.find((sheet) => sheet.id === id);
      for (const direction of directions) {
        const edge = describeEdge(portfolioMap, id, direction);
        if (!hasDestination(edge)) continue;
        const target = portfolioMap.sheets.find((sheet) => sheet.id === edge.destination);
        const isVertical = direction === 'north' || direction === 'south';
        expect(isVertical ? target?.x : target?.y).toBe(isVertical ? origin?.x : origin?.y);
      }
    }
  });
});

describe('asking about a sheet that is not on the map', () => {
  it('fails with an error', () => {
    expect(() => describeEdge(portfolioMap, 'attic', 'north')).toThrow(/no sheet "attic"/);
  });
});
