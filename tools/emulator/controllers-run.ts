// tools/emulator/controllers.html: one whole hand of poker played by EMULATED CONTROLLERS.
// kit/09-QA-GAUNTLET.md, row 14: "a scripted hand plays a whole hand with tracked-hand input and again with
// controllers". The tracked-hand run is hands-run.ts; this is the "again".
//
// Each tick: the scripted player (src/hands/player-script.ts) says where both hands and the head are; each
// hand is mapped to the controller that hand would hold (controllers-map.ts: a grip, a trigger, a squeeze)
// and set on the emulator's Quest 3 device; one XR frame is stepped; the grips, triggers and squeezes are
// read back out of the XRFrame with the page's own reader (readHeadsetFrame) and go through the page's own
// headset source (headsetSource, so controllerHand of src/hands) into the hands system. The game is the real
// one (src/game); the table is the real one (src/scenes/table, read through src/hands/table-port.ts).
// Nothing is drawn and no wall clock is read.
//
// The emulator is not a headset: what a real Quest 3 with its controllers does stays UNKNOWN.
/// <reference types="vite/client" />
import { config } from "../../src/core/config";
import { headsetSource, readHeadsetFrame, type HeadsetFrame, type XRHeadsetFrameLike, type XRInputSourceLike } from "../../src/core/headset";
import { stillInputs, type HandSide, type Pose, type World } from "../../src/core/world";
import { clearances, handsBench, underFelt, type Bench } from "../../src/hands/bench";
import { dist, qAngle } from "../../src/hands/math";
import { playerHands, type PlayerHands } from "../../src/hands/player-script";
import { emulatedController, gripOffset, setForGrip, type EmulatedController } from "./controllers-map";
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
  /** How far the grip the emulator gave was from the grip asked for, at worst, metres. */
  maxWristErrorM: number;
  /** How far the trigger and the squeeze read back were from the ones set, at worst. */
  maxTriggerError: number;
  maxSqueezeError: number;
  /** Ticks on which the emulator gave no controller for a hand. */
  lostTicks: number;
  /** Ticks of each kind of hand the page's own source named: all should be "controller". */
  kinds: Record<string, number>;
  held: string[];
}

let emulator: Emulator | null = null;
let session: XRSession | null = null;
let refSpace: XRReferenceSpace | null = null;
let xrFrames = 0;
let lastFrame: HeadsetFrame | null = null;
let bench: Bench | null = null;
let script: PlayerHands | null = null;
let report: Report | null = null;
const offsets: Record<HandSide, Pose> = { left: { p: [0, 0, 0], q: [0, 0, 0, 1] }, right: { p: [0, 0, 0], q: [0, 0, 0, 1] } };
let calibration: Record<string, unknown> = {};

const onXRFrame = (_time: number, frame: XRFrame) => {
  frame.session.requestAnimationFrame(onXRFrame);
  xrFrames++;
  if (!refSpace) return;
  lastFrame = readHeadsetFrame(frame as unknown as XRHeadsetFrameLike, Array.from(frame.session.inputSources) as unknown as XRInputSourceLike[], refSpace);
};

/** The newest frame the session gave (set inside the session's own callback). */
const newest = (): HeadsetFrame | null => lastFrame;

const put = (side: HandSide, set: Pose, trigger: number, squeeze: number) => {
  const c = emulator!.device.controllers[side]!;
  c.position.set(set.p[0], set.p[1], set.p[2]);
  c.quaternion.set(set.q[0], set.q[1], set.q[2], set.q[3]);
  c.updateButtonValue("trigger", trigger);
  c.updateButtonValue("squeeze", squeeze);
};
const drive = (side: HandSide, c: EmulatedController) => put(side, setForGrip(c.grip, offsets[side]), c.trigger, c.squeeze);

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
  emulator.device.primaryInputMode = "controller";
  session.requestAnimationFrame(onXRFrame);
  // two stepped frames: the base layer is applied in the first, the controllers are sources by the second
  emulator.pump.step();
  emulator.pump.step();
  // The device sets a controller by the origin of its pointing ray: measure where the grip is from there,
  // once for each side, then check the measure on a second, turned pose.
  const first: Record<HandSide, Pose> = { left: { p: [-0.25, 1.0, -0.35], q: [0, 0, 0, 1] }, right: { p: [0.25, 1.0, -0.35], q: [0, 0, 0, 1] } };
  for (const side of ["left", "right"] as const) put(side, first[side], 0, 0);
  emulator.pump.step();
  emulator.pump.step();
  const out: Record<string, unknown> = {};
  for (const side of ["left", "right"] as const) {
    const grip = newest()?.[side].grip;
    if (!grip) throw new Error(`The emulator gave no grip for the ${side} controller.`);
    offsets[side] = gripOffset(first[side], grip);
  }
  const second: Record<HandSide, Pose> = { left: { p: [-0.1, 0.85, -0.3], q: [0.2705981, 0.6532815, -0.2705981, 0.6532815] }, right: { p: [0.14, 0.9, -0.42], q: [0.3535534, -0.3535534, 0.1464466, 0.8535534] } };
  for (const side of ["left", "right"] as const) put(side, setForGrip(second[side], offsets[side]), 0.5, 0.25);
  emulator.pump.step();
  emulator.pump.step();
  for (const side of ["left", "right"] as const) {
    const h = newest()![side];
    out[side] = { gripFromSetPose: offsets[side], checkGripErrorM: h.grip ? dist(h.grip.p, second[side].p) : null, checkGripTurnRad: h.grip ? qAngle(h.grip.q, second[side].q) : null, triggerSet: 0.5, triggerRead: h.trigger, squeezeSet: 0.25, squeezeRead: h.squeeze };
  }
  calibration = out;
  return true;
})();

let tableKind: "real" | "fake" = "real";
const start = (seed: number, table: "real" | "fake" = "real") => {
  if (!emulator) throw new Error("The emulator is not ready.");
  tableKind = table;
  bench = handsBench({ seed, game: true, real: table === "real" });
  script = playerHands(config, bench.table.port, bench.engine.ctx.random, { fingersOnly: true });
  report = { seed, tick: 0, xrFrames: 0, ended: -1, happenings: [], read: [], skipped: script.skipped, notScripted: script.notScripted, plans: [], minHandsM: Infinity, minHeadM: Infinity, maxUnderFeltM: -Infinity, maxWristErrorM: 0, maxTriggerError: 0, maxSqueezeError: 0, lostTicks: 0, kinds: {}, held: [] };
  const first = stillInputs(0, config);
  const source = headsetSource((tick: number, world: Readonly<World>) => {
    const asked = script!.at(tick, world);
    const device = emulator!.device;
    device.position.set(asked.head.p[0], asked.head.p[1], asked.head.p[2]);
    device.quaternion.set(asked.head.q[0], asked.head.q[1], asked.head.q[2], asked.head.q[3]);
    const set = { left: emulatedController(asked.hands.left), right: emulatedController(asked.hands.right) };
    drive("left", set.left);
    drive("right", set.right);
    emulator!.pump.step(); // one XR frame for this tick
    const f = newest();
    for (const side of ["left", "right"] as const) {
      const h = f?.[side];
      const kind = !h ? "lost" : h.joints ? "tracked" : h.grip ? "controller" : "lost";
      report!.kinds[kind] = (report!.kinds[kind] ?? 0) + 1;
      if (!h || !h.grip) {
        report!.lostTicks++;
        continue;
      }
      report!.maxWristErrorM = Math.max(report!.maxWristErrorM, dist(h.grip.p, set[side].grip.p));
      report!.maxTriggerError = Math.max(report!.maxTriggerError, Math.abs(h.trigger - set[side].trigger));
      report!.maxSqueezeError = Math.max(report!.maxSqueezeError, Math.abs(h.squeeze - set[side].squeeze));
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

/** Where the grip is from the pose that is set, each side, and the check of it on a second pose. */
const fit = () => calibration;

const api = { ready, start, run, fit, info: () => ({ profile: emulator?.profile, version: emulator?.version, xrFrames, tickHz: config.clock.tickHz, table: tableKind, input: "controller" }) };
declare global {
  interface Window {
    emuControllers: typeof api;
  }
}
window.emuControllers = api;
