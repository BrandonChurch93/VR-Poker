// A MAN'S CARD ON ITS WAY BETWEEN HIS ROW AND HIS HAND GOES OVER WHAT STANDS ON THAT WAY (the lead's B8040 (3),
// Dec 15, 2026: "the cards carried in the hand through the glass and the stacks").
//
// What is read: `fanWayPose` of src/scenes/table/cards.ts, the place and turn the table's drawer gives a card
// that is `share` of its way from its place in the row to its place in the hand (draw.ts, carryFan). No scene
// is built: the hand's place is MADE UP here (Vince's as MEASURED on the night of seed 2, tick 5020, the three
// men built, rough: his cards in his hand at -608, 861, -117 mm, 121 mm over the felt, his glass between that
// and his row), so these rows hold the table's way and not a man's hold. A point of the card is IN a thing when
// it is inside the thing's outline seen from above and under its top.
//   1. Vince's five cards, up and down, with his glass where the layout stands it: no card is over 1 mm in it at
//      any of 36 places of the way; a tick's step of the way (a ninth of it) is 58 mm at the most; the ends are
//      the row's place and the hand's;
//   2. with nothing on the way the way is the straight one, to the last digit: a glass that stands beside it
//      lifts nothing;
//   3. the way does not jump as the hand moves: the hand is taken across the table 1 mm at a time with the
//      card a third and two thirds up, and the card goes 4 mm at the most for each;
//   4. what it cannot go over it is not thrown up at: with a bottle (280 mm) on the way it is the straight one;
//   5. Donnie's five cards and a pile of eight of his stacks beside his row: no card is over 1 mm in a stack.
//   6. AS DRAWN, the three men built (rough), the first 9,000 ticks of the night of seed 2 (the deal, the men
//      take their cards up, the draw, the cards laid down): each tick every card of Vince's that is on a way
//      between his row and his hand (`data.fanUp`, on no path, in no hand of the player's) is read where the
//      table's one mesh of cards has it, and is over 1 mm in his glass on no tick. This is the row that holds
//      the drawer to it (draw.ts, carryFan, gives the way the things). The other men's are printed.
// Ticks and places are asserted; nothing is timed. MEASURED in Node; nothing here is read in a headset
// (Headset: UNKNOWN).
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Pose, Quat, Stage, Thing, Vec3, World } from "../src/core/world";
import { builtDonnie, builtDonnieState } from "../src/scenes/donnie/built";
import { joinDonnie } from "../src/scenes/donnie/built/man";
import { DONNIE } from "../src/scenes/donnie/character";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { joinFromDisk as joinSalFromDisk, parseGlb } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import { fanWayPose, rowCardPose } from "../src/scenes/table/cards";
import { kindOf, qAxis, qMul, qTurn, qUnit } from "../src/scenes/table/kinds";
import { TABLE, placeOf } from "../src/scenes/table/layout";
import { builtState as builtVinceState, builtVince } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";
import { readTheList } from "../src/sound/testing/listread";

/** Deeper than this inside a thing is a pass through it, metres. */
const INSIDE_M = 0.001;
/** A tick's step of the way, at the most, metres (under STEPS.stepMostM, 60 mm, with room for the hand's own). */
const STEP_MOST_M = 0.058;
/** The ticks on which a way goes on (cards.ts: three in four of FAN_WAY_TICKS). */
const WAY_STEPS = 9;
const PLACES = 36;

const CARD = kindOf("card");
/** 35 points of a card's outline and inside, at `p`, turned by `q`. */
const pointsOf = (p: Vec3, q: Quat): Vec3[] => {
  const out: Vec3[] = [];
  const u = qUnit(q);
  for (let a = 0; a <= 4; a++)
    for (let b = 0; b <= 6; b++) {
      const l = qTurn(u, [CARD.size[0] * (a / 4 - 0.5), 0, CARD.size[2] * (b / 6 - 0.5)]);
      out.push([p[0] + l[0], p[1] + l[1], p[2] + l[2]]);
    }
  return out;
};
/** How deep the deepest of the points lies in `g`: inside its outline seen from above and under its top, metres (0 or less: none). */
const deepIn = (pts: readonly Vec3[], g: Thing): number => {
  const K = kindOf(g.kind);
  const q = qUnit(g.q);
  const back: Quat = [-q[0], -q[1], -q[2], q[3]];
  let deep = -Infinity;
  for (const p of pts) {
    const l = qTurn(back, [p[0] - g.p[0], p[1] - g.p[1], p[2] - g.p[2]]);
    const under = K.size[1] / 2 - l[1];
    const side = K.shape === "disc" ? K.size[0] / 2 - Math.hypot(l[0], l[2]) : Math.min(K.size[0] / 2 - Math.abs(l[0]), K.size[2] / 2 - Math.abs(l[2]));
    deep = Math.max(deep, Math.min(under, side));
  }
  return deep;
};
const standing = (id: string, kind: string, x: number, z: number, under = TABLE.feltY, yaw = 0): Thing => ({
  id,
  kind,
  p: [x, under + kindOf(kind).size[1] / 2, z],
  q: qAxis([0, 1, 0], yaw),
  v: [0, 0, 0],
  w: [0, 0, 0],
  asleep: true,
  heldBy: null,
  owner: null,
  where: "table",
  data: {},
}) as unknown as Thing;
/** A made-up place in a hand: the row's turn swung `degrees` about the row's own line, as a card stands up in a hand. */
const inHandOf = (row: Pose, at: Vec3, degrees: number): Pose => {
  const along = qTurn(row.q, [1, 0, 0]);
  return { p: at, q: qUnit(qMul(qAxis(along, (degrees * Math.PI) / 180), row.q)) };
};
const far = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

interface Way { inside: string[]; deepest: number; longest: number; lift: number; ends: number }
/** One card's way read at PLACES places: what it is in, its longest tick's step, its most lift over the straight way. */
const readWay = (row: Pose, inHand: Pose, things: readonly Thing[] | undefined, name: string): Way => {
  const out: Way = { inside: [], deepest: 0, longest: 0, lift: 0, ends: 0 };
  const at: Vec3[] = [];
  for (let k = 0; k <= PLACES; k++) {
    const s = k / PLACES;
    const pose = things ? fanWayPose(row, inHand, s, inHand.p, false, things) : fanWayPose(row, inHand, s, inHand.p, false);
    at.push(pose.p);
    out.lift = Math.max(out.lift, pose.p[1] - (row.p[1] + (inHand.p[1] - row.p[1]) * s));
    // The ends are the row's and the hand's: where the hand holds the card is the hand's.
    if (k === 0 || k === PLACES) continue;
    const pts = pointsOf(pose.p, pose.q);
    for (const g of things ?? []) {
      const deep = deepIn(pts, g);
      if (deep > INSIDE_M) out.inside.push(`${name} at ${k} of ${PLACES}: ${(deep * 1000).toFixed(1)} mm in ${g.id}`);
      if (deep > out.deepest) out.deepest = deep;
    }
  }
  const tick = PLACES / WAY_STEPS;
  for (let k = 0; k + tick <= PLACES; k++) out.longest = Math.max(out.longest, far(at[k]!, at[k + tick]!));
  out.ends = Math.max(far(at[0]!, row.p), far(at[PLACES]!, inHand.p));
  return out;
};

const VINCE_HAND: Vec3 = [-0.608, 0.861, -0.117];
const vinceGlass = (): Thing => {
  const at = placeOf("glass.Vince").at;
  return standing("glass.Vince", "glass", at[0], at[1]);
};

describe("a man's card between his row and his hand goes over what stands on its way (B8040, 3)", () => {
  it("1. Vince's five cards and his glass: none is in it on the way, a tick's step is 58 mm at the most, the ends are the row's and the hand's", () => {
    const glass = vinceGlass();
    const things = [glass];
    const before: string[] = [];
    const inside: string[] = [];
    let longest = 0;
    let lift = 0;
    let ends = 0;
    let deepestBefore = 0;
    for (let slot = 0; slot < 5; slot++) {
      const row = rowCardPose("Vince", slot, false);
      const inHand = inHandOf(row, [VINCE_HAND[0], VINCE_HAND[1] + 0.003 * slot, VINCE_HAND[2] + 0.004 * (slot - 2)], 27);
      const straight = readWay(row, inHand, undefined, `slot ${slot}`);
      const asStraight = { ...straight, inside: [] as string[] };
      // The straight way of the same card, asked against the glass (what was drawn before).
      for (let k = 1; k < PLACES; k++) {
        const pose = fanWayPose(row, inHand, k / PLACES, inHand.p, false);
        const deep = deepIn(pointsOf(pose.p, pose.q), glass);
        if (deep > INSIDE_M) asStraight.inside.push(`slot ${slot} at ${k}`);
        deepestBefore = Math.max(deepestBefore, deep);
      }
      before.push(...asStraight.inside);
      const way = readWay(row, inHand, things, `slot ${slot}`);
      inside.push(...way.inside);
      longest = Math.max(longest, way.longest);
      lift = Math.max(lift, way.lift);
      ends = Math.max(ends, way.ends);
    }
    console.log(
      `MEASURED Vince's five cards, row to a made-up hand at ${VINCE_HAND.map((x) => (x * 1000).toFixed(0)).join(", ")} mm, his glass at its place, ${PLACES - 1} places of each way: on the straight way ${before.length} places in the glass (the deepest ${(deepestBefore * 1000).toFixed(1)} mm); on the way as given with the things: ${inside.length} places; the longest tick's step ${(longest * 1000).toFixed(1)} mm; the most lift over the straight way ${(lift * 1000).toFixed(1)} mm`,
    );
    expect(before.length, "the straight way goes through the glass (the case is the one asked)").toBeGreaterThan(0);
    expect(inside, "places of a card in the glass on its way").toEqual([]);
    expect(longest, "the longest step of a tick, metres").toBeLessThanOrEqual(STEP_MOST_M);
    expect(ends, "how far the ends are from the row's place and the hand's, metres").toBeLessThan(1e-9);
  });

  it("2. with nothing on the way it is the straight way: a glass beside it lifts nothing", () => {
    const beside = standing("glass.beside", "glass", -0.42, 0.14);
    let most = 0;
    for (let slot = 0; slot < 5; slot++) {
      const row = rowCardPose("Vince", slot, false);
      const inHand = inHandOf(row, VINCE_HAND, 27);
      for (let k = 0; k <= PLACES; k++) {
        const a = fanWayPose(row, inHand, k / PLACES, inHand.p, false);
        for (const things of [[], [beside]] as Thing[][]) {
          const b = fanWayPose(row, inHand, k / PLACES, inHand.p, false, things);
          most = Math.max(most, far(a.p, b.p), Math.abs(a.q[0] - b.q[0]) + Math.abs(a.q[1] - b.q[1]) + Math.abs(a.q[2] - b.q[2]) + Math.abs(a.q[3] - b.q[3]));
        }
      }
    }
    expect(most, "the most the way differs from the straight one").toBe(0);
  });

  it("3. the way does not jump as the hand moves: 1 mm of the hand is 4 mm of the card at the most", () => {
    const things = [vinceGlass()];
    const row = rowCardPose("Vince", 2, false);
    let most = 0;
    let mostAt = "";
    let lifted = 0;
    for (const share of [1 / 3, 2 / 3]) {
      let was: Vec3 | null = null;
      for (let mm = -400; mm <= 250; mm++) {
        const hand: Vec3 = [VINCE_HAND[0], VINCE_HAND[1], mm / 1000];
        const inHand = inHandOf(row, hand, 27);
        const p = fanWayPose(row, inHand, share, inHand.p, false, things).p;
        if (p[1] - (row.p[1] + (inHand.p[1] - row.p[1]) * share) > 0.001) lifted += 1;
        if (was) {
          const d = far(p, was);
          if (d > most) {
            most = d;
            mostAt = `the hand at z ${mm} mm, the card ${share.toFixed(2)} up`;
          }
        }
        was = p;
      }
    }
    console.log(`MEASURED the hand taken from z -400 to 250 mm, 1 mm at a time, the card a third and two thirds up: the most the card goes for 1 mm of the hand ${(most * 1000).toFixed(2)} mm (${mostAt}); places with the card lifted over 1 mm: ${lifted} of 1302`);
    expect(lifted, "the sweep takes the way on to the glass and off it").toBeGreaterThan(50);
    expect(lifted).toBeLessThan(1250);
    expect(most, `the most a card goes for 1 mm of the hand, metres: ${mostAt}`).toBeLessThanOrEqual(0.004);
  });

  it("4. what it cannot go over it is not thrown up at: a bottle on the way lifts nothing", () => {
    const at = placeOf("glass.Vince").at;
    const bottle = standing("bottle.made-up", "whiskey_bottle", at[0], at[1]);
    let most = 0;
    for (let slot = 0; slot < 5; slot++) {
      const row = rowCardPose("Vince", slot, false);
      const inHand = inHandOf(row, VINCE_HAND, 27);
      for (let k = 0; k <= PLACES; k++) most = Math.max(most, far(fanWayPose(row, inHand, k / PLACES, inHand.p, false).p, fanWayPose(row, inHand, k / PLACES, inHand.p, false, [bottle]).p));
    }
    console.log(`MEASURED a bottle (280 mm) where Vince's glass stands: the most the way differs from the straight one ${(most * 1000).toFixed(2)} mm`);
    expect(most, "the most the way differs from the straight one, metres").toBeLessThan(1e-9);
  });

  it("5. Donnie's five cards and a pile of eight of his stacks beside his row: none is in a stack on the way", () => {
    const stack = kindOf("stack");
    const pile: Thing[] = [];
    // As his stacks lie on the night of seed 2 (MEASURED, tick 4699: stack.Donnie.4 at 343, 5 mm): long side across his row's line, 12 mm clear of his cards where they lie.
    for (let n = 0; n < 8; n++) pile.push(standing(`stack.made-up.${n}`, "stack", 0.343, 0.005, TABLE.feltY + n * stack.size[1], Math.PI / 2));
    for (let slot = 0; slot < 5; slot++) {
      const lies = rowCardPose("Donnie", slot, false);
      expect(pile.every((g) => deepIn(pointsOf(lies.p, lies.q), g) <= 0), "the pile is clear of the cards where they lie").toBe(true);
    }
    const hand: Vec3 = [0.6, 0.87, 0.1];
    const inside: string[] = [];
    let before = 0;
    let longest = 0;
    let lift = 0;
    for (let slot = 0; slot < 5; slot++) {
      const row = rowCardPose("Donnie", slot, false);
      const inHand = inHandOf(row, [hand[0], hand[1] + 0.003 * slot, hand[2] + 0.004 * (slot - 2)], 100);
      for (let k = 1; k < PLACES; k++) {
        const pose = fanWayPose(row, inHand, k / PLACES, inHand.p, false);
        const pts = pointsOf(pose.p, pose.q);
        if (pile.some((g) => deepIn(pts, g) > INSIDE_M)) before += 1;
      }
      const way = readWay(row, inHand, pile, `slot ${slot}`);
      inside.push(...way.inside);
      longest = Math.max(longest, way.longest);
      lift = Math.max(lift, way.lift);
    }
    console.log(`MEASURED Donnie's five cards, row to a made-up hand at ${hand.map((x) => (x * 1000).toFixed(0)).join(", ")} mm, a pile of 8 stacks (48 mm) at 343, 5 mm: on the straight way ${before} places in a stack; as given with the things: ${inside.length}; the longest tick's step ${(longest * 1000).toFixed(1)} mm; the most lift ${(lift * 1000).toFixed(1)} mm`);
    expect(before, "the straight way goes through the pile (the case is the one asked)").toBeGreaterThan(0);
    expect(inside, "places of a card in a stack on its way").toEqual([]);
    expect(longest, "the longest step of a tick, metres").toBeLessThanOrEqual(STEP_MOST_M);
  });
});

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const bodyFile = (man: string): string => join(repo, "public", "assets", "men", `${man}-body.rough.glb`);
/** The three built men and the table of the rough tier, built into one root as the page builds them (as tests/table.fansteps.test.ts). */
const sceneOf = async () => {
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  stage.scene.add(root);
  const noStandIn = (): never => {
    throw new Error("a stand-in was asked for: the built files did not load");
  };
  const sal = await builtSal({ standIn: noStandIn, load: () => joinSalFromDisk("rough") })(SAL, stage, ctx);
  const vince = await builtVince({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("vince"));
      return joinVince({ config, body: body.scene, animations: body.animations, tier: "rough" });
    },
  })(VINCE, stage, ctx);
  const donnie = await builtDonnie({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("donnie"));
      return joinDonnie({ config, body: body.scene, animations: body.animations });
    },
  })(DONNIE, stage, ctx);
  expect([builtSalState().drawn, builtVinceState().drawn, builtDonnieState().drawn], "the three men are built").toEqual(["built", "built", "built"]);
  await tableSystem.build!(stage, ctx);
  let every: THREE.InstancedMesh | null = null;
  root.traverse((o) => {
    if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") every = o as THREE.InstancedMesh;
  });
  expect(every, "the table's one mesh of cards").not.toBeNull();
  const cards = every! as THREE.InstancedMesh;
  return {
    cards,
    draw(world: World, seed: number) {
      const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed, tier: "rough", diagnostic: "none", captions: false };
      sal.draw(world, f);
      vince.draw(world, f);
      donnie.draw(world, f);
      tableSystem.draw!(world, f);
    },
    dispose() {
      sal.dispose?.();
      vince.dispose?.();
      donnie.dispose?.();
    },
  };
};

describe("as drawn with the three men built: a card between row and hand is in no glass of its man's (B8040, 3)", () => {
  const SEED = 2;
  const TICKS = 9000;
  it(`6. rough, the first ${TICKS} ticks of the night of seed ${SEED}: Vince's cards on their way between his row and his hand are in his glass on no tick`, async () => {
    await readTheList();
    const scene = await sceneOf();
    try {
      const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const world: World = night.engine.world;
      const m = new THREE.Matrix4();
      const v = new THREE.Vector3();
      if (!scene.cards.geometry.boundingBox) scene.cards.geometry.computeBoundingBox();
      const box = scene.cards.geometry.boundingBox!;
      const ways: Record<string, number> = { Sal: 0, Vince: 0, Donnie: 0 };
      const inside: Record<string, number> = { Sal: 0, Vince: 0, Donnie: 0 };
      const deepest: Record<string, number> = { Sal: 0, Vince: 0, Donnie: 0 };
      const at: string[] = [];
      let ticks = 0;
      for (let i = 0; i < TICKS && !world.game.over; i++) {
        night.engine.step(1);
        scene.draw(world, SEED);
        ticks += 1;
        const list = world.things.list as Thing[];
        const rows = scene.cards.userData.rows as string[];
        for (let r = 0; r < scene.cards.count; r++) {
          const id = rows[r];
          const t = id ? list.find((x) => x.id === id) : undefined;
          if (!t || t.kind !== "card" || typeof t.data.fanUp !== "number" || t.data.path || t.heldBy !== null || t.where === "away") continue;
          const seat = String(t.data.seat);
          if (!(seat in ways)) continue;
          // On its way: neither at the row's end nor at the hand's (cards.ts: FAN_WAY_TICKS is 12).
          if (!(t.data.fanUp > 0 && t.data.fanUp < 12)) continue;
          const glass = list.find((g) => g.id === `glass.${seat}`);
          if (!glass || glass.where !== "table" || glass.heldBy !== null || glass.data.path) continue;
          scene.cards.getMatrixAt(r, m);
          m.premultiply(scene.cards.matrixWorld);
          if (Math.hypot(m.elements[4]!, m.elements[5]!, m.elements[6]!) <= 0) continue;
          ways[seat]! += 1;
          const pts: Vec3[] = [];
          const cy = (box.min.y + box.max.y) / 2;
          for (let a = 0; a <= 4; a++)
            for (let b = 0; b <= 6; b++) {
              v.set(box.min.x + ((box.max.x - box.min.x) * a) / 4, cy, box.min.z + ((box.max.z - box.min.z) * b) / 6).applyMatrix4(m);
              pts.push([v.x, v.y, v.z]);
            }
          const deep = deepIn(pts, glass);
          if (deep > INSIDE_M) {
            inside[seat]! += 1;
            if (seat === "Vince" && at.length < 8) at.push(`${t.id} at tick ${world.tick}: ${(deep * 1000).toFixed(1)} mm`);
          }
          if (deep > deepest[seat]!) deepest[seat] = deep;
        }
      }
      console.log(
        `MEASURED rough, night.first seed ${SEED}, ${ticks} ticks, the three men built, as drawn: card-ticks on a way between row and hand with the man's glass standing: ${Object.keys(ways).map((k) => `${k} ${ways[k]} (in his glass ${inside[k]}, the deepest ${(deepest[k]! * 1000).toFixed(1)} mm)`).join("; ")}`,
      );
      expect(ways.Vince, "card-ticks of Vince's cards on a way that were read").toBeGreaterThan(40);
      expect(at, "Vince's cards in his glass on their way").toEqual([]);
      expect(inside.Vince).toBe(0);
    } finally {
      scene.dispose();
    }
  }, 300_000);
});
