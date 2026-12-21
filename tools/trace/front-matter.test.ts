import { describe, expect, it } from 'vitest';
import {
  checkParent,
  checkRefs,
  headingAnchor,
  listAnchors,
  listReferenceIds,
  parseFrontMatter,
} from './front-matter.ts';

describe('parseFrontMatter', () => {
  describe('when a spec has a parent and references', () => {
    it('returns both', () => {
      const text = '---\nparent: docs/INTENTION.md#navigation\nrefs: [a-1, b-2]\n---\n# Core';
      expect(parseFrontMatter(text)).toEqual({
        parent: 'docs/INTENTION.md#navigation',
        refs: ['a-1', 'b-2'],
      });
    });
  });
  describe('when the front matter is empty', () => {
    it('returns no parent and no references', () => {
      expect(parseFrontMatter('# Core')).toEqual({ parent: undefined, refs: [] });
    });
  });
});

describe('headingAnchor', () => {
  describe('when the heading has capitals and punctuation', () => {
    it('lowers it and joins the words with hyphens', () => {
      expect(headingAnchor('Drawing Room')).toBe('drawing-room');
      expect(headingAnchor('Explored, not processed')).toBe('explored-not-processed');
    });
  });
});

describe('listReferenceIds', () => {
  describe('when the catalogue lists ids as YAML', () => {
    it('collects each one', () => {
      expect(listReferenceIds('- id: a-1\n  name: A\n- id: b-2\n')).toEqual(
        new Set(['a-1', 'b-2']),
      );
    });
  });
});

describe('checkParent', () => {
  const intention = '# Intention\n\n## The site\n\n### Crossroads\n';
  const read = (path: string): string | undefined =>
    path === 'docs/INTENTION.md' ? intention : undefined;

  describe('when the parent file and heading exist', () => {
    it('finds nothing wrong', () => {
      expect(checkParent('a/SPEC.md', 'docs/INTENTION.md#crossroads', read)).toEqual([]);
    });
  });
  describe('when the heading is missing', () => {
    it('names the missing heading', () => {
      expect(checkParent('a/SPEC.md', 'docs/INTENTION.md#nowhere', read)).toEqual([
        'a/SPEC.md: parent docs/INTENTION.md has no heading #nowhere',
      ]);
    });
  });
  describe('when the file is missing', () => {
    it('names the missing file', () => {
      expect(checkParent('a/SPEC.md', 'docs/NOPE.md', read)).toEqual([
        'a/SPEC.md: parent docs/NOPE.md does not exist',
      ]);
    });
  });
  describe('when there is no parent', () => {
    it('says so', () => {
      expect(checkParent('a/SPEC.md', undefined, read)).toEqual([
        'a/SPEC.md: front matter has no parent',
      ]);
    });
  });
});

describe('checkRefs', () => {
  describe('when a spec cites a reference the catalogue lacks', () => {
    it('names it', () => {
      expect(checkRefs('a/SPEC.md', ['a-1', 'x-9'], new Set(['a-1']))).toEqual([
        'a/SPEC.md: reference x-9 is not in the catalogue',
      ]);
    });
  });
});

describe('listAnchors', () => {
  describe('when the markdown has headings at several levels', () => {
    it('lists an anchor for each', () => {
      expect(listAnchors('# One\n## Two Words\ntext')).toEqual(new Set(['one', 'two-words']));
    });
  });
});
