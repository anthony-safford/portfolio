import { describe, expect, it } from 'vitest';
import { buildData, EPIC_ISSUES, parseEpic, type Epic } from './data.ts';

const open: Epic = { isClosed: false, total: 0, completed: 0 };
const closed: Epic = { isClosed: true, total: 0, completed: 0 };
const machinery = [1, 13, 25, 30];
// GitHub's spelling, which the naming rule would not take as a key.
const summary = 'sub_issues_summary';

function pieces(completed: number, total: number): Epic {
  return { isClosed: false, total, completed };
}

// Every epic open and empty, then the ones given.
function epicsWith(given: Record<number, Epic>): Map<number, Epic> {
  return new Map(EPIC_ISSUES.map((issue) => [issue, given[issue] ?? open]));
}

const machineryBuilt = Object.fromEntries(machinery.map((issue) => [issue, closed]));

describe('buildData', () => {
  describe('when an epic has no sub-issues', () => {
    it('counts a closed one as built', () => {
      const data = buildData(epicsWith({ 1: closed, 37: closed }));
      expect([data.foundation, data.sheets.crossroads]).toEqual([
        [1, 1],
        [1, 1],
      ]);
    });
    it('counts an open one as nothing on a sheet and one piece of machinery', () => {
      const data = buildData(epicsWith({}));
      expect([data.shell, data.sheets.workshop]).toEqual([
        [0, 1],
        [0, 0],
      ]);
    });
  });
  describe('when some machinery is unfinished', () => {
    it('puts the first of it on the bench ahead of any sheet', () => {
      const data = buildData(
        epicsWith({ 1: closed, 13: pieces(6, 11), 25: pieces(0, 4), 37: pieces(1, 6) }),
      );
      expect(data.bench).toEqual(['Shell and navigation,', '6 of 11 pieces']);
      expect(data.now).toBe('Shell and navigation, 6 of 11 pieces.');
    });
  });
  describe('when the machinery is built and a sheet is partly done', () => {
    it('puts that sheet on the bench ahead of an earlier one not started', () => {
      const data = buildData(epicsWith({ ...machineryBuilt, 45: pieces(4, 7) }));
      expect(data.bench).toEqual(['The Guild Hall,', '4 of 7 pieces']);
    });
  });
  describe('when the machinery is built and no sheet is partly done', () => {
    it('puts the first unfinished sheet on the bench', () => {
      const data = buildData(epicsWith({ ...machineryBuilt, 37: closed, 44: pieces(0, 5) }));
      expect(data.bench).toEqual(['The Workshop,', 'not started']);
    });
  });
  describe('when every epic is built', () => {
    it('says the map is complete', () => {
      const data = buildData(new Map(EPIC_ISSUES.map((issue) => [issue, closed])));
      expect(data.bench).toEqual(['Nothing.', 'The map is complete.']);
      expect(data.now).toBe('Nothing. The map is complete.');
    });
  });
  describe('when an epic was not read', () => {
    it('throws', () => {
      expect(() => buildData(new Map())).toThrow('#1 was not read');
    });
  });
});

describe('parseEpic', () => {
  describe('when the answer is an issue with a sub-issue summary', () => {
    it('reads its state and counts', () => {
      const body = { state: 'closed', [summary]: { total: 11, completed: 11 } };
      expect(parseEpic(body)).toEqual({ isClosed: true, total: 11, completed: 11 });
    });
  });
  describe('when the answer is anything else', () => {
    it.each([
      null,
      { message: 'Not Found' },
      { state: 'open' },
      { state: 'open', [summary]: { total: 2 } },
      { state: 'open', [summary]: { total: 2, completed: 3 } },
    ])('throws for %j', (body) => {
      expect(() => parseEpic(body)).toThrow('not an issue');
    });
  });
});
