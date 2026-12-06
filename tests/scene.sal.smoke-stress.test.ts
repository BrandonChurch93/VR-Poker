// Call 258: Cigar smoke anchor continuity, lamp-out dark-room smoke/ember check,
// 20-hand multi-interrupt determinism stress audit (`BuiltSal` + `Smoke` + `cards` + `tableSystem`),
// and full GPU resource disposal verification on both `film` and `rough` tiers.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config, look } from "../src/core/config";
import { emptyWorld, type FrameInfo, type World } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { cardOf } from "../src/game/cards";
import { builtCigarTip, builtSal, builtState } from "../src/scenes/sal/built";
import { TRANSITION_BLEND_STEPS, type BuiltSal } from "../src/scenes/sal/built/man";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import salPlaces from "../src/scenes/sal/built/places.json";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { plainName } from "../src/scenes/sal/built/wear";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import {
  cardsAt,
  dealCard,
  holdPoseOf,
  makeDeck,
  pickUpRow,
  salCardPoseFor,
} from "../src/scenes/table/cards";
import { TABLE } from "../src/scenes/table/layout";
import { buildSmoke, type LightsNow } from "../src/world";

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

const dist3 = (a: readonly number[], b: readonly number[]): number =>
  Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

const makeFrame = (tick: number, tier: "film" | "rough", seed = 2): FrameInfo => ({
  tick,
  shutter: 0,
  next: null,
  frame: tick,
  seed,
  tier,
  diagnostic: "none",
  captions: false,
});

const lightsFull: LightsNow = {
  lamp: 1,
  neon: 1,
  bulb: [0, 1.61, 0],
  pivot: [0, 2.3, 0],
};

const readStart = (smoke: ReturnType<typeof buildSmoke>, index: number): [number, number, number] => {
  const threads = smoke.group.getObjectByName("world.smoke.threads") as THREE.Mesh;
  const attr = threads.geometry.getAttribute("aStart") as THREE.InstancedBufferAttribute;
  return [attr.getX(index), attr.getY(index), attr.getZ(index)];
};

const assertFiniteSmokeGeometry = (smoke: ReturnType<typeof buildSmoke>, label: string): void => {
  for (const name of ["world.smoke.sheets", "world.smoke.threads"]) {
    const mesh = smoke.group.getObjectByName(name) as THREE.Mesh;
    expect(mesh, `${label} ${name} exists`).toBeDefined();
    for (const [attrName, attr] of Object.entries(mesh.geometry.attributes)) {
      const arr = attr.array as ArrayLike<number>;
      for (let i = 0; i < arr.length; i++) {
        expect(Number.isFinite(arr[i]), `${label} ${name}.${attrName}[${i}] finite`).toBe(true);
      }
    }
  }
};

const assertFiniteBones = (man: BuiltSal, label: string): void => {
  const p = new THREE.Vector3();
  const q = new THREE.Quaternion();
  for (const b of man.bones) {
    b.getWorldPosition(p);
    b.getWorldQuaternion(q);
    expect(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z), `${label} bone ${b.name} pos finite`).toBe(true);
    expect(Number.isFinite(q.x) && Number.isFinite(q.y) && Number.isFinite(q.z) && Number.isFinite(q.w), `${label} bone ${b.name} quat finite`).toBe(true);
  }
};

interface NightSnapshot {
  tick: number;
  bones: number[];
  cigar: [number, number, number];
  smokeStart0: [number, number, number];
  smokeStart1: [number, number, number];
  smokeWaveY: number;
  cards: number[];
}

const run20HandNight = async (tier: "film" | "rough", seed: number): Promise<{
  snapshots: NightSnapshot[];
  maxAnchorErr: number;
  maxAshtrayErr: number;
  stepCount: number;
  handCount: number;
}> => {
  const clock = clockNumbers(config);
  const k = clock.tickHz / clock.puppetStepHz; // 4
  const root = new THREE.Group();
  const drawer = await builtSal({
    site: "/",
    files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
    load: () => joinFromDisk(tier),
  })(SAL, { tier, root } as never, { config } as never);

  expect(builtState().drawn).toBe("built");
  const man = builtState().man!;
  const localTip = cigarTipOf(man.head)!;
  expect(localTip).not.toBeNull();

  const smokeParent = new THREE.Group();
  const smoke = buildSmoke(smokeParent, tier, [0, 1.53, 0], [1.2, 2.0, -1.9], builtCigarTip());
  const threads = smoke.group.getObjectByName("world.smoke.threads") as THREE.Mesh;
  const threadUniforms = (threads.material as unknown as { uniforms: { uWave: { value: THREE.Vector4 } } }).uniforms;
  const ashtray1 = look.smoke.thread.starts[1]!;

  const world: World = emptyWorld(config, seed);
  const ctx = { config, clock, seed } as never;
  tableSystem.init(world, ctx);

  // Deal Sal a 5-card hand held in his left hand fan
  const resetSalCards = (atTick: number): void => {
    world.things.list = [];
    makeDeck(world.things);
    for (let slot = 0; slot < 5; slot++) {
      const c = dealCard(world.things, cardOf((slot + atTick) % 52), "Sal", slot, atTick, clock);
      c.data.path = false;
      c.where = "table";
    }
    world.men.Sal.cards = "held";
    pickUpRow(world.things, "Sal", holdPoseOf("Sal"));
  };

  type Segment = {
    action: string;
    variant: number;
    steps: number;
    playOverride?: string;
    lamp?: number;
  };

  // 20 distinct poker hands exercising cigar-moving clips, puffs, laughs, folds, deals,
  // bet pushes, pot pushes, and mid-clip double interrupts (`sip -> fold -> idle`, `smoke -> deal`, `ash -> push-pot`).
  const hands: Segment[][] = [
    // Hand 1: full deal -> look -> puff -> push a bet -> idle
    [
      { action: "deal", variant: 0, steps: 20 },
      { action: "look at his cards", variant: 0, steps: 18 },
      { action: "puff his cigar", variant: 0, steps: 22 },
      { action: "push a bet", variant: 0, steps: 16 },
      { action: "idle", variant: 0, steps: 6 },
    ],
    // Hand 2: sip.3 interrupted mid-hand-hold -> fold -> idle
    [
      { action: "sip", variant: 2, steps: 16 },
      { action: "fold", variant: 0, steps: 3 },
      { action: "idle", variant: 0, steps: TRANSITION_BLEND_STEPS + 4 },
    ],
    // Hand 3: smoke (puff v1) interrupted mid-puff -> deal
    [
      { action: "puff his cigar", variant: 1, steps: 14 },
      { action: "deal", variant: 1, steps: 18 },
      { action: "idle", variant: 0, steps: 6 },
    ],
    // Hand 4: ash (idle-at-the-table.2) interrupted mid-hand-hold -> push the pot
    [
      { action: "idle", variant: 0, steps: 22, playOverride: "sal.action.idle-at-the-table.2" },
      { action: "push the pot", variant: 0, steps: 16 },
      { action: "idle", variant: 0, steps: 6 },
    ],
    // Hand 5: sip.1 full take & return -> laugh -> idle
    [
      { action: "sip", variant: 0, steps: 48 },
      { action: "laugh", variant: 0, steps: 14 },
      { action: "idle", variant: 0, steps: 6 },
    ],
    // Hand 6: dark-room (?lamp=0) puff v2 -> lean back -> idle
    [
      { action: "puff his cigar", variant: 2, steps: 18, lamp: 0 },
      { action: "lean back", variant: 2, steps: 16, lamp: 0 },
      { action: "idle", variant: 0, steps: 6, lamp: 0 },
    ],
    // Hand 7: sip.2 mid-hold interrupt -> push a bet -> pull in the pot
    [
      { action: "sip", variant: 1, steps: 20 },
      { action: "push a bet", variant: 1, steps: 12 },
      { action: "pull in the pot", variant: 0, steps: 14 },
      { action: "idle", variant: 0, steps: 6 },
    ],
    // Hand 8: deal the draw -> laugh v1 -> fold v1
    [
      { action: "deal the draw", variant: 0, steps: 16 },
      { action: "laugh", variant: 1, steps: 12 },
      { action: "fold", variant: 1, steps: 14 },
      { action: "idle", variant: 0, steps: 6 },
    ],
    // Hand 9: sip.3 -> sip.1 back-to-back interrupt -> idle
    [
      { action: "sip", variant: 2, steps: 14 },
      { action: "sip", variant: 0, steps: 16 },
      { action: "idle", variant: 0, steps: TRANSITION_BLEND_STEPS + 3 },
    ],
    // Hand 10: smoke v0 -> fold v2 -> laugh v2
    [
      { action: "puff his cigar", variant: 0, steps: 12 },
      { action: "fold", variant: 2, steps: 8 },
      { action: "laugh", variant: 2, steps: 12 },
      { action: "idle", variant: 0, steps: 6 },
    ],
    // Hand 11: ash full cycle (mouth -> R -> ash -> mouth)
    [
      { action: "idle", variant: 0, steps: 71, playOverride: "sal.action.idle-at-the-table.2" },
      { action: "idle", variant: 0, steps: 4 },
    ],
    // Hand 12: dark-room sip.3 -> fold -> idle
    [
      { action: "sip", variant: 2, steps: 15, lamp: 0 },
      { action: "fold", variant: 0, steps: 4, lamp: 0 },
      { action: "idle", variant: 0, steps: TRANSITION_BLEND_STEPS + 3, lamp: 0 },
    ],
    // Hand 13: deal v2 -> look v1 -> push a bet v2 -> push the pot
    [
      { action: "deal", variant: 2, steps: 14 },
      { action: "look at his cards", variant: 1, steps: 14 },
      { action: "push a bet", variant: 2, steps: 12 },
      { action: "push the pot", variant: 0, steps: 12 },
      { action: "idle", variant: 0, steps: 5 },
    ],
    // Hand 14: lean back v0 -> puff v1 -> deal v0
    [
      { action: "lean back", variant: 0, steps: 12 },
      { action: "puff his cigar", variant: 1, steps: 10 },
      { action: "deal", variant: 0, steps: 14 },
      { action: "idle", variant: 0, steps: 5 },
    ],
    // Hand 15: sip.2 -> fold -> puff v2 -> idle
    [
      { action: "sip", variant: 1, steps: 18 },
      { action: "fold", variant: 1, steps: 4 },
      { action: "puff his cigar", variant: 2, steps: 12 },
      { action: "idle", variant: 0, steps: 6 },
    ],
    // Hand 16: ash interrupted at s35 -> push the pot -> laugh v0
    [
      { action: "idle", variant: 0, steps: 35, playOverride: "sal.action.idle-at-the-table.2" },
      { action: "push the pot", variant: 0, steps: 10 },
      { action: "laugh", variant: 0, steps: 10 },
      { action: "idle", variant: 0, steps: 5 },
    ],
    // Hand 17: look v2 -> sip.3 -> idle
    [
      { action: "look at his cards", variant: 2, steps: 12 },
      { action: "sip", variant: 2, steps: 18 },
      { action: "idle", variant: 0, steps: TRANSITION_BLEND_STEPS + 2 },
    ],
    // Hand 18: smoke v2 -> deal -> sip.1 -> fold -> idle
    [
      { action: "puff his cigar", variant: 2, steps: 10 },
      { action: "deal", variant: 1, steps: 8 },
      { action: "sip", variant: 0, steps: 14 },
      { action: "fold", variant: 0, steps: 3 },
      { action: "idle", variant: 0, steps: TRANSITION_BLEND_STEPS + 2 },
    ],
    // Hand 19: lean back v1 -> laugh v1 -> pull in the pot
    [
      { action: "lean back", variant: 1, steps: 14 },
      { action: "laugh", variant: 1, steps: 10 },
      { action: "pull in the pot", variant: 0, steps: 14 },
      { action: "idle", variant: 0, steps: 5 },
    ],
    // Hand 20: final sip.3 -> fold -> idle -> clean home rest
    [
      { action: "sip", variant: 2, steps: 16 },
      { action: "fold", variant: 2, steps: 3 },
      { action: "idle", variant: 0, steps: TRANSITION_BLEND_STEPS + 5 },
    ],
  ];

  expect(hands.length).toBe(20);

  let tick = 100;
  let maxAnchorErr = 0;
  let maxAshtrayErr = 0;
  let stepCount = 0;
  const snapshots: NightSnapshot[] = [];
  const holdL = new THREE.Vector3();
  const boneP = new THREE.Vector3();
  const boneQ = new THREE.Quaternion();

  try {
    for (let h = 0; h < hands.length; h++) {
      resetSalCards(tick);
      world.men.Sal.before = null;
      world.men.Sal.befores = [];
      const segs = hands[h]!;

      for (const seg of segs) {
        if (seg.action !== world.men.Sal.action || seg.variant !== world.men.Sal.variant) {
          const prevEntry = {
            action: world.men.Sal.action,
            variant: world.men.Sal.variant,
            since: world.men.Sal.actionSince,
            line: world.men.Sal.lineId,
            lineSince: world.men.Sal.lineSince,
          };
          world.men.Sal.before = prevEntry;
          world.men.Sal.befores = [prevEntry, ...(world.men.Sal.befores ?? [])].slice(0, 4);
        }
        world.men.Sal.action = seg.action;
        world.men.Sal.variant = seg.variant;
        world.men.Sal.actionSince = tick;
        world.men.Sal.actionUntil = seg.action === "idle" ? tick : tick + Math.max(seg.steps + 20, 60) * k;

        const lamp = seg.lamp ?? 1;
        for (let s = 0; s < seg.steps; s++) {
          const t = tick + s * k;
          tableSystem.step(world, {} as never, t, ctx);
          if (seg.playOverride) {
            man.drawAt(world, t, { play: { name: seg.playOverride, step: s } });
          } else {
            man.drawAt(world, t);
          }

          const tip = builtCigarTip()!;
          const direct = cigarTipNow(man.head, localTip);
          expect(tip.every(Number.isFinite), `${tier} H${h + 1} ${seg.action}@${s} tip finite`).toBe(true);
          expect(dist3(tip, direct), `${tier} H${h + 1} ${seg.action}@${s} tip vs mesh`).toBeLessThan(1e-4);

          smoke.set({ ...lightsFull, lamp }, makeFrame(t, tier, seed), clock.tickHz, tip);
          const start0 = readStart(smoke, 0);
          const start1 = readStart(smoke, 1);
          const anchorErr = dist3(start0, tip);
          const ashErr = dist3(start1, ashtray1);
          maxAnchorErr = Math.max(maxAnchorErr, anchorErr);
          maxAshtrayErr = Math.max(maxAshtrayErr, ashErr);
          expect(anchorErr, `${tier} H${h + 1} ${seg.action}@${s} smoke anchor lag`).toBeLessThan(1e-4);
          expect(ashErr, `${tier} H${h + 1} ${seg.action}@${s} ashtray anchor`).toBeLessThan(1e-4);

          // Card poses must remain finite and valid on every step
          man.body.holds.L.getWorldPosition(holdL);
          const cardNums: number[] = [];
          for (let ci = 0; ci < 5; ci++) {
            const pose = salCardPoseFor(world.men.Sal, t, [holdL.x, holdL.y, holdL.z], ci, ci, 5);
            expect(pose.p.every(Number.isFinite), `${tier} H${h + 1} card ${ci} pos finite`).toBe(true);
            expect(pose.q.every(Number.isFinite), `${tier} H${h + 1} card ${ci} quat finite`).toBe(true);
            expect(pose.p[1]).toBeGreaterThanOrEqual(TABLE.feltY - 1e-4);
            cardNums.push(pose.p[0], pose.p[1], pose.p[2], pose.q[0], pose.q[1], pose.q[2], pose.q[3]);
          }

          // Sample determinism checkpoints periodically (every 8 steps + first/last step of every segment)
          if (s === 0 || s === seg.steps - 1 || stepCount % 8 === 0) {
            assertFiniteBones(man, `${tier} H${h + 1} ${seg.action}@${s}`);
            const bones: number[] = [];
            for (const b of man.bones) {
              b.getWorldPosition(boneP);
              b.getWorldQuaternion(boneQ);
              bones.push(boneP.x, boneP.y, boneP.z, boneQ.x, boneQ.y, boneQ.z, boneQ.w);
            }
            snapshots.push({
              tick: t,
              bones,
              cigar: [...tip],
              smokeStart0: [...start0],
              smokeStart1: [...start1],
              smokeWaveY: threadUniforms.uWave.value.y,
              cards: cardNums,
            });
          }
          stepCount++;
        }
        tick += seg.steps * k;
      }
      // Verify tableSystem kept all 5 Sal cards accounted for (either in fan or laid in row)
      const inFan = cardsAt(world.things, "fan", "Sal").length;
      const inRow = cardsAt(world.things, "row", "Sal").length;
      expect(inFan + inRow, `${tier} H${h + 1} card conservation`).toBe(5);
    }

    assertFiniteSmokeGeometry(smoke, `${tier} post-20-hands`);
    return { snapshots, maxAnchorErr, maxAshtrayErr, stepCount, handCount: hands.length };
  } finally {
    smoke.dispose();
    drawer.dispose?.();
  }
};

describe("Call 258: Cigar smoke anchor continuity, lamp-out dark-room check, 20-hand determinism stress audit & GPU disposal", () => {
  it("tracks cigar ember smoke anchor with zero detachment, zero NaN, and zero orphaned ashtray smoke across smoke, ash, sip, fold, laugh, and mid-action interrupts on film and rough", async () => {
    await withPublicMen(async () => {
      const clock = clockNumbers(config);
      const k = clock.tickHz / clock.puppetStepHz;
      const ashtray1 = look.smoke.thread.starts[1]!;

      for (const tier of ["film", "rough"] as const) {
        const root = new THREE.Group();
        const drawer = await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: () => joinFromDisk(tier),
        })(SAL, { tier, root } as never, { config } as never);

        const man = builtState().man!;
        const localTip = cigarTipOf(man.head)!;
        const smoke = buildSmoke(new THREE.Group(), tier, [0, 1.53, 0], [1.2, 2.0, -1.9], builtCigarTip());
        const world = emptyWorld(config, 2);

        try {
          // 0. Home rest (with still face) matches places.json cigarTip
          const still = structuredClone(faceAt({ man: "Sal", world, tick: 0, config }));
          still.head = { yaw: 0, pitch: 0, roll: 0 };
          still.shoulders = { yaw: 0 };
          still.breath = { ...still.breath, chest: 0 };
          man.drawAt(world, 0, { play: { name: "sal.action.idle-at-the-table.1", step: 0 }, face: still });
          const restTip = builtCigarTip()!;
          expect(dist3(restTip, salPlaces.cigarTip), `${tier} home rest cigarTip`).toBeLessThan(1e-3);

          // 1. Named standalone clips: smoke (puff), ash (idle-at-the-table.2), sip.3, fold.1, laugh.1
          const singleClips = [
            "sal.action.idle-at-the-table.1",
            "sal.action.idle-at-the-table.4",
            "sal.action.idle-at-the-table.2",
            "sal.action.sip.3",
            "sal.action.fold.1",
            "sal.action.laugh.1",
          ] as const;

          for (const clipName of singleClips) {
            const clip = man.clips.get(clipName)!;
            expect(clip, `${tier} clip ${clipName}`).toBeDefined();
            for (let s = 0; s < clip.steps; s++) {
              const t = 100 + s * k;
              man.drawAt(world, t, { play: { name: clipName, step: s } });
              const tip = builtCigarTip()!;
              const direct = cigarTipNow(man.head, localTip);
              expect(tip.every(Number.isFinite), `${tier} ${clipName}@${s} finite`).toBe(true);
              expect(dist3(tip, direct), `${tier} ${clipName}@${s} tip vs mesh`).toBeLessThan(1e-4);

              smoke.set(lightsFull, makeFrame(t, tier), clock.tickHz, tip);
              const start0 = readStart(smoke, 0);
              const start1 = readStart(smoke, 1);
              // Thread 0 tightly tracks active ember; thread 1 stays anchored at ashtray (zero swap/orphan)
              expect(dist3(start0, tip), `${tier} ${clipName}@${s} thread0 lag`).toBeLessThan(1e-4);
              expect(dist3(start1, ashtray1), `${tier} ${clipName}@${s} thread1 ashtray`).toBeLessThan(1e-4);
              expect(dist3(start0, start1), `${tier} ${clipName}@${s} distinct threads`).toBeGreaterThan(0.15);
            }
          }

          // 2. Named interrupt sequences: sip -> fold -> idle, smoke -> deal, ash -> push-pot
          const interruptSequences: {
            label: string;
            segs: { action: string; variant: number; steps: number; playOverride?: string }[];
          }[] = [
            {
              label: "sip -> fold -> idle",
              segs: [
                { action: "sip", variant: 2, steps: 16 },
                { action: "fold", variant: 0, steps: 3 },
                { action: "idle", variant: 0, steps: TRANSITION_BLEND_STEPS + 4 },
              ],
            },
            {
              label: "smoke -> deal",
              segs: [
                { action: "puff his cigar", variant: 1, steps: 14 },
                { action: "deal", variant: 0, steps: TRANSITION_BLEND_STEPS + 6 },
              ],
            },
            {
              label: "ash -> push-pot",
              segs: [
                { action: "idle", variant: 0, steps: 25, playOverride: "sal.action.idle-at-the-table.2" },
                { action: "push the pot", variant: 0, steps: TRANSITION_BLEND_STEPS + 6 },
              ],
            },
          ];

          for (const seq of interruptSequences) {
            const w = emptyWorld(config, 2);
            let t = 200;
            for (const seg of seq.segs) {
              const prevEntry = {
                action: w.men.Sal.action,
                variant: w.men.Sal.variant,
                since: w.men.Sal.actionSince,
                line: w.men.Sal.lineId,
                lineSince: w.men.Sal.lineSince,
              };
              w.men.Sal.before = prevEntry;
              w.men.Sal.befores = [prevEntry, ...(w.men.Sal.befores ?? [])].slice(0, 4);
              w.men.Sal.action = seg.action;
              w.men.Sal.variant = seg.variant;
              w.men.Sal.actionSince = t;
              w.men.Sal.actionUntil = seg.action === "idle" ? t : t + (seg.steps + 30) * k;

              for (let s = 0; s < seg.steps; s++) {
                const tickNow = t + s * k;
                if (seg.playOverride) man.drawAt(w, tickNow, { play: { name: seg.playOverride, step: s } });
                else man.drawAt(w, tickNow);

                const tip = builtCigarTip()!;
                expect(tip.every(Number.isFinite), `${tier} ${seq.label} ${seg.action}@${s} tip finite`).toBe(true);
                smoke.set(lightsFull, makeFrame(tickNow, tier), clock.tickHz, tip);
                expect(dist3(readStart(smoke, 0), tip), `${tier} ${seq.label} ${seg.action}@${s} lag`).toBeLessThan(1e-4);
                expect(dist3(readStart(smoke, 1), ashtray1), `${tier} ${seq.label} ${seg.action}@${s} ashtray`).toBeLessThan(1e-4);
              }
              t += seg.steps * k;
            }
          }

          // 3. Non-finite tip guard in Smoke: passing NaN/Infinity never poisons aStart
          smoke.set(lightsFull, makeFrame(999, tier), clock.tickHz, [Number.NaN, Number.POSITIVE_INFINITY, 0]);
          assertFiniteSmokeGeometry(smoke, `${tier} non-finite guard`);
          expect(dist3(readStart(smoke, 0), look.smoke.thread.starts[0]!)).toBeLessThan(1e-5);
        } finally {
          smoke.dispose();
          drawer.dispose?.();
        }
      }
    });
  });

  it("verifies ?lamp=0 dark-room smoke lighting (zero lamp/emissive glow) and cigar ember behavior on film and rough", async () => {
    await withPublicMen(async () => {
      const clock = clockNumbers(config);

      for (const tier of ["film", "rough"] as const) {
        const root = new THREE.Group();
        const drawer = await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: () => joinFromDisk(tier),
        })(SAL, { tier, root } as never, { config } as never);

        const man = builtState().man!;
        const smoke = buildSmoke(new THREE.Group(), tier, [0, 1.53, 0], [1.2, 2.0, -1.9], builtCigarTip());
        const sheets = smoke.group.getObjectByName("world.smoke.sheets") as THREE.Mesh;
        const threads = smoke.group.getObjectByName("world.smoke.threads") as THREE.Mesh;
        const uniforms = (threads.material as unknown as {
          uniforms: {
            uLamp: { value: THREE.Color };
            uNeon: { value: THREE.Color };
            uFill: { value: THREE.Color };
            flagged: { value: number };
          };
        }).uniforms;

        try {
          // 1. Lamp out (?lamp=0, neon=1): uLamp is strictly 0, fill stays dark (< 0.03 linear)
          smoke.set({ ...lightsFull, lamp: 0, neon: 1 }, makeFrame(100, tier), clock.tickHz, builtCigarTip());
          expect(uniforms.uLamp.value.r, `${tier} lamp=0 uLamp.r`).toBe(0);
          expect(uniforms.uLamp.value.g, `${tier} lamp=0 uLamp.g`).toBe(0);
          expect(uniforms.uLamp.value.b, `${tier} lamp=0 uLamp.b`).toBe(0);
          expect(uniforms.flagged.value).toBe(0);
          expect(Math.max(uniforms.uFill.value.r, uniforms.uFill.value.g, uniforms.uFill.value.b)).toBeLessThan(0.03);

          // 2. Full blackout (lamp=0, neon=0): both uLamp and uNeon are strictly 0
          smoke.set({ ...lightsFull, lamp: 0, neon: 0 }, makeFrame(104, tier), clock.tickHz, builtCigarTip());
          expect(uniforms.uLamp.value.toArray()).toEqual([0, 0, 0]);
          expect(uniforms.uNeon.value.toArray()).toEqual([0, 0, 0]);

          // 3. Verify smoke shaders have zero self-illumination/emissive and guard zero-length normalize()
          for (const mesh of [sheets, threads]) {
            const mat = mesh.material as THREE.MeshBasicMaterial;
            const shader = { uniforms: {}, vertexShader: "", fragmentShader: "" };
            mat.onBeforeCompile(shader as never, null as never);
            expect(shader.fragmentShader).toContain("vec3 lit = uColour * smokeLight(vRoom);");
            expect(shader.fragmentShader).toContain("d2 > 1e-8");
            expect(shader.fragmentShader).not.toMatch(/emissive/i);
            if (mesh === threads) {
              expect(shader.vertexShader).toContain("dot(rawSide, rawSide) > 1e-8");
            }
          }

          // 4. Cigar ember material: stays warm & bounded at rest, flares during puff, returns cleanly to base
          const world = emptyWorld(config, 2);
          man.drawAt(world, 0, { play: { name: "sal.action.idle-at-the-table.1", step: 0 } });
          const emberMats: THREE.MeshStandardMaterial[] = [];
          man.head.own?.node.traverse((o) => {
            const m = o as THREE.Mesh;
            if (!m.isMesh || !m.material) return;
            const list = Array.isArray(m.material) ? m.material : [m.material];
            for (const mat of list) {
              if (plainName(mat.name) === "clay_ember") emberMats.push(mat as THREE.MeshStandardMaterial);
            }
          });
          expect(emberMats.length, `${tier} clay_ember found`).toBeGreaterThan(0);

          const baseIntensity = emberMats[0]!.emissiveIntensity;
          const baseEmissive = emberMats[0]!.emissive.clone();
          // Ruling B356 (Dec 4, 4:17 PM MT): head file clay_ember.001 is source for cigar look (emissiveStrength 2.4 + emissiveMap);
          // scene holds puff glow relative to that base.
          expect(baseIntensity).toBeCloseTo(2.4, 4);
          expect(emberMats[0]!.emissiveMap).not.toBeNull();
          expect(baseEmissive.getHex()).not.toBe(0);

          // Mid-puff flares ember
          man.drawAt(world, 60, { play: { name: "sal.action.idle-at-the-table.1", step: 15 } });
          expect(emberMats[0]!.emissiveIntensity).toBeGreaterThan(baseIntensity + 5);

          // Back to idle restores exact base ember
          man.drawAt(world, 120, { play: { name: "sal.action.fold.1", step: 0 } });
          expect(emberMats[0]!.emissiveIntensity).toBeCloseTo(baseIntensity, 5);
          expect(emberMats[0]!.emissive.r).toBeCloseTo(baseEmissive.r, 5);
          expect(emberMats[0]!.emissive.g).toBeCloseTo(baseEmissive.g, 5);
          expect(emberMats[0]!.emissive.b).toBeCloseTo(baseEmissive.b, 5);
        } finally {
          smoke.dispose();
          drawer.dispose?.();
        }
      }
    });
  });

  it("achieves bit-exact two-run determinism with zero NaN and bounded smoke-anchor error across a 20-hand multi-interrupt night on film and rough", async () => {
    await withPublicMen(async () => {
      for (const tier of ["film", "rough"] as const) {
        const runA = await run20HandNight(tier, 2);
        const runB = await run20HandNight(tier, 2);

        expect(runA.handCount).toBe(20);
        expect(runA.stepCount).toBeGreaterThan(700);
        expect(runA.stepCount).toBe(runB.stepCount);
        expect(runA.maxAnchorErr, `${tier} 20-hand max smoke anchor error`).toBeLessThan(1e-4);
        expect(runA.maxAshtrayErr, `${tier} 20-hand max ashtray anchor error`).toBeLessThan(1e-4);
        expect(runA.snapshots.length).toBe(runB.snapshots.length);

        for (let i = 0; i < runA.snapshots.length; i++) {
          const a = runA.snapshots[i]!;
          const b = runB.snapshots[i]!;
          expect(a.tick).toBe(b.tick);
          expect(a.cigar, `${tier} snap ${i} cigar bit-exact`).toEqual(b.cigar);
          expect(a.smokeStart0, `${tier} snap ${i} smokeStart0 bit-exact`).toEqual(b.smokeStart0);
          expect(a.smokeStart1, `${tier} snap ${i} smokeStart1 bit-exact`).toEqual(b.smokeStart1);
          expect(a.smokeWaveY, `${tier} snap ${i} smokeWaveY bit-exact`).toBe(b.smokeWaveY);
          expect(a.bones, `${tier} snap ${i} bones bit-exact`).toEqual(b.bones);
          expect(a.cards, `${tier} snap ${i} cards bit-exact`).toEqual(b.cards);
        }
      }
    });
  }, 60_000);

  it("cleanly disposes all Sal drawer and Smoke GPU geometries, materials, and owned textures with zero leaks on film and rough", async () => {
    await withPublicMen(async () => {
      for (const tier of ["film", "rough"] as const) {
        const stageRoot = new THREE.Group();
        const drawer = await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: () => joinFromDisk(tier),
        })(SAL, { tier, root: stageRoot } as never, { config } as never);

        const man = builtState().man!;
        const smokeParent = new THREE.Group();
        const smoke = buildSmoke(smokeParent, tier, [0, 1.53, 0], [1.2, 2.0, -1.9], builtCigarTip());

        // Exercise cigar in hand before disposal to ensure disposal catches held own.node too
        const world = emptyWorld(config, 2);
        man.drawAt(world, 64, { play: { name: "sal.action.sip.3", step: 16 } });
        expect(man.head.own?.heldBy).toBe("R");

        const geos = new Set<THREE.BufferGeometry>();
        const mats = new Set<THREE.Material>();
        const ownedTex = new Set<THREE.Texture>();
        const sharedTex = new Set<THREE.Texture>();

        for (const subtree of [man.root, smoke.group]) {
          subtree.traverse((o) => {
            const mesh = o as THREE.Mesh;
            if (!mesh.isMesh) return;
            if (mesh.geometry) geos.add(mesh.geometry);
            const list = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
            for (const m of list) {
              mats.add(m);
              for (const val of Object.values(m as unknown as Record<string, unknown>)) {
                if (val instanceof THREE.Texture) {
                  if (val.name.startsWith("world.layer.")) sharedTex.add(val);
                  else ownedTex.add(val);
                }
              }
            }
          });
        }

        const disposedGeos = new Set<THREE.BufferGeometry>();
        const disposedMats = new Set<THREE.Material>();
        const disposedOwnedTex = new Set<THREE.Texture>();
        const disposedSharedTex = new Set<THREE.Texture>();

        for (const g of geos) {
          const orig = g.dispose.bind(g);
          g.dispose = () => {
            disposedGeos.add(g);
            orig();
          };
        }
        for (const m of mats) {
          const orig = m.dispose.bind(m);
          m.dispose = () => {
            disposedMats.add(m);
            orig();
          };
        }
        for (const t of ownedTex) {
          const orig = t.dispose.bind(t);
          t.dispose = () => {
            disposedOwnedTex.add(t);
            orig();
          };
        }
        for (const t of sharedTex) {
          const orig = t.dispose.bind(t);
          t.dispose = () => {
            disposedSharedTex.add(t);
            orig();
          };
        }

        smoke.dispose();
        drawer.dispose?.();

        expect(disposedGeos.size, `${tier} all geometries disposed`).toBe(geos.size);
        expect(disposedMats.size, `${tier} all materials disposed`).toBe(mats.size);
        expect(disposedOwnedTex.size, `${tier} all owned textures disposed`).toBe(ownedTex.size);
        expect(disposedSharedTex.size, `${tier} shared world.layer textures preserved`).toBe(0);
        expect(stageRoot.children.length, `${tier} Sal root detached`).toBe(0);
        expect(smokeParent.children.length, `${tier} smoke group detached`).toBe(0);
        expect(builtState().man, `${tier} builtState cleared`).toBeNull();
        expect(builtCigarTip(), `${tier} builtCigarTip null after dispose`).toBeNull();
      }
    });
  });
});
