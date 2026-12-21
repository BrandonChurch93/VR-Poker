import type { AudioLike } from "./audio-types";

// One live page, one audio clock. A denied Sit needs the player (including its master);
// a return from our own pause only needs the audio clock.
// Tab visibility is desktop-only. WebGL loss holds both desktop and immersive seats.
export const soundVisibility = (
  active: () => AudioLike | null,
  onHide?: () => void,
  { xrPlayerSitRetry = false }: { xrPlayerSitRetry?: boolean } = {},
) => {
  const done = Promise.resolve(true);
  let hidden = false;
  let ours = false;
  let refusedWake: AudioLike | null = null;
  let onRefusal: ((audio: AudioLike) => void) | null = null;
  let starting: Promise<boolean> | null = null;
  let canNudge = false;
  let moving: Promise<boolean> | null = null;
  let denied: { audio: AudioLike | null; retry: () => Promise<void> } | null = null;

  // Native calls cannot be cancelled. Never let an old visit clear a newer
  // promise. Reconcile only a change we made on this very same live clock.
  const stale = (audio: AudioLike | null, pause: boolean) => {
    if (!audio || active() !== audio) return;
    if (pause && audio.state === "suspended") ours = true;
    else if (pause || !hidden || audio.state !== "running") return;
    if (!moving && !starting) void sync();
  };

  const sync = (): Promise<boolean> => {
    if (moving) return moving;
    const audio = active();
    if (!audio) return done;
    if (starting) return starting;
    if (!hidden && denied) return Promise.resolve(false);
    if (!hidden && !ours) return done;
    if (hidden && audio.state !== "running") return done;
    if (!hidden && audio.state === "running") {
      ours = false;
      refusedWake = null;
      return done;
    }
    if (!hidden && audio.state !== "suspended") return Promise.resolve(false);

    const pause = hidden;
    const finish = (ok: boolean): boolean | Promise<boolean> => {
      if (moving !== mine) {
        if (ok) stale(audio, pause);
        return true;
      }
      moving = null;
      canNudge = false;
      const check = onRefusal;
      onRefusal = null;
      if (!active()) return true;
      refusedWake = !pause && !ok ? audio : null;
      if (ok) ours = pause;
      // The next trusted gesture can precede the next draw. Finish the
      // suspended frame's cut check before that gesture can open the clock.
      if (!ok && !pause && wakeRefused() && audio.state === "suspended") check?.(audio);
      // Coalesce reversals during the native call. A refused resume keeps ownership for a
      // later visible press; do not spin, and do not hold a user gesture behind a timer.
      return hidden === pause ? ok : sync();
    };
    let mine: Promise<boolean>;
    try {
      const change = pause ? audio.suspend() : audio.resume();
      mine = change.then(() => finish(true), () => finish(false));
      moving = mine;
      // An owned resume can stay pending instead of rejecting. Only a later
      // press may nudge it; never race a pending suspend.
      if (!pause) queueMicrotask(() => {
        if (moving === mine) canNudge = true;
      });
      return moving;
    } catch {
      refusedWake = pause ? null : audio;
      return Promise.resolve(false);
    }
  };

  const begin = (resume: Promise<void>, retry: (() => Promise<void>) | null): Promise<boolean> => {
    const audio = active();
    denied = null;
    const finish = (ok: boolean): boolean | Promise<boolean> => {
      if (starting !== mine) {
        if (ok) stale(audio, false);
        return true;
      }
      starting = null;
      canNudge = false;
      if (!ok) {
        denied = retry ? { audio, retry } : null;
        return false;
      }
      return sync();
    };
    const mine: Promise<boolean> = resume.then(() => finish(true), () => finish(false));
    starting = mine;
    // The gesture that launched the player must not immediately request permission twice.
    canNudge = false;
    if (retry) queueMicrotask(() => {
      if (starting === mine) canNudge = true;
    });
    return mine;
  };

  const leave = () => {
    onRefusal = null;
    refusedWake = null;
    moving = starting = denied = null;
    hidden = ours = canNudge = false;
  };
  const visibility = (hide: boolean) => {
    if (!active()) return done;
    hidden = hide;
    if (hide) onHide?.();
    return sync();
  };
  // A late suspend from a former visit can leave an owned pause without a
  // refusal reaching the current watcher. Never claim an outside suspension.
  const needsGesture = () => !hidden && active()?.state === "suspended"
    && (starting ? canNudge : ours && (!moving || canNudge));
  // Only the desktop seat's trusted press handler calls this, still inside the gesture.
  const retryStart = () => {
    const audio = active();
    if (!audio || hidden) return done;
    const mine = starting ?? moving;
    if (mine && needsGesture()) {
      // WebAudio drains pending resumes when the context starts. Leave the
      // original Sit or wake in charge of the master or pause ownership.
      const current = () => (starting ?? moving) === mine;
      canNudge = false;
      const refused = () => {
        if (current()) canNudge = true;
      };
      try {
        void audio.resume().then(() => {
          if (!current()) stale(audio, false);
        }, refused);
      } catch {
        refused();
      }
      return mine;
    }
    if (!denied) return sync();
    const { retry } = denied;
    return begin(retry(), retry);
  };
  const wakeRefused = () => ours && !hidden && !moving && !starting && refusedWake !== null && refusedWake === active();
  const retryRefusedWake = () => {
    // Trusted visible headset action only. Never nudge a pending call. A denied
    // Sit requires the same player's master, not a bare AudioContext.resume().
    if (denied) {
      const { audio, retry } = denied;
      if (!xrPlayerSitRetry || hidden || moving || starting || ours ||
          !audio || audio !== active() || audio.state !== "suspended") return;
      denied = null;
      void begin(retry(), retry);
      return;
    }
    if (!wakeRefused() || refusedWake?.state !== "suspended") return;
    refusedWake = null; // Consume before the native call. Only another refusal rearms it.
    void sync();
  };
  return {
    start(resume: Promise<void>, retry: (() => Promise<void>) | null = null) {
      leave();
      void begin(resume, retry);
    },
    leave,
    isHidden: () => hidden,
    ownsPause: Object.assign(() => ours, {
      // A hidden page or an in-flight resume is not a refused wake.
      refusedWake: wakeRefused,
      // Only the last drawn frame of this pending owned wake, never a Sit.
      onWakeRefusal(check: (audio: AudioLike) => void) {
        if (ours && moving && !hidden && !starting) onRefusal = check;
      },
    }),
    visibility: Object.assign(visibility, { retryStart, needsGesture, retryRefusedWake }),
  };
};
