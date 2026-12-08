// THE FAN HELD UP TO LOOK, DRAWN FROM THE SEAT'S EYES WITHOUT A BROWSER: what a row needs to ask which card shows where
// and which part of the hand stands before it. The game's own step takes the fan and holds it up to look; the hand's
// file is posed with what the step left in the world; the cards' faces and every face of the hand's clay are drawn
// through the page's own lens (from the eyes the way of room.v1, src/capture/gamescene.ts; the seat's upright angle;
// 16 to 9; 680 x 382 points, as the rough still has them), the nearer winning. A flat face's depth runs straight in
// 1/z over a picture, and is run so here.
import * as THREE from "three";
import { gameViews } from "../../../../src/capture/views";
import { config } from "../../../../src/core/config";
import { createRandom } from "../../../../src/core/random";
import type { Pose, Vec3 } from "../../../../src/core/world";
import { handsBench } from "../../../../src/hands/bench";
import { builtHandPose } from "../../../../src/hands/built";
import { poseClayHand } from "../../../../src/hands/clay-pose";
import { FAN_HOLD_WIDE_STEP } from "../../../../src/hands/grips";
import { toRoom } from "../../../../src/hands/math";
import { scriptedHands } from "../../../../src/hands/sources/scripted";
import { moreOf } from "../../../../src/hands/system";
import { tablePort } from "../../../../src/hands/table-port";
import * as table from "../../../../src/scenes/table";
import { kindOf } from "../../../../src/scenes/table/index";
import { cardsAt, GROUPS, type Clay, type Group } from "./hold_fit";

const CARD = kindOf("card").size; // wide, thick, long
export const EYES: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
export const W = 680, H = 382;
export const NOT_CLAY = 255;
const TAN = Math.tan(((config.formats.seatFovDegrees / 2) * Math.PI) / 180);

/** The left hand takes the player's fan of `n` cards in the game's own step and holds it up to look; what the step left. */
export const heldUpToLook = (n = 5) => {
  const shapeOf = tablePort.shape, nearOf = tablePort.near, allOf = tablePort.all;
  try {
    const wide = <T extends { id: string } | null>(shape: T): T => (shape && shape.id === "fan.You" ? { ...shape, step: FAN_HOLD_WIDE_STEP } : shape);
    tablePort.shape = (world, id) => wide(shapeOf(world, id));
    tablePort.near = (world, point, reach, side) => nearOf(world, point, reach, side).map(wide);
    tablePort.all = (world) => allOf(world).map(wide);
    const bench = handsBench({ seed: 2, real: true });
    table.cardsOf(bench.world.things).slice(0, n).forEach((t, i) => {
      const at = table.rowCardPose("You", i, false);
      Object.assign(t, { p: at.p, q: at.q, where: "table", heldBy: null });
      Object.assign(t.data, { seat: "You", spot: "row", slot: i });
      delete t.data.path;
    });
    const script = scriptedHands(config, bench.table.port, createRandom(2), [{ do: "take", hand: "left", thing: "fan.You" }, { do: "look", hand: "left" }, { do: "wait", seconds: 1 }]);
    bench.engine.setSource(script);
    let w = bench.world;
    for (let t = 0; t < 1500 && !script.idle(); t++) w = bench.tick();
    const shape = bench.table.port.shape(w, "fan.You");
    return { holds: w.hands.left.holds, drawn: builtHandPose(w, "left"), inHand: moreOf(w).left.thingInHand!, count: shape?.count ?? 0, step: shape?.step ?? 0 };
  } finally { tablePort.shape = shapeOf; tablePort.near = nearOf; tablePort.all = allOf; }
};
export type Held = ReturnType<typeof heldUpToLook>;

export interface FromEyes {
  /** The cards' faces in the room, the first card first: each its four corners, by (across, along) = (-,-), (+,-), (+,+), (-,+). */
  quads: THREE.Vector3[][];
  /** At each point: the card whose face is nearest the eyes there, 1 for the first card; 0 where no card is. */
  card: Uint8Array;
  cardDepth: Float32Array;
  /** At each point: the hand's part nearest the eyes there, 1 + its place in GROUPS, NOT_CLAY for the cuff and the nails of the one-mesh hand; 0 where no hand is. */
  part: Uint8Array;
  partDepth: Float32Array;
  /** A point of the room in the picture: x and y in points, and its depth in metres. */
  toPicture: (v: THREE.Vector3) => readonly [number, number, number];
}

/** The fan and the hand that holds it, drawn from the seat's eyes through the page's own lens. */
export const fromEyes = (clay: Clay, held: Held): FromEyes => {
  poseClayHand(clay.rig, "left", held.drawn.wrist, held.drawn.pinch, held.drawn.curl, held.drawn.around);
  clay.rig.root.updateMatrixWorld(true);
  clay.mesh.skeleton.update();
  const wq = new THREE.Quaternion(...held.drawn.wrist.q);
  const quads: THREE.Vector3[][] = cardsAt(held.inHand, held.count, held.step).map((c: Pose) => {
    const q = wq.clone().multiply(new THREE.Quaternion(...c.q)), p = new THREE.Vector3(...toRoom(held.drawn.wrist, c.p));
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector3((a! * CARD[0]) / 2, CARD[1] / 2, (b! * CARD[2]) / 2).applyQuaternion(q).add(p));
  });
  const eye = new THREE.Vector3(...EYES);
  const v1 = gameViews["room.v1"]!;
  const ahead = new THREE.Vector3(v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]).add(eye);
  const view = new THREE.Matrix4().lookAt(eye, ahead, new THREE.Vector3(0, 1, 0)).setPosition(eye).invert();
  const toPicture = (v: THREE.Vector3) => { const c = v.clone().applyMatrix4(view); const z = -c.z; return [((c.x / z / (TAN * (W / H)) + 1) / 2) * W, ((-c.y / z / TAN + 1) / 2) * H, z] as const; };
  const card = new Uint8Array(W * H), part = new Uint8Array(W * H);
  const cardDepth = new Float32Array(W * H).fill(Infinity), partDepth = new Float32Array(W * H).fill(Infinity);
  const tri = (a: readonly number[], b: readonly number[], c: readonly number[], which: number, id: Uint8Array, depth: Float32Array) => {
    const x0 = Math.max(0, Math.floor(Math.min(a[0]!, b[0]!, c[0]!))), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0]!, b[0]!, c[0]!)));
    const y0 = Math.max(0, Math.floor(Math.min(a[1]!, b[1]!, c[1]!))), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1]!, b[1]!, c[1]!)));
    const den = (b[1]! - c[1]!) * (a[0]! - c[0]!) + (c[0]! - b[0]!) * (a[1]! - c[1]!);
    if (Math.abs(den) < 1e-12) return;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const l0 = ((b[1]! - c[1]!) * (px - c[0]!) + (c[0]! - b[0]!) * (py - c[1]!)) / den, l1 = ((c[1]! - a[1]!) * (px - c[0]!) + (a[0]! - c[0]!) * (py - c[1]!)) / den, l2 = 1 - l0 - l1;
      if (l0 < 0 || l1 < 0 || l2 < 0) continue;
      const z = 1 / (l0 / a[2]! + l1 / b[2]! + l2 / c[2]!);
      if (z < depth[y * W + x]!) { depth[y * W + x] = z; id[y * W + x] = which; }
    }
  };
  quads.forEach((q, i) => { const p = q.map(toPicture); tri(p[0]!, p[1]!, p[2]!, i + 1, card, cardDepth); tri(p[0]!, p[2]!, p[3]!, i + 1, card, cardDepth); });
  const geo = clay.mesh.geometry, pos = geo.getAttribute("position"), ix = geo.getIndex()!;
  const of = new Uint8Array(pos.count); // 0: not the clay (the cuff, the nails); else 1 + the part's place in GROUPS
  clay.index.forEach((i, k) => { of[i] = 1 + GROUPS.indexOf(clay.group[k]!); });
  const pts: (readonly number[])[] = [];
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) pts.push(toPicture(clay.mesh.getVertexPosition(i, v).applyMatrix4(clay.mesh.matrixWorld)));
  for (let t = 0; t < ix.count; t += 3) {
    const a = ix.getX(t), b = ix.getX(t + 1), c = ix.getX(t + 2);
    tri(pts[a]!, pts[b]!, pts[c]!, of[a] && of[b] && of[c] ? of[a]! : NOT_CLAY, part, partDepth);
  }
  return { quads, card, cardDepth, part, partDepth, toPicture };
};
export const partNamed = (id: number): Group | null => (id && id !== NOT_CLAY ? GROUPS[id - 1]! : null);
