// The WebXR emulator, loaded only in tests. Nothing imports this file statically: the harness reaches it
// with a dynamic import behind the address parameter ?xr=emulator, so a visitor's page never fetches it.
//
// What it does:
//   1. replaces window.requestAnimationFrame with a queue (the frame pump), because the emulated session's
//      frame loop is window.requestAnimationFrame (iwer 2.9.2, lib/session/XRSession.js, onDeviceFrame) and a
//      test must decide when a frame happens;
//   2. installs IWER with the Meta Quest 3 profile, stereo on;
//   3. hands back the device, so a script can set the head, both hands and both controllers.
//
//   4. names one fault plainly: a lost WebGL context. The emulated session clears the picture at the start
//      of each frame and reads the clear colour first; on a lost context that read gives null, and the
//      session then stops with "Cannot read properties of null (reading '0')" (iwer 2.9.2,
//      lib/session/XRSession.js, onDeviceFrame). The pump looks before it hands a frame on, and again if a
//      frame throws: when the session's context is lost it throws LOST_CONTEXT with the frame's number and
//      the seconds since the session began. It does not go on and it does not try again. This names the
//      fault; it does not mend it (the lead's word, Dec 2, 2026).
//
//   5. holds instead, when it is told that a loss is EXPECTED (the manager's call M45; the lead's word of
//      Dec 2, 2026, 9:47 AM MT). Off by default: 4 stands word for word. A test turns it on with
//      `installEmulator({ expectContextLoss: true })` or with `pump.expectLoss()` before it forces the loss.
//      While it is on and the session's context is lost, `pump.step()` throws nothing and runs no callback
//      at all, neither the session's frame nor a plain window.requestAnimationFrame of the page: they wait
//      in the queue. It looks again at every step and hands frames on again from the first step that finds
//      the context whole (after `webglcontextrestored`). If the context stays lost it goes on holding for
//      as long as it is stepped. `pump.held()` is its record: how many steps it held back and for how many
//      seconds. A clock that must run on while the pump holds (the game's about 5 s to the session's end)
//      cannot be a frame's: the pump gives none.
//
//   6. hands the frames ON to a lost context, when it is told to (the lead's word of Dec 2, 2026, 9:58 AM
//      MT), so that a test can show the game's own frame being called on a lost context. Off by default,
//      and a way of its own beside 5: `installEmulator({ handOnLostContext: true })` or
//      `pump.handOnLost()`. While it is on and the session's context is lost, the pump turns the emulated
//      session's clear of the picture off (iwer's `device.frameClearEnabled = false`: that clear's read of
//      the clear colour is what throws on a lost context) and runs the queue as on any frame. It sets the
//      switch back as it was at the first step that finds the context whole, at the session's end, or when
//      the way is turned off. `pump.held()` counts these frames apart (`handedOnLost`). A frame that throws
//      on the lost context is NOT dropped here: the pump throws LOST_CONTEXT with the frame's own words
//      and the fault as its cause, because such a frame's fault is what the test is there to see. That
//      reaches only a plain window.requestAnimationFrame of the page: the emulated session catches a
//      fault of a session's frame callback itself and writes it with console.error (iwer 2.9.2,
//      lib/session/XRSession.js), so the pump never sees it thrown. For those the pump listens to
//      console.error while it runs a frame handed on to a lost context and counts what is written
//      (`handedOnFaults`, `lastHandedOnFault`); the words still go to the console. With 5 and 6 both on,
//      6 goes first: the frames are handed on.
//
// The emulator is not a headset. What a real Quest 3 does stays UNKNOWN.
import { XRDevice, metaQuest3 } from "iwer";

/** The first words of the fault the pump throws when the session's WebGL context is lost. */
export const LOST_CONTEXT = "The WebGL context is lost";

/** What the pump knows of the session whose frames it hands on. Null: no session is running. */
export type Watched = {
  /** The context the session draws to, or null before its first layer is set. */
  context: () => { isContextLost(): boolean } | null;
  /** performance.now() when the session began. Used in the fault's sentence only, never as game time. */
  beganMs: number;
  /** Frames of this session handed on so far. */
  frames: number;
  /** The emulated session's clear of the picture at each frame's start, read and set (iwer's
   *  `device.frameClearEnabled`). Only the pump's hand-on of a lost context uses it (6 at the top). */
  frameClear?: { get: () => boolean; set: (on: boolean) => void };
};

/** What the pump held back while a loss was expected (see 5 at the top of this file). */
export type Held = {
  /** True while the pump is told that a loss is expected. */
  expected: boolean;
  /** Steps in which the pump handed nothing on, or dropped a frame's fault, because the context was lost. */
  frames: number;
  /** Seconds of holding, all holds summed: from the step that first found the loss to the first step that
   *  handed a frame on again, to the session's end, or to now while it still holds. performance.now(): the
   *  wall's clock, never game time. */
  seconds: number;
  /** How many times the pump began to hold. */
  losses: number;
  /** How many times it handed frames on again after a hold. */
  restores: number;
  /** True while it holds now. */
  holding: boolean;
  /** The session's frame that was next when the last hold began (frames handed on before it, plus one). */
  sinceFrame: number | null;
  /** Frames that threw because the context was lost while they ran; the pump dropped the fault. */
  faults: number;
  /** The words of the last such fault (the emulated session's own TypeError), else null. */
  lastFault: string | null;
  /** True while the pump is told to hand frames on to a lost context (6 at the top). */
  handOn: boolean;
  /** Frames handed on while the context was lost. They are not in `frames`, which counts the steps held back. */
  handedOnLost: number;
  /** Seconds of handing on to a lost context, all stretches summed; the wall's clock, never game time. */
  handedOnSeconds: number;
  /** True while it hands frames on to a lost context now. */
  handingOn: boolean;
  /** What was written with console.error while a frame handed on to a lost context ran: the emulated
   *  session writes a fault of a session's frame callback there and does not throw it. */
  handedOnFaults: number;
  /** The words of the last of them, else null. */
  lastHandedOnFault: string | null;
};

export type FramePump = {
  /** Runs every callback queued so far, once. Returns how many ran. One call is one XR frame. */
  step: () => number;
  /** Callbacks waiting for the next step. */
  pending: () => number;
  /** Puts the browser's own requestAnimationFrame back. */
  restore: () => void;
  /** Tells the pump which session's frames it hands on (null: none). installEmulator calls it. */
  watch: (session: Watched | null) => void;
  /** Tells the pump that a lost context is expected (true, the default of the call) or not (false). Off
   *  until it is called: a lost context is then thrown as LOST_CONTEXT. */
  expectLoss: (on?: boolean) => void;
  /** Tells the pump to hand frames on to a lost context (true, the default of the call) or not (false).
   *  Off until it is called. It goes before `expectLoss` when both are on. */
  handOnLost: (on?: boolean) => void;
  /** What the pump held back so far. A copy: read it again for newer numbers. */
  held: () => Held;
};

export const installFramePump = (): FramePump => {
  const realRaf = window.requestAnimationFrame.bind(window);
  const realCancel = window.cancelAnimationFrame.bind(window);
  let nextHandle = 1;
  let queue: { handle: number; callback: FrameRequestCallback }[] = [];
  window.requestAnimationFrame = (callback: FrameRequestCallback) => {
    const handle = nextHandle++;
    queue.push({ handle, callback });
    return handle;
  };
  window.cancelAnimationFrame = (handle: number) => {
    queue = queue.filter((q) => q.handle !== handle);
  };
  let watched: Watched | null = null;
  let expecting = false;
  const record = { frames: 0, losses: 0, restores: 0, faults: 0, lastFault: null as string | null, sinceFrame: null as number | null };
  let heldMs = 0; // the holds that are over
  let holdBeganMs: number | null = null; // the hold that runs now
  const hold = (frame: number) => {
    if (holdBeganMs === null) {
      holdBeganMs = performance.now();
      record.losses += 1;
      record.sinceFrame = frame;
    }
    record.frames += 1;
  };
  /** The hold is over: its seconds are added. `restored` says that frames go on (not that the session ended). */
  const release = (restored: boolean) => {
    if (holdBeganMs === null) return;
    heldMs += performance.now() - holdBeganMs;
    holdBeganMs = null;
    if (restored) record.restores += 1;
  };
  let handingWay = false;
  let handedOnLost = 0;
  let handMs = 0; // the stretches of handing on that are over
  let handBeganMs: number | null = null; // the stretch that runs now
  let handedOnFaults = 0;
  let lastHandedOnFault: string | null = null;
  let clearWas = true; // the session's frame clear as it stood before the pump turned it off
  const beginHandOn = () => {
    if (handBeganMs !== null) return;
    handBeganMs = performance.now();
    clearWas = watched?.frameClear?.get() ?? true;
    watched?.frameClear?.set(false);
  };
  /** The stretch of handing on is over: its seconds are added and the session's frame clear is set back. */
  const endHandOn = () => {
    if (handBeganMs === null) return;
    handMs += performance.now() - handBeganMs;
    handBeganMs = null;
    watched?.frameClear?.set(clearWas);
  };
  /** True when the watched session's context is lost now. */
  const gone = (): boolean => {
    if (!watched) return false;
    try {
      return watched.context()?.isContextLost() === true;
    } catch {
      return false; // a session that cannot say what it draws to is not this fault
    }
  };
  /** The fault's sentence when the watched session's context is lost now, else null. */
  const lost = (frame: number, when: string): string | null => {
    if (!watched) return null;
    if (!gone()) return null;
    const seconds = ((performance.now() - watched.beganMs) / 1000).toFixed(2);
    return `${LOST_CONTEXT}: frame ${frame} of the session, ${seconds} s after it began (${when}). The pump stops here: it hands no frame to a lost context and does not try again.`;
  };
  return {
    step: () => {
      const frame = watched ? watched.frames + 1 : 0;
      // 6 at the top: the frame is handed on to the lost context, with the session's frame clear off.
      const handed = handingWay && gone();
      if (handed) beginHandOn();
      else {
        endHandOn();
        if (expecting && gone()) {
          // An expected loss (see 5 at the top): nothing is handed on, nothing is thrown, the queue waits.
          hold(frame);
          return 0;
        }
        const before = lost(frame, "seen before the frame was handed on");
        if (before) throw new Error(before);
        release(true); // the context is whole: a hold, if one ran, is over
      }
      const run = queue;
      queue = [];
      // The emulator stamps its XRFrame with performance.now() itself; the number passed here is not used
      // by it. A test must never read game time from either: it counts frames.
      const now = performance.now();
      let ran = 0;
      // A frame handed on to a lost context: what the emulated session writes with console.error is counted.
      const realError = console.error;
      if (handed) {
        console.error = (...words: unknown[]) => {
          handedOnFaults += 1;
          lastHandedOnFault = words.map((w) => String((w as Error)?.message ?? w)).join(" ");
          realError.apply(console, words);
        };
      }
      try {
        for (; ran < run.length; ran++) run[ran].callback(now);
      } catch (fault) {
        console.error = realError;
        // A context lost in the middle of a frame shows first as the session's own TypeError.
        if (handed) {
          // Handed on as asked, and the frame threw: this fault is what the test is there to see.
          const seconds = watched ? ((performance.now() - watched.beganMs) / 1000).toFixed(2) : "0.00";
          throw new Error(`${LOST_CONTEXT}: frame ${frame} of the session, ${seconds} s after it began (handed on to the lost context as asked, and the frame threw): ${String((fault as Error)?.message ?? fault)}`, { cause: fault });
        }
        if (expecting && gone()) {
          // Expected: the fault is dropped and kept in the record. The callbacks that did not run wait for
          // the next frame that is handed on. The one that threw is not asked again: the emulated session
          // asks for its next frame before it reads the context, so its loop is already in the queue.
          queue = [...run.slice(ran + 1), ...queue];
          record.faults += 1;
          record.lastFault = String((fault as Error)?.message ?? fault);
          hold(frame);
          return ran;
        }
        const during = lost(frame, "lost while the frame ran");
        if (during) throw new Error(during, { cause: fault });
        throw fault;
      }
      console.error = realError;
      if (watched) watched.frames = frame;
      if (handed) handedOnLost += 1;
      return run.length;
    },
    pending: () => queue.length,
    restore: () => {
      window.requestAnimationFrame = realRaf;
      window.cancelAnimationFrame = realCancel;
    },
    watch: (session) => {
      if (session !== watched) {
        release(false); // the session whose context was lost is over: so is the hold
        endHandOn(); // and the handing on; the old session's frame clear is set back
      }
      watched = session;
    },
    expectLoss: (on = true) => {
      expecting = on;
    },
    handOnLost: (on = true) => {
      handingWay = on;
      if (!on) endHandOn();
    },
    held: () => ({
      expected: expecting,
      frames: record.frames,
      seconds: (heldMs + (holdBeganMs === null ? 0 : performance.now() - holdBeganMs)) / 1000,
      losses: record.losses,
      restores: record.restores,
      holding: holdBeganMs !== null,
      sinceFrame: record.sinceFrame,
      faults: record.faults,
      lastFault: record.lastFault,
      handOn: handingWay,
      handedOnLost,
      handedOnSeconds: (handMs + (handBeganMs === null ? 0 : performance.now() - handBeganMs)) / 1000,
      handingOn: handBeganMs !== null,
      handedOnFaults,
      lastHandedOnFault,
    }),
  };
};

export type Emulator = {
  device: XRDevice;
  pump: FramePump;
  profile: string;
  version: string;
};

export const installEmulator = (options: { ipd?: number; fovyRadians?: number; expectContextLoss?: boolean; handOnLostContext?: boolean } = {}): Emulator => {
  const pump = installFramePump();
  // Off unless asked for: a lost context is thrown (4 at the top); with it on the pump holds (5).
  if (options.expectContextLoss === true) pump.expectLoss(true);
  // Off unless asked for: the frames are handed on to a lost context, the session's frame clear off (6).
  if (options.handOnLostContext === true) pump.handOnLost(true);
  const device = new XRDevice(metaQuest3, {
    stereoEnabled: true, // the default is one view
    ...(options.ipd !== undefined ? { ipd: options.ipd } : {}),
    ...(options.fovyRadians !== undefined ? { fovy: options.fovyRadians } : {}),
  });
  // forceInstall: headless Chrome has a native navigator.xr object (with no device behind it); without
  // this the emulator sees it and may refuse to replace it.
  device.installRuntime({ forceInstall: true });
  // The pump is told of each session as it begins, and that it is over when it ends: it reads the session's
  // context before every frame (see 4 at the top of this file).
  type Session = { renderState: { baseLayer?: { context: { isContextLost(): boolean } } | null }; addEventListener(type: "end", then: () => void): void };
  const xr = (navigator as unknown as { xr: { requestSession(mode: string, init?: unknown): Promise<Session> } }).xr;
  const ask = xr.requestSession.bind(xr);
  xr.requestSession = async (mode, init) => {
    const session = await ask(mode, init);
    const watched: Watched = {
      context: () => session.renderState.baseLayer?.context ?? null,
      beganMs: performance.now(),
      frames: 0,
      // iwer's switch for the clear at each frame's start (lib/device/XRDeviceBase.d.ts, iwer 2.9.2).
      frameClear: { get: () => device.frameClearEnabled !== false, set: (on) => { device.frameClearEnabled = on; } },
    };
    pump.watch(watched);
    session.addEventListener("end", () => pump.watch(null));
    return session;
  };
  return { device, pump, profile: metaQuest3.name, version: device.version };
};
