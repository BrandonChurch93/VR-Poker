// THE HAND'S COVER OF THE FAN (the lead's B3494 (4)): held up to look, how much of the fan the player's own hand hides
// from his eyes. A reader of sheet m200 counted the hand at 0.155 to 0.166 of the fan in the build against 0.044 in
// H3's copy, by his own count.
//
// The measure here, the same on a picture and on the model: THE OUTLINE is the convex hull of the cards that show;
// THE COVER is the share of that outline the hand fills. MEASURED on the pictures by this measure (the cards'
// pixels, their hull, the skin inside it): H5's copy 0.104, H3's copy 0.079; the build's stills from the eyes (seed
// 1987, tick 4700): the hold of 7f9c3ea0 0.160 (rough), 0.164 (film); the plate's trial rows of d7728b79 0.147
// (rough), 0.152 (film). The readers' 0.044 and 0.12 and this measure's 0.079 are of H3's copy by three counts; the
// build reads 0.15 to 0.18 by theirs and 0.147 to 0.172 by this.
//
// THE BAR is H5's copy by this measure, 0.104 (the lead's B3523 (1)): H5 is the copy of this view, from the eyes
// with the fan up. It stood at 0.079, H3's copy, in the commit that wrote the row; H3's is printed beside it.
//
// No browser and no picture. The game's own step takes the fan and holds it up to look (as
// tests/hands.fan-spots.test.ts does); the hand's file of each tier is posed with what the step left in the world; the
// five cards and every face of the hand's clay are drawn from the seat's eyes into points, the nearer winning.
//
// THE LENS is the page's own (the lead's B3544 (1)): from the eyes the way of room.v1 (src/capture/gamescene.ts), 70
// degrees upright, 16 to 9, 680 x 382 points, as the rough still has them. It was a lens turned at the fan's middle
// (480 x 480 points, one unit wide at one unit off). The fan stands low and to the left of the page's lens, and a
// picture stretches what stands off its middle, so the turned lens did not count what the still shows. With the
// lens the depth is mended too: across a flat face it runs straight in 1/z, and the count ran it straight in z,
// which set a card up to 2 mm too far: on the turned plate 242 (rough) and 274 (film) points of the fingers behind
// the fan were counted before it through this lens.
// MEASURED, rough / film: the hold of agent/blender-hands 0.180 / 0.178 (it read 0.167 / 0.166; its stills by the
// picture's measure 0.160 / 0.164); the turned plate of e01db7e4 0.117 / 0.116 (it read 0.099 / 0.099; its film still
// by the picture's measure 0.127). The cards' box in the frame by this count against the stills': the hold x 0.200
// to 0.369, y 0.618 to 0.809 against x 0.199 to 0.367, y 0.622 to 0.796; the turned plate x 0.194 to 0.400, y 0.597
// to 0.901 against x 0.195 to 0.399, y 0.599 to 0.895.
import { beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { cardsAt, loadClay, type Clay } from "../pipeline/look/bench/hands_tools/hold_fit";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { Pose, Vec3 } from "../src/core/world";
import { handsBench } from "../src/hands/bench";
import { builtHandPose } from "../src/hands/built";
import { poseClayHand } from "../src/hands/clay-pose";
import { FAN_HOLD_WIDE_STEP } from "../src/hands/grips";
import { gameViews } from "../src/capture/views";
import { toRoom } from "../src/hands/math";
import { scriptedHands } from "../src/hands/sources/scripted";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import * as table from "../src/scenes/table";
import { kindOf } from "../src/scenes/table/index";

const TIERS = ["rough", "film"] as const;
const CARD = kindOf("card").size;
const EYES: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const clays = {} as Record<(typeof TIERS)[number], Clay>;
beforeAll(async () => { for (const tier of TIERS) clays[tier] = await loadClay("left", tier); }, 60_000);

const heldUpToLook = () => {
  const shapeOf = tablePort.shape, nearOf = tablePort.near, allOf = tablePort.all;
  try {
    const wide = <T extends { id: string } | null>(shape: T): T => (shape && shape.id === "fan.You" ? { ...shape, step: FAN_HOLD_WIDE_STEP } : shape);
    tablePort.shape = (world, id) => wide(shapeOf(world, id));
    tablePort.near = (world, point, reach, side) => nearOf(world, point, reach, side).map(wide);
    tablePort.all = (world) => allOf(world).map(wide);
    const bench = handsBench({ seed: 2, real: true });
    table.cardsOf(bench.world.things).slice(0, 5).forEach((t, i) => {
      const at = table.rowCardPose("You", i, false);
      Object.assign(t, { p: at.p, q: at.q, where: "table", heldBy: null });
      Object.assign(t.data, { seat: "You", spot: "row", slot: i });
      delete t.data.path;
    });
    const script = scriptedHands(config, bench.table.port, createRandom(2), [{ do: "take", hand: "left", thing: "fan.You" }, { do: "look", hand: "left" }, { do: "wait", seconds: 1 }]);
    bench.engine.setSource(script);
    let w = bench.world;
    for (let t = 0; t < 1500 && !script.idle(); t++) w = bench.tick();
    expect(w.hands.left.holds).toBe("fan.You");
    const shape = bench.table.port.shape(w, "fan.You")!;
    return { drawn: builtHandPose(w, "left"), inHand: moreOf(w).left.thingInHand!, count: shape.count ?? 0, step: shape.step ?? 0 };
  } finally { tablePort.shape = shapeOf; tablePort.near = nearOf; tablePort.all = allOf; }
};

const W = 680, H = 382, ASPECT = W / H;
const TAN = Math.tan(((config.formats.seatFovDegrees / 2) * Math.PI) / 180);
/** From the seat's eyes: the share of the outline round the cards that show (their convex hull) that the hand fills. */
const coverOf = (clay: Clay, held: ReturnType<typeof heldUpToLook>) => {
  poseClayHand(clay.rig, "left", held.drawn.wrist, held.drawn.pinch, held.drawn.curl, held.drawn.around);
  clay.rig.root.updateMatrixWorld(true);
  clay.mesh.skeleton.update();
  // the cards' faces in the room
  const wq = new THREE.Quaternion(...held.drawn.wrist.q);
  const quads: THREE.Vector3[][] = cardsAt(held.inHand, held.count, held.step).map((c: Pose) => {
    const q = wq.clone().multiply(new THREE.Quaternion(...c.q)), p = new THREE.Vector3(...toRoom(held.drawn.wrist, c.p));
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector3((a! * CARD[0]) / 2, CARD[1] / 2, (b! * CARD[2]) / 2).applyQuaternion(q).add(p));
  });
  // the page's own lens: from the eyes the way of room.v1 (src/capture/gamescene.ts), the seat's upright angle, 16 to 9
  const eye = new THREE.Vector3(...EYES);
  const v1 = gameViews["room.v1"]!;
  const ahead = new THREE.Vector3(v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]).add(eye);
  const view = new THREE.Matrix4().lookAt(eye, ahead, new THREE.Vector3(0, 1, 0)).setPosition(eye).invert();
  const depth = new Float32Array(W * H).fill(Infinity), id = new Uint8Array(W * H);
  const pr = (v: THREE.Vector3) => { const c = v.clone().applyMatrix4(view); const z = -c.z; return [((c.x / z / (TAN * ASPECT) + 1) / 2) * W, ((-c.y / z / TAN + 1) / 2) * H, z] as const; };
  const tri = (a: readonly number[], b: readonly number[], c: readonly number[], which: number) => {
    const x0 = Math.max(0, Math.floor(Math.min(a[0]!, b[0]!, c[0]!))), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0]!, b[0]!, c[0]!)));
    const y0 = Math.max(0, Math.floor(Math.min(a[1]!, b[1]!, c[1]!))), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1]!, b[1]!, c[1]!)));
    const den = (b[1]! - c[1]!) * (a[0]! - c[0]!) + (c[0]! - b[0]!) * (a[1]! - c[1]!);
    if (Math.abs(den) < 1e-12) return;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const l0 = ((b[1]! - c[1]!) * (px - c[0]!) + (c[0]! - b[0]!) * (py - c[1]!)) / den, l1 = ((c[1]! - a[1]!) * (px - c[0]!) + (a[0]! - c[0]!) * (py - c[1]!)) / den, l2 = 1 - l0 - l1;
      if (l0 < 0 || l1 < 0 || l2 < 0) continue;
      const z = 1 / (l0 / a[2]! + l1 / b[2]! + l2 / c[2]!); // a flat face's depth runs straight in 1/z over the picture, not in z
      if (z < depth[y * W + x]!) { depth[y * W + x] = z; id[y * W + x] = which; }
    }
  };
  for (const q of quads) { const p = q.map(pr); tri(p[0]!, p[1]!, p[2]!, 1); tri(p[0]!, p[2]!, p[3]!, 1); }
  const geo = clay.mesh.geometry, pos = geo.getAttribute("position"), ix = geo.getIndex()!;
  const pts: (readonly number[])[] = [];
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) pts.push(pr(clay.mesh.getVertexPosition(i, v).applyMatrix4(clay.mesh.matrixWorld)));
  for (let t = 0; t < ix.count; t += 3) tri(pts[ix.getX(t)]!, pts[ix.getX(t + 1)]!, pts[ix.getX(t + 2)]!, 2);
  // the outline round the cards that show: the convex hull of their pixels
  const edge: [number, number][] = [];
  let white = 0;
  for (let y = 0; y < H; y++) { let lo = -1, hi = -1; for (let x = 0; x < W; x++) if (id[y * W + x] === 1) { white++; if (lo < 0) lo = x; hi = x; } if (lo >= 0) edge.push([lo, y], [hi, y]); }
  edge.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: [number, number], a: [number, number], b: [number, number]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: [number, number][] = [], upper: [number, number][] = [];
  for (const p of edge) { while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, p) <= 0) lower.pop(); lower.push(p); }
  for (const p of [...edge].reverse()) { while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, p) <= 0) upper.pop(); upper.push(p); }
  const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)];
  let inHull = 0, hand = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let inside = true;
    for (let k = 0; k < hull.length && inside; k++) if (cross(hull[k]!, hull[(k + 1) % hull.length]!, [x, y]) < 0) inside = false;
    if (!inside) continue;
    inHull++;
    if (id[y * W + x] === 2) hand++;
  }
  return { share: hand / inHull, inHull, hand, white };
};

/** H5's copy by the same measure on the picture (B3523 (1)); H3's: 0.079. */
const COVER_MOST = 0.104;

describe("the fan held up to look, in the game's own step: the hand's cover of the fan (B3494 (4))", () => {
  it(`five cards, the left hand, from the seat's eyes: the hand fills no more than ${COVER_MOST} of the outline round the cards that show (H5's copy by the same measure; H3's 0.079), both tiers`, () => {
    const held = heldUpToLook();
    expect(held.count).toBe(5);
    const said: string[] = [];
    const over: string[] = [];
    for (const tier of TIERS) {
      const c = coverOf(clays[tier], held);
      said.push(`${tier} ${c.share.toFixed(3)} (${c.hand} of ${c.inHull} points; the cards that show ${c.white})`);
      if (c.share > COVER_MOST) over.push(`${tier}: ${c.share.toFixed(3)}`);
    }
    console.log(`[fan-cover] the hand's share of the outline round the cards that show, five cards, the left hand, held up to look in the game's own step, from the seat's eyes (the copies by the same measure on the pictures: H3 0.079, H5 0.104): ${said.join("; ")}`);
    expect(over, `tiers whose cover is over ${COVER_MOST}`).toEqual([]);
  }, 120_000);
});
