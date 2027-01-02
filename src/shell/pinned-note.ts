/**
 * The pinned note: a scrap of aged paper beside the edge that was pressed, which
 * stays a few seconds and fades.
 *
 * @remarks
 * Deliberately plain, with its colours written out, until the shared pieces give
 * the note its proper look. Sizes are in stage units, so it scales with the
 * stage.
 *
 * @packageDocumentation
 */
import type { Direction } from '../core/map.ts';
import type { AnimationRun, Motion, MotionValues } from '../core/motion.ts';
import type { Notes } from './shell.ts';

// The visible stage is this many units wide.
const stageUnitsWide = 1509.43;

// When the note is fully in, and when it starts to leave, as parts of its life.
const inBy = 0.06;
const outFrom = 0.9;

function units(count: number): string {
  return `${((count * 100) / stageUnitsWide).toFixed(3)}cqw`;
}

const places: Readonly<Record<Direction, Partial<CSSStyleDeclaration>>> = {
  north: { top: '16%', left: '50%', translate: '-50% 0', rotate: '-3deg' },
  east: { right: '14%', top: '50%', translate: '0 -50%', rotate: '3deg' },
  south: { bottom: '16%', left: '50%', translate: '-50% 0', rotate: '2.5deg' },
  west: { left: '14%', top: '50%', translate: '0 -50%', rotate: '-2deg' },
};

const tornEdge =
  'polygon(0 2%,8% 0,22% 1.5%,40% 0,61% 1%,79% 0,100% 1.5%,99% 22%,100% 48%,98.5% 75%,100% 99%,82% 98%,60% 100%,41% 98.5%,20% 100%,0 98%,1.5% 70%,0 45%,1% 20%)';

// The paper and the pin sit side by side, because the torn edge would clip both
// the pin and the shadow around the paper.
function createCard(page: Document, edge: Direction, words: string): HTMLElement {
  const card = page.createElement('div');
  Object.assign(
    card.style,
    {
      position: 'absolute',
      boxSizing: 'border-box',
      width: `min(${units(300)}, 70%)`,
      boxShadow: `0 ${units(14)} ${units(26)} ${units(-14)} rgb(0 0 0 / 75%)`,
    },
    places[edge],
  );

  const paper = page.createElement('div');
  paper.textContent = words;
  Object.assign(paper.style, {
    padding: `${units(22)} ${units(20)} ${units(18)}`,
    background: 'linear-gradient(170deg, #f6ecd2, #ead9b2)',
    color: '#3a2816',
    font: `italic ${units(18)}/1.35 var(--font-im-fell-english)`,
    boxShadow: `inset 0 0 ${units(30)} rgb(120 80 30 / 18%)`,
    clipPath: tornEdge,
  });

  const pin = page.createElement('div');
  pin.setAttribute('aria-hidden', 'true');
  Object.assign(pin.style, {
    position: 'absolute',
    top: units(4),
    left: '50%',
    translate: '-50% 0',
    width: units(12),
    height: units(12),
    borderRadius: '50%',
    background: 'radial-gradient(circle at 35% 30%, #f7e2a1, #b08a3c 55%, #6b5020)',
  });

  card.append(paper, pin);
  return card;
}

// Where the values leave it at rest, it fades where it lies, with no transform.
function lifeRun(note: MotionValues['note']): AnimationRun {
  const { lifeMs, easing, enterRiseUnits, enterScale, exitDropUnits } = note;
  const isDrifting = enterRiseUnits !== 0 || enterScale !== 1 || exitDropUnits !== 0;
  const transform = [
    `translateY(${units(-enterRiseUnits)}) scale(${String(enterScale)})`,
    'none',
    'none',
    `translateY(${units(exitDropUnits)})`,
  ];
  return {
    keyframes: { opacity: [0, 1, 1, 0], ...(isDrifting ? { transform } : {}) },
    offsets: [0, inBy, outFrom, 1],
    durationMs: lifeMs,
    // Each step eases on its own, so the marks stay where they are.
    easing: [easing, easing, easing],
  };
}

/** Puts the place for the note in the stage, and takes the values at each pin. */
export function createPinnedNote(stage: HTMLElement, motion: Motion): Notes {
  const page = stage.ownerDocument;
  // Always in the page, so that a screen reader hears what is put into it.
  const holder = page.createElement('div');
  holder.setAttribute('role', 'status');
  Object.assign(holder.style, {
    position: 'absolute',
    inset: '0',
    zIndex: '1',
    overflow: 'hidden',
    pointerEvents: 'none',
    containerType: 'inline-size',
  });
  stage.append(holder);

  let shown: { readonly card: HTMLElement; readonly cancel: () => void } | undefined;
  const clear = (): void => {
    shown?.cancel();
    shown?.card.remove();
    shown = undefined;
  };

  return {
    clear,

    pin({ edge, words }) {
      clear();
      const card = createCard(page, edge, words);
      holder.append(card);
      const cancel = motion.animate(card, lifeRun(motion.values.note), () => {
        card.remove();
      });
      shown = { card, cancel };
    },
  };
}
