import { describe, expect, it } from 'vitest';
import { deadEndNoteSets, rowSpinNotes } from './dead-end-notes.ts';

const every = [...deadEndNoteSets.flat(), ...rowSpinNotes];

describe('the notes', () => {
  // [utest->req~deadend-notes-data~1]
  it('are three sets of five and two for the row', () => {
    expect(deadEndNoteSets.map((set) => set.length)).toEqual([5, 5, 5]);
    expect(rowSpinNotes).toHaveLength(2);
  });

  // [utest->req~deadend-notes-data~1]
  it('hold no marker but the direction', () => {
    const markers = every.flatMap((note) => note.match(/[{}][^{}\s]*[{}]?/g) ?? []);
    expect(new Set(markers)).toEqual(new Set(['{direction}']));
  });
});
