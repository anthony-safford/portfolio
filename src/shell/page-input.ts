/**
 * Listens to the page and passes pointers and arrow keys on to the shell.
 *
 * @remarks
 * Presses are heard on the stage and keys on the window, so a sheet's own
 * listeners hear them first and can keep one by preventing its default.
 *
 * @packageDocumentation
 */
import { directions, type Direction } from '../core/map.ts';
import type { Point, StageSize } from './gestures.ts';
import { createPointerInput, type InputTarget } from './pointer-input.ts';
import { wouldScroll } from './scrolling.ts';

/** What input needs from the page. */
export interface PageInputOptions {
  readonly shell: InputTarget;
  /** The box that holds the sheets and the edge labels. */
  readonly stage: HTMLElement;
  /** The edge whose label an element belongs to, if any. */
  readonly labelAt: (element: Element) => Direction | undefined;
}

const textFields = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';
const controls = `${textFields}, a[href], area[href], button, label, summary, [role="button"], [role="link"]`;

const arrows = new Map<string, Direction>([
  ['ArrowUp', 'north'],
  ['ArrowRight', 'east'],
  ['ArrowDown', 'south'],
  ['ArrowLeft', 'west'],
]);

/** Starts listening, and returns the way to stop. */
export function bindPageInput({ shell, stage, labelAt }: PageInputOptions): () => void {
  const input = createPointerInput(shell);
  const listening = new AbortController();
  const { signal } = listening;

  const measure = (event: MouseEvent): { point: Point; size: StageSize } => {
    const box = stage.getBoundingClientRect();
    return { point: { x: event.clientX - box.left, y: event.clientY - box.top }, size: box };
  };

  // A label is the shell's, whatever else is true of the event.
  const whose = (event: Event): { label: Direction | undefined; isSheets: boolean } => {
    const element = event.target instanceof Element ? event.target : stage;
    const label = labelAt(element);
    const isSheets =
      label === undefined && (event.defaultPrevented || element.closest(controls) !== null);
    return { label, isSheets };
  };

  stage.addEventListener(
    'pointermove',
    (event) => {
      const { point, size } = measure(event);
      if (event.pointerType === 'mouse') input.hover(point, size);
      else if (event.isPrimary) input.move(point, size);
    },
    { signal },
  );
  stage.addEventListener(
    'pointerleave',
    (event) => {
      if (event.pointerType === 'mouse') input.endHover();
    },
    { signal },
  );
  stage.addEventListener(
    'pointerdown',
    (event) => {
      if (!event.isPrimary) {
        input.cancel();
        return;
      }
      const { point, size } = measure(event);
      const isMouse = event.pointerType === 'mouse';
      input.start({ point, time: event.timeStamp, isMouse, isSheets: whose(event).isSheets }, size);
    },
    { signal },
  );
  stage.addEventListener(
    'pointerup',
    (event) => {
      if (event.pointerType === 'mouse' || !event.isPrimary) return;
      const { point, size } = measure(event);
      const from = event.target instanceof Element ? event.target : stage;
      input.lift(point, event.timeStamp, size, (direction) => wouldScroll(from, direction));
    },
    { signal },
  );
  stage.addEventListener(
    'pointercancel',
    (event) => {
      if (event.pointerType !== 'mouse' && event.isPrimary) input.cancel();
    },
    { signal },
  );
  stage.addEventListener(
    'click',
    (event) => {
      const { point, size } = measure(event);
      // A click made by a key counts no presses of a button.
      input.click({ point, ...whose(event), isFromKeyboard: event.detail === 0 }, size);
    },
    { signal },
  );

  window.addEventListener(
    'keydown',
    (event) => {
      const direction = arrows.get(event.key);
      if (direction === undefined || event.defaultPrevented || event.repeat) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const focused = event.target instanceof Element ? event.target : document.documentElement;
      if (focused.closest(textFields) !== null || wouldScroll(focused, direction)) return;
      shell.press(direction);
    },
    { signal },
  );

  // The browser decides what a touch may do before any listener hears of it, so
  // this is set ahead: our gestures, unless the page has somewhere to scroll.
  const fitTouchAction = (): void => {
    const canPan = directions.some((direction) => wouldScroll(document.documentElement, direction));
    stage.style.touchAction = canPan ? 'auto' : 'pinch-zoom';
  };
  const resizes = new ResizeObserver(fitTouchAction);
  resizes.observe(document.documentElement);
  window.addEventListener('resize', fitTouchAction, { signal });
  window.visualViewport?.addEventListener('resize', fitTouchAction, { signal });
  fitTouchAction();

  return () => {
    resizes.disconnect();
    listening.abort();
  };
}
