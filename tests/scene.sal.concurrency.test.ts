// Call 259: Concurrent Sal animation channel audit on both `film` and `rough` tiers.
// Exercises simultaneous speech visemes + eye gaze shifts (left/right/cards/player/down) +
// brow/smile/laugh expressions + body action interrupts (`sip`, `fold`, `deal`, `laugh`,
// `puff his cigar`, `push the pot`) + blinking.
// Verifies:
//   1. Zero NaN/Infinity morph weights or bone/eye/cigar transforms.
//   2. All morph weights clamped strictly to [0, 1].
//   3. Zero cigar-in-eye or hand-in-head collisions during combined head-turn + action interrupts.
//   4. Bit-exact two-run determinism on both `film` and `rough` tiers.
import { createHash } from "node:crypto";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type Vec3, type World } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import type { Face } from "../src/faces/types";
import { type BuiltSal, seatSal } from "../src/scenes/sal/built/man";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import { boneNumbers, joinFromDisk, type FileSet } from "../src/scenes/sal/built/testing";

const withPublicMen = async <T>(fn: () => Promise<T>): Promise<T> => {
  const prevBody = process.env.FACES_BODY_DIR;
  const prevHead = process.env.FACES_HEAD_DIR;
  process.env.FACES_BODY_DIR = "public/assets/men";
  process.env.FACES_HEAD_DIR = "public/assets/men";
  try {
    return await fn();
  } finally {
    if (prevBody === undefined) delete process.env.FACES_BODY_DIR;
    else process.env.FACES_BODY_DIR = prevBody;
    if (prevHead === undefined) delete process.env.FACES_HEAD_DIR;
    else process.env.FACES_HEAD_DIR = prevHead;
  }
};

const GAZE_TARGETS: ReadonlyArray<{ name: string; point: Vec3; variant: 0 | 1 | 2 }> = [
  { name: "left", point: [-0.85, 1.25, -0.15], variant: 0 },
  { name: "right", point: [0.85, 1.25, -0.15], variant: 1 },
  { name: "cards", point: [0.0, 0.85, -0.35], variant: 2 },
  { name: "player", point: [0.0, 1.28, 0.85], variant: 0 },
  { name: "down", point: [0.0, 0.78, 0.0], variant: 1 },
];

const INTERRUPT_CHAIN: ReadonlyArray<{
  action: string;
  variant: number;
  startTick: number;
  durationTicks: number;
}> = [
  { action: "sip", variant: 0, startTick: 0, durationTicks: 240 },
  { action: "fold", variant: 0, startTick: 56, durationTicks: 132 },
  { action: "deal", variant: 0, startTick: 100, durationTicks: 252 },
  { action: "laugh", variant: 0, startTick: 152, durationTicks: 172 },
  { action: "puff his cigar", variant: 0, startTick: 204, durationTicks: 176 },
  { action: "push the pot", variant: 0, startTick: 256, durationTicks: 148 },
  { action: "sip", variant: 2, startTick: 304, durationTicks: 168 },
];

const SPEECH_LINES: ReadonlyArray<{ id: string; startTick: number; endTick: number }> = [
  { id: "A1.06", startTick: 4, endTick: 168 },
  { id: "A1.10", startTick: 172, endTick: 300 },
  { id: "A10.13", startTick: 304, endTick: 460 },
];

const TIERS: readonly FileSet[] = ["film", "rough"];

interface GeometryMetrics {
  minCigarToEyeM: number;
  minHandToEyeMidM: number;
  minHandToHeadCenterM: number;
  maxMorph: number;
  minMorph: number;
  maxViseme: number;
  maxSmile: number;
  maxBrow: number;
  maxBlink: number;
  eyeAngleSpreadRad: number;
  stepsChecked: number;
  digest: string;
}

const assertFiniteAndClamped = (man: BuiltSal, label: string): { minW: number; maxW: number } => {
  const p = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3();
  for (const b of man.bones) {
    b.getWorldPosition(p);
    b.getWorldQuaternion(q);
    b.getWorldScale(s);
    expect(
      Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z),
      `${label} bone ${b.name} world pos finite`,
    ).toBe(true);
    expect(
      Number.isFinite(q.x) && Number.isFinite(q.y) && Number.isFinite(q.z) && Number.isFinite(q.w),
      `${label} bone ${b.name} world quat finite`,
    ).toBe(true);
    expect(
      Number.isFinite(s.x) && Number.isFinite(s.y) && Number.isFinite(s.z),
      `${label} bone ${b.name} world scale finite`,
    ).toBe(true);
    expect(
      Number.isFinite(b.position.x) && Number.isFinite(b.position.y) && Number.isFinite(b.position.z),
      `${label} bone ${b.name} local pos finite`,
    ).toBe(true);
    expect(
      Number.isFinite(b.quaternion.x) &&
        Number.isFinite(b.quaternion.y) &&
        Number.isFinite(b.quaternion.z) &&
        Number.isFinite(b.quaternion.w),
      `${label} bone ${b.name} local quat finite`,
    ).toBe(true);
  }
  for (const eye of [man.head.eyes.left, man.head.eyes.right]) {
    if (!eye) continue;
    eye.getWorldPosition(p);
    eye.getWorldQuaternion(q);
    expect(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z), `${label} eye pos finite`).toBe(true);
    expect(
      Number.isFinite(q.x) && Number.isFinite(q.y) && Number.isFinite(q.z) && Number.isFinite(q.w),
      `${label} eye quat finite`,
    ).toBe(true);
  }
  let minW = Infinity;
  let maxW = -Infinity;
  for (const skin of man.head.skins) {
    const inf = skin.mesh.morphTargetInfluences!;
    for (let i = 0; i < inf.length; i++) {
      const w = inf[i]!;
      expect(Number.isFinite(w), `${label} ${skin.mesh.name} morph[${i}] finite`).toBe(true);
      expect(w, `${label} ${skin.mesh.name} morph[${i}] >= 0`).toBeGreaterThanOrEqual(0);
      expect(w, `${label} ${skin.mesh.name} morph[${i}] <= 1`).toBeLessThanOrEqual(1);
      if (w < minW) minW = w;
      if (w > maxW) maxW = w;
    }
  }
  return { minW, maxW };
};

const measureCollisions = (
  man: BuiltSal,
  localCigarTip: THREE.Vector3,
): { cigarToEyeM: number; handToEyeMidM: number; handToHeadCenterM: number } => {
  man.root.updateWorldMatrix(true, true);
  const eyeL = new THREE.Vector3();
  const eyeR = new THREE.Vector3();
  man.head.eyes.left!.getWorldPosition(eyeL);
  man.head.eyes.right!.getWorldPosition(eyeR);
  const eyeMid = eyeL.clone().add(eyeR).multiplyScalar(0.5);

  const headCenter = new THREE.Vector3();
  man.body.mount.getWorldPosition(headCenter);

  const tipArr = cigarTipNow(man.head, localCigarTip);
  const tipPos = new THREE.Vector3(tipArr[0], tipArr[1], tipArr[2]);
  const cigarRoot = new THREE.Vector3();
  man.head.own!.node.getWorldPosition(cigarRoot);
  const cigarMid = cigarRoot.clone().add(tipPos).multiplyScalar(0.5);

  let cigarToEyeM = Infinity;
  for (const pt of [cigarRoot, cigarMid, tipPos]) {
    cigarToEyeM = Math.min(cigarToEyeM, pt.distanceTo(eyeL), pt.distanceTo(eyeR));
  }

  const holdL = new THREE.Vector3();
  const holdR = new THREE.Vector3();
  man.body.holds.L.getWorldPosition(holdL);
  man.body.holds.R.getWorldPosition(holdR);

  const handToEyeMidM = Math.min(holdL.distanceTo(eyeMid), holdR.distanceTo(eyeMid));
  const handToHeadCenterM = Math.min(holdL.distanceTo(headCenter), holdR.distanceTo(headCenter));
  return { cigarToEyeM, handToEyeMidM, handToHeadCenterM };
};

const readShape = (man: BuiltSal, name: string): number => {
  for (const skin of man.head.skins) {
    const idx = skin.at[name];
    if (idx !== undefined) return skin.mesh.morphTargetInfluences![idx]!;
  }
  return 0;
};

const runConcurrentTimeline = async (tier: FileSet, seed: number): Promise<GeometryMetrics> => {
  const clock = clockNumbers(config);
  const sampleStep = Math.max(1, Math.min(2, clock.tickHz / clock.faceStepHz)); // 2 ticks (30 Hz) to cover every face & puppet step plus sub-steps
  const man = await joinFromDisk(tier, { lines: SPEECH_LINES.map((l) => l.id) });
  seatSal(man, config);
  const localTip = cigarTipOf(man.head)!;
  expect(localTip).not.toBeNull();

  const world: World = emptyWorld(config, seed);
  const hash = createHash("sha256").update(`${tier}:${seed}`);

  let minCigarToEyeM = Infinity;
  let minHandToEyeMidM = Infinity;
  let minHandToHeadCenterM = Infinity;
  let maxMorph = 0;
  let minMorph = 1;
  let maxViseme = 0;
  let maxSmile = 0;
  let maxBrow = 0;
  let maxBlink = 0;
  let stepsChecked = 0;

  let refEyeQ: THREE.Quaternion | null = null;
  let eyeAngleSpreadRad = 0;

  let prevGazePoint: Vec3 = [0, 1.28, 0.85];
  let activeChainIdx = -1;
  let prevEntry: { action: string; variant: number; since: number; until: number; line: string | null; lineSince: number } | null = null;
  const befores: Array<{ action: string; variant: number; since: number; line: string | null; lineSince: number }> = [];

  for (let tick = 0; tick <= 360; tick += sampleStep) {
    world.tick = tick;
    const sal = world.men.Sal;

    // 1. Body action interrupts chain
    let chainIdx = 0;
    for (let i = 0; i < INTERRUPT_CHAIN.length; i++) {
      if (tick >= INTERRUPT_CHAIN[i]!.startTick) chainIdx = i;
    }
    const seg = INTERRUPT_CHAIN[chainIdx]!;
    if (chainIdx !== activeChainIdx) {
      if (prevEntry) {
        const beforeItem = {
          action: prevEntry.action,
          variant: prevEntry.variant,
          since: prevEntry.since,
          line: prevEntry.line,
          lineSince: prevEntry.lineSince,
        };
        befores.unshift(beforeItem);
        if (befores.length > 4) befores.pop();
        sal.cut = tick < prevEntry.until;
        sal.cutOf = sal.cut ? { ...beforeItem } : null;
        sal.before = { ...beforeItem };
        sal.befores = befores.map((b) => ({ ...b }));
      }
      sal.action = seg.action;
      sal.variant = seg.variant;
      sal.actionSince = seg.startTick;
      sal.actionUntil = seg.startTick + seg.durationTicks;
      prevEntry = {
        action: seg.action,
        variant: seg.variant,
        since: seg.startTick,
        until: seg.startTick + seg.durationTicks,
        line: sal.lineId,
        lineSince: sal.lineSince,
      };
      activeChainIdx = chainIdx;
    }

    // 2. Eye gaze shifts across all 5 targets (every 24 ticks = 0.4s)
    const gazeSlot = Math.floor(tick / 24);
    const gaze = GAZE_TARGETS[gazeSlot % GAZE_TARGETS.length]!;
    const gazeSince = gazeSlot * 24;
    if (tick === gazeSince) {
      sal.lookFromPoint = prevGazePoint;
      sal.lookPoint = gaze.point;
      sal.lookSince = gazeSince;
      sal.lookVariant = gaze.variant;
      prevGazePoint = gaze.point;
    }

    // 3. Speech visemes (real baked performances from public/faces/)
    const spoken = SPEECH_LINES.find((l) => tick >= l.startTick && tick < l.endTick) ?? null;
    if (spoken) {
      sal.lineId = spoken.id;
      sal.lineSince = spoken.startTick;
      sal.lineUntil = spoken.endTick;
      world.talk.speaking = [
        {
          lineId: spoken.id,
          speaker: "Sal",
          what: "line",
          startTick: spoken.startTick,
          endTick: spoken.endTick,
          cutTick: null,
          momentId: null,
        },
      ];
    } else {
      sal.lineId = null;
      sal.lineSince = 0;
      sal.lineUntil = 0;
      world.talk.speaking = [];
    }

    // 4. Draw built Sal (runs clip blending, wrist guard, cigar handoff, faceAt, applyFace, applyBody)
    man.drawAt(world, tick);

    // 5. Verify finiteness, morph clamping, channel activity, and collisions
    const label = `${tier} tick=${tick} act=${sal.action} gaze=${gaze.name}`;
    const { minW, maxW } = assertFiniteAndClamped(man, label);
    minMorph = Math.min(minMorph, minW);
    maxMorph = Math.max(maxMorph, maxW);

    maxViseme = Math.max(
      maxViseme,
      readShape(man, "jawOpen"),
      readShape(man, "viseme_aa"),
      readShape(man, "viseme_PP"),
      readShape(man, "viseme_FF"),
      readShape(man, "viseme_E"),
      readShape(man, "viseme_I"),
      readShape(man, "viseme_U"),
      readShape(man, "viseme_SS"),
      readShape(man, "viseme_DD"),
    );
    maxSmile = Math.max(maxSmile, readShape(man, "mouthSmileLeft"), readShape(man, "mouthSmileRight"));
    maxBrow = Math.max(
      maxBrow,
      readShape(man, "browInnerUp"),
      readShape(man, "browOuterUpLeft"),
      readShape(man, "browDownLeft"),
    );
    maxBlink = Math.max(maxBlink, readShape(man, "eyeBlinkLeft"), readShape(man, "eyeBlinkRight"));

    const eyeQ = new THREE.Quaternion();
    man.head.eyes.left!.getWorldQuaternion(eyeQ);
    if (!refEyeQ) refEyeQ = eyeQ.clone();
    else eyeAngleSpreadRad = Math.max(eyeAngleSpreadRad, refEyeQ.angleTo(eyeQ));

    const col = measureCollisions(man, localTip);
    minCigarToEyeM = Math.min(minCigarToEyeM, col.cigarToEyeM);
    minHandToEyeMidM = Math.min(minHandToEyeMidM, col.handToEyeMidM);
    minHandToHeadCenterM = Math.min(minHandToHeadCenterM, col.handToHeadCenterM);

    // 6. Hash full state (bones + morphs + eyes + cigar tip) for bit-exact determinism
    const bones = boneNumbers(man);
    const tip = cigarTipNow(man.head, localTip);
    const morphs: number[] = [];
    for (const skin of man.head.skins) {
      for (const w of skin.mesh.morphTargetInfluences!) morphs.push(w);
    }
    const eyeL = man.head.eyes.left!.quaternion;
    const eyeR = man.head.eyes.right!.quaternion;
    const payload = new Float64Array([
      tick,
      ...bones,
      ...morphs,
      eyeL.x,
      eyeL.y,
      eyeL.z,
      eyeL.w,
      eyeR.x,
      eyeR.y,
      eyeR.z,
      eyeR.w,
      tip[0],
      tip[1],
      tip[2],
    ]);
    hash.update(new Uint8Array(payload.buffer, payload.byteOffset, payload.byteLength));
    stepsChecked++;
  }

  man.dispose();
  return {
    minCigarToEyeM,
    minHandToEyeMidM,
    minHandToHeadCenterM,
    maxMorph,
    minMorph,
    maxViseme,
    maxSmile,
    maxBrow,
    maxBlink,
    eyeAngleSpreadRad,
    stepsChecked,
    digest: hash.digest("hex"),
  };
};

describe("Call 259: Sal speech + gaze + expression + blink + action interrupt concurrency audit", () => {
  it("runs all animation channels concurrently on both film and rough tiers with zero NaN, clamped [0,1] morphs, zero collisions, and bit-exact two-run determinism", async () => {
    await withPublicMen(async () => {
      for (const tier of TIERS) {
        const run1 = await runConcurrentTimeline(tier, 1987);
        const run2 = await runConcurrentTimeline(tier, 1987);

        // Bit-exact two-run determinism
        expect(run1.digest, `${tier} two-run sha256 determinism`).toBe(run2.digest);
        expect(run1.stepsChecked).toBeGreaterThan(150);

        // Morphs strictly clamped to [0, 1]
        expect(run1.minMorph, `${tier} min morph >= 0`).toBeGreaterThanOrEqual(0);
        expect(run1.maxMorph, `${tier} max morph <= 1`).toBeLessThanOrEqual(1);

        // Confirm every channel was genuinely active during the audit
        expect(run1.maxViseme, `${tier} speech visemes active`).toBeGreaterThan(0.15);
        expect(run1.maxSmile, `${tier} smile/laugh expression active`).toBeGreaterThan(0.1);
        expect(run1.maxBrow, `${tier} brow expression active`).toBeGreaterThan(0.05);
        expect(run1.maxBlink, `${tier} blink fired`).toBeGreaterThan(0.5);
        expect(run1.eyeAngleSpreadRad, `${tier} eye gaze shifts active`).toBeGreaterThan(0.05);

        // Zero cigar-in-eye or hand-in-head collisions
        // Eyeball radius is ~12 mm; cigar must stay well clear of both eyeballs (>= 45 mm).
        expect(run1.minCigarToEyeM, `${tier} cigar-to-eye clearance >= 45 mm`).toBeGreaterThanOrEqual(0.045);
        // Hands must never penetrate Sal's skull/face core (>= 90 mm from eye midpoint & head mount).
        expect(run1.minHandToEyeMidM, `${tier} hand-to-eye-midpoint clearance >= 90 mm`).toBeGreaterThanOrEqual(0.09);
        expect(run1.minHandToHeadCenterM, `${tier} hand-to-head-mount clearance >= 90 mm`).toBeGreaterThanOrEqual(0.09);

        console.log(
          `MEASURED Call 259 concurrency (${tier}, ${run1.stepsChecked} steps): digest=${run1.digest.slice(0, 16)}… morph=[${run1.minMorph.toFixed(3)}, ${run1.maxMorph.toFixed(3)}] viseme=${run1.maxViseme.toFixed(3)} smile=${run1.maxSmile.toFixed(3)} brow=${run1.maxBrow.toFixed(3)} blink=${run1.maxBlink.toFixed(3)} eyeSpread=${(run1.eyeAngleSpreadRad * 180 / Math.PI).toFixed(1)}deg minCigarEye=${(run1.minCigarToEyeM * 1000).toFixed(1)}mm minHandEyeMid=${(run1.minHandToEyeMidM * 1000).toFixed(1)}mm minHandHead=${(run1.minHandToHeadCenterM * 1000).toFixed(1)}mm`,
        );
      }
    });
  }, 60_000);

  it("handles extreme combined head-turn + viseme + brow/smile/laugh + full-blink overlays during mid-clip action interrupts on both tiers", async () => {
    await withPublicMen(async () => {
      const actions = [
        { action: "sip", variant: 0, before: "laugh" },
        { action: "fold", variant: 1, before: "sip" },
        { action: "deal", variant: 2, before: "fold" },
        { action: "laugh", variant: 1, before: "deal" },
        { action: "puff his cigar", variant: 0, before: "laugh" },
        { action: "push the pot", variant: 1, before: "puff his cigar" },
      ] as const;

      const extremes: ReadonlyArray<{
        label: string;
        head: { yaw: number; pitch: number; roll: number };
        eyes: { yaw: number; pitch: number };
        shapes: Record<string, number>;
      }> = [
        {
          label: "turn-left+laugh+blink+viseme",
          head: { yaw: 0.42, pitch: -0.15, roll: 0.08 },
          eyes: { yaw: 0.35, pitch: -0.15 },
          shapes: {
            jawOpen: 0.85,
            mouthFunnel: 0.65,
            mouthSmileLeft: 0.9,
            mouthSmileRight: 0.9,
            cheekSquintLeft: 0.75,
            cheekSquintRight: 0.75,
            browInnerUp: 0.8,
            browOuterUpLeft: 0.7,
            browOuterUpRight: 0.7,
            eyeBlinkLeft: 1.0,
            eyeBlinkRight: 1.0,
          },
        },
        {
          label: "turn-right+scowl+cards-down+viseme",
          head: { yaw: -0.42, pitch: 0.25, roll: -0.08 },
          eyes: { yaw: -0.35, pitch: 0.25 },
          shapes: {
            jawOpen: 0.6,
            mouthPucker: 0.7,
            browDownLeft: 0.95,
            browDownRight: 0.95,
            eyeSquintLeft: 0.6,
            eyeSquintRight: 0.6,
            eyeBlinkLeft: 0.0,
            eyeBlinkRight: 0.0,
          },
        },
      ];

      for (const tier of TIERS) {
        const man = await joinFromDisk(tier);
        seatSal(man, config);
        const localTip = cigarTipOf(man.head)!;
        const world = emptyWorld(config, 42);
        const baseFace = faceAt({ man: "Sal", world, tick: 0, config });

        let minCigarToEyeM = Infinity;
        let minHandToEyeMidM = Infinity;
        let minHandToHeadCenterM = Infinity;

        for (const [ai, item] of actions.entries()) {
          const startTick = 120 + ai * 80;
          world.men.Sal.action = item.action;
          world.men.Sal.variant = item.variant;
          world.men.Sal.actionSince = startTick;
          world.men.Sal.actionUntil = startTick + 180;
          world.men.Sal.cut = true;
          const prevBefore = { action: item.before, variant: 0, since: startTick - 40, line: null, lineSince: 0 };
          world.men.Sal.before = { ...prevBefore };
          world.men.Sal.cutOf = { ...prevBefore };
          world.men.Sal.befores = [{ ...prevBefore }];

          // Sample across the 9-step transition blend window and mid-clip peak
          for (const offsetTicks of [0, 4, 16, 36, 60]) {
            const tick = startTick + offsetTicks;
            world.tick = tick;
            for (const ex of extremes) {
              const face: Face = {
                ...structuredClone(baseFace),
                tick,
                head: { ...ex.head },
                eyes: { left: { ...ex.eyes }, right: { ...ex.eyes } },
                shapes: { ...baseFace.shapes, ...ex.shapes },
                blink: ex.shapes.eyeBlinkLeft ?? 0,
              };
              man.drawAt(world, tick, { face });
              assertFiniteAndClamped(man, `${tier} ${item.action} +${offsetTicks} ${ex.label}`);
              const tip = cigarTipNow(man.head, localTip);
              expect(Number.isFinite(tip[0]) && Number.isFinite(tip[1]) && Number.isFinite(tip[2])).toBe(true);
              const col = measureCollisions(man, localTip);
              minCigarToEyeM = Math.min(minCigarToEyeM, col.cigarToEyeM);
              minHandToEyeMidM = Math.min(minHandToEyeMidM, col.handToEyeMidM);
              minHandToHeadCenterM = Math.min(minHandToHeadCenterM, col.handToHeadCenterM);
            }
          }
        }

        expect(minCigarToEyeM, `${tier} extreme cigar-to-eye >= 45 mm`).toBeGreaterThanOrEqual(0.045);
        expect(minHandToEyeMidM, `${tier} extreme hand-to-eye-mid >= 90 mm`).toBeGreaterThanOrEqual(0.09);
        expect(minHandToHeadCenterM, `${tier} extreme hand-to-head-mount >= 90 mm`).toBeGreaterThanOrEqual(0.09);
        man.dispose();
      }
    });
  }, 60_000);
});
