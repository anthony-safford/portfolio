/**
 * Asks whether an arrow key or a swipe would scroll, since scrolling comes
 * before turning.
 *
 * @packageDocumentation
 */
import type { Direction } from '../core/map.ts';

function hasRoom(element: Element, direction: Direction): boolean {
  const isVertical = direction === 'north' || direction === 'south';
  const isBackward = direction === 'north' || direction === 'west';
  const start = isVertical ? element.scrollTop : element.scrollLeft;
  const shown = isVertical ? element.clientHeight : element.clientWidth;
  const total = isVertical ? element.scrollHeight : element.scrollWidth;
  // A pixel of slack, because zoomed sizes round.
  return isBackward ? start > 0 : start + shown < total - 1;
}

function overflowOf(element: Element, direction: Direction): string {
  const style = getComputedStyle(element);
  return direction === 'north' || direction === 'south' ? style.overflowY : style.overflowX;
}

function canScroll(element: Element, direction: Direction): boolean {
  if (!hasRoom(element, direction)) return false;
  const overflow = overflowOf(element, direction);
  if (element !== document.documentElement) return overflow === 'auto' || overflow === 'scroll';
  // The page scrolls unless told not to, by its root or else by its body.
  const pageOverflow = overflow === 'visible' ? overflowOf(document.body, direction) : overflow;
  return pageOverflow !== 'hidden' && pageOverflow !== 'clip';
}

// A visitor who has pinched to zoom pans the view, not the page.
function canPanZoomedView(direction: Direction): boolean {
  const view = window.visualViewport;
  if (view === null || view.scale <= 1) return false;
  const { clientWidth, clientHeight } = document.documentElement;
  return {
    north: view.offsetTop > 0,
    east: view.offsetLeft + view.width < clientWidth - 1,
    south: view.offsetTop + view.height < clientHeight - 1,
    west: view.offsetLeft > 0,
  }[direction];
}

/** Whether moving toward an edge from an element would scroll something. */
export function wouldScroll(from: Element, direction: Direction): boolean {
  for (let element: Element | null = from; element !== null; element = element.parentElement) {
    if (canScroll(element, direction)) return true;
  }
  return canPanZoomedView(direction);
}
