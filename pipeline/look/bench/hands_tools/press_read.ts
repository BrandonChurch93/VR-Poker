// THE PRESS'S PLACE, READ FROM THE SEAT (the lead's B3758 (2), (3), Dec 8, 2026). A reader for the rows of
// tests/hands.press-place.test.ts and for the search of press_scan.test.ts.txt; node, no browser.
//
// The built right hand (rough or film) is posed as the game poses it for a wrist and drawn through the seat's lens
// against the solid held for Sal's head as the browser drew it (the still's record: not his drawn ears, the still is
// the judge of those). The wrist's own history is the same wrist (a held press), as the browser has it.
//   (a) the hand's px in view over its px drawn alone from the same eye;
//   (b) the same of the backs of the four fingers (triangles of the four fingers' bones whose side at rest faces the
//       hand's +y: the palm faces -y);
//   (c) px, in view, of the hand's part that lies inside the cuff (5 mm or more past the cuff's rim toward the elbow,
//       the rim taken where it is farthest up the arm round the wrist: it is not square to the arm) and of cloth seen
//       from its inside (its outward side turned from the eye; the button is no cloth and has no inside): what an
//       open ring shows;
//   (d) the share of his face's px (the solid below his forehead line, 0.199 m under the crown along the solid's own
//       up) that hand, cuff or sleeve stand before;
//   (e) how far the elbow is below the eyes' height, metres.
// THE PLACE: `fwd` degrees from the crown toward his forehead and `side` toward the pressing hand's own side (the
// room's +x), each the angle whose tangent is laid along the solid's own axes scaled to a ball; the palm's point
// (palmPointLocal) on the skin there and the palm flat on the skin; `turn` turns the fingers about the skin's way out
// (0: away from the seat; -90: toward the room's -x, the wrist on the hand's own side); `heel` lifts the heel of the
// hand about the palm's point, degrees.
import * as THREE from "three";
import { loadClay } from "./hold_fit";
import { startNight } from "../../../../src/capture/worldtake";
import { config } from "../../../../src/core/config";
import type { FiveFingers, Inputs, InputSource, Quat, Vec3, World } from "../../../../src/core/world";
import { HAND_PART, poseClayHand } from "../../../../src/hands/clay-pose";
import { cross, norm, qAxis, qConj, qMul, rot } from "../../../../src/hands/math";
import { palmPointLocal } from "../../../../src/hands/skeleton";
import { REACH } from "../../../../src/hands/reach";
import { SLEEVE, elbowFor, shoulderFor, shoulderOf, type ArmPose } from "../../../../src/hands/sleeve";
import { scriptedHands } from "../../../../src/hands/sources/scripted";
import { tablePort } from "../../../../src/hands/table-port";

/**
 * Sal's head as the browser drew it at tick 420 of the pressed night (the stills' records), two ways: with his eyes
 * on his cards (the crown's press and the pat fwd 15 side 45) and with his eyes on the player (the pat fwd 30 side 30:
 * his puppet turns him to the player when a hand of the player's moved). A place has to hold on both.
 */
export const HEAD_AT_CARDS = { c: [0.0342358967021479, 1.1621259275285574, -0.6435238644821785] as Vec3, q: [0.2567240633934654, 0.12265073587796277, -0.03286416562958305, 0.9581072481099461] as Quat, half: [0.1643, 0.2429, 0.1821] as Vec3 };
export const HEAD_AT_YOU = { c: [-0.0035074443784477148, 1.2105418060019493, -0.7082110095426059] as Vec3, q: [0.05516778324864847, 0.0007889337836834757, -4.359012508216824e-05, 0.9984767855963483] as Quat, half: [0.1643, 0.2429, 0.1821] as Vec3 };
/** The head the rows of tests/hands.press-place.test.ts are read on: the crown's press's own. */
export const HEAD = HEAD_AT_CARDS;
/**
 * The turn of the eyes in the page's stills from the seat: the tool's player has no headset and no script, his head
 * is not turned, and a head that is not turned looks the way of room.v1 (src/capture/gamescene.ts): 10.1 degrees down.
 * MEASURED in the page (the world's head at tick 1). The made-up player of a node night looks 27 degrees down at tick
 * 420: the crown of a head that is up is above the top of that picture.
 */
export const PAGE_EYES_TURN: Quat = [-0.0880416, 0, 0, 0.9961168];
export const STANDS_WRIST: Vec3 = [0.0677944, 1.4084779, -0.5329576];
const ASPECT = 16 / 9;
/** The cuff: the cloth from its rim to this far from the wrist, metres; past it the cloth is the sleeve's. */
const CUFF_M = 0.06;
export const FOREHEAD_UNDER_CROWN_M = 0.199;
/** The bars (the lead's B3758 (2)). */
export const PRESS_BARS = { handInView: 0.6, fingersBacksInView: 0.5, insidePx: 0, faceCovered: 0.1, elbowBelowEyesM: 0.2 } as const;
const deg = (r: number) => (r * 180) / Math.PI, rad = (d: number) => (d * Math.PI) / 180;
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const qOfBasis = (x: Vec3, y: Vec3, z: Vec3): Quat => {
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...z)));
  return [q.x, q.y, q.z, q.w];
};
export type PressGot = { alone: number; inView: number; behindHead: number; underCuff: number; underSleeve: number; fbAlone: number; fbInView: number; stump: number; inside: number; faceCovered: number; headCovered: number; flat: number; fbFlat: number; insideZ: [number, number] };
export type PressRow = { a: number; b: number; psi: number; delta: number; bend: number; elbowBelow: number; hang: number; fromShoulder: number; elbow: Vec3; reach: number; drawnTo: number; g: PressGot; A: number; B: number; C: number; D: number; met: number; wristIn: number; wrist: ArmPose };

/**
 * The reader: `res` is the picture's size as a share of 1360 x 765 (px are given as px of 1360 x 765). The list is read by the caller before this (readTheList).
 * `opt.head`: which of his two heads (HEAD_AT_CARDS unless given). `opt.floorOff`, FOR A PRINT ONLY, never a row: the
 * elbow is reckoned with SLEEVE.elbowBelowEyesM out of the way (the number is set aside for the reckoning and put
 * back), so the forearm runs from the wrist toward the seat's elbow; (e) then says how high that elbow stands.
 * `opt.eyes`: "page" (unless given) is the turn of the eyes the page's stills are drawn with (PAGE_EYES_TURN);
 * "night" is the made-up player's own turn at the press's tick.
 */
export const pressReader = async (TIER: "rough" | "film", RES = 1, opt: { head?: typeof HEAD_AT_CARDS; floorOff?: boolean; eyes?: "page" | "night" | "crown"; crownFromShoulderM?: number } = {}) => {
  const HEAD = opt.head ?? HEAD_AT_CARDS;
  const nums = SLEEVE as unknown as { elbowBelowEyesM: number };
  // a leaning player (the lead's B3782 (2)): the eyes and the shoulder go `lean` from their places over the seat. The
  // unit reckons a lean only on its reach flag (src/hands/reach.ts, REACH.on), which is set for the reckoning and put back.
  let lean: Vec3 | null = null;
  const floored = <T,>(f: () => T): T => {
    const was = nums.elbowBelowEyesM, wasOn = REACH.on;
    if (opt.floorOff) nums.elbowBelowEyesM = -9;
    if (lean) REACH.on = true;
    try { return f(); } finally { nums.elbowBelowEyesM = was; REACH.on = wasOn; }
  };
  const W = Math.round(1360 * RES), H = Math.round(765 * RES);
  const PX = 1 / (RES * RES);
  // the night as the row of tests/hands.sleeve-crown.test.ts leads it: the eyes and the hand's curls at the held press
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []) as unknown as { at(tick: number, w: Readonly<World>): Inputs };
  // the press as the row leads it: the wrist led in 20 ticks to 30 mm inside the crown's skin of the solid node holds, held to tick 399
  const headNode = () => { const s0 = tablePort.solids(world).find((x) => x.name === "Sal.head") as { c: Vec3; r: number; q?: Quat; half?: Vec3 }; return s0; };
  let nIn = 0;
  night.setSource({ name: "scripted", gripBlend: 1, at(tick: number, w: Readonly<World>): Inputs {
    const inputs = hands.at(tick, w);
    const b = headNode();
    const ax = b.q && b.half ? ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Vec3[]).map((e) => rot(b.q!, e)) : null;
    const k = ax ? [0, 1, 2].reduce((best, i) => (Math.abs(ax[i]![1]) > Math.abs(ax[best]![1]) ? i : best), 0) : 1;
    const sg = ax ? Math.sign(ax[k]![1]) || 1 : 1;
    const up: Vec3 = ax ? [ax[k]![0] * sg, ax[k]![1] * sg, ax[k]![2] * sg] : [0, 1, 0];
    const reach = (ax ? b.half![k]! : b.r) - 0.03;
    const to: Vec3 = [b.c[0] + up[0] * reach, b.c[1] + up[1] * reach, b.c[2] + up[2] * reach];
    const u = Math.min(1, (nIn + 1) / 20);
    const from = w.hands.right.wrist.p;
    inputs.hands.right.wrist = { p: [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u], q: w.hands.right.wrist.q };
    nIn++;
    return inputs;
  } } as unknown as InputSource);
  night.engine.step(420);
  const eye = { p: [...world.hands.head.p] as Vec3, q: (opt.eyes === "night" ? [...world.hands.head.q] : [...PAGE_EYES_TURN]) as Quat };
  let crownFromShoulder = NaN;
  if (opt.crownFromShoulderM !== undefined || opt.eyes === "crown") {
    // the crown: the top of his head's solid along its own most upright axis
    const ax = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Vec3[]).map((e) => rot(HEAD.q, e));
    const k = [0, 1, 2].reduce((b, i) => (Math.abs(ax[i]![1]) > Math.abs(ax[b]![1]) ? i : b), 0);
    const sg = Math.sign(ax[k]![1]) || 1;
    const crown: Vec3 = [HEAD.c[0] + ax[k]![0] * sg * HEAD.half[k]!, HEAD.c[1] + ax[k]![1] * sg * HEAD.half[k]!, HEAD.c[2] + ax[k]![2] * sg * HEAD.half[k]!];
    const S0 = shoulderOf("right", config);
    if (opt.crownFromShoulderM !== undefined) {
      // the seat's eye moved along the line toward his crown, the shoulder with it, until the crown stands D from the shoulder
      const u = norm([crown[0] - eye.p[0], crown[1] - eye.p[1], crown[2] - eye.p[2]]);
      const w: Vec3 = [crown[0] - S0[0], crown[1] - S0[1], crown[2] - S0[2]];
      const wu = dot(w, u), disc = wu * wu - dot(w, w) + opt.crownFromShoulderM * opt.crownFromShoulderM;
      const t = disc >= 0 ? wu - Math.sqrt(disc) : wu; // no place on the line as near as asked: the nearest
      lean = [u[0] * t, u[1] * t, u[2] * t];
      eye.p = [eye.p[0] + lean[0], eye.p[1] + lean[1], eye.p[2] + lean[2]];
    }
    crownFromShoulder = Math.hypot(crown[0] - S0[0] - (lean?.[0] ?? 0), crown[1] - S0[1] - (lean?.[1] ?? 0), crown[2] - S0[2] - (lean?.[2] ?? 0));
    if (opt.eyes === "crown") {
      const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(...eye.p), new THREE.Vector3(...crown), new THREE.Vector3(0, 1, 0)));
      eye.q = [q.x, q.y, q.z, q.w];
    }
  }
  const restQ = [...world.hands.right.wrist.q] as Quat;
  const curl = [0, 1, 2, 3, 4].map((i) => Math.max(0, Math.min(1, world.hands.right.curl?.[i] ?? 0))) as unknown as FiveFingers;
  const pinch = Math.max(0, Math.min(1, world.hands.right.pinch ?? 0));
  const around = (world.hands as { more?: { right?: { around?: number } } }).more?.right?.around ?? 0;
  const tan = Math.tan((config.formats.seatFovDegrees * Math.PI) / 360);

  // ---- his head's frame ----
  const axes = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Vec3[]).map((e) => rot(HEAD.q, e));
  const kUp = [0, 1, 2].reduce((b, i) => (Math.abs(axes[i]![1]) > Math.abs(axes[b]![1]) ? i : b), 0);
  const others = [0, 1, 2].filter((i) => i !== kUp);
  const toSeat: Vec3 = [eye.p[0] - HEAD.c[0], eye.p[1] - HEAD.c[1], eye.p[2] - HEAD.c[2]];
  const kFwd = Math.abs(dot(axes[others[0]!]!, toSeat)) > Math.abs(dot(axes[others[1]!]!, toSeat)) ? others[0]! : others[1]!;
  const kSide = others.find((i) => i !== kFwd)!;
  const unit = (k: number, s: number): Vec3 => { const e: Vec3 = [0, 0, 0]; e[k] = s; return e; };
  const eUp = unit(kUp, Math.sign(axes[kUp]![1]) || 1), eFwd = unit(kFwd, Math.sign(dot(axes[kFwd]!, toSeat)) || 1), eSide = unit(kSide, Math.sign(axes[kSide]![0]) || 1);
  const fwdRoom = rot(HEAD.q, eFwd);
  /** The place on his skin: a degrees from the crown toward his forehead, b toward the pressing hand's own side (the room's +x). */
  const placeOf = (a: number, b: number): { P: Vec3; N: Vec3 } => {
    const n = norm(add(add(eUp, eFwd, Math.tan(rad(a))), eSide, Math.tan(rad(b))));
    const P = add(HEAD.c, rot(HEAD.q, [n[0] * HEAD.half[0], n[1] * HEAD.half[1], n[2] * HEAD.half[2]]));
    const N = norm(rot(HEAD.q, [n[0] / HEAD.half[0], n[1] / HEAD.half[1], n[2] / HEAD.half[2]]));
    return { P, N };
  };
  /** The wrist with the palm's point on the place, the palm flat on the skin; psi turns the fingers about the skin's normal (0: away from the seat), delta lifts the heel of the hand about the palm's point. */
  const wristOf = (a: number, b: number, psi: number, delta: number): ArmPose => {
    const { P, N } = placeOf(a, b);
    const t0 = norm(add(fwdRoom, N, -dot(fwdRoom, N)));
    const t1 = cross(N, t0);
    const g = norm(add([-t0[0] * Math.cos(rad(psi)), -t0[1] * Math.cos(rad(psi)), -t0[2] * Math.cos(rad(psi))], t1, Math.sin(rad(psi))));
    const z: Vec3 = [-g[0], -g[1], -g[2]];
    const x = cross(N, z);
    let q = qOfBasis(x, N, z);
    if (delta) q = qMul(qAxis(x, rad(delta)), q);
    const pp = rot(q, palmPointLocal("right"));
    return { p: [P[0] - pp[0], P[1] - pp[1], P[2] - pp[2]], q, heads: [{ c: HEAD.c, r: Math.max(...HEAD.half), q: HEAD.q, half: HEAD.half }], ...(lean ? { lean } : {}) };
  };

  // ---- the head's picture from the seat, once: depth, and which px are his face (below the forehead line) ----
  const back = (v: Vec3): Vec3 => { const r = rot(qConj(HEAD.q), v); return [r[0] / HEAD.half[0], r[1] / HEAD.half[1], r[2] / HEAD.half[2]]; };
  const o = back([eye.p[0] - HEAD.c[0], eye.p[1] - HEAD.c[1], eye.p[2] - HEAD.c[2]]);
  const headDepth = new Float32Array(W * H).fill(Infinity);
  const face = new Uint8Array(W * H);
  let facePx = 0, headPx = 0;
  const lineUp = 1 - FOREHEAD_UNDER_CROWN_M / HEAD.half[kUp]!;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dir = back(rot(eye.q, [(((x + 0.5) / W) * 2 - 1) * tan * ASPECT, (1 - ((y + 0.5) / H) * 2) * tan, -1]));
    const qa = dot(dir, dir), qb = dot(o, dir), qc = dot(o, o) - 1;
    const under = qb * qb - qa * qc;
    if (!(under > 0)) continue;
    const t = (-qb - Math.sqrt(under)) / qa;
    if (!(t > 0)) continue;
    headDepth[y * W + x] = t; // the ray's own measure: -z of the eye is 1 per t
    headPx++;
    const hit = add(o, dir, t);
    if (dot(hit, eUp) < lineUp) { face[y * W + x] = 1; facePx++; }
  }

  // ---- the hand's file, once ----
  const clay = await loadClay("right", TIER);
  const groupAt = new Map<number, string>();
  clay.index.forEach((i, k) => groupAt.set(i, clay.group[k]!));
  type M = { mesh: THREE.SkinnedMesh; button: Uint8Array; kinds: Int8Array; tri: Int32Array; flag: Uint8Array; out: Int8Array; pts: Float32Array; skinned: boolean };
  const meshes: M[] = [];
  clay.rig.root.updateMatrixWorld(true);
  let rimZ = Infinity;
  // the cuff's rim round the wrist, by 15 degrees about the hand's z: the rim is not square to the arm
  const rimBy = new Float32Array(24).fill(Infinity);
  clay.rig.root.traverse((ob) => {
    const mesh = ob as THREE.SkinnedMesh;
    if (!mesh.isMesh || !mesh.visible) return;
    const at = mesh.geometry.getAttribute("position"), index = mesh.geometry.getIndex();
    if (!at || !index) return;
    const part = mesh.geometry.getAttribute("_part");
    const named = /clay|nail/i.test(mesh.name) ? 1 : /denim/i.test(mesh.name) ? -1 : /button/i.test(mesh.name) ? 2 : 0;
    const kinds = new Int8Array(at.count);
    const button = new Uint8Array(at.count);
    const drawnTo = SLEEVE.endM;
    for (let i = 0; i < at.count; i++) {
      const what = part ? Math.round(part.getX(i)) : -9;
      let k = part ? (what === HAND_PART.clay || what === HAND_PART.nails ? 1 : what === HAND_PART.cuff ? -1 : what === HAND_PART.button ? 2 : 0) : named;
      if (k === 2) button[i] = 1;
      if (k === -1) {
        rimZ = Math.min(rimZ, at.getZ(i));
        const bin = Math.floor(((Math.atan2(at.getY(i), at.getX(i)) + Math.PI) / (2 * Math.PI)) * 24) % 24;
        rimBy[bin] = Math.min(rimBy[bin]!, at.getZ(i));
        k = at.getZ(i) <= CUFF_M ? 2 : at.getZ(i) < drawnTo ? 3 : 0;
      }
      kinds[i] = k;
    }
    meshes.push({ mesh, button, kinds, tri: new Int32Array(0), flag: new Uint8Array(0), out: new Int8Array(0), pts: new Float32Array(at.count * 3), skinned: !!mesh.isSkinnedMesh });
  });
  // the cloth's middle line at rest, by 1 cm of the hand's z: for which side of the cloth is its outside
  const mid = new Map<number, [number, number, number]>();
  for (const m of meshes) { const at = m.mesh.geometry.getAttribute("position"); for (let i = 0; i < at.count; i++) if (m.kinds[i]! >= 2) { const k = Math.round(at.getZ(i) * 100); const e = mid.get(k) ?? [0, 0, 0]; e[0] += at.getX(i); e[1] += at.getY(i); e[2]++; mid.set(k, e); } }
  const rimFar = Math.max(...[...rimBy].filter((x) => x < Infinity));
  let fbTris = 0, fingerTris = 0, stumpTris = 0;
  for (const m of meshes) {
    const at = m.mesh.geometry.getAttribute("position"), index = m.mesh.geometry.getIndex()!;
    const from = Math.max(0, m.mesh.geometry.drawRange.start), to = Math.min(index.count, from + m.mesh.geometry.drawRange.count);
    const tri: number[] = [], flag: number[] = [], out: number[] = [];
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
    for (let t = from; t + 2 < to; t += 3) {
      const i0 = index.getX(t), i1 = index.getX(t + 1), i2 = index.getX(t + 2);
      const k = [m.kinds[i0]!, m.kinds[i1]!, m.kinds[i2]!];
      if (k.includes(0)) continue;
      const kind = Math.max(...k);
      a.fromBufferAttribute(at, i0); b.fromBufferAttribute(at, i1); c.fromBufferAttribute(at, i2);
      n.copy(b).sub(a).cross(c.clone().sub(a));
      let f = 0, s = 1;
      if (kind === 1) {
        const gs = [i0, i1, i2].map((i) => (m.mesh === clay.mesh ? groupAt.get(i) : undefined));
        const finger = gs.every((g) => g === "index" || g === "middle" || g === "ring" || g === "little");
        if (finger) { fingerTris++; if (n.y > 0) { f |= 1; fbTris++; } } // the hand's frame: the palm faces -y, so the back faces +y
        if (Math.min(a.z, b.z, c.z) > rimFar + 0.005) { f |= 2; stumpTris++; }
      } else {
        const cz = (a.z + b.z + c.z) / 3, e = mid.get(Math.round(cz * 100));
        const rx = (a.x + b.x + c.x) / 3 - (e ? e[0] / e[2] : 0), ry = (a.y + b.y + c.y) / 3 - (e ? e[1] / e[2] : 0);
        s = n.x * rx + n.y * ry >= 0 ? 1 : -1;
        if (m.button[i0] || m.button[i1] || m.button[i2]) s = 0; // the button is no cloth: no side of it is an inside
      }
      tri.push(i0, i1, i2, kind); flag.push(f); out.push(s);
    }
    m.tri = Int32Array.from(tri); m.flag = Uint8Array.from(flag); m.out = Int8Array.from(out);
  }

  const eyeAt = new THREE.Vector3(...eye.p);
  const seat = new THREE.Matrix4().compose(eyeAt, new THREE.Quaternion(...eye.q), new THREE.Vector3(1, 1, 1)).invert();
  const v = new THREE.Vector3();
  const hDepth = new Float32Array(W * H), cDepth = new Float32Array(W * H);
  const hFlag = new Uint8Array(W * H), cKind = new Uint8Array(W * H), cInside = new Uint8Array(W * H);
  const cZ = new Float32Array(W * H);
  const cU = new Float32Array(W * H), cV = new Float32Array(W * H), cMesh = new Uint8Array(W * H), cTri = new Int32Array(W * H);
  /** Draws the posed file through `view`: the hand into hDepth / hFlag, the cloth into cDepth / cKind / cInside. Depth in the eye's -z. */
  const draw = (view: THREE.Matrix4, from: THREE.Vector3, drawnTo: number) => {
    hDepth.fill(Infinity); cDepth.fill(Infinity); hFlag.fill(0); cKind.fill(0); cInside.fill(0);
    for (const m of meshes) {
      const at = m.mesh.geometry.getAttribute("position");
      if (m.skinned) m.mesh.skeleton.update();
      const uvAt = m.mesh.geometry.getAttribute("uv") as THREE.BufferAttribute | undefined;
      const P = m.pts, S = new Float32Array(at.count * 3), E = new Float32Array(at.count * 3);
      for (let i = 0; i < at.count; i++) {
        if (m.kinds[i] === 0) continue;
        if (m.skinned) m.mesh.getVertexPosition(i, v); else v.fromBufferAttribute(at, i);
        v.applyMatrix4(m.mesh.matrixWorld);
        P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z;
        v.applyMatrix4(view);
        const ahead = -v.z;
        E[i * 3] = v.x; E[i * 3 + 1] = v.y; E[i * 3 + 2] = ahead;
        S[i * 3] = ((v.x / (ahead * tan * ASPECT) + 1) / 2) * W; S[i * 3 + 1] = ((1 - v.y / (ahead * tan)) / 2) * H; S[i * 3 + 2] = ahead;
      }
      for (let t = 0, n = 0; t < m.tri.length; t += 4, n++) {
        const i0 = m.tri[t]!, i1 = m.tri[t + 1]!, i2 = m.tri[t + 2]!, kind = m.tri[t + 3]!;
        if (kind === 3 && at.getZ(i0) >= drawnTo && at.getZ(i1) >= drawnTo && at.getZ(i2) >= drawnTo) continue;
        // a triangle that crosses the plane 0.01 m ahead of the eye is cut at it, as the page's own drawing cuts it at
        // its near plane, and what is ahead of it is drawn (Dec 8, 2026: until then such a triangle was left out whole,
        // which opened a hole in a sleeve that runs on past the eye and showed the far wall's inside through it)
        const NEAR = 0.01;
        const a0 = E[i0 * 3 + 2]!, a1 = E[i1 * 3 + 2]!, a2 = E[i2 * 3 + 2]!;
        if (!(a0 > NEAR || a1 > NEAR || a2 > NEAR)) continue;
        let poly: number[];
        if (a0 > NEAR && a1 > NEAR && a2 > NEAR) {
          poly = [S[i0 * 3]!, S[i0 * 3 + 1]!, a0, S[i1 * 3]!, S[i1 * 3 + 1]!, a1, S[i2 * 3]!, S[i2 * 3 + 1]!, a2];
        } else {
          poly = [];
          const ids = [i0, i1, i2];
          const put = (x: number, y: number, ahead: number) => poly.push(((x / (ahead * tan * ASPECT) + 1) / 2) * W, ((1 - y / (ahead * tan)) / 2) * H, ahead);
          for (let e = 0; e < 3; e++) {
            const p = ids[e]!, q = ids[(e + 1) % 3]!;
            const pa = E[p * 3 + 2]!, qa = E[q * 3 + 2]!;
            if (pa > NEAR) put(E[p * 3]!, E[p * 3 + 1]!, pa);
            if (pa > NEAR !== qa > NEAR) {
              const f = (NEAR - pa) / (qa - pa);
              put(E[p * 3]! + (E[q * 3]! - E[p * 3]!) * f, E[p * 3 + 1]! + (E[q * 3 + 1]! - E[p * 3 + 1]!) * f, NEAR);
            }
          }
          if (poly.length < 9) continue;
        }
        let inside = 0;
        if (kind !== 1) {
          // the cloth seen from its inside: its outward side faces away from the eye
          const ux = P[i1 * 3]! - P[i0 * 3]!, uy = P[i1 * 3 + 1]! - P[i0 * 3 + 1]!, uz = P[i1 * 3 + 2]! - P[i0 * 3 + 2]!;
          const wx = P[i2 * 3]! - P[i0 * 3]!, wy = P[i2 * 3 + 1]! - P[i0 * 3 + 1]!, wz = P[i2 * 3 + 2]! - P[i0 * 3 + 2]!;
          const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
          const toEye = nx * (from.x - P[i0 * 3]!) + ny * (from.y - P[i0 * 3 + 1]!) + nz * (from.z - P[i0 * 3 + 2]!);
          inside = toEye * m.out[n]! < 0 ? 1 : 0;
        }
        const depth = kind === 1 ? hDepth : cDepth;
        for (let f = 1; f + 1 < poly.length / 3; f++) {
          const ax = poly[0]!, ay = poly[1]!, az = poly[2]!, bx = poly[f * 3]!, by = poly[f * 3 + 1]!, bz = poly[f * 3 + 2]!, cx = poly[f * 3 + 3]!, cy = poly[f * 3 + 4]!, cz = poly[f * 3 + 5]!;
          const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx)));
          const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
          if (x0 > x1 || y0 > y1) continue;
          const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
          if (Math.abs(den) < 1e-12) continue;
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            const l0 = ((by - cy) * (x + 0.5 - cx) + (cx - bx) * (y + 0.5 - cy)) / den;
            const l1 = ((cy - ay) * (x + 0.5 - cx) + (ax - cx) * (y + 0.5 - cy)) / den;
            const l2 = 1 - l0 - l1;
            if (l0 < 0 || l1 < 0 || l2 < 0) continue;
            const z = 1 / (l0 / az + l1 / bz + l2 / cz);
            const k = y * W + x;
            if (z < depth[k]!) {
              depth[k] = z;
              if (kind === 1) hFlag[k] = m.flag[n]! | 4; else { cKind[k] = kind; cInside[k] = inside; cZ[k] = (at.getZ(i0) + at.getZ(i1) + at.getZ(i2)) / 3; if (uvAt) { cU[k] = l0 * uvAt.getX(i0) + l1 * uvAt.getX(i1) + l2 * uvAt.getX(i2); cV[k] = l0 * uvAt.getY(i0) + l1 * uvAt.getY(i1) + l2 * uvAt.getY(i2); } cMesh[k] = meshes.indexOf(m) + 1; cTri[k] = n; }
            }
          }
        }
      }
    }
  };
  const read = (wrist: ArmPose, drawnTo: number, withFlat: boolean): PressGot => {
    const was = Array.from({ length: SLEEVE.easeTicks - 1 }, () => wrist);
    poseClayHand(clay.rig, "right", wrist, pinch, curl, around, undefined, was);
    clay.rig.root.updateMatrixWorld(true);
    draw(seat, eyeAt, drawnTo);
    const g: PressGot = { alone: 0, inView: 0, behindHead: 0, underCuff: 0, underSleeve: 0, fbAlone: 0, fbInView: 0, stump: 0, inside: 0, faceCovered: 0, headCovered: 0, flat: 0, fbFlat: 0, insideZ: [Infinity, -Infinity] };
    for (let k = 0; k < W * H; k++) {
      const d = hDepth[k]!, c = cDepth[k]!, h = headDepth[k]!;
      if (h < Infinity && Math.min(d, c) < h) { g.headCovered++; if (face[k]) g.faceCovered++; }
      if (c < Infinity && c < d && c < h && cInside[k]) { g.inside++; g.insideZ[0] = Math.min(g.insideZ[0], cZ[k]!); g.insideZ[1] = Math.max(g.insideZ[1], cZ[k]!); }
      if (!(d < Infinity)) continue;
      g.alone++;
      const fb = (hFlag[k]! & 1) !== 0;
      if (fb) g.fbAlone++;
      const clothAt = c < d - 1e-4 ? c : Infinity, headAt = h < d - 1e-4 ? h : Infinity;
      if (clothAt === Infinity && headAt === Infinity) { g.inView++; if (fb) g.fbInView++; if (hFlag[k]! & 2) g.stump++; }
      else if (headAt < clothAt) g.behindHead++;
      else if (cKind[k] === 2) g.underCuff++;
      else g.underSleeve++;
    }
    if (withFlat) {
      // the same hand square on its back from as far as the eyes are
      const n = new THREE.Vector3(...rot(wrist.q, [0, 1, 0]));
      const m = new THREE.Vector3(...add(wrist.p, rot(wrist.q, [0, 0, -0.08])));
      const far = eyeAt.distanceTo(m);
      const from = m.clone().addScaledVector(n, far);
      const view = new THREE.Matrix4().lookAt(from, m, new THREE.Vector3(...rot(wrist.q, [0, 0, -1]))).setPosition(from).invert();
      draw(view, from, 0);
      for (let k = 0; k < W * H; k++) if (hDepth[k]! < Infinity) { g.flat++; if (hFlag[k]! & 1) g.fbFlat++; }
    }
    return g;
  };
  /** For a check against a still: after a rowOf, 1 where the hand is in view, 2 where cuff or sleeve is in front of all else, 4 where his head's solid is. */
  const maskOf = (): Uint8Array => {
    const out = new Uint8Array(W * H);
    for (let k = 0; k < W * H; k++) {
      const d = hDepth[k]!, c = cDepth[k]!, h = headDepth[k]!;
      if (d < Infinity && !(c < d - 1e-4) && !(h < d - 1e-4)) out[k] = 1;
      else if (c < Infinity && c < h) out[k] = 2;
      else if (h < Infinity) out[k] = 4;
    }
    return out;
  };
  /**
   * For a print against a still: after a rowOf, of each px where cuff or sleeve is the nearest cloth: its kind (2 the
   * cuff, 3 the sleeve), whether its inside is seen, the triangle's place along the sleeve at rest (metres from the
   * wrist), its place in the mesh's own pictures (u, v as the file holds them), which mesh (1 from `meshNames`) and
   * which triangle of that mesh's list. Copies: a later rowOf does not change them.
   */
  const whereOf = () => ({ kind: cKind.slice(), inside: cInside.slice(), z: cZ.slice(), u: cU.slice(), v: cV.slice(), mesh: cMesh.slice(), tri: cTri.slice(), depth: cDepth.slice(), meshNames: meshes.map((m) => `${m.mesh.name} (${Array.isArray(m.mesh.material) ? "several" : (m.mesh.material as THREE.Material).name})`) });
  const rowOf = (name: [number, number, number, number], wrist0: ArmPose, withFlat: boolean, CUT = false): PressRow => floored(() => {
    const wrist: ArmPose = lean ? { ...wrist0, lean } : wrist0;
    const e = elbowFor("right", wrist, config);
    const toElbow = norm([e.elbow[0] - wrist.p[0], e.elbow[1] - wrist.p[1], e.elbow[2] - wrist.p[2]]);
    const bend = deg(Math.acos(Math.max(-1, Math.min(1, dot(rot(wrist.q, [0, 0, 1]), toElbow)))));
    const sh = shoulderFor("right", wrist, config);
    const reach = Math.hypot(wrist.p[0] - sh[0], wrist.p[1] - sh[1], wrist.p[2] - sh[2]);
    const drawnTo = CUT ? Math.max(CUFF_M, SLEEVE.endM - (SLEEVE.endM - CUFF_M) * Math.max(0, Math.min(1, (reach - 0.56) / (1.02 - 0.56)))) : SLEEVE.endM;
    const g = read(wrist, drawnTo, withFlat);
    const A = g.inView / Math.max(1, g.alone), B = g.fbInView / Math.max(1, g.fbAlone), C = (g.stump + g.inside) * PX, D = g.faceCovered / Math.max(1, facePx);
    const elbowBelow = eye.p[1] - e.elbow[1];
    const wl = back([wrist.p[0] - HEAD.c[0], wrist.p[1] - HEAD.c[1], wrist.p[2] - HEAD.c[2]]);
    const met = (A >= 0.6 ? 1 : 0) + (B >= 0.5 ? 1 : 0) + (C === 0 ? 1 : 0) + (D <= 0.1 ? 1 : 0) + (elbowBelow >= 0.2 || drawnTo <= CUFF_M + 1e-9 ? 1 : 0);
    // how far the forearm's line stands from plumb down under the wrist, degrees: 0 is a forearm that hangs
    const hang = deg(Math.acos(Math.max(-1, Math.min(1, -toElbow[1]))));
    // how far the forearm's line stands from the line from the wrist to the shoulder, degrees: 0 is an arm stretched out from the shoulder
    const fromShoulder = deg(Math.acos(Math.max(-1, Math.min(1, dot(toElbow, norm([sh[0] - wrist.p[0], sh[1] - wrist.p[1], sh[2] - wrist.p[2]]))))));
    return { a: name[0], b: name[1], psi: name[2], delta: name[3], bend, elbowBelow, hang, fromShoulder, elbow: [e.elbow[0], e.elbow[1], e.elbow[2]], reach, drawnTo, g, A, B, C, D, met, wristIn: 1 - Math.hypot(...wl), wrist };
  });
  const show = (r: PressRow): string =>
    `fwd ${String(r.a).padStart(3)} side ${String(r.b).padStart(3)} turn ${String(r.psi).padStart(4)} heel ${String(r.delta).padStart(3)} | wrist bent ${r.bend.toFixed(0).padStart(3)} | (a) ${r.A.toFixed(3)} of ${String(Math.round(r.g.alone * PX)).padStart(5)} px` +
    ` | (b) ${r.B.toFixed(3)} of ${String(Math.round(r.g.fbAlone * PX)).padStart(4)}${r.g.fbFlat ? ` (flat on the back ${Math.round(r.g.fbFlat * PX)})` : ""} | (c) ${String(Math.round(r.C)).padStart(5)} (hand in the cuff ${Math.round(r.g.stump * PX)}, cloth's inside ${Math.round(r.g.inside * PX)}${r.g.inside ? `, its place ${r.g.insideZ[0].toFixed(3)} to ${r.g.insideZ[1].toFixed(3)} m from the wrist` : ""})` +
    ` | (d) ${r.D.toFixed(3)} | (e) ${r.elbowBelow.toFixed(3)} | forearm ${r.hang.toFixed(0).padStart(3)} from plumb, ${r.fromShoulder.toFixed(0).padStart(3)} from the line to the shoulder | met ${r.met} of 5 | hidden: head ${Math.round(r.g.behindHead * PX)}, cuff ${Math.round(r.g.underCuff * PX)}, sleeve ${Math.round(r.g.underSleeve * PX)} | reach ${r.reach.toFixed(3)} | wrist ${r.wrist.p.map((x) => x.toFixed(3)).join(",")} q ${r.wrist.q.map((x) => x.toFixed(4)).join(",")}${r.wristIn > 0 ? ` | wrist in the solid ${r.wristIn.toFixed(2)}` : ""}`;
  const standsWrist: ArmPose = { p: STANDS_WRIST, q: restQ, heads: [{ c: HEAD.c, r: Math.max(...HEAD.half), q: HEAD.q, half: HEAD.half }] };
  const bendOf = (wrist: ArmPose): number => floored(() => {
    const e = elbowFor("right", wrist, config);
    return deg(Math.acos(Math.max(-1, Math.min(1, dot(rot(wrist.q, [0, 0, 1]), norm([e.elbow[0] - wrist.p[0], e.elbow[1] - wrist.p[1], e.elbow[2] - wrist.p[2]]))))));
  });
  const head = `his head with his eyes on ${HEAD === HEAD_AT_YOU ? "the player" : HEAD === HEAD_AT_CARDS ? "his cards" : "(a head given)"}${opt.floorOff ? "; THE ELBOW'S FLOOR SET ASIDE (a print only)" : ""}; tier ${TIER}, ${W} x ${H} (px given as px of 1360 x 765); the eyes ${eye.p.map((x) => x.toFixed(3)).join(", ")}, turned ${deg(2 * Math.asin(-eye.q[0])).toFixed(1)} degrees down (${opt.eyes === "night" ? "the made-up player's" : opt.eyes === "crown" ? "turned to look at his crown" : "the page's stills'"})${lean ? `; A LEANING PLAYER (a print only): eyes and shoulder moved ${lean.map((x) => x.toFixed(3)).join(", ")} (${Math.hypot(...lean).toFixed(3)} m) along the line from the seat's eyes to his crown, the crown ${crownFromShoulder.toFixed(3)} m from the shoulder (asked ${opt.crownFromShoulderM})` : ""}; the hand's curls ${[...(curl as unknown as number[])].map((x) => x.toFixed(2)).join(" ")}, pinch ${pinch.toFixed(2)}, around ${around.toFixed(2)}; his head's solid in the picture ${Math.round(headPx * PX)} px, his face (below the forehead line, ${FOREHEAD_UNDER_CROWN_M} m under the crown) ${Math.round(facePx * PX)} px; hand's triangles: four fingers ${fingerTris}, their backs ${fbTris}, inside the cuff ${stumpTris}; the cuff's rim at z ${rimZ.toFixed(4)} to ${rimFar.toFixed(4)} round the wrist`;
  return { eye, standsWrist, wristOf, rowOf, maskOf, whereOf, show, bendOf, head, W, H, lean, crownFromShoulder };
};
