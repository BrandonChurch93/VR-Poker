// The hand that holds the camera and the lens's draw (the lead's B5561 (6), 7:16 PM MT, Dec 9, 2026):
//
//   "The hand that holds the camera is left out of the lens's draw by its own name, not by a sphere or a box, so
//    every other hand, sleeve or thing before the lens is still drawn. One row in your test beside it, written
//    first: with the hold as the hands' builder's solve gives it, no finger of the holding hand stands inside the
//    lens's view in front of the glass; if one does, the row is red by name, it is the hands' to mend, and the
//    leaving out does not turn it green."
//
// L1  the reader is not on nothing: a made finger laid before the glass reads inside the view, one behind the
//     glass and one beside the view read outside.
// L2  THE HANDS' ROW. The whole night through every system (night.later, the config's seed), the camera bought by
//     the card's press and taken by the right hand by the hands' own scripted "take"; when the hold has stood, the
//     thumb and the four fingers of that hand are read as the hands' own skeleton gives them (src/hands/skeleton.ts,
//     jointsOf; half a finger's thickness from src/hands/grips.ts, SKIN) against the lens's view: the lens of
//     src/shop/printpicture.ts (lensOf; 45 degrees both ways), from the glass's front outward. No point of a
//     finger's skin stands inside it. THE HOLD READ IS THE ONE IN THIS TREE: the hands' solve of the half turn is
//     not in it; the row reads whatever hold the tree it runs on gives. RED IS THE HANDS' TO MEND, and the leaving
//     out below does not turn it green: this row reads no draw.
// L3  which hand: the side the camera's thing names, when that hand holds that thing; no hand else.
// L4  the lens's draw: while it is made, the root the hands name for that side (src/hands/built.ts,
//     `hands.built.<side>`) is not shown; the other hand's root and every other thing are; when it has ended the
//     root is shown as before. With the camera in no hand nothing is left out.
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type HandSide, type Inputs, type InputSource, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import { SKIN } from "../src/hands/grips";
import { JOINT, jointPlace, jointsOf } from "../src/hands/skeleton";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import * as picture from "../src/shop/printpicture";
import { PRINT_PICTURE, lensOf } from "../src/shop/printpicture";
import { buildPrintPictures } from "../src/shop/printpicture3d";
import { tableStandIn } from "./shop.things-helper";

const rot = (q: readonly number[], v: readonly number[]): Vec3 => {
  const [x, y, z, w] = q, [a, b, c] = v;
  const tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a);
  return [a + w * tx + (y * tz - z * ty), b + w * ty + (z * tx - x * tz), c + w * tz + (x * ty - y * tx)];
};
const conj = (q: readonly number[]): Quat => [-q[0], -q[1], -q[2], q[3]];

/** The bones of a hand's thumb and four fingers: the thumb from its metacarpal, a finger from its knuckle, to the tip. */
const FINGERS = ["thumb", "index-finger", "middle-finger", "ring-finger", "pinky-finger"] as const;
const chainOf = (f: number): number[] =>
  f === 0
    ? [JOINT["thumb-metacarpal"], JOINT["thumb-phalanx-proximal"], JOINT["thumb-phalanx-distal"], JOINT["thumb-tip"]]
    : (["phalanx-proximal", "phalanx-intermediate", "phalanx-distal", "tip"] as const).map((n) => JOINT[`${FINGERS[f]}-${n}` as keyof typeof JOINT]);

/** 26 ways out from a point, each one long. */
const WAYS: Vec3[] = [];
for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) { const l = Math.hypot(x, y, z); WAYS.push([x / l, y / l, z / l]); }
const ALONG = 9;
const HALF = ((PRINT_PICTURE.lensDegrees / 2) * Math.PI) / 180;

interface Read {
  /** Skin points inside the view before the glass, and those of them at or past the lens's near plane (drawn). */
  inside: number;
  drawn: number;
  /** The fingers with a point inside. */
  fingers: string[];
  /** The point nearest to being inside: how far outside it is, mm (0 or less: inside), and whose it is. */
  least: number;
  leastOf: string;
  points: number;
}
/**
 * A finger's skin against the lens's view. `bones` are the fingers' chains in room space with half their thickness.
 * A point is inside when it is before the glass's front and within the lens's angle both ways.
 */
const readFingers = (lens: { p: Vec3; q: Quat }, bones: { name: string; chain: Vec3[]; half: number }[]): Read => {
  const out: Read = { inside: 0, drawn: 0, fingers: [], least: Infinity, leastOf: "", points: 0 };
  const back = conj(lens.q);
  for (const bone of bones) {
    for (let i = 0; i + 1 < bone.chain.length; i++) {
      for (let k = 0; k < ALONG; k++) {
        const u = k / (ALONG - 1);
        const c: Vec3 = [0, 1, 2].map((a) => bone.chain[i][a] + (bone.chain[i + 1][a] - bone.chain[i][a]) * u) as Vec3;
        for (const way of [[0, 0, 0] as Vec3, ...WAYS]) {
          const v = rot(back, [c[0] + way[0] * bone.half - lens.p[0], c[1] + way[1] * bone.half - lens.p[1], c[2] + way[2] * bone.half - lens.p[2]]);
          const ahead = -v[2];
          const outside = Math.max(-ahead, Math.abs(v[0]) * Math.cos(HALF) - ahead * Math.sin(HALF), Math.abs(v[1]) * Math.cos(HALF) - ahead * Math.sin(HALF));
          out.points++;
          if (outside < out.least) { out.least = outside; out.leastOf = bone.name; }
          if (outside < 0) {
            out.inside++;
            if (ahead >= PRINT_PICTURE.nearM) out.drawn++;
            if (!out.fingers.includes(bone.name)) out.fingers.push(bone.name);
          }
        }
      }
    }
  }
  out.least *= 1000;
  return out;
};

const SIDE: HandSide = "right";

describe("the hand that holds the camera and the lens's draw (B5561 (6))", () => {
  it("L1: the reader is not on nothing: a made finger before the glass reads inside the view; behind the glass and beside the view it reads outside", () => {
    const lens = lensOf({ p: [0.1, 0.9, 0.2], q: [0, 0.3826834, 0, 0.9238795] })!;
    const at = (x: number, y: number, ahead: number): Vec3 => { const v = rot(lens.q, [x, y, -ahead]); return [lens.p[0] + v[0], lens.p[1] + v[1], lens.p[2] + v[2]]; };
    const made = (a: Vec3, b: Vec3) => readFingers(lens, [{ name: "made", chain: [a, b], half: 0.011 }]);
    const before = made(at(-0.02, 0, 0.08), at(0.02, 0, 0.08));
    const behind = made(at(-0.02, 0, -0.03), at(0.02, 0, -0.03));
    const beside = made(at(0.09, 0, 0.06), at(0.12, 0, 0.06));
    const near = made(at(-0.005, 0, 0.02), at(0.005, 0, 0.02));
    console.log(`MEASURED: a made finger 22 mm thick: 80 mm before the glass ${before.inside} of ${before.points} points inside (${before.drawn} drawn); 30 mm behind it ${behind.inside}; 90 to 120 mm to the side at 60 mm ${beside.inside}; 20 mm before the glass ${near.inside} inside, ${near.drawn} of them past the near plane`);
    expect(before.inside, "points inside, before the glass").toBe(before.points);
    expect(before.drawn, "of them drawn").toBe(before.points);
    expect(behind.inside, "points inside, behind the glass").toBe(0);
    expect(beside.inside, "points inside, beside the view").toBe(0);
    expect(near.inside, "points inside, 20 mm before the glass").toBeGreaterThan(0);
    expect(near.drawn, "of them past the near plane").toBe(0);
  });

  it("L2 (THE HANDS' ROW): with the hold as it stands in this tree, no finger of the hand that holds the camera stands inside the lens's view in front of the glass", () => {
    const night = startNight({ preset: "night.later", seed: config.seed });
    const world = night.engine.world as World;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
    let n = 0;
    night.setSource({
      name: "scripted", gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
        if (n === 30) inputs.presses.push("shop.buy:camera");
        n++;
        return inputs;
      },
    } as unknown as InputSource);
    const had = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !had.has(x.id) && x.kind === "camera");
      if (t && t.asleep) id = t.id;
    }
    expect(id, "the camera was served in 2,400 ticks").not.toBeNull();
    night.engine.step(120);
    hands.add([{ do: "take", hand: SIDE, thing: id! }]);
    let held = 0;
    for (let i = 0; i < 240; i++) { night.engine.step(1); if (world.hands[SIDE].holds === id) held++; }
    const thing = world.things.list.find((t) => t.id === id) as Thing;
    expect(world.hands[SIDE].holds, `the ${SIDE} hand holds the camera (held ${held} of 240 ticks)`).toBe(id);
    expect(thing.heldBy, "the camera's thing names the hand").toBe(SIDE);
    const lens = lensOf(thing)!;
    const hand = world.hands[SIDE];
    const around = (world.hands as unknown as { more?: Record<string, { around?: number }> }).more?.[SIDE]?.around ?? 0;
    const joints = jointsOf(SIDE, hand.wrist, hand.pinch, hand.curl, around);
    const bones = FINGERS.map((name, f) => ({ name, chain: chainOf(f).map((j) => jointPlace(joints, j)), half: SKIN[f] }));
    const read = readFingers(lens, bones);
    const wrist = rot(conj(thing.q), [hand.wrist.p[0] - thing.p[0], hand.wrist.p[1] - thing.p[1], hand.wrist.p[2] - thing.p[2]]);
    const tips = bones.map((b) => { const t = b.chain[b.chain.length - 1]; const v = rot(conj(thing.q), [t[0] - thing.p[0], t[1] - thing.p[1], t[2] - thing.p[2]]); return `${b.name} ${v.map((x) => (x * 1000).toFixed(1)).join(" ")}`; });
    console.log(`MEASURED: the ${SIDE} hand holds ${id} (grip ${String(hand.grip)}, blend ${hand.gripBlend.toFixed(2)}, held ${held} of 240 ticks); in the camera's own space, mm: the wrist ${wrist.map((x) => (x * 1000).toFixed(1)).join(" ")}; the tips ${tips.join("; ")}; the lens's front ${PRINT_PICTURE.lensAt.map((x) => (x * 1000).toFixed(2)).join(" ")}; of ${read.points} points of the fingers' skin ${read.inside} stand inside the lens's view before the glass (${read.drawn} at or past the near plane of ${PRINT_PICTURE.nearM * 1000} mm; fingers: ${read.fingers.join(", ") || "none"}); the nearest point is ${read.least.toFixed(1)} mm outside the view (${read.leastOf})`);
    expect(read.inside, `points of the holding hand's fingers inside the lens's view before the glass (${read.fingers.join(", ")}): THE HANDS' TO MEND`).toBe(0);
  });

  it("L3: the hand left out is the side the camera's thing names when that hand holds that thing, and no hand else", () => {
    const holdingHand = (picture as unknown as { holdingHand?: (world: unknown, camera: unknown) => HandSide | null }).holdingHand;
    expect(typeof holdingHand, "src/shop/printpicture.ts gives holdingHand").toBe("function");
    const world = (right: string | null, left: string | null) => ({ hands: { right: { holds: right }, left: { holds: left } } });
    expect(holdingHand!(world("bought.1", null), { id: "bought.1", heldBy: "right" }), "held by the right").toBe("right");
    expect(holdingHand!(world(null, "bought.1"), { id: "bought.1", heldBy: "left" }), "held by the left").toBe("left");
    expect(holdingHand!(world(null, null), { id: "bought.1", heldBy: null }), "in no hand").toBeNull();
    expect(holdingHand!(world("roll.3", null), { id: "bought.1", heldBy: "right" }), "the thing names a hand that holds another thing").toBeNull();
    expect(holdingHand!(world("bought.1", null), { id: "bought.1", heldBy: null }), "a hand names a thing that names no hand").toBeNull();
    expect(holdingHand!({}, { id: "bought.1", heldBy: "right" }), "a world with no hands").toBeNull();
  });

  it("L4: while the lens's draw is made the holding hand's root, by the hands' own name, is not shown, the other hand's and every other thing are, and after it the root is shown as before; in no hand, nothing is left out", () => {
    // The name is the hands': their loader's own line.
    const built = fs.readFileSync(path.resolve(__dirname, "../src/hands/built.ts"), "utf8");
    expect(built.includes("file.scene.name = `hands.built.${side}`"), "src/hands/built.ts names each hand's root hands.built.<side>").toBe(true);
    const run = (heldBy: HandSide | null, holds: Record<HandSide, string | null>) => {
      const scene = new THREE.Scene();
      const root = new THREE.Group();
      scene.add(root);
      const roots = { right: new THREE.Group(), left: new THREE.Group(), other: new THREE.Group() };
      roots.right.name = "hands.built.right";
      roots.left.name = "hands.built.left";
      roots.other.name = "tabletable";
      root.add(roots.right, roots.left, roots.other);
      const drawer = buildPrintPictures(root, config);
      const world: World = emptyWorld(config, config.seed, "capture", "hand.before-draw");
      world.shop.bought = [{ uid: "bought.1", item: "camera", tick: 10 }];
      tableStandIn(world);
      const camera = world.things.list.find((x) => x.kind === "camera") as Thing;
      camera.heldBy = heldBy;
      world.hands.right.holds = holds.right === "it" ? camera.id : holds.right;
      world.hands.left.holds = holds.left === "it" ? camera.id : holds.left;
      world.shop.prints = [{ id: "print_1", tick: 600, developedAt: 840, subject: null }];
      world.tick = 601;
      const seen: { right: boolean; left: boolean; other: boolean }[] = [];
      const renderer = {
        info: { autoReset: true, render: { calls: 0, triangles: 0, points: 0, lines: 0 } },
        xr: { enabled: false },
        shadowMap: { autoUpdate: true },
        getRenderTarget: () => null, getActiveCubeFace: () => 0, getActiveMipmapLevel: () => 0,
        setRenderTarget: () => undefined, clear: () => undefined,
        render: () => void seen.push({ right: roots.right.visible, left: roots.left.visible, other: roots.other.visible }),
      };
      drawer.draw(world, undefined);
      (scene.onAfterRender as unknown as (...a: unknown[]) => void)(renderer, scene, new THREE.PerspectiveCamera());
      const after = { right: roots.right.visible, left: roots.left.visible, other: roots.other.visible };
      const draws = drawer.last().lensDraws;
      drawer.dispose();
      return { seen, after, draws };
    };
    const all = { right: true, left: true, other: true };
    const right = run("right", { right: "it", left: null });
    const left = run("left", { right: null, left: "it" });
    const none = run(null, { right: null, left: null });
    const other = run("right", { right: "roll.3", left: null });
    console.log(`MEASURED: shown while the lens's draw is made (right, left, another thing): held by the right ${JSON.stringify(right.seen)}; by the left ${JSON.stringify(left.seen)}; in no hand ${JSON.stringify(none.seen)}; the thing names the right and the right holds another thing ${JSON.stringify(other.seen)}`);
    for (const r of [right, left, none, other]) {
      expect(r.draws, "one lens's draw").toBe(1);
      expect(r.seen.length, "one draw of the scene through the lens").toBe(1);
      expect(r.after, "shown after the lens's draw").toEqual(all);
    }
    expect(right.seen[0], "held by the right").toEqual({ right: false, left: true, other: true });
    expect(left.seen[0], "held by the left").toEqual({ right: true, left: false, other: true });
    expect(none.seen[0], "in no hand").toEqual(all);
    expect(other.seen[0], "the right holds another thing").toEqual(all);
  });
});
