// cover_parts.ts: the cover's own measure (tests/hands.fan-cover.test.ts as commit ea8af68e holds it, its code copied below word for
// word but for the imports' paths and the marked lines), run on the standing tree from /tmp, the tree untouched: the hand's share of the
// outline round the cards that show, SPLIT BY THE PART OF THE HAND each drawn triangle belongs to (the bone its first corner hangs on
// most, as hold_fit.ts groups them; corners that are not clay by the file's _part: named by that number). No browser, no picture.
import * as THREE from "/home/user/workspace/VR-Poker/node_modules/three/build/three.module.js";
import { cardsAt, loadClay, type Clay } from "/home/user/workspace/VR-Poker/pipeline/look/bench/hands_tools/hold_fit";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import { createRandom } from "/home/user/workspace/VR-Poker/src/core/random";
import type { Pose, Vec3 } from "/home/user/workspace/VR-Poker/src/core/world";
import { handsBench } from "/home/user/workspace/VR-Poker/src/hands/bench";
import { builtHandPose } from "/home/user/workspace/VR-Poker/src/hands/built";
import { poseClayHand } from "/home/user/workspace/VR-Poker/src/hands/clay-pose";
import { FAN_HOLD_WIDE_STEP } from "/home/user/workspace/VR-Poker/src/hands/grips";
import { toRoom } from "/home/user/workspace/VR-Poker/src/hands/math";
import { scriptedHands } from "/home/user/workspace/VR-Poker/src/hands/sources/scripted";
import { moreOf } from "/home/user/workspace/VR-Poker/src/hands/system";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";
import * as table from "/home/user/workspace/VR-Poker/src/scenes/table";
import { kindOf } from "/home/user/workspace/VR-Poker/src/scenes/table/index";

const TIERS = ["rough", "film"] as const;
const CARD = kindOf("card").size;
const EYES: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const clays = {} as Record<(typeof TIERS)[number], Clay>;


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
    if (w.hands.left.holds !== "fan.You") throw new Error("the left hand does not hold the fan");
    const shape = bench.table.port.shape(w, "fan.You")!;
    return { drawn: builtHandPose(w, "left"), inHand: moreOf(w).left.thingInHand!, count: shape.count ?? 0, step: shape.step ?? 0 };
  } finally { tablePort.shape = shapeOf; tablePort.near = nearOf; tablePort.all = allOf; }
};

const N = 480, HALF = 0.5;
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
  const mid = quads.flat().reduce((s, v) => s.add(v), new THREE.Vector3()).multiplyScalar(1 / (quads.length * 4));
  const eye = new THREE.Vector3(...EYES);
  const view = new THREE.Matrix4().lookAt(eye, mid, new THREE.Vector3(0, 1, 0)).setPosition(eye).invert();
  const depth = new Float32Array(N * N).fill(Infinity), id = new Uint8Array(N * N);
  const pr = (v: THREE.Vector3) => { const c = v.clone().applyMatrix4(view); const z = -c.z; return [((c.x / z + HALF) / (2 * HALF)) * N, ((-c.y / z + HALF) / (2 * HALF)) * N, z] as const; };
  const tri = (a: readonly number[], b: readonly number[], c: readonly number[], which: number) => {
    const x0 = Math.max(0, Math.floor(Math.min(a[0]!, b[0]!, c[0]!))), x1 = Math.min(N - 1, Math.ceil(Math.max(a[0]!, b[0]!, c[0]!)));
    const y0 = Math.max(0, Math.floor(Math.min(a[1]!, b[1]!, c[1]!))), y1 = Math.min(N - 1, Math.ceil(Math.max(a[1]!, b[1]!, c[1]!)));
    const den = (b[1]! - c[1]!) * (a[0]! - c[0]!) + (c[0]! - b[0]!) * (a[1]! - c[1]!);
    if (Math.abs(den) < 1e-12) return;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const l0 = ((b[1]! - c[1]!) * (px - c[0]!) + (c[0]! - b[0]!) * (py - c[1]!)) / den, l1 = ((c[1]! - a[1]!) * (px - c[0]!) + (a[0]! - c[0]!) * (py - c[1]!)) / den, l2 = 1 - l0 - l1;
      if (l0 < 0 || l1 < 0 || l2 < 0) continue;
      const z = l0 * a[2]! + l1 * b[2]! + l2 * c[2]!;
      if (z < depth[y * N + x]!) { depth[y * N + x] = z; id[y * N + x] = which; }
    }
  };
  for (const q of quads) { const p = q.map(pr); tri(p[0]!, p[1]!, p[2]!, 1); tri(p[0]!, p[2]!, p[3]!, 1); }
  const geo = clay.mesh.geometry, pos = geo.getAttribute("position"), ix = geo.getIndex()!;
  const pts: (readonly number[])[] = [];
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) pts.push(pr(clay.mesh.getVertexPosition(i, v).applyMatrix4(clay.mesh.matrixWorld)));
  // MARKED: the part of each triangle, 2 and up (the test draws them all as 2)
  const partAttr = geo.getAttribute("_part"); const groupAt = new Map<number, string>(); clay.index.forEach((vi, k) => groupAt.set(vi, clay.group[k]!));
  const names: string[] = ["", "cards"]; const idOf = (name: string) => { let k = names.indexOf(name); if (k < 0) { names.push(name); k = names.length - 1; } return k; };
  for (let t = 0; t < ix.count; t += 3) { const v0 = ix.getX(t); tri(pts[v0]!, pts[ix.getX(t + 1)]!, pts[ix.getX(t + 2)]!, idOf(groupAt.get(v0) ?? `not clay, _part ${partAttr ? Math.round(partAttr.getX(v0)) : "none"}`)); }
  // the outline round the cards that show: the convex hull of their pixels
  const edge: [number, number][] = [];
  let white = 0;
  for (let y = 0; y < N; y++) { let lo = -1, hi = -1; for (let x = 0; x < N; x++) if (id[y * N + x] === 1) { white++; if (lo < 0) lo = x; hi = x; } if (lo >= 0) edge.push([lo, y], [hi, y]); }
  edge.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: [number, number], a: [number, number], b: [number, number]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: [number, number][] = [], upper: [number, number][] = [];
  for (const p of edge) { while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, p) <= 0) lower.pop(); lower.push(p); }
  for (const p of [...edge].reverse()) { while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, p) <= 0) upper.pop(); upper.push(p); }
  const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)];
  let inHull = 0, hand = 0, sx = 0, sy = 0, hx0 = N, hx1 = 0, hy0 = N, hy1 = 0; const byPart: Record<string, number> = {};
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let inside = true;
    for (let k = 0; k < hull.length && inside; k++) if (cross(hull[k]!, hull[(k + 1) % hull.length]!, [x, y]) < 0) inside = false;
    if (!inside) continue;
    inHull++;
    if (id[y * N + x]! >= 2) { hand++; byPart[names[id[y * N + x]!]!] = (byPart[names[id[y * N + x]!]!] ?? 0) + 1; sx += x; sy += y; }
    hx0 = Math.min(hx0, x); hx1 = Math.max(hx1, x); hy0 = Math.min(hy0, y); hy1 = Math.max(hy1, y);
  }
  let handAll = 0; for (let k = 0; k < N * N; k++) if (id[k]! >= 2) handAll++;
  return { share: hand / inHull, inHull, hand, white, byPart, box: [hx0, hx1, hy0, hy1], at: [sx / Math.max(1, hand), sy / Math.max(1, hand)], handAll, tris: ix.count / 3, drawnMeshes: 1 };
};


const COVER_MOST = 0.104;
const main = async () => {
  for (const tier of TIERS) clays[tier] = await loadClay("left", tier);
  const held = heldUpToLook();
  console.log(`the fan held up to look, the game's own step, seed 2: ${held.count} cards, step ${held.step}`);
  for (const tier of TIERS) {
    const c = coverOf(clays[tier], held);
    console.log(`${tier}: the cover ${c.share.toFixed(3)} (${c.hand} of ${c.inHull} points; the cards that show ${c.white}; the bar ${COVER_MOST}: over by ${(c.share - COVER_MOST).toFixed(3)} = ${Math.round((c.share - COVER_MOST) * c.inHull)} points); the outline's box x ${c.box[0]} to ${c.box[1]}, y ${c.box[2]} to ${c.box[3]} of ${N}; the hand's points in it lie about x ${c.at[0]!.toFixed(0)}, y ${c.at[1]!.toFixed(0)}; the hand drawn in all ${c.handAll} points, ${c.tris} triangles`);
    let sum = 0;
    for (const [name, n] of Object.entries(c.byPart).sort((a, b) => b[1] - a[1])) { sum += n; console.log(`   ${name}: ${n} points, ${(n / c.inHull).toFixed(4)} of the outline, ${(n / c.hand).toFixed(3)} of the cover`); }
    console.log(`   the parts sum to ${sum} of ${c.hand} (${sum === c.hand ? "the whole" : "NOT the whole"})`);
  }
};
main().catch((e) => { console.error(e); process.exit(1); });
