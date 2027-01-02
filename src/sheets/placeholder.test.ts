import { describe, expect, it } from 'vitest';
import { portfolioMap } from '../core/map.ts';
import type { Motion } from '../core/motion.ts';
import { createPlaceholder, placeholderMarkup } from './placeholder.ts';
import { sheetRegistry } from './registry.ts';

// Just enough of an element to draw into.
function createElement(held: string[] = []) {
  const drawn = [...held];
  const element = {
    querySelector: () => (drawn.length === 0 ? null : { remove: () => drawn.splice(0, 1) }),
    insertAdjacentHTML: (_position: string, markup: string) => drawn.push(markup),
  } as unknown as HTMLElement;
  return { element, drawn };
}

// A placeholder moves nothing.
const motion = {} as Motion;

const names = [
  ['crossroads', 'Crossroads'],
  ['workshop', 'Workshop'],
  ['guild-hall', 'Guild Hall'],
  ['exhibition', 'Exhibition'],
  ['drawing-room', 'Drawing Room'],
  ['pumping-station', 'Pumping Station'],
] as const;

describe('a placeholder sheet', () => {
  // [utest->req~placeholder-contract~1]
  it.each(names)('draws %s as "%s" and reports ready', async (sheet, name) => {
    const { element, drawn } = createElement();
    const mounted = createPlaceholder(sheet).mount(element, motion);
    await expect(mounted.ready).resolves.toBeUndefined();
    expect(drawn).toHaveLength(1);
    expect(drawn[0]).toContain(`>${name}</h1>`);
  });

  // [utest->req~placeholder-contract~1]
  it('gives back what it drew', () => {
    const { element, drawn } = createElement();
    createPlaceholder('workshop').mount(element, motion).unmount();
    expect(drawn).toEqual([]);
  });

  // [utest->req~placeholder-contract~1]
  it('uses what the page already holds, drawing nothing twice', () => {
    const markup = placeholderMarkup('workshop');
    const { element, drawn } = createElement([markup]);
    const mounted = createPlaceholder('workshop').mount(element, motion);
    expect(drawn).toEqual([markup]);
    mounted.unmount();
    expect(drawn).toEqual([]);
  });

  // [utest->req~placeholder-contract~1]
  it('stands in for every sheet on the map through the registry', async () => {
    for (const { id } of portfolioMap.sheets) {
      const sheetModule = await sheetRegistry[id]?.();
      const { element, drawn } = createElement();
      sheetModule?.mount(element, motion);
      expect(drawn).toEqual([placeholderMarkup(id)]);
    }
  });

  it('has no name for a sheet that is not there', () => {
    expect(() => placeholderMarkup('attic')).toThrow('attic');
  });
});
