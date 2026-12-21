import { describe, expect, it } from 'vitest';
import { judge, parseDefects, parseEnforcedAreas, parseItems } from './report.ts';

const xml = `<specdocument>
  <specobjects doctype="feat"><specobject><id>a</id><version>1</version><sourcefile>/r/docs/INTENTION.md</sourcefile></specobject></specobjects>
  <specobjects doctype="req">
    <specobject><id>b</id><version>1</version><sourcefile>/r/src/core/SPEC.md</sourcefile>
      <providescoverage><provcov><linksto>feat:a</linksto></provcov></providescoverage></specobject>
    <specobject><id>c</id><version>1</version><sourcefile>/r/src/shell/SPEC.md</sourcefile></specobject>
  </specobjects>
</specdocument>`;

const report = `not ok [ in:  0 /  0   | out:  1 /  2 X ] req~b~1 (-utest)

  Beta.

  [covers           ] -> feat~a~1
  [orphaned         ] -> feat~ghost~1

not ok [ in:  0 /  0   | out:  0 /  0   ] req~c~1 (-itest)

  Gamma.

not ok (transitive) [ in:  1 /  1 X | out:  0 /  0   ] feat~a~1 (req)

  Alpha.
`;

describe('parseItems', () => {
  describe('when the XML holds a feature and two requirements', () => {
    it('lists each with its kind, file and covers count', () => {
      expect(parseItems(xml)).toEqual([
        { id: 'feat~a~1', kind: 'feat', file: '/r/docs/INTENTION.md', coversCount: 0 },
        { id: 'req~b~1', kind: 'req', file: '/r/src/core/SPEC.md', coversCount: 1 },
        { id: 'req~c~1', kind: 'req', file: '/r/src/shell/SPEC.md', coversCount: 0 },
      ]);
    });
  });
});

describe('parseDefects', () => {
  describe('when the report has direct and transitive defects', () => {
    it('keeps only the direct ones, with their missing proofs and bad links', () => {
      const defects = parseDefects(report);
      expect(defects.map((defect) => defect.id)).toEqual(['req~b~1', 'req~c~1']);
      expect(defects[0]?.missingProofs).toEqual(['-utest']);
      expect(defects[0]?.badLinks).toEqual(['orphaned feat~ghost~1']);
    });
  });
});

describe('judge', () => {
  const items = parseItems(xml);
  const defects = parseDefects(report);

  describe('when no area is enforced', () => {
    it('fails only on structure: the dangling link and the item that covers nothing', () => {
      const verdict = judge(items, defects, [], '/r');
      expect(verdict.structural).toEqual([
        'req~c~1 covers nothing, so it traces to no Intention item',
        'req~b~1: orphaned feat~ghost~1',
      ]);
      expect(verdict.unproven).toEqual([]);
      expect(verdict.pending).toBe(2);
    });
  });

  describe('when the core area is enforced', () => {
    it('also fails on the core criterion without a proof', () => {
      const verdict = judge(items, defects, ['src/core'], '/r');
      expect(verdict.unproven).toEqual(['req~b~1 has no utest proof']);
      expect(verdict.pending).toBe(1);
    });
  });
});

describe('parseEnforcedAreas', () => {
  describe('when the file has comments and blank lines', () => {
    it('returns only the paths', () => {
      expect(parseEnforcedAreas('# note\n\nsrc/core\n  src/data \n')).toEqual([
        'src/core',
        'src/data',
      ]);
    });
  });
});
