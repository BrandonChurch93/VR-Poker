import type { AudioLike } from "./audio-types";

// One live page, one audio clock. Never stop/rebuild a source or ask the player to start twice.
// The page supplies visibility only for a seated desktop game (not capture or a headset session).
export const soundVisibility = (active: () => AudioLike | null) => {
  const done = Promise.resolve(true);
  let hidden = false;
  let ours = false;
  let starting: Promise<boolean> | null = null;
  let moving: Promise<boolean> | null = null;

  const sync = (): Promise<boolean> => {
    if (moving) return moving;
    const audio = active();
    if (!audio || (!hidden && !ours)) return done;
    if (starting) return starting;
    if (hidden && audio.state !== "running") return done;
    if (!hidden && audio.state === "running") {
      ours = false;
      return done;
    }
    if (!hidden && audio.state !== "suspended") return Promise.resolve(false);

    const pause = hidden;
    const finish = (ok: boolean): boolean | Promise<boolean> => {
      moving = null;
      if (!active()) return true;
      if (ok) ours = pause;
      // Coalesce reversals during the native call. A refused resume keeps ownership for a
      // later visible press; do not spin, and do not hold a user gesture behind a timer.
      return hidden === pause ? ok : sync();
    };
    try {
      const change = pause ? audio.suspend() : audio.resume();
      moving = change.then(() => finish(true), () => finish(false));
      return moving;
    } catch {
      return Promise.resolve(false);
    }
  };

  return {
    // A tab can disappear between the initial user gesture and its asynchronous resume.
    start(resume: Promise<void>) {
      const finish = (ok: boolean) => {
        if (starting !== mine) return true;
        starting = null;
        return ok ? sync() : false;
      };
      const mine: Promise<boolean> = resume.then(() => finish(true), () => finish(false));
      starting = mine;
    },
    leave() {
      starting = null;
      hidden = ours = false;
    },
    visibility(hide: boolean): Promise<boolean> {
      if (!active()) return done;
      hidden = hide;
      return sync();
    },
  };
};
