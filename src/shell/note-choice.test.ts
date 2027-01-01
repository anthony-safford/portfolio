import { describe, expect, it } from 'vitest';
import type { Direction } from '../core/map.ts';
import { deadEndNoteSets, rowSpinNotes } from '../data/dead-end-notes.ts';
import { createNoteChoice } from './note-choice.ts';

// A note of a set, as it reads at an edge.
const noteOf = (set: number, position: number, direction: Direction): string =>
  (deadEndNoteSets[set]?.[position] ?? 'missing').replaceAll('{direction}', direction);

// Picks the sets named, in turn: a number in the middle of each one's third.
function picking(...sets: readonly number[]): () => number {
  let picks = 0;
  return () => {
    const set = sets[picks];
    picks += 1;
    if (set === undefined) throw new Error('Picked more often than expected.');
    return (set + 0.5) / 3;
  };
}

describe('the note for a refusal', () => {
  // [utest->req~deadend-notes-escalate~1]
  it('is the one at the count, in the set chosen for the edge', () => {
    const choice = createNoteChoice(picking(1));
    const shown = [1, 2, 3, 4, 5].map((count) => choice.refusal('north', count));
    expect(shown).toEqual([0, 1, 2, 3, 4].map((position) => noteOf(1, position, 'north')));
  });

  // [utest->req~deadend-last-note-repeats~1]
  it('stays on the last one past the end of the set', () => {
    const choice = createNoteChoice(picking(0));
    choice.refusal('north', 1);
    expect(choice.refusal('north', 6)).toBe(noteOf(0, 4, 'north'));
    expect(choice.refusal('north', 40)).toBe(noteOf(0, 4, 'north'));
  });

  // [utest->req~deadend-set-chosen-once~2]
  it('keeps a set for each edge while the visitor goes between them', () => {
    const choice = createNoteChoice(picking(0, 2));
    choice.refusal('north', 1);
    choice.refusal('south', 1);
    expect(choice.refusal('north', 2)).toBe(noteOf(0, 1, 'north'));
    expect(choice.refusal('south', 2)).toBe(noteOf(2, 1, 'south'));
  });

  // [utest->req~deadend-set-chosen-once~2]
  it('is picked afresh when the count returns to one', () => {
    const choice = createNoteChoice(picking(0, 1));
    choice.refusal('north', 1);
    expect(choice.refusal('north', 1)).toBe(noteOf(1, 0, 'north'));
    expect(choice.refusal('north', 2)).toBe(noteOf(1, 1, 'north'));
  });

  // [utest->req~deadend-note-direction~1]
  it('names the direction pressed wherever it has the marker', () => {
    for (const direction of ['north', 'south'] as const) {
      const choice = createNoteChoice(picking(1));
      expect(choice.refusal(direction, 1)).toContain(`held ${direction} of this one`);
      expect(choice.refusal(direction, 2)).toContain(`${direction}ward`);
    }
  });
});

describe('the note for a spin', () => {
  // [utest->req~deadend-spin-note~1]
  it('is the first, then the two in turn', () => {
    const choice = createNoteChoice(picking());
    expect([choice.spin(), choice.spin(), choice.spin()]).toEqual([
      rowSpinNotes[0],
      rowSpinNotes[1],
      rowSpinNotes[0],
    ]);
  });

  // [utest->req~deadend-spin-note~1]
  it('is the first again once the visitor has left', () => {
    const choice = createNoteChoice(picking());
    choice.spin();
    choice.leave();
    expect(choice.spin()).toBe(rowSpinNotes[0]);
  });
});
