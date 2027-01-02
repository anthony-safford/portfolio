/**
 * The one frame loop that drives every per-frame update on the site.
 *
 * @packageDocumentation
 */

/** Where frames come from: the browser in the page, a hand-wound one in tests. */
export interface FrameSource {
  /** Asks for one frame, and hands its time in milliseconds to `frame`. */
  readonly request: (frame: (time: number) => void) => number;
  /** Takes back a request that has not been answered. */
  readonly cancel: (handle: number) => void;
}

/** Hears each frame, with the milliseconds since the one before. */
export type Tick = (elapsedMs: number) => void;

/** Adds a subscriber, and returns the way to leave. */
export type Join = (tick: Tick) => () => void;

// A longer gap is a hidden tab, and would fling every moving part to its end.
const longestGapMs = 100;

/** Makes a ticker, which asks for frames only while someone is subscribed. */
export function createTicker(frames: FrameSource, reportFailure: (error: unknown) => void): Join {
  // Each join is its own entry, so one function can join twice.
  const subscribers = new Set<{ readonly tick: Tick }>();
  let pending: number | undefined;
  let previous: number | undefined;

  const schedule = (): void => {
    pending ??= frames.request(run);
  };

  function run(time: number): void {
    pending = undefined;
    const elapsed = previous === undefined ? 0 : Math.min(time - previous, longestGapMs);
    previous = time;
    // Taken first, so a subscriber that joins now waits for the next frame.
    for (const subscriber of [...subscribers]) {
      if (!subscribers.has(subscriber)) continue;
      try {
        subscriber.tick(elapsed);
      } catch (error) {
        reportFailure(error);
      }
    }
    if (subscribers.size > 0) schedule();
  }

  return (tick) => {
    const subscriber = { tick };
    subscribers.add(subscriber);
    schedule();
    return () => {
      if (!subscribers.delete(subscriber) || subscribers.size > 0) return;
      if (pending !== undefined) frames.cancel(pending);
      pending = undefined;
      previous = undefined;
    };
  };
}
