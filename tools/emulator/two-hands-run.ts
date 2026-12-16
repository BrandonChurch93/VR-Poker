// tools/emulator/two-hands.html: two consecutive hands of poker played by EMULATED CONTROLLERS or
// EMULATED TRACKED HANDS (IWER, Meta Quest 3 profile) against the real game (src/game/system.ts)
// and the real table (src/scenes/table through src/hands/table-port.ts), with tick-by-tick stakes
// conservation and before/after stakes snapshots for Hand 1 and Hand 2.
// No fake API and no device button shortcuts.
// The emulator is not a headset: what a real Quest 3 does stays UNKNOWN.
/// <reference types="vite/client" />
import { config } from "../../src/core/config";
import { headsetSource, readHeadsetFrame, type HeadsetFrame, type XRHeadsetFrameLike, type XRInputSourceLike } from "../../src/core/headset";
import { stillInputs, type HandSide, type Pose, type World } from "../../src/core/world";
import { clearances, handsBench, underFelt, type Bench } from "../../src/hands/bench";
import { dist } from "../../src/hands/math";
import { playerHands, type PlayerHands } from "../../src/hands/player-script";
import { headFromXR, jointsFromXR, trackedHands, type TrackedFrame } from "../../src/hands/sources/tracked";
import { emulatedController, gripOffset, setForGrip, type EmulatedController } from "./controllers-map";
import { EMULATED_FINGERS, emulatedHand } from "./hands-map";
import type { Emulator } from "./xr-emulator";

type InputMode = "controller" | "hand";

interface StakesSnapshot {
  tick: number;
  handNumber: number;
  stage: string;
  seats: Record<"You" | "Sal" | "Vince" | "Donnie", { stacks: number; dollars: number; topUps: number }>;
  potStacks: number;
  potDollars: number;
  totalTableStacks: number;
  topUpStacksAdded: number;
  spentStacks: number;
  netAccountedStacks: number;
}

interface HandRecord {
  handNumber: number;
  startedAtTick: number;
  beforeSnapshot: StakesSnapshot | null;
  youAnteAtTick: number;
  dealtAtTick: number;
  endedAtTick: number;
  winners: string[];
  potPaidStacks: number;
  actions: string[];
  afterSnapshot: StakesSnapshot | null;
}

interface Report {
  mode: InputMode;
  seed: number;
  tick: number;
  xrFrames: number;
  targetHands: number;
  handsEnded: number;
  reachedHand2: boolean;
  hand2YouAntePaid: boolean;
  hand2Dealt: boolean;
  hand2Ended: boolean;
  initialTotalStacks: number;
  stakesMismatchTicks: number;
  firstStakesMismatch: string | null;
  topUpEvents: string[];
  hands: HandRecord[];
  minHandsM: number;
  minHeadM: number;
  maxUnderFeltM: number;
  maxWristErrorM: number;
  lostTicks: number;
  kinds: Record<string, number>;
}

const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
const STACK_DOLLARS = config.game.stackValue;
const TOP_UP_STACKS = Math.round(config.game.menTopUp / STACK_DOLLARS);

let emulator: Emulator | null = null;
let session: XRSession | null = null;
let refSpace: XRReferenceSpace | null = null;
let xrFrames = 0;
let activeMode: InputMode = "controller";
let lastTracked: TrackedFrame | null = null;
let lastHeadset: HeadsetFrame | null = null;
let bench: Bench | null = null;
let script: PlayerHands | null = null;
let report: Report | null = null;
let spentStacks = 0;
const offsets: Record<HandSide, Pose> = {
  left: { p: [0, 0, 0], q: [0, 0, 0, 1] },
  right: { p: [0, 0, 0], q: [0, 0, 0, 1] },
};

const onXRFrame = (_time: number, frame: XRFrame) => {
  frame.session.requestAnimationFrame(onXRFrame);
  xrFrames++;
  if (!refSpace) return;
  if (activeMode === "controller") {
    lastHeadset = readHeadsetFrame(
      frame as unknown as XRHeadsetFrameLike,
      Array.from(frame.session.inputSources) as unknown as XRInputSourceLike[],
      refSpace,
    );
  } else {
    const out: { head: Pose | null; left: number[] | null; right: number[] | null } = {
      head: headFromXR(frame, refSpace),
      left: null,
      right: null,
    };
    for (const src of Array.from(frame.session.inputSources)) {
      if (!src.hand || (src.handedness !== "left" && src.handedness !== "right")) continue;
      out[src.handedness] = jointsFromXR(frame, src.hand as unknown as { get(name: string): unknown }, refSpace);
    }
    lastTracked = { head: out.head ?? stillInputs(0, config).head, left: out.left, right: out.right };
  }
};

const putController = (side: HandSide, set: Pose, trigger: number, squeeze: number) => {
  const c = emulator!.device.controllers[side]!;
  c.position.set(set.p[0], set.p[1], set.p[2]);
  c.quaternion.set(set.q[0], set.q[1], set.q[2], set.q[3]);
  c.updateButtonValue("trigger", trigger);
  c.updateButtonValue("squeeze", squeeze);
};

const driveController = (side: HandSide, c: EmulatedController) =>
  putController(side, setForGrip(c.grip, offsets[side]), c.trigger, c.squeeze);

const driveHand = (side: HandSide, hand: Parameters<typeof emulatedHand>[0]) => {
  const d = emulator!.device.hands[side]!;
  const e = emulatedHand(hand);
  if (d.poseId !== e.pose) d.poseId = e.pose;
  for (const finger of EMULATED_FINGERS) d.setFingerPose(finger, e.toward, e.fingers[finger]);
  d.updatePinchValue(e.pinch);
  d.setPin({ anchor: "wrist", target: e.wrist as never, wristRotation: e.rotation as never });
};

const ready = (async () => {
  const mod = import.meta.env.VITE_XR_EMULATOR === "off" ? null : await import("./xr-emulator");
  if (!mod) throw new Error("This build was made without the emulator.");
  emulator = mod.installEmulator();
  const canvas = document.getElementById("c") as HTMLCanvasElement;
  const gl = canvas.getContext("webgl2", { xrCompatible: true }) as WebGL2RenderingContext;
  session = await navigator.xr!.requestSession("immersive-vr", {
    requiredFeatures: ["local-floor"],
    optionalFeatures: ["hand-tracking"],
  });
  await gl.makeXRCompatible?.();
  await session.updateRenderState({ baseLayer: new XRWebGLLayer(session, gl) });
  refSpace = await session.requestReferenceSpace("local-floor");
  activeMode = "controller";
  emulator.device.primaryInputMode = "controller";
  session.requestAnimationFrame(onXRFrame);
  emulator.pump.step();
  emulator.pump.step();
  const first: Record<HandSide, Pose> = {
    left: { p: [-0.25, 1.0, -0.35], q: [0, 0, 0, 1] },
    right: { p: [0.25, 1.0, -0.35], q: [0, 0, 0, 1] },
  };
  for (const side of ["left", "right"] as const) putController(side, first[side], 0, 0);
  emulator.pump.step();
  emulator.pump.step();
  for (const side of ["left", "right"] as const) {
    const grip = (lastHeadset as HeadsetFrame | null)?.[side].grip;
    if (!grip) throw new Error(`The emulator gave no grip for the ${side} controller.`);
    offsets[side] = gripOffset(first[side], grip);
  }
  return true;
})();

const snapshotStakes = (world: Readonly<World>): StakesSnapshot | null => {
  const view = world.game.view;
  if (!view) return null;
  let seatStacks = 0;
  let topUpCount = 0;
  const seats = {} as StakesSnapshot["seats"];
  for (const name of SEATS) {
    const s = view.seats[name];
    seats[name] = { stacks: s.stacks, dollars: s.dollars, topUps: s.topUpsTonight };
    seatStacks += s.stacks;
    topUpCount += s.topUpsTonight;
  }
  const totalTableStacks = seatStacks + view.potStacks;
  const topUpStacksAdded = topUpCount * TOP_UP_STACKS;
  const netAccountedStacks = totalTableStacks - topUpStacksAdded + spentStacks;
  return {
    tick: world.tick,
    handNumber: view.handNumber,
    stage: view.stage,
    seats,
    potStacks: view.potStacks,
    potDollars: view.potDollars,
    totalTableStacks,
    topUpStacksAdded,
    spentStacks,
    netAccountedStacks,
  };
};

const start = (seed: number, mode: InputMode = "controller", targetHands = 2) => {
  if (!emulator) throw new Error("The emulator is not ready.");
  activeMode = mode;
  emulator.device.primaryInputMode = mode;
  emulator.pump.step();
  emulator.pump.step();
  spentStacks = 0;
  bench = handsBench({ seed, game: true, real: true });
  script = playerHands(config, bench.table.port, bench.engine.ctx.random, { fingersOnly: true });
  const initSnap = snapshotStakes(bench.world);
  report = {
    mode,
    seed,
    tick: 0,
    xrFrames: 0,
    targetHands,
    handsEnded: 0,
    reachedHand2: false,
    hand2YouAntePaid: false,
    hand2Dealt: false,
    hand2Ended: false,
    initialTotalStacks: initSnap ? initSnap.netAccountedStacks : -1,
    stakesMismatchTicks: 0,
    firstStakesMismatch: null,
    topUpEvents: [],
    hands: [],
    minHandsM: Infinity,
    minHeadM: Infinity,
    maxUnderFeltM: -Infinity,
    maxWristErrorM: 0,
    lostTicks: 0,
    kinds: {},
  };
  const first = stillInputs(0, config);
  if (mode === "controller") {
    const source = headsetSource((tick: number, world: Readonly<World>) => {
      const asked = script!.at(tick, world);
      const device = emulator!.device;
      device.position.set(asked.head.p[0], asked.head.p[1], asked.head.p[2]);
      device.quaternion.set(asked.head.q[0], asked.head.q[1], asked.head.q[2], asked.head.q[3]);
      const set = { left: emulatedController(asked.hands.left), right: emulatedController(asked.hands.right) };
      driveController("left", set.left);
      driveController("right", set.right);
      emulator!.pump.step();
      const f = lastHeadset;
      for (const side of ["left", "right"] as const) {
        const h = f?.[side];
        const kind = !h ? "lost" : h.joints ? "tracked" : h.grip ? "controller" : "lost";
        report!.kinds[kind] = (report!.kinds[kind] ?? 0) + 1;
        if (!h?.grip) report!.lostTicks++;
        else report!.maxWristErrorM = Math.max(report!.maxWristErrorM, dist(h.grip.p, set[side].grip.p));
      }
      return f;
    }, first);
    bench.engine.setSource(source);
  } else {
    const source = trackedHands((tick: number, world: Readonly<World>) => {
      const asked = script!.at(tick, world);
      const device = emulator!.device;
      device.position.set(asked.head.p[0], asked.head.p[1], asked.head.p[2]);
      device.quaternion.set(asked.head.q[0], asked.head.q[1], asked.head.q[2], asked.head.q[3]);
      driveHand("left", asked.hands.left);
      driveHand("right", asked.hands.right);
      emulator!.pump.step();
      const f = lastTracked ?? { head: first.head, left: null, right: null };
      for (const side of ["left", "right"] as const) {
        const joints = f[side];
        const kind = joints ? "tracked" : "lost";
        report!.kinds[kind] = (report!.kinds[kind] ?? 0) + 1;
        if (!joints) report!.lostTicks++;
        else report!.maxWristErrorM = Math.max(report!.maxWristErrorM, dist([joints[0], joints[1], joints[2]], asked.hands[side].wrist.p));
      }
      return f;
    }, first);
    bench.engine.setSource(source);
  }
  return { mode, seed, tick: bench.world.tick, initialTotalStacks: report.initialTotalStacks };
};

const ensureHand = (r: Report, handNumber: number, tick: number, beforeSnap: StakesSnapshot | null): HandRecord => {
  let rec = r.hands.find((h) => h.handNumber === handNumber);
  if (!rec) {
    rec = {
      handNumber,
      startedAtTick: tick,
      beforeSnapshot: beforeSnap,
      youAnteAtTick: -1,
      dealtAtTick: -1,
      endedAtTick: -1,
      winners: [],
      potPaidStacks: 0,
      actions: [],
      afterSnapshot: null,
    };
    r.hands.push(rec);
  }
  return rec;
};

const run = (ticks: number): Report => {
  if (!bench || !script || !report) throw new Error("start(seed, mode) first.");
  const r = report;
  let prevSnap = snapshotStakes(bench.world);
  for (let i = 0; i < ticks && r.handsEnded < r.targetHands && !bench.world.game.over; i++) {
    const world = bench.tick();
    const t = world.tick - 1;
    const view = world.game.view;
    const snap = snapshotStakes(world);
    if (view && view.handNumber >= 1) {
      const rec = ensureHand(r, view.handNumber, t, prevSnap ?? snap);
      if (view.handNumber >= 2) r.reachedHand2 = true;
      if (view.seats.You.cards.length === 5 && rec.dealtAtTick < 0) {
        rec.dealtAtTick = t;
        if (view.handNumber === 2) r.hand2Dealt = true;
      }
    }
    for (const e of world.game.happenings) {
      const anyE = e as unknown as Record<string, unknown>;
      const kind = String(e.kind);
      const seat = anyE.seat as string | undefined;
      if (kind === "money_spent" && typeof anyE.dollars === "number") {
        spentStacks += Math.round(anyE.dollars / STACK_DOLLARS);
      }
      if (kind === "man_topped_up") {
        r.topUpEvents.push(`${t}:${String(anyE.man ?? anyE.seat ?? "man")}:+${String(anyE.stacks ?? TOP_UP_STACKS)}`);
      }
      const hNum = view?.handNumber ?? 0;
      const rec = hNum >= 1 ? ensureHand(r, hNum, t, prevSnap ?? snap) : null;
      if (kind === "ante_paid" && seat === "You" && rec) {
        rec.youAnteAtTick = t;
        if (hNum === 2) r.hand2YouAntePaid = true;
      }
      if (kind === "pot_ended" && rec) {
        rec.winners = Array.isArray(anyE.winners) ? [...(anyE.winners as string[])] : [];
        rec.potPaidStacks = typeof anyE.potStacks === "number" ? anyE.potStacks : 0;
      }
      if (kind === "hand_ended" && rec) {
        r.handsEnded++;
        rec.endedAtTick = t;
        rec.afterSnapshot = snap;
        if (hNum === 2) r.hand2Ended = true;
      }
      if (
        rec &&
        (kind === "ante_paid" ||
          kind === "move" ||
          kind === "move_refused" ||
          kind === "cards_swapped" ||
          kind === "player_all_in" ||
          kind === "pot_ended" ||
          kind === "hand_ended" ||
          kind === "man_topped_up")
      ) {
        const who = seat ?? (anyE.man as string | undefined) ?? "table";
        const detail =
          e.kind === "move"
            ? `${who}:${String(anyE.move)}${anyE.stacks ? "(" + String(anyE.stacks) + ")" : ""}`
            : e.kind === "move_refused"
              ? `${who}:refused:${String(anyE.reason)}`
              : e.kind === "pot_ended"
                ? `pot_ended:${rec.winners.join("+")}:+${rec.potPaidStacks}`
                : `${who}:${e.kind}`;
        rec.actions.push(`${t}:${detail}`);
      }
    }
    if (snap) {
      if (r.initialTotalStacks < 0) r.initialTotalStacks = snap.netAccountedStacks;
      if (snap.netAccountedStacks !== r.initialTotalStacks) {
        r.stakesMismatchTicks++;
        if (!r.firstStakesMismatch) {
          r.firstStakesMismatch = `tick ${t} H${snap.handNumber} (${snap.stage}): expected ${r.initialTotalStacks}, got ${snap.netAccountedStacks}`;
        }
      }
    }
    prevSnap = snap;
    const c = clearances(world);
    r.minHandsM = Math.min(r.minHandsM, c.hands);
    r.minHeadM = Math.min(r.minHeadM, c.head);
    r.maxUnderFeltM = Math.max(r.maxUnderFeltM, underFelt(world, bench.table));
    r.tick = world.tick;
    r.xrFrames = xrFrames;
  }
  return r;
};

const info = () => ({
  profile: emulator?.profile ?? null,
  mode: activeMode,
  xrFrames,
  handsEnded: report?.handsEnded ?? 0,
  initialTotalStacks: report?.initialTotalStacks ?? -1,
  stakesMismatchTicks: report?.stakesMismatchTicks ?? 0,
});

(window as unknown as { emuTwoHands: unknown }).emuTwoHands = { ready, start, run, info };
