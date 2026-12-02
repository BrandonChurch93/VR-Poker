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
  /** The fault's sentence when the watched session's context is lost now, else null. */
  const lost = (frame: number, when: string): string | null => {
    if (!watched) return null;
    let gone = false;
    try {
      gone = watched.context()?.isContextLost() === true;
    } catch {
      gone = false; // a session that cannot say what it draws to is not this fault
    }
    if (!gone) return null;
    const seconds = ((performance.now() - watched.beganMs) / 1000).toFixed(2);
    return `${LOST_CONTEXT}: frame ${frame} of the session, ${seconds} s after it began (${when}). The pump stops here: it hands no frame to a lost context and does not try again.`;
  };
  return {
    step: () => {
      const frame = watched ? watched.frames + 1 : 0;
      const before = lost(frame, "seen before the frame was handed on");
      if (before) throw new Error(before);
      const run = queue;
      queue = [];
      // The emulator stamps its XRFrame with performance.now() itself; the number passed here is not used
      // by it. A test must never read game time from either: it counts frames.
      const now = performance.now();
      try {
        for (const q of run) q.callback(now);
      } catch (fault) {
        // A context lost in the middle of a frame shows first as the session's own TypeError.
        const during = lost(frame, "lost while the frame ran");
        if (during) throw new Error(during, { cause: fault });
        throw fault;
      }
      if (watched) watched.frames = frame;
      return run.length;
    },
    pending: () => queue.length,
    restore: () => {
      window.requestAnimationFrame = realRaf;
      window.cancelAnimationFrame = realCancel;
    },
    watch: (session) => {
      watched = session;
    },
  };
};

export type Emulator = {
  device: XRDevice;
  pump: FramePump;
  profile: string;
  version: string;
};

export const installEmulator = (options: { ipd?: number; fovyRadians?: number } = {}): Emulator => {
  const pump = installFramePump();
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
    const watched: Watched = { context: () => session.renderState.baseLayer?.context ?? null, beganMs: performance.now(), frames: 0 };
    pump.watch(watched);
    session.addEventListener("end", () => pump.watch(null));
    return session;
  };
  return { device, pump, profile: metaQuest3.name, version: device.version };
};
