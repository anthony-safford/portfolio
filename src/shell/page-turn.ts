/**
 * The leaf: the lift of a leaning sheet's edge, the turn, spin or fade that
 * carries travel, and the failed attempt at a dead end.
 *
 * @remarks
 * A sheet and what surrounds it must share a parent, which clips them and gives
 * them their depth.
 *
 * @packageDocumentation
 */
import type { Direction } from '../core/map.ts';
import type { AnimationRun, Bezier, Motion, MotionValues } from '../core/motion.ts';
import { blankPaper, leafShadow, noShadow } from './sheet-stage.ts';
import type { Performer } from './shell.ts';

/** The edge held up by a lean. */
interface Lift {
  readonly element: HTMLElement;
  readonly direction: Direction;
  readonly progress: number;
  /** The values as the lean began, which it keeps until it ends. */
  readonly values: MotionValues;
}

/** Where an animation goes, apart from its time and easing. */
type Path = Pick<AnimationRun, 'keyframes' | 'offsets'>;

// How dark the sheet beneath starts, from 0 to 1.
const shade = 0.38;
// How far a spinning sheet dims where there is no leaf to turn.
const dipOpacity = 0.6;
// The viewer's distance from the leaf, as a multiple of the stage's longer side.
const perspective = 2.4;
// Each step of the strain at a dead end: how far through it, from 0 to 1, and
// the lift there in degrees.
const strain = [
  [0, 0],
  [0.1, 16],
  [0.2, 0],
  [0.32, 44],
  [0.37, 39],
  [0.41, 45],
  [0.45, 39],
  [0.49, 43],
  [0.62, 0],
  [0.69, 10],
  [0.75, 0],
  [0.8, 4],
  [0.84, 0],
  [1, 0],
] as const;
// A step lifted further than this many degrees eases as a fall, the rest as a push.
const fallAboveDeg = 20;
// The head shake, in pixels to one side, with a degree of tilt for every eight.
const shake = [0, -10, 9, -6, 4, -2, 0];
// For the flash, which holds still, so any easing would do.
const steady: Bezier = [0, 0, 1, 1];

// Each edge swings about the opposite one.
const hinges: Readonly<Record<Direction, string>> = {
  north: '50% 100%',
  east: '0% 50%',
  south: '50% 0%',
  west: '100% 50%',
};

// Seen from over the edge that lifts. From the middle, perspective would swell
// that edge past the stage and no paper would show beneath it.
const viewpoints: Readonly<Record<Direction, string>> = {
  north: '50% 0%',
  east: '100% 50%',
  south: '50% 100%',
  west: '0% 50%',
};

const centre = '50% 50%';

// The red line shown inside the pressed edge. A stand-in until Design Tokens in
// Code brings the colour.
const flashLines: Readonly<Record<Direction, string>> = {
  north: 'inset 0 3px 0 #a8392b',
  east: 'inset -3px 0 0 #a8392b',
  south: 'inset 0 -3px 0 #a8392b',
  west: 'inset 3px 0 0 #a8392b',
};

function swing(direction: Direction, degrees: number): string {
  return {
    north: `rotateX(${String(-degrees)}deg)`,
    east: `rotateY(${String(-degrees)}deg)`,
    south: `rotateX(${String(degrees)}deg)`,
    west: `rotateY(${String(degrees)}deg)`,
  }[direction];
}

const liftedBy = ({ values, progress }: Lift): number => values.lean.liftDeg * progress;

// A spin turns about the centre line, so a sheet already lifted about a side
// edge is written as shifted there and back, and the shift eases away.
function spinPath(direction: Direction, lifted: number): Path {
  const end = direction === 'east' ? -1 : 1;
  const frame = (shift: number, degrees: number): string =>
    `translateX(${String(shift)}%) rotateY(${String(degrees)}deg) translateX(${String(-shift)}%)`;
  if (lifted === 0) return { keyframes: { transform: [frame(0, 0), frame(0, end * 360)] } };
  return {
    keyframes: {
      transform: [frame(end * 50, end * lifted), frame(0, end * 90), frame(0, end * 360)],
    },
    offsets: [0, 0.25, 1],
  };
}

// The leaf swings over from wherever the lean left it.
function turnPath(direction: Direction, lifted: number): Path {
  return {
    keyframes: {
      transform: [swing(direction, lifted), swing(direction, 90), swing(direction, 180)],
      // Landed past the hinge, its shadow would still fall on the stage.
      boxShadow: [leafShadow, leafShadow, noShadow],
    },
    offsets: [0, 0.5, 1],
  };
}

// Shows a layer between two points of the way round, with no fade at either.
function showBetween(from: number, to: number): Path {
  return { keyframes: { opacity: [0, 0, 1, 1, 0, 0] }, offsets: [0, from, from, to, to, 1] };
}

function setViewpoint(parent: HTMLElement, viewpoint: string): void {
  const longer = Math.max(parent.clientWidth, parent.clientHeight);
  parent.style.perspective = `${String(perspective * longer)}px`;
  parent.style.perspectiveOrigin = viewpoint;
}

// A layer added beside the sheets, and takes away again.
function createLayer(sheet: HTMLElement, styles: Partial<CSSStyleDeclaration>): HTMLElement {
  const layer = sheet.ownerDocument.createElement('div');
  Object.assign(layer.style, { position: 'absolute', inset: '0', pointerEvents: 'none' }, styles);
  sheet.parentElement?.append(layer);
  return layer;
}

/** The styles a turn changes on the sheets, and puts back. */
type TurnStyles = Partial<Pick<CSSStyleDeclaration, 'transformOrigin' | 'visibility' | 'zIndex'>>;

// Sets styles, and returns the way to put back what was there.
function restyle(element: HTMLElement, styles: TurnStyles): () => void {
  const before = Object.fromEntries(
    Object.keys(styles).map((name) => [name, element.style[name as keyof TurnStyles]]),
  );
  Object.assign(element.style, styles);
  return () => {
    Object.assign(element.style, before);
  };
}

/** Starts a performer that takes the values as each lean, turn and refusal begins. */
export function createPageTurn(motion: Motion): Performer {
  let lifted: Lift | undefined;
  let falling: (() => void) | undefined;

  const hold = (lift: Lift): void => {
    const { element, direction } = lift;
    if (element.parentElement !== null) {
      setViewpoint(element.parentElement, viewpoints[direction]);
    }
    element.style.transformOrigin = hinges[direction];
    const degrees = liftedBy(lift);
    element.style.transform = degrees === 0 ? '' : swing(direction, degrees);
  };

  const stopFalling = (): void => {
    falling?.();
    falling = undefined;
  };

  return {
    lift({ element, direction, progress }) {
      const values = lifted?.element === element ? lifted.values : motion.values;
      const next: Lift = { element, direction, progress, values };
      stopFalling();
      // Where nothing lifts, nothing is written.
      if (values.lean.liftDeg === 0) {
        lifted = next;
        return;
      }
      // A hover that ends reports no progress and lets go in the same breath.
      // Flattening only afterwards lets the edge fall from where it was seen.
      if (progress === 0 && lifted?.element === element) {
        const held = lifted;
        queueMicrotask(() => {
          if (lifted !== held) return;
          lifted = next;
          hold(next);
        });
        return;
      }
      lifted = next;
      hold(next);
    },

    lower(element) {
      if (lifted?.element !== element) return;
      const { direction, values } = lifted;
      const degrees = liftedBy(lifted);
      lifted = undefined;
      element.style.transform = '';
      if (degrees === 0) return;
      falling = motion.animate(element, {
        keyframes: { transform: [swing(direction, degrees), swing(direction, 0)] },
        durationMs: values.lean.releaseMs,
        easing: values.lean.releaseEasing,
      });
    },

    turn({ direction, leaving, arriving }, done) {
      const { values } = motion;
      const isSpin = leaving === arriving;
      const liftedDegrees =
        lifted?.element === leaving && lifted.direction === direction ? liftedBy(lifted) : 0;
      lifted = undefined;
      stopFalling();
      leaving.style.transform = '';

      const parent = leaving.parentElement;
      const cancels: (() => void)[] = [];
      const undo: (() => void)[] = [];
      const clear = (): void => {
        for (const cancel of cancels) cancel();
        for (const restore of undo) restore();
      };
      const land = (): void => {
        clear();
        done();
      };

      if (!isSpin) undo.push(restyle(arriving, { visibility: 'visible', zIndex: '0' }));

      if (values.turn.durationMs === 0) {
        undo.push(restyle(leaving, { zIndex: '2' }));
        const { fadeMs, easing } = values.travel;
        const opacity = isSpin ? [1, dipOpacity, 1] : [1, 0];
        cancels.push(
          motion.animate(leaving, { keyframes: { opacity }, durationMs: fadeMs, easing }, land),
        );
        return clear;
      }

      const { durationMs, easing, shadeEasing } = values.turn;
      const timing = { durationMs, easing };
      const transformOrigin = isSpin ? centre : hinges[direction];
      const path = isSpin ? spinPath(direction, liftedDegrees) : turnPath(direction, liftedDegrees);

      const shadow = createLayer(leaving, { zIndex: '1', background: '#000', opacity: '0' });
      // The reverse of the leaf: it lies over the leaf, moves as it does, and
      // shows while the leaf faces away. Timed by hand, since not every engine
      // hides a face that has turned away.
      const reverse = createLayer(leaving, {
        zIndex: '3',
        background: blankPaper,
        boxShadow: leafShadow,
        opacity: '0',
        transformOrigin,
      });
      undo.push(
        () => {
          shadow.remove();
          reverse.remove();
        },
        restyle(leaving, { zIndex: '2', transformOrigin }),
      );

      if (parent !== null) {
        setViewpoint(parent, isSpin ? centre : viewpoints[direction]);
        // A lifted sheet was seen from its edge, so the view slides to the middle.
        if (isSpin && liftedDegrees !== 0) {
          cancels.push(
            motion.animate(parent, {
              keyframes: { perspectiveOrigin: [viewpoints[direction], centre, centre] },
              offsets: [0, 0.25, 1],
              ...timing,
            }),
          );
        }
      }

      const showing = isSpin ? showBetween(0.25, 0.75) : showBetween(0.5, 1);
      cancels.push(
        motion.animate(leaving, { ...path, ...timing }, land),
        motion.animate(reverse, { ...path, ...timing }),
        motion.animate(reverse, { ...showing, ...timing }),
        motion.animate(shadow, {
          keyframes: { opacity: [shade, 0] },
          durationMs,
          easing: shadeEasing,
        }),
      );
      return clear;
    },

    refuse({ direction, element }, done) {
      const { refuse } = motion.values;
      // A lean toward another edge may still be falling back.
      lifted = undefined;
      stopFalling();
      element.style.transform = '';

      if (refuse.strainMs === 0) {
        const line = createLayer(element, { zIndex: '1', boxShadow: flashLines[direction] });
        line.dataset['flash'] = direction;
        const cancel = motion.animate(
          line,
          { keyframes: { opacity: [1, 1] }, durationMs: refuse.flashMs, easing: steady },
          () => {
            line.remove();
            done();
          },
        );
        return () => {
          cancel();
          line.remove();
        };
      }

      if (element.parentElement !== null) {
        setViewpoint(element.parentElement, viewpoints[direction]);
      }
      // The sheet strains up toward the pressed edge a few times and gives up,
      // then shakes its head about its centre.
      const restore = restyle(element, { transformOrigin: hinges[direction] });
      const shakeHead = (): void => {
        element.style.transformOrigin = centre;
        cancel = motion.animate(
          element,
          {
            keyframes: {
              transform: shake.map(
                (pixels) => `translateX(${String(pixels)}px) rotate(${String(pixels / 8)}deg)`,
              ),
            },
            durationMs: refuse.shakeMs,
            easing: refuse.shakeEasing,
          },
          () => {
            restore();
            done();
          },
        );
      };
      let cancel = motion.animate(
        element,
        {
          keyframes: { transform: strain.map(([, degrees]) => swing(direction, degrees)) },
          offsets: strain.map(([offset]) => offset),
          durationMs: refuse.strainMs,
          easing: strain
            .slice(0, -1)
            .map(([, degrees]) => (degrees > fallAboveDeg ? refuse.fallEasing : refuse.pushEasing)),
        },
        shakeHead,
      );
      return () => {
        cancel();
        restore();
      };
    },
  };
}
