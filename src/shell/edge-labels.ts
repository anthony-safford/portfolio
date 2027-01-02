/**
 * The labels on the stage's edges: a plain button on each, so it can be clicked,
 * tapped and reached by keyboard.
 *
 * @remarks
 * Their look is in the style sheet beside this file.
 *
 * @packageDocumentation
 */
import './edge-labels.css';
import { directions, type Direction } from '../core/map.ts';
import { labelName, labelText } from './label-words.ts';
import type { ShownEdges } from './shell.ts';

/** The four labels of the stage. */
export interface EdgeLabels {
  /** Shows a label for each edge given, and hides the rest. */
  show: (edges: ShownEdges) => void;
  /** Inverts the label of the edge leaned toward, or none. */
  highlight: (direction: Direction | undefined) => void;
  /** The edge whose label an element belongs to, if any. */
  labelAt: (element: Element) => Direction | undefined;
}

/**
 * Puts the labels first in the stage, ahead of the sheets so they take focus
 * first, and lets the stage take focus from a label that is hidden.
 */
export function createEdgeLabels(stage: HTMLElement): EdgeLabels {
  const page = stage.ownerDocument;
  stage.tabIndex = -1;
  stage.style.outline = 'none';

  const holder = page.createElement('div');
  holder.className = 'edge-labels';
  const buttons = directions.map((direction) => {
    const button = page.createElement('button');
    button.type = 'button';
    button.hidden = true;
    button.dataset['edge'] = direction;
    holder.append(button);
    return { direction, button };
  });
  stage.prepend(holder);

  return {
    show(edges) {
      for (const { direction, button } of buttons) {
        const edge = edges[direction];
        if (edge === undefined) {
          // Asked before hiding, which would drop the focus to the page.
          if (page.activeElement === button) stage.focus({ preventScroll: true });
          button.hidden = true;
        } else {
          button.textContent = labelText(edge);
          button.setAttribute('aria-label', labelName(direction, edge));
          button.toggleAttribute('data-claimed', edge.kind === 'claimed');
          button.hidden = false;
        }
      }
    },

    highlight(leaned) {
      for (const { direction, button } of buttons) {
        button.toggleAttribute('data-leaned', direction === leaned);
      }
    },

    labelAt: (element) => buttons.find(({ button }) => button.contains(element))?.direction,
  };
}
