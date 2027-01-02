/**
 * What an edge label says, and what it is called.
 *
 * @packageDocumentation
 */
import type { Direction } from '../core/map.ts';
import { edgeLabelWords } from '../data/edge-labels.ts';
import type { ShownEdge } from './shell.ts';

/** The text drawn on a label: its words in parentheses. */
export function labelText(edge: ShownEdge): string {
  if (edge.kind === 'claimed') return `(${edge.words})`;
  const words = edgeLabelWords[edge.destination];
  if (words === undefined) throw new Error(`No label is written for "${edge.destination}".`);
  return `(${words})`;
}

/** The name a label is known by: its text, then the edge it controls. */
export function labelName(direction: Direction, edge: ShownEdge): string {
  return `${labelText(edge)}, ${direction} edge`;
}
