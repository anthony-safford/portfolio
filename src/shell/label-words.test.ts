import { describe, expect, it } from 'vitest';
import { portfolioMap } from '../core/map.ts';
import { labelName, labelText } from './label-words.ts';

describe('the words on a label', () => {
  // [utest->req~label-words~1]
  // [utest->req~label-parentheses~2]
  it.each([
    ['workshop', '(WORK)'],
    ['guild-hall', '(CONSULT)'],
    ['exhibition', '(PROJECTS)'],
    ['drawing-room', '(CONTACT)'],
    ['pumping-station', '(SITE)'],
    ['crossroads', '(CROSSROADS)'],
  ])('name %s as %s', (destination, text) => {
    expect(labelText({ kind: 'turn', destination })).toBe(text);
  });

  // [utest->req~label-words~1]
  it('are written for every sheet on the map', () => {
    for (const { id } of portfolioMap.sheets) {
      expect(() => labelText({ kind: 'turn', destination: id })).not.toThrow();
    }
  });

  // [utest->req~label-parentheses~2]
  it('put a claimed edge’s bare words in parentheses', () => {
    expect(labelText({ kind: 'claimed', words: 'NO. 3' })).toBe('(NO. 3)');
  });

  it('are refused for a sheet with none written', () => {
    expect(() => labelText({ kind: 'turn', destination: 'attic' })).toThrow('attic');
  });

  it('are followed by the edge in the label’s name', () => {
    expect(labelName('east', { kind: 'turn', destination: 'workshop' })).toBe('(WORK), east edge');
  });
});
