/**
 * A plain button on each edge that has a label, so it can be clicked, tapped
 * and reached by keyboard.
 *
 * @remarks
 * Only bare controls: the words, parentheses and look of a label belong to Edge
 * Labels.
 *
 * @packageDocumentation
 */
import { directions, type Direction } from '../core/map.ts';
import type { ShownEdges } from './shell.ts';

/** The four buttons of the stage. */
export interface EdgeButtons {
  /** Shows a button for each edge given, and hides the rest. */
  show: (edges: ShownEdges) => void;
  /** The edge whose button an element belongs to, if any. */
  labelAt: (element: Element) => Direction | undefined;
}

const places: Readonly<Record<Direction, Partial<CSSStyleDeclaration>>> = {
  north: { top: '0', left: '50%', translate: '-50% 0' },
  east: { right: '0', top: '50%', translate: '0 -50%' },
  south: { bottom: '0', left: '50%', translate: '-50% 0' },
  west: { left: '0', top: '50%', translate: '0 -50%' },
};

/** Puts the buttons in the stage, ahead of the sheets so they take focus first. */
export function createEdgeButtons(stage: HTMLElement): EdgeButtons {
  const buttons = directions.map((direction) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.hidden = true;
    // Above the sheets, whose boxes are added after it.
    Object.assign(button.style, { position: 'absolute', zIndex: '1' }, places[direction]);
    stage.append(button);
    return { direction, button };
  });

  return {
    show(edges) {
      for (const { direction, button } of buttons) {
        const edge = edges[direction];
        button.hidden = edge === undefined;
        button.textContent = edge?.kind === 'claimed' ? edge.words : direction;
      }
    },

    labelAt: (element) => buttons.find(({ button }) => button.contains(element))?.direction,
  };
}
