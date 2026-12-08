// THE SLEEVE ON THE CROWN'S PRESS (the lead's B3710 (2 a), Dec 8, 2026).
//
// The open right hand pressed 30 mm into Sal's crown from the seat and held, the head not leaned, seed 1987, held
// tick 399; read twice: as node has the night, and with his head and the wrist as the browser drew them. The
// points are the built sleeve's own rings, the same on the rough and the film hand.
//
// HELD:
//   (1) no point of the sleeve that is drawn stands in the seat's picture inside the box of his head;
//   (2) none stands in the seat's picture above his brow line;
//   (3) the elbow is 0.20 m or more below the height of the eyes (ruling B650, 2).
// THE ELBOW'S ROW'S GROUND (the lead's B3721 (4)): it is read only where cloth past the cuff is drawn. Where none is
// drawn the row is written "nothing drawn", neither met nor red (the run counts it as skipped, with that note): no
// forearm's cloth stands anywhere for an elbow to be read from. Where the whole sleeve is drawn it is red by name:
// the wrist stands 1.406 m high and the forearm is 0.26 m, so the elbow cannot be 0.20 m under eyes at 1.200 m.
// No bar is moved.
//
// A PRINT, NO BAR (the lead's B3721 (3)): how much of the hand the seat sees at the press. The built hand (rough and
// film) is posed as the game poses it and drawn in node, 1360 x 765, through the seat's lens: the px of the hand
// drawn alone, and of those the px in view, under the cuff, under the sleeve's cloth past the cuff, and behind the
// solid held for his head (not his drawn hair and ears: the still is the judge of those). The thinned stretch is
// counted as whole cloth. "Flat" is the same hand's px seen square on its palm from as far: the hand's own turn.
//
// The sleeve is counted from the cuff's rim (SLEEVE.cuffM) to where its cloth is drawn to (sleeveDrawnM): the hand
// and the cuff are not the sleeve's.
//
// HIS BROW LINE (my own reckoning, said here so it can be judged): 0.199 m under the crown of the solid held for
// his head, along the solid's own up. From a reader's px on sheet m242 (STATED: the head from y 158 to 343, the
// brows' top row at y 240, so 0.443 of the way from the crown to the chin) and the men's builder's print of
// 7:35 AM (STATED: the chin 0.206 m under the solid's middle, the crown 0.243 m over it: 0.449 m in all).
//
// MEASURED when written, on 904b1869 and on the tree of 1727ac1d: see the rows' own prints.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { loadClay } from "../pipeline/look/bench/hands_tools/hold_fit";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { FiveFingers, Inputs, InputSource, Vec3, World } from "../src/core/world";
import { HAND_PART, poseClayHand } from "../src/hands/clay-pose";
import { qConj, rot } from "../src/hands/math";
import type { Solid } from "../src/hands/port";
import { SLEEVE, armEnd, elbowFor, reachOf, sleeveDrawnM, type ArmPose } from "../src/hands/sleeve";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

type Ball = Extract<Solid, { kind: "ball" }>;
/** Sal's head as drawn and the right wrist held on it, from the record of the still (pressed.headDrawn, pressed.rightWrist). */
const DRAWN = {
  head: { p: [0.0342358967021479, 1.1621259275285574, -0.6435238644821785] as Vec3, q: [0.2567240633934654, 0.12265073587796277, -0.03286416562958305, 0.9581072481099461] as [number, number, number, number], half: [0.1643, 0.2429, 0.1821] as Vec3 },
  wrist: [0.0677944, 1.4084779, -0.5329576] as Vec3,
};
const ASPECT = 16 / 9;
const LEAD = 20;
const HOLD = 400;
const PRESS_M = 0.03;
const BROW_UNDER_CROWN_M = 0.199;
const ELBOW_BELOW_EYES_M = 0.2;

const headOf = (world: Readonly<World>): Ball => {
  const s = tablePort.solids(world).find((x) => x.name === "Sal.head");
  if (!s || s.kind !== "ball") throw new Error("the port gives no solid named Sal.head");
  return s;
};

/** A room point in the seat's picture: x and y run from -1 to 1 across the frame; `ahead` is metres in front of the eyes. */
const inFrame = (world: Readonly<World>, p: Readonly<Vec3>): { x: number; y: number; ahead: number } => {
  const eye = world.hands.head;
  const d = rot(qConj(eye.q), [p[0] - eye.p[0], p[1] - eye.p[1], p[2] - eye.p[2]]);
  const t = Math.tan((config.formats.seatFovDegrees * Math.PI) / 360);
  return { x: d[0] / (-d[2] * t * ASPECT), y: d[1] / (-d[2] * t), ahead: -d[2] };
};
const shows = (f: { x: number; y: number; ahead: number }): boolean => f.ahead > 0.01 && Math.abs(f.x) <= 1 && Math.abs(f.y) <= 1;

/** The box round the head's solid as the seat sees it, in the frame's own measure. */
const boxOf = (world: Readonly<World>, b: Ball): { x0: number; x1: number; y0: number; y1: number } => {
  const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
  for (let i = 0; i <= 24; i++) {
    for (let j = 0; j < 48; j++) {
      const lat = (i / 24 - 0.5) * Math.PI;
      const lon = (j / 48) * 2 * Math.PI;
      const u: Vec3 = [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)];
      const off = b.q && b.half ? rot(b.q, [u[0] * b.half[0], u[1] * b.half[1], u[2] * b.half[2]]) : ([u[0] * b.r, u[1] * b.r, u[2] * b.r] as Vec3);
      const f = inFrame(world, [b.c[0] + off[0], b.c[1] + off[1], b.c[2] + off[2]]);
      if (!(f.ahead > 0.01)) continue;
      box.x0 = Math.min(box.x0, f.x);
      box.x1 = Math.max(box.x1, f.x);
      box.y0 = Math.min(box.y0, f.y);
      box.y1 = Math.max(box.y1, f.y);
    }
  }
  return box;
};


/** The solid's own up (the axis that stands nearest the room's up) and its half length that way. */
const upOf = (b: Ball): { up: Vec3; half: number } => {
  if (!(b.q && b.half)) return { up: [0, 1, 0], half: b.r };
  const axes = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Vec3[]).map((e) => rot(b.q!, e));
  const k = [0, 1, 2].reduce((best, i) => (Math.abs(axes[i]![1]) > Math.abs(axes[best]![1]) ? i : best), 0);
  const sign = Math.sign(axes[k]![1]) || 1;
  return { up: [axes[k]![0] * sign, axes[k]![1] * sign, axes[k]![2] * sign], half: b.half[k]! };
};

const W = 1360;
const H = 765;
type Seen = { alone: number; inView: number; underCuff: number; underSleeve: number; behindHead: number; flat: number };
/** The built right hand as the game poses it for this wrist, drawn in node through the seat's lens: see the file's head. */
const handSeen = async (world: Readonly<World>, wrist: ArmPose, was: ArmPose[], b: Ball, tier: "rough" | "film", drawnTo: number): Promise<Seen> => {
  const clay = await loadClay("right", tier);
  const hand = world.hands.right;
  const curl = [0, 1, 2, 3, 4].map((i) => Math.max(0, Math.min(1, hand.curl?.[i] ?? 0))) as unknown as FiveFingers;
  const around = (world.hands as { more?: { right?: { around?: number } } }).more?.right?.around ?? 0;
  poseClayHand(clay.rig, "right", wrist, Math.max(0, Math.min(1, hand.pinch ?? 0)), curl, around, undefined, was);
  clay.rig.root.updateMatrixWorld(true);
  // every drawn triangle of the hand's file: 1 the hand (clay, nails), 2 the cuff (cloth to SLEEVE.cuffM, the button), 3 the sleeve's cloth past it, drawn to drawnTo
  const tris: { p: THREE.Vector3[]; kind: number }[] = [];
  const mid = new THREE.Vector3();
  let handPoints = 0;
  clay.rig.root.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isMesh || !mesh.visible) return;
    const geo = mesh.geometry;
    const at = geo.getAttribute("position");
    const index = geo.getIndex();
    if (!at || !index) return;
    if (mesh.isSkinnedMesh) mesh.skeleton.update();
    const part = geo.getAttribute("_part");
    const named = /clay|nail/i.test(mesh.name) ? 1 : /denim/i.test(mesh.name) ? -1 : /button/i.test(mesh.name) ? 2 : 0;
    const kinds = new Int8Array(at.count);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < at.count; i++) {
      const what = part ? Math.round(part.getX(i)) : -9;
      let k = part ? (what === HAND_PART.clay || what === HAND_PART.nails ? 1 : what === HAND_PART.cuff ? -1 : what === HAND_PART.button ? 2 : 0) : named;
      if (k === -1) k = at.getZ(i) <= SLEEVE.cuffM ? 2 : at.getZ(i) < drawnTo ? 3 : 0;
      kinds[i] = k;
      const v = new THREE.Vector3();
      if (mesh.isSkinnedMesh) mesh.getVertexPosition(i, v);
      else v.fromBufferAttribute(at, i);
      pts.push(v.applyMatrix4(mesh.matrixWorld));
      if (k === 1) {
        mid.add(v);
        handPoints++;
      }
    }
    const from = Math.max(0, geo.drawRange.start);
    const to = Math.min(index.count, from + geo.drawRange.count);
    for (let t = from; t + 2 < to; t += 3) {
      const [i0, i1, i2] = [index.getX(t), index.getX(t + 1), index.getX(t + 2)];
      const k = [kinds[i0]!, kinds[i1]!, kinds[i2]!];
      if (k.includes(0)) continue;
      tris.push({ p: [pts[i0]!, pts[i1]!, pts[i2]!], kind: Math.max(...k) });
    }
  });
  mid.multiplyScalar(1 / Math.max(1, handPoints));
  const tan = Math.tan((config.formats.seatFovDegrees * Math.PI) / 360);
  const draw = (view: THREE.Matrix4, only: (kind: number) => boolean): { depth: Float32Array; kind: Uint8Array } => {
    const depth = new Float32Array(W * H).fill(Infinity);
    const kind = new Uint8Array(W * H);
    const c = new THREE.Vector3();
    for (const tri of tris) {
      if (!only(tri.kind)) continue;
      const q = tri.p.map((p) => {
        c.copy(p).applyMatrix4(view);
        const ahead = -c.z;
        return [((c.x / (ahead * tan * ASPECT) + 1) / 2) * W, ((1 - c.y / (ahead * tan)) / 2) * H, ahead] as const;
      });
      if (q.some((x) => !(x[2] > 0.01))) continue;
      const [a, b2, c2] = [q[0]!, q[1]!, q[2]!];
      const x0 = Math.max(0, Math.floor(Math.min(a[0], b2[0], c2[0])));
      const x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b2[0], c2[0])));
      const y0 = Math.max(0, Math.floor(Math.min(a[1], b2[1], c2[1])));
      const y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b2[1], c2[1])));
      const den = (b2[1] - c2[1]) * (a[0] - c2[0]) + (c2[0] - b2[0]) * (a[1] - c2[1]);
      if (Math.abs(den) < 1e-12) continue;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const l0 = ((b2[1] - c2[1]) * (x + 0.5 - c2[0]) + (c2[0] - b2[0]) * (y + 0.5 - c2[1])) / den;
          const l1 = ((c2[1] - a[1]) * (x + 0.5 - c2[0]) + (a[0] - c2[0]) * (y + 0.5 - c2[1])) / den;
          const l2 = 1 - l0 - l1;
          if (l0 < 0 || l1 < 0 || l2 < 0) continue;
          const z = 1 / (l0 / a[2] + l1 / b2[2] + l2 / c2[2]);
          if (z < depth[y * W + x]!) {
            depth[y * W + x] = z;
            kind[y * W + x] = tri.kind;
          }
        }
      }
    }
    return { depth, kind };
  };
  const eye = world.hands.head;
  const eyeAt = new THREE.Vector3(eye.p[0], eye.p[1], eye.p[2]);
  const seat = new THREE.Matrix4().compose(eyeAt, new THREE.Quaternion(eye.q[0], eye.q[1], eye.q[2], eye.q[3]), new THREE.Vector3(1, 1, 1)).invert();
  const alone = draw(seat, (k) => k === 1);
  const cloth = draw(seat, (k) => k !== 1);
  // the solid held for his head, in its own frame scaled to a ball of 1
  const half: Vec3 = b.q && b.half ? b.half : [b.r, b.r, b.r];
  const back = (v: Vec3): Vec3 => {
    const r = b.q ? rot(qConj(b.q), v) : v;
    return [r[0] / half[0], r[1] / half[1], r[2] / half[2]];
  };
  const o = back([eye.p[0] - b.c[0], eye.p[1] - b.c[1], eye.p[2] - b.c[2]]);
  const seen: Seen = { alone: 0, inView: 0, underCuff: 0, underSleeve: 0, behindHead: 0, flat: 0 };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const at = y * W + x;
      const d = alone.depth[at]!;
      if (!(d < Infinity)) continue;
      seen.alone++;
      const dir = back(rot(eye.q, [(((x + 0.5) / W) * 2 - 1) * tan * ASPECT, (1 - ((y + 0.5) / H) * 2) * tan, -1]));
      const qa = dir[0] * dir[0] + dir[1] * dir[1] + dir[2] * dir[2];
      const qb = o[0] * dir[0] + o[1] * dir[1] + o[2] * dir[2];
      const qc = o[0] * o[0] + o[1] * o[1] + o[2] * o[2] - 1;
      const under = qb * qb - qa * qc;
      const head = under > 0 && qc > 0 ? (-qb - Math.sqrt(under)) / qa : Infinity;
      const clothAt = cloth.depth[at]! < d - 1e-4 ? cloth.depth[at]! : Infinity;
      const headAt = head > 0 && head < d - 1e-4 ? head : Infinity;
      if (clothAt === Infinity && headAt === Infinity) seen.inView++;
      else if (headAt < clothAt) seen.behindHead++;
      else if (cloth.kind[at] === 2) seen.underCuff++;
      else seen.underSleeve++;
    }
  }
  // the same hand square on its palm (the hand's own y) from as far, its fingers' line (its own z) up the picture
  const n = new THREE.Vector3(...rot(wrist.q, [0, 1, 0]));
  const far = eyeAt.distanceTo(mid);
  for (const sign of [1, -1]) {
    const from = mid.clone().addScaledVector(n, sign * far);
    const view = new THREE.Matrix4().lookAt(from, mid, new THREE.Vector3(...rot(wrist.q, [0, 0, -1]))).setPosition(from).invert();
    const flat = draw(view, (k) => k === 1);
    let px = 0;
    for (let i = 0; i < W * H; i++) if (flat.depth[i]! < Infinity) px++;
    seen.flat = Math.max(seen.flat, px);
  }
  return seen;
};

type Read = { points: number; inPicture: number; inBox: number; aboveBrow: number; elbowBelow: number; say: string; hand: () => Promise<string> };
const made = new Map<boolean, Promise<Read>>();
const read = (drawn: boolean): Promise<Read> => {
  let r = made.get(drawn);
  if (!r) made.set(drawn, (r = readNow(drawn)));
  return r;
};
const readNow = async (drawn: boolean): Promise<Read> => {
  await readTheList();
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []) as unknown as { at(tick: number, w: Readonly<World>): Inputs };
  let n = 0;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = hands.at(tick, w);
      const b = headOf(w);
      const u0 = upOf(b);
      // the crown: up the solid's own up, PRESS_M inside its skin
      const reach = u0.half - PRESS_M;
      const to: Vec3 = [b.c[0] + u0.up[0] * reach, b.c[1] + u0.up[1] * reach, b.c[2] + u0.up[2] * reach];
      const u = Math.min(1, (n + 1) / LEAD);
      const hand = inputs.hands.right;
      const from = w.hands.right.wrist.p;
      hand.wrist = { p: [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u], q: w.hands.right.wrist.q };
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  const before: ArmPose[] = [];
  const keep = () => {
    const w0 = world.hands.right.wrist;
    before.unshift({ p: [w0.p[0], w0.p[1], w0.p[2]], q: [w0.q[0], w0.q[1], w0.q[2], w0.q[3]] });
    before.length = Math.min(before.length, SLEEVE.easeTicks - 1);
  };
  for (let t = 0; t < LEAD + HOLD - 1; t++) {
    night.engine.step(1);
    keep();
  }
  night.engine.step(1); // held tick 399
  const b: Ball = drawn ? { ...headOf(world), c: DRAWN.head.p, r: Math.max(...DRAWN.head.half), q: DRAWN.head.q, half: DRAWN.head.half } : headOf(world);
  const heads = drawn ? [{ c: b.c, r: b.r, q: b.q, half: b.half }] : (tablePort.headsDrawn?.(world) ?? []);
  const at = { p: drawn ? DRAWN.wrist : world.hands.right.wrist.p, q: world.hands.right.wrist.q };
  const wrist: ArmPose = { p: [at.p[0], at.p[1], at.p[2]], q: [at.q[0], at.q[1], at.q[2], at.q[3]], heads };
  const was = before.map((x) => ({ ...x, heads }));
  const box = boxOf(world, b);
  const u0 = upOf(b);
  const brow = inFrame(world, [b.c[0] + u0.up[0] * (u0.half - BROW_UNDER_CROWN_M), b.c[1] + u0.up[1] * (u0.half - BROW_UNDER_CROWN_M), b.c[2] + u0.up[2] * (u0.half - BROW_UNDER_CROWN_M)]);
  const eye = world.hands.head.p;
  const far = (a: Readonly<Vec3>, c: Readonly<Vec3>): number => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]);
  const drawnTo = sleeveDrawnM("right", wrist, config);
  let points = 0;
  let inPicture = 0;
  let inBox = 0;
  let aboveBrow = 0;
  let built = 0;
  for (let z = SLEEVE.cuffM; z <= SLEEVE.endM + 1e-9; z += 0.01) {
    built += 24;
    if (!(z < drawnTo - 1e-9)) continue; // at and past where the cloth is drawn to, nothing of it is left
    for (const p of armEnd("right", wrist, config, 24, z, was).rim) {
      points++;
      const f = inFrame(world, p);
      if (!shows(f)) continue;
      inPicture++;
      if (f.x >= box.x0 && f.x <= box.x1 && f.y >= box.y0 && f.y <= box.y1) inBox++;
      if (f.y > brow.y) aboveBrow++;
    }
  }
  const e = elbowFor("right", wrist, config);
  const elbowBelow = eye[1] - e.elbow[1];
  const say =
    `[sleeve-crown] seed 1987, held tick 399 (${drawn ? "his head and the wrist as drawn in the browser" : `as node has it, the solid ${b.q && b.half ? "an ellipsoid" : "a ball"}`}): ` +
    `the eyes at ${eye.map((a) => a.toFixed(3)).join(", ")} (the seat's height ${config.seat.eyeHeightM.toFixed(3)}); the wrist ${far(at.p, eye).toFixed(3)} m from the eyes, ${reachOf("right", wrist, config).toFixed(3)} m from its shoulder ` +
    `(the arm's two bones span ${(SLEEVE.upperArmM + SLEEVE.forearmM).toFixed(2)} m); the cloth drawn to ${drawnTo.toFixed(3)} m from the wrist of ${SLEEVE.endM} built; ` +
    `of ${built} points of the built sleeve past the cuff ${points} are drawn: ${inPicture} in the seat's picture, ${inBox} in the box of his head (x ${box.x0.toFixed(3)} to ${box.x1.toFixed(3)}, y ${box.y0.toFixed(3)} to ${box.y1.toFixed(3)}), ` +
    `${aboveBrow} above his brow line (y ${brow.y.toFixed(3)}); the elbow at ${e.elbow.map((a) => a.toFixed(3)).join(", ")}, ${elbowBelow.toFixed(3)} m below the eyes' height`;
  console.log(say);
  const hand = async (): Promise<string> => {
    const rows: string[] = [];
    for (const tier of ["rough", "film"] as const) {
      for (const [name, to] of [["the whole sleeve drawn", SLEEVE.endM], [`the cloth drawn to ${drawnTo.toFixed(3)} m`, drawnTo]] as const) {
        if (name !== "the whole sleeve drawn" && to === SLEEVE.endM) continue;
        const h = await handSeen(world, wrist, was, b, tier, to);
        const of = (px: number): string => `${px} (${(px / Math.max(1, h.alone)).toFixed(3)})`;
        rows.push(`${tier}, ${name}: the hand alone ${h.alone} px (${(h.alone / Math.max(1, h.flat)).toFixed(3)} of its ${h.flat} px seen flat on the palm from as far); in view ${of(h.inView)}, behind the solid of his head ${of(h.behindHead)}, under the cuff ${of(h.underCuff)}, under the sleeve's cloth past the cuff ${of(h.underSleeve)}`);
      }
    }
    const out = `[sleeve-crown hand] ${drawn ? "as drawn in the browser" : "as node has it"}, ${W} x ${H}:\n  ${rows.join("\n  ")}`;
    console.log(out);
    return out;
  };
  return { points, inPicture, inBox, aboveBrow, elbowBelow, say, hand };
};

describe("the sleeve on the crown's press from the seat, the head not leaned (the lead's B3710 (2 a))", () => {
  const two = [
    ["as node has the night", false],
    ["his head and the wrist as the browser drew them", true],
  ] as const;
  it.each(two)("the open hand pressed 30 mm into Sal's crown and held, seed 1987, held tick 399, %s: no drawn point of the sleeve is in the seat's picture inside the box of his head", async (_name, drawn) => {
    const r = await read(drawn);
    expect(r.inBox, "drawn points of the sleeve in the seat's picture inside the box of his head").toBe(0);
  });
  it.each(two)("the same press, %s: no drawn point of the sleeve is in the seat's picture above his brow line", async (_name, drawn) => {
    const r = await read(drawn);
    expect(r.aboveBrow, "drawn points of the sleeve in the seat's picture above his brow line").toBe(0);
  });
  it.for(two)("the same press, %s: where cloth past the cuff is drawn, the elbow is 0.20 m or more below the height of the eyes (ruling B650, 2); where none is drawn: nothing drawn", async ([_name, drawn], { skip }) => {
    const r = await read(drawn);
    if (r.points === 0) skip("nothing drawn: no cloth past the cuff at this reach (the lead's B3721 (4)), neither met nor red");
    expect(r.elbowBelow, "how far the elbow is below the eyes' height, metres").toBeGreaterThanOrEqual(ELBOW_BELOW_EYES_M);
  });
  it.for(two)("a print, no bar (the lead's B3721 (3)), %s: how much of the hand the seat sees at the press, and what covers the rest", { timeout: 60_000 }, async ([_name, drawn]) => {
    const r = await read(drawn);
    expect(await r.hand()).toContain("the hand alone");
  });
});
