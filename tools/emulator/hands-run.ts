// tools/emulator/hands.html: one whole hand of poker played by EMULATED tracked hands.
//
// Each tick: the scripted player (src/hands/player-script.ts) says where both hands and the head are;
// that is set on the emulator's Quest 3 device (hands-map.ts); one XR frame is stepped; the 25 joints of
// each hand are read back out of the XRFrame with the page's own reader (jointsFromXR) and go through
// the tracked-hand reader into the hands system. The game is the real one (src/game); the table is the
// real one (src/scenes/table, read through src/hands/table-port.ts). start(seed, "fake") stands the run on
// the fake table of src/hands/fake-table.ts instead. Nothing is drawn and no wall clock is read.
//
// The emulator is not a headset: what a real Quest 3 does stays UNKNOWN.
/// <reference types="vite/client" />
import { config } from "../../src/core/config";
import { stillInputs, type HandSide, type Pose, type World } from "../../src/core/world";
import { clearances, handsBench, underFelt, type Bench } from "../../src/hands/bench";
import { dist } from "../../src/hands/math";
import { playerHands, type PlayerHands } from "../../src/hands/player-script";
import { headFromXR, jointsFromXR, trackedHands, type TrackedFrame } from "../../src/hands/sources/tracked";
import { EMULATED_FINGERS, emulatedHand } from "./hands-map";
import type { Emulator } from "./xr-emulator";

interface Report {
  seed: number;
  tick: number;
  xrFrames: number;
  ended: number;
  /** The game's happenings of the player's seat and the hand's end, with their ticks. */
  happenings: string[];
  /** The moves the move reader gave the game. */
  read: string[];
  skipped: string[];
  notScripted: string[];
  plans: string[];
  minHandsM: number;
  minHeadM: number;
  maxUnderFeltM: number;
  /** How far the emulator's wrist joint was from the wrist the script asked for, at worst, metres. */
  maxWristErrorM: number;
  /** Ticks on which the emulator gave no joints for a hand. */
  lostTicks: number;
  held: string[];
}

let emulator: Emulator | null = null;
let session: XRSession | null = null;
let refSpace: XRReferenceSpace | null = null;
let xrFrames = 0;
let lastFrame: TrackedFrame | null = null;
let bench: Bench | null = null;
let script: PlayerHands | null = null;
let report: Report | null = null;

const onXRFrame = (_time: number, frame: XRFrame) => {
  frame.session.requestAnimationFrame(onXRFrame);
  xrFrames++;
  if (!refSpace) return;
  const out: { head: Pose | null; left: number[] | null; right: number[] | null } = { head: headFromXR(frame, refSpace), left: null, right: null };
  for (const src of Array.from(frame.session.inputSources)) {
    if (!src.hand || (src.handedness !== "left" && src.handedness !== "right")) continue;
    out[src.handedness] = jointsFromXR(frame, src.hand as unknown as { get(name: string): unknown }, refSpace);
  }
  lastFrame = { head: out.head ?? stillInputs(0, config).head, left: out.left, right: out.right };
};

const ready = (async () => {
  const mod = import.meta.env.VITE_XR_EMULATOR === "off" ? null : await import("./xr-emulator");
  if (!mod) throw new Error("This build was made without the emulator.");
  emulator = mod.installEmulator();
  const canvas = document.getElementById("c") as HTMLCanvasElement;
  const gl = canvas.getContext("webgl2", { xrCompatible: true }) as WebGL2RenderingContext;
  session = await navigator.xr!.requestSession("immersive-vr", { requiredFeatures: ["local-floor"], optionalFeatures: ["hand-tracking"] });
  await gl.makeXRCompatible?.();
  await session.updateRenderState({ baseLayer: new XRWebGLLayer(session, gl) });
  refSpace = await session.requestReferenceSpace("local-floor");
  emulator.device.primaryInputMode = "hand";
  session.requestAnimationFrame(onXRFrame);
  // two stepped frames: the base layer is applied in the first, the hands are sources by the second
  emulator.pump.step();
  emulator.pump.step();
  return true;
})();

const drive = (side: HandSide, hand: Parameters<typeof emulatedHand>[0]) => {
  const d = emulator!.device.hands[side]!;
  const e = emulatedHand(hand);
  if (d.poseId !== e.pose) d.poseId = e.pose;
  for (const finger of EMULATED_FINGERS) d.setFingerPose(finger, e.toward, e.fingers[finger]);
  d.updatePinchValue(e.pinch);
  d.setPin({ anchor: "wrist", target: e.wrist as never, wristRotation: e.rotation as never });
};

let tableKind: "real" | "fake" = "real";
const start = (seed: number, table: "real" | "fake" = "real") => {
  if (!emulator) throw new Error("The emulator is not ready.");
  tableKind = table;
  bench = handsBench({ seed, game: true, real: table === "real" });
  script = playerHands(config, bench.table.port, bench.engine.ctx.random, { fingersOnly: true });
  report = { seed, tick: 0, xrFrames: 0, ended: -1, happenings: [], read: [], skipped: script.skipped, notScripted: script.notScripted, plans: [], minHandsM: Infinity, minHeadM: Infinity, maxUnderFeltM: -Infinity, maxWristErrorM: 0, lostTicks: 0, held: [] };
  const first = stillInputs(0, config);
  let asked: ReturnType<PlayerHands["at"]> | null = null;
  const source = trackedHands((tick: number, world: Readonly<World>) => {
    asked = script!.at(tick, world);
    const device = emulator!.device;
    device.position.set(asked.head.p[0], asked.head.p[1], asked.head.p[2]);
    device.quaternion.set(asked.head.q[0], asked.head.q[1], asked.head.q[2], asked.head.q[3]);
    drive("left", asked.hands.left);
    drive("right", asked.hands.right);
    emulator!.pump.step(); // one XR frame for this tick
    const f = lastFrame ?? { head: first.head, left: null, right: null };
    for (const side of ["left", "right"] as const) {
      const joints = f[side];
      if (!joints) report!.lostTicks++;
      else report!.maxWristErrorM = Math.max(report!.maxWristErrorM, dist([joints[0], joints[1], joints[2]], asked.hands[side].wrist.p));
    }
    return f;
  }, first);
  bench.engine.setSource(source);
  const tick0 = bench.world.tick;
  return { seed, tick: tick0 };
};

const run = (ticks: number): Report => {
  if (!bench || !script || !report) throw new Error("start(seed) first.");
  const r = report;
  for (let i = 0; i < ticks && r.ended < 0; i++) {
    const world = bench.tick();
    const t = world.tick - 1;
    for (const e of world.game.happenings) {
      const seat = (e as { seat?: string }).seat;
      if (e.kind === "hand_ended") r.ended = t;
      if (e.kind === "hand_ended" || ((e.kind === "move" || e.kind === "move_refused" || e.kind === "ante_paid" || e.kind === "cards_swapped" || e.kind === "player_all_in") && (seat === undefined || seat === "You")))
        r.happenings.push(`${t}:${e.kind}${e.kind === "move" ? ":" + e.move : e.kind === "move_refused" ? ":" + e.reason : ""}`);
    }
    for (const move of world.hands.moves) r.read.push(`${t}:${JSON.stringify(move)}`);
    for (const side of ["left", "right"] as const) {
      const holds = world.hands[side].holds;
      const last = r.held[r.held.length - 1];
      const now = `${side}:${holds}`;
      if (holds !== null && !r.held.slice(-4).includes(now) && last !== now) r.held.push(now);
    }
    const c = clearances(world);
    r.minHandsM = Math.min(r.minHandsM, c.hands);
    r.minHeadM = Math.min(r.minHeadM, c.head);
    r.maxUnderFeltM = Math.max(r.maxUnderFeltM, underFelt(world, bench.table));
  }
  r.tick = bench.world.tick;
  r.xrFrames = xrFrames;
  r.plans = script.plans.map((p) => `${p.tick}:${p.what}:${JSON.stringify(p.input)}`);
  return r;
};

/** What the tracked-hand reader reads off the emulator's joints for a few set hands: the fit of the two skeletons. */
const fit = () => {
  if (!emulator) throw new Error("The emulator is not ready.");
  const first = stillInputs(0, config);
  const wrist = first.hands.right.wrist;
  const shapes: Record<string, { pinch: number; curl: [number, number, number, number, number] }> = {
    open: { pinch: 0, curl: [0, 0, 0, 0, 0] },
    rest: { pinch: 0, curl: [0.25, 0.3, 0.32, 0.34, 0.36] },
    halfPinch: { pinch: 0.5, curl: [0.3, 0.3, 0.9, 0.9, 0.9] },
    pinch: { pinch: 1, curl: [0.3, 0.3, 0.9, 0.9, 0.9] },
    fist: { pinch: 0, curl: [0.6, 0.9, 0.9, 0.9, 0.9] },
    knock: { pinch: 0, curl: [0.5, 0.85, 0.85, 0.85, 0.85] },
    point: { pinch: 0, curl: [0.6, 0, 0.85, 0.85, 0.85] },
  };
  const out: Record<string, unknown> = {};
  for (const [name, shape] of Object.entries(shapes)) {
    drive("right", { wrist, ...shape });
    drive("left", { wrist: first.hands.left.wrist, ...shape });
    emulator.pump.step();
    const src = trackedHands(() => lastFrame!, first);
    const read = src.at(0, {} as World).hands.right;
    out[name] = { asked: shape, read: { pinch: Math.round(read.pinch * 1000) / 1000, curl: read.curl.map((v) => Math.round(v * 1000) / 1000) }, wristErrorM: Math.round(dist(read.wrist.p, wrist.p) * 1e6) / 1e6, tracked: read.tracked };
  }
  return out;
};

const api = { ready, start, run, fit, info: () => ({ profile: emulator?.profile, version: emulator?.version, xrFrames, tickHz: config.clock.tickHz, table: tableKind }) };
declare global {
  interface Window {
    emuHands: typeof api;
  }
}
window.emuHands = api;
