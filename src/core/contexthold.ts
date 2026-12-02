// A LOST WEBGL CONTEXT: THE HOLD (the manager's call M45, Dec 2, 2026; the lead's ruling B154).
//
// The browser can take the drawing context away (the headset sleeps, the graphics driver starts again,
// too many contexts). While it is gone no picture can be drawn. M45: the night holds while the context is
// lost (the night's clock, the talk and the hands stand still; no frame throws; nothing new is said or
// done unseen); it goes on at the restore; and if the context is still lost after about 5 s the session
// ends by the road a session's end takes today (`Page.onSessionEnd`), the same at a desktop with mouse
// hands. No new sentence is shown.
//
// This file is the hold's own small state, with no browser in it: the page (src/capture/api.ts) tells it
// of the two events of the canvas and asks it on every frame; a test hands it a timer of its own and fires
// it itself (kit/05: "Nothing in a test sleeps or waits for a real second").

/**
 * M45: how long the context may stay lost before the session ends, seconds. A STARTING NUMBER (the
 * manager wrote "about 5 s"; ruling B154): not measured in a headset, to be set again when one is. It is
 * counted by a timer and not by frames (while the context is lost no frame may come at all), and it is not
 * in config/showcase.json by the same ruling.
 */
export const CONTEXT_LOST_ENDS_AFTER_SECONDS = 5;

/** The timer the hold counts with: the window's `setTimeout` on the page, a test's own in a test. */
export interface HoldTimers {
  set(run: () => void, ms: number): unknown;
  clear(handle: unknown): void;
}

export interface ContextHoldState {
  /** True from the loss to the restore. While true the page steps no tick and draws nothing. */
  lost: boolean;
  /** True while the timer runs: lost, and the end has not come. */
  waiting: boolean;
  losses: number;
  restores: number;
  /** How many times the session was ended because the context stayed lost. */
  ends: number;
  /** The timer's length, milliseconds. */
  afterMs: number;
}

export interface ContextHold {
  /** The canvas said `webglcontextlost`. */
  lose(): void;
  /** The canvas said `webglcontextrestored`. */
  restore(): void;
  /** Starts the count again while the context is lost (the player sat down again on a context still lost). */
  again(): void;
  /** For a test: the timer's time is up now. False when no timer runs. */
  fire(): boolean;
  lost(): boolean;
  state(): ContextHoldState;
}

/**
 * The hold. `end` is called once a loss that lasted the whole time: the page ends the session there, by
 * the road a session's end takes today. It is not called for a loss that is restored in time.
 */
export const createContextHold = (o: { timers: HoldTimers; end: () => void; seconds?: number }): ContextHold => {
  const afterMs = Math.round((o.seconds ?? CONTEXT_LOST_ENDS_AFTER_SECONDS) * 1000);
  let lost = false;
  let losses = 0;
  let restores = 0;
  let ends = 0;
  let handle: unknown = null;
  let run: (() => void) | null = null;
  const stop = () => {
    if (run) o.timers.clear(handle);
    handle = null;
    run = null;
  };
  const start = () => {
    stop();
    const mine = () => {
      if (run !== mine) return;
      handle = null;
      run = null;
      if (!lost) return;
      ends++;
      o.end();
    };
    run = mine;
    handle = o.timers.set(mine, afterMs);
  };
  return {
    lose() {
      if (lost) return;
      lost = true;
      losses++;
      start();
    },
    restore() {
      if (!lost) return;
      lost = false;
      restores++;
      stop();
    },
    again() {
      if (lost) start();
    },
    fire() {
      if (!run) return false;
      const mine = run;
      o.timers.clear(handle);
      mine();
      return true;
    },
    lost: () => lost,
    state: () => ({ lost, waiting: run !== null, losses, restores, ends, afterMs }),
  };
};
