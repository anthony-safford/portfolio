/**
 * The site's map, and the rule for what lies beyond each edge of a sheet.
 *
 * @remarks
 * Plain data and pure functions, so it can be tested without a browser: nothing
 * here touches the page, measures time or imports from the rest of the site.
 *
 * @packageDocumentation
 */

/**
 * Every way a visitor can travel, listed clockwise from north.
 *
 * @remarks
 * There are no corner exits, so every turn stays in its row or its column.
 */
export const directions = ['north', 'east', 'south', 'west'] as const;

/** One of a sheet's four edges, named by the way it leads. */
export type Direction = (typeof directions)[number];

/**
 * A sheet's name on the map, unchecked until it is used.
 *
 * @remarks
 * A plain string, so that adding a sheet changes only the map data.
 */
export type SheetId = string;

/** One sheet's place on the grid, where x grows to the east and y to the north. */
export interface Sheet {
  readonly id: SheetId;
  readonly x: number;
  readonly y: number;
  /**
   * Whether the sheet keeps its east and west edges for its own use.
   *
   * @remarks
   * The Exhibition walks its hall from them. Such an edge is neither a turn nor
   * a spin, and the shell hands presses on it to the sheet.
   */
  readonly hasClaimedSideEdges?: boolean;
}

/**
 * The single outcome of one edge of one sheet.
 *
 * @remarks
 * Only a turn and a spin have a destination. A dead end and a claimed edge lead
 * nowhere.
 */
export type Edge =
  | { readonly kind: 'turn'; readonly destination: SheetId }
  | { readonly kind: 'spin'; readonly destination: SheetId }
  | { readonly kind: 'dead-end' }
  | { readonly kind: 'claimed' };

/** An edge that can be leaned toward and turned through: a turn or a spin. */
export type TravelEdge = Extract<Edge, { readonly destination: SheetId }>;

/** The set of sheets a navigator moves across. */
export interface SheetMap {
  readonly sheets: readonly Sheet[];
}

/**
 * Builds a frozen copy of the sheet data, so no later change can move a sheet.
 *
 * @remarks
 * Throws if two sheets share an id or a place.
 */
export function createMap(sheets: readonly Sheet[]): SheetMap {
  const seenIds = new Set<SheetId>();
  const seenPlaces = new Set<string>();
  for (const sheet of sheets) {
    if (seenIds.has(sheet.id)) throw new Error(`Two sheets share the id "${sheet.id}".`);
    const place = `${String(sheet.x)},${String(sheet.y)}`;
    if (seenPlaces.has(place)) throw new Error(`Two sheets share the place (${place}).`);
    seenIds.add(sheet.id);
    seenPlaces.add(place);
  }
  return Object.freeze({
    sheets: Object.freeze(sheets.map((sheet) => Object.freeze({ ...sheet }))),
  });
}

/**
 * The six sheets of this site, with the Exhibition claiming its side edges.
 *
 * @remarks
 * Adding a sheet means adding an entry here; the rules do not change.
 */
export const portfolioMap: SheetMap = createMap([
  { id: 'crossroads', x: 0, y: 0 },
  { id: 'workshop', x: 1, y: 0 },
  { id: 'guild-hall', x: -1, y: 0 },
  { id: 'exhibition', x: 0, y: 1, hasClaimedSideEdges: true },
  { id: 'drawing-room', x: 0, y: -1 },
  { id: 'pumping-station', x: 0, y: -2 },
]);

/** Checks a sheet name without risking the error {@link describeEdge} throws. */
export function hasSheet(map: SheetMap, id: SheetId): boolean {
  return map.sheets.some((sheet) => sheet.id === id);
}

/** Narrows an edge to the two outcomes that lead to a sheet. */
export function hasDestination(edge: Edge): edge is TravelEdge {
  return edge.kind === 'turn' || edge.kind === 'spin';
}

/**
 * Works out what lies beyond one edge of a sheet from the places on the map.
 *
 * @remarks
 * North and south lead to the neighbouring place, or are a dead end. East and
 * west follow the row and wrap round like a globe, so a sheet alone in its row
 * spins, unless it has claimed those edges. Throws if the sheet is not on the
 * map.
 */
export function describeEdge(map: SheetMap, id: SheetId, direction: Direction): Edge {
  const sheet = map.sheets.find((candidate) => candidate.id === id);
  if (sheet === undefined) throw new Error(`There is no sheet "${id}" on the map.`);

  if (direction === 'north' || direction === 'south') {
    const neighbourY = sheet.y + (direction === 'north' ? 1 : -1);
    const neighbour = map.sheets.find(
      (candidate) => candidate.x === sheet.x && candidate.y === neighbourY,
    );
    return neighbour === undefined
      ? { kind: 'dead-end' }
      : { kind: 'turn', destination: neighbour.id };
  }

  if (sheet.hasClaimedSideEdges === true) return { kind: 'claimed' };

  const row = map.sheets
    .filter((candidate) => candidate.y === sheet.y)
    .sort((left, right) => left.x - right.x);
  const ordered = direction === 'east' ? row : row.toReversed();
  const position = ordered.indexOf(sheet);
  // Rotating the row to start after this sheet wraps it without index arithmetic.
  // A row of one leaves nothing, so the sheet falls back to being its own neighbour.
  const [neighbour] = [...ordered.slice(position + 1), ...ordered.slice(0, position)];
  return {
    kind: row.length === 1 ? 'spin' : 'turn',
    destination: neighbour?.id ?? sheet.id,
  };
}
