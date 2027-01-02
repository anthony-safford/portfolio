/**
 * Puts work off until the browser has nothing better to do.
 *
 * @packageDocumentation
 */

/** Runs a task in idle time, or soon after where a browser cannot tell. */
export function runWhenIdle(task: () => void): void {
  // Safari has no idle callback, whatever the DOM's types say.
  const { requestIdleCallback } = globalThis as Partial<Pick<Window, 'requestIdleCallback'>>;
  if (requestIdleCallback === undefined) setTimeout(task, 200);
  else requestIdleCallback(task);
}
