/**
 * Chooses the words of each pinned note.
 *
 * @remarks
 * It touches no page and takes its chance from outside, so the choices can be
 * tested.
 *
 * @packageDocumentation
 */
import type { Direction } from '../core/map.ts';
import { deadEndNoteSets, rowSpinNotes } from '../data/dead-end-notes.ts';

/** The words for each refusal and spin, remembered for as long as the spec asks. */
export interface NoteChoice {
  /**
   * The note for a refusal, given the navigator's count for that edge.
   *
   * @remarks
   * A count of one picks a set afresh for the edge. Past the end of the set, its
   * last note repeats.
   */
  refusal: (direction: Direction, count: number) => string;
  /** The row note for a spin that has just finished. */
  spin: () => string;
  /** Starts the row notes again, for when the visitor has left the sheet. */
  leave: () => void;
}

/** Starts choosing notes, with a source of numbers from 0 up to but not including 1. */
export function createNoteChoice(random: () => number): NoteChoice {
  // By edge, since the navigator counts each edge on its own.
  const sets = new Map<Direction, readonly string[]>();
  let spins = 0;

  const pickSet = (): readonly string[] =>
    deadEndNoteSets[Math.floor(random() * deadEndNoteSets.length)] ?? [];

  return {
    refusal(direction, count) {
      const held = count === 1 ? undefined : sets.get(direction);
      const set = held ?? pickSet();
      sets.set(direction, set);
      const note = set[Math.min(count, set.length) - 1] ?? '';
      return note.replaceAll('{direction}', direction);
    },

    spin() {
      const note = rowSpinNotes[spins % rowSpinNotes.length] ?? '';
      spins += 1;
      return note;
    },

    leave() {
      spins = 0;
    },
  };
}
