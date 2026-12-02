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
// The emulator is not a headset. What a real Quest 3 does stays UNKNOWN.
import { XRDevice, metaQuest3 } from "iwer";

export type FramePump = {
  /** Runs every callback queued so far, once. Returns how many ran. One call is one XR frame. */
  step: () => number;
  /** Callbacks waiting for the next step. */
  pending: () => number;
  /** Puts the browser's own requestAnimationFrame back. */
  restore: () => void;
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
  return {
    step: () => {
      const run = queue;
      queue = [];
      // The emulator stamps its XRFrame with performance.now() itself; the number passed here is not used
      // by it. A test must never read game time from either: it counts frames.
      const now = performance.now();
      for (const q of run) q.callback(now);
      return run.length;
    },
    pending: () => queue.length,
    restore: () => {
      window.requestAnimationFrame = realRaf;
      window.cancelAnimationFrame = realCancel;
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
  return { device, pump, profile: metaQuest3.name, version: device.version };
};
