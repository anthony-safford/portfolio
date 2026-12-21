import { describe, expect, it } from 'vitest';
import { findCitedIds, judgeCitation } from './pr-cites.ts';

const known = new Set(['req~map-six-sheets~1', 'req~map-places-unique~1']);

describe('findCitedIds', () => {
  describe('when the description has a Criterion line', () => {
    it('returns each id on it', () => {
      expect(findCitedIds('Intro\n\nCriterion: req~a~1, req~b~1\n')).toEqual([
        'req~a~1',
        'req~b~1',
      ]);
    });
  });
});

describe('judgeCitation', () => {
  describe('when the title is a chore', () => {
    it('passes without a citation', () => {
      expect(judgeCitation('chore(deps): bump astro', '', known)).toBeUndefined();
    });
  });

  describe('when a feature cites a real criterion', () => {
    it('passes', () => {
      expect(
        judgeCitation('feat(core): add map', 'Criterion: req~map-six-sheets~1', known),
      ).toBeUndefined();
    });
  });

  describe('when a feature cites nothing', () => {
    it('fails and says what to add', () => {
      expect(judgeCitation('feat(core): add map', 'No citation', known)).toContain('Criterion:');
    });
  });

  describe('when a feature cites an id that does not exist at that revision', () => {
    it('fails and names the id', () => {
      expect(judgeCitation('fix: x', 'Criterion: req~map-six-sheets~2', known)).toContain(
        'req~map-six-sheets~2',
      );
    });
  });
});
