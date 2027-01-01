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
import { blankPaper, leafShadow, noShadow } from './sheet-stage.ts';
import type { Performer } from './shell.ts';
import { turnMotion } from './turn-motion.ts';

/** The edge held up by a lean. */
interface Lift {
  readonly element: HTMLElement;
  readonly direction: Direction;
  readonly progress: number;
  /** Whether reduced motion was asked for when the lean began. */
  readonly isStill: boolean;
}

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

// The red line shown inside the pressed edge. A stand-in until the motion tokens
// bring the stage's accent.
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

// A spin turns about the centre line, so a sheet already lifted about a side
// edge is written as shifted there and back, and the shift eases away.
function spinFrames(direction: Direction, lifted: number): Keyframe[] {
  const end = direction === 'east' ? -1 : 1;
  const frame = (shift: number, degrees: number): string =>
    `translateX(${String(shift)}%) rotateY(${String(degrees)}deg) translateX(${String(-shift)}%)`;
  if (lifted === 0) return [{ transform: frame(0, 0) }, { transform: frame(0, end * 360) }];
  return [
    { transform: frame(end * 50, end * lifted) },
    { transform: frame(0, end * 90), offset: 0.25 },
    { transform: frame(0, end * 360) },
  ];
}

// Shows a layer between two points of the way round, with no fade at either.
function showBetween(from: number, to: number): Keyframe[] {
  return [
    { opacity: 0, offset: 0 },
    { opacity: 0, offset: from },
    { opacity: 1, offset: from },
    { opacity: 1, offset: to },
    { opacity: 0, offset: to },
    { opacity: 0, offset: 1 },
  ];
}

function setViewpoint(parent: HTMLElement, viewpoint: string): void {
  const longer = Math.max(parent.clientWidth, parent.clientHeight);
  parent.style.perspective = `${String(turnMotion.perspective * longer)}px`;
  parent.style.perspectiveOrigin = viewpoint;
}

// The sheet strains up toward the pressed edge a few times and gives up.
function strainFrames(direction: Direction): Keyframe[] {
  const { strain, fallAboveDeg, fallEasing, pushEasing } = turnMotion.refuse;
  const transformOrigin = hinges[direction];
  return strain.map(([offset, degrees]) => ({
    offset,
    transform: swing(direction, degrees),
    transformOrigin,
    easing: degrees > fallAboveDeg ? fallEasing : pushEasing,
  }));
}

// Then shakes its head.
function shakeFrames(): Keyframe[] {
  return turnMotion.refuse.shake.map((pixels) => ({
    transform: `translateX(${String(pixels)}px) rotate(${String(pixels / 8)}deg)`,
    transformOrigin: centre,
  }));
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

// Reports once when an animation has run its course, clearing up first, and
// returns the way to clear up without reporting.
function report(last: Animation, clear: () => void, done: () => void): () => void {
  let isCancelled = false;
  void last.finished.then(
    () => {
      if (isCancelled) return;
      clear();
      done();
    },
    () => {
      // Cancelling rejects this, and a move cut short has nothing to report.
    },
  );
  return () => {
    isCancelled = true;
    clear();
  };
}

/** Starts a performer that asks about reduced motion as each lean, turn and refusal begins. */
export function createPageTurn(isReducedMotion: () => boolean): Performer {
  let lifted: Lift | undefined;
  let falling: Animation | undefined;

  const hold = ({ element, direction, progress }: Lift): void => {
    if (element.parentElement !== null) {
      setViewpoint(element.parentElement, viewpoints[direction]);
    }
    element.style.transformOrigin = hinges[direction];
    element.style.transform =
      progress === 0 ? '' : swing(direction, turnMotion.lean.liftDeg * progress);
  };

  return {
    lift({ element, direction, progress }) {
      const isStill = lifted?.element === element ? lifted.isStill : isReducedMotion();
      const next: Lift = { element, direction, progress, isStill };
      falling?.cancel();
      falling = undefined;
      if (isStill) {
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
      const { direction, progress, isStill } = lifted;
      lifted = undefined;
      element.style.transform = '';
      if (isStill || progress === 0) return;
      const transformOrigin = hinges[direction];
      falling = element.animate(
        [
          {
            transform: swing(direction, turnMotion.lean.liftDeg * progress),
            transformOrigin,
          },
          { transform: swing(direction, 0), transformOrigin },
        ],
        { duration: turnMotion.lean.releaseMs, easing: turnMotion.lean.releaseEasing },
      );
    },

    turn({ direction, leaving, arriving }, done) {
      const isSpin = leaving === arriving;
      const liftedDegrees =
        lifted?.element === leaving && lifted.direction === direction && !lifted.isStill
          ? turnMotion.lean.liftDeg * lifted.progress
          : 0;
      lifted = undefined;
      falling?.cancel();
      falling = undefined;
      leaving.style.transform = '';

      const parent = leaving.parentElement;
      const animations: Animation[] = [];
      const undo: (() => void)[] = [];
      let leaf: Animation;

      if (!isSpin) undo.push(restyle(arriving, { visibility: 'visible', zIndex: '0' }));

      if (isReducedMotion()) {
        undo.push(restyle(leaving, { zIndex: '2' }));
        const opacities = isSpin ? [1, turnMotion.spin.dipOpacity, 1] : [1, 0];
        leaf = leaving.animate(
          opacities.map((opacity) => ({ opacity })),
          {
            duration: turnMotion.travel.fadeMs,
            easing: turnMotion.travel.easing,
            fill: 'forwards',
          },
        );
      } else {
        const { durationMs, easing, shade, shadeEasing } = turnMotion.turn;
        const timing: KeyframeAnimationOptions = { duration: durationMs, easing, fill: 'forwards' };
        const transformOrigin = isSpin ? centre : hinges[direction];
        const frames = isSpin
          ? spinFrames(direction, liftedDegrees)
          : [
              { transform: swing(direction, liftedDegrees), boxShadow: leafShadow },
              { transform: swing(direction, 90), boxShadow: leafShadow, offset: 0.5 },
              // Landed past the hinge, its shadow would still fall on the stage.
              { transform: swing(direction, 180), boxShadow: noShadow },
            ];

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
            animations.push(
              parent.animate(
                [
                  { perspectiveOrigin: viewpoints[direction] },
                  { perspectiveOrigin: centre, offset: 0.25 },
                  { perspectiveOrigin: centre },
                ],
                timing,
              ),
            );
          }
        }

        leaf = leaving.animate(frames, timing);
        animations.push(
          reverse.animate(frames, timing),
          reverse.animate(isSpin ? showBetween(0.25, 0.75) : showBetween(0.5, 1), timing),
          shadow.animate([{ opacity: shade }, { opacity: 0 }], {
            ...timing,
            easing: shadeEasing,
          }),
        );
      }
      animations.push(leaf);

      return report(
        leaf,
        () => {
          for (const animation of animations) animation.cancel();
          for (const restore of undo) restore();
        },
        done,
      );
    },

    refuse({ direction, element }, done) {
      // A lean toward another edge may still be falling back.
      lifted = undefined;
      falling?.cancel();
      falling = undefined;
      element.style.transform = '';

      if (isReducedMotion()) {
        const line = createLayer(element, { zIndex: '1', boxShadow: flashLines[direction] });
        line.dataset['flash'] = direction;
        const flash = line.animate([{ opacity: 1 }, { opacity: 1 }], {
          duration: turnMotion.refuse.flashMs,
        });
        return report(
          flash,
          () => {
            flash.cancel();
            line.remove();
          },
          done,
        );
      }

      if (element.parentElement !== null) {
        setViewpoint(element.parentElement, viewpoints[direction]);
      }
      const { strainMs, shakeMs, shakeEasing } = turnMotion.refuse;
      const strain = element.animate(strainFrames(direction), { duration: strainMs });
      const shake = element.animate(shakeFrames(), {
        delay: strainMs,
        duration: shakeMs,
        easing: shakeEasing,
      });
      return report(
        shake,
        () => {
          strain.cancel();
          shake.cancel();
        },
        done,
      );
    },
  };
}
