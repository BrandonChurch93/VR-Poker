// DONNIE'S COLLAR IS ONE RIBBED BAND ON HIS JACKET'S RIM, AS P3 DRAWS IT (the lead's B1825, Dec 6, 2026).
//
// The approved P3 draws, from the front and from the side, one black ribbed band that stands on the jacket's own
// neckline: from the nape round both sides and down the front edges to the zipper's top, open in a V in front. No black
// ring stands free of the jacket. On the body files of 2fbdb30f the band is a level ring round the neck, 25 to 40 mm
// inside the jacket's rim with the tee between. These rows are written before the collar is built and fail on those
// files.
//
// THE BARS, said here and not tuned toward:
//   1. ONE PIECE. Round the neck in bins of BIN_DEG degrees about the bone `neck`, from the jacket's front edge's top
//      on one side round the back to the other: every bin holds points of the band, and the band's lowest point in the
//      bin stands no further than GAP_M (1 mm) from a face of the jacket. A band free of the jacket fails here.
//   2. FROM THE SIDE, against a copy of P3 (2400 by 1792, sha256 c88eacf0...2074772; the head 342 px high; the jacket's
//      front edge's top at x 1153, row 466, where the zipper's teeth end): the band's top line stands
//        at its front end                      0.085 of the head's height over the edge's top (B1863 (1): the row's own
//                                              reader on P3, the highest of the band within STATION_M of the
//                                              station; the one column at the edge's top reads row 442: 0.070),
//        0.123 behind the edge's top (x 1195)  row 409: 0.167,
//        0.254 behind the edge's top (x 1240)  row 386: 0.234 (from there P3's band runs level into the hair),
//      each within SIDE_ROOM (0.03, 10 mm at his scale). Read here as the highest point of the band within STATION_M of
//      the station along his front-to-back axis, both sides; the band's points are its own and a point every
//      EDGE_STEP_M (1 mm) along its faces' edges, so the rough (a point every 20 mm or so) is read on its lines.
//   3. FROM THE FRONT, against the same copy: the band's two inner edges stand apart, each from his middle,
//        0.076 over the edge's top (row 440)   57 px: 0.167 of the head's height,
//        0.193 over the edge's top (row 400)   78 px: 0.228,
//      each within FRONT_ROOM (0.07, 24 mm). The room is this wide because the head's own skin stands 87 to 99 mm from
//      the neck's axis at his sides in the two looks (MEASURED off the head's files ef5ea05b27 and 44f8e93c04 before
//      the collar was built), so a band nearer than that stands inside his jowl. Read here, of the band's points within
//      HEIGHT_M of the height, as the distance from his middle of the foremost one on each side (the place where the
//      band's top line crosses that height, which is the inner edge a front view shows); the mean of the two sides.
//   4. THE BARE NECK FROM THE SEAT. P3's front draws his bare neck between his chin and what he wears under it: at his
//      middle 56 px of the 342 of his head's height (the chin's lower edge at row 404, the tee at row 460): 0.164. Read
//      here from seatEyes(config) at SEAT_FOV_DEG (70) degrees upright over SEAT_PX_HIGH (1080) px, by geometry (no page,
//      no light), in the look at the player (yaw 24.39 to his left, pitch 2.66 down, shoulders 5.7: the look in which the
//      seat sees his front) and at rest (pitch 28 down, which P3 does not draw: printed, no bar): in every px column
//      within NECK_HALF_M (0.03 m) of his chin (the point of the head that jawOpen carries furthest, the lowest of
//      those within 0.8 of the furthest), the head's px from the chin's row down to the first px of his body. The mean
//      of the columns, in the head's heights, is no less than BARE_BAR (0.082, half of P3's): a band, a yoke or a tee
//      that stands up to his chin fails here. The px are printed.
//   5. THE ROUGH FILE'S TRIANGLES, both passes counted (the main pass and the shadow set), are no more than
//      pipeline/blender/donnie/rough_pack.json's limit.trianglesBothPasses (10,000); the plan's `keep` (the stand-in
//      head) is outside the count, as it is in the plan's own. Its points are printed.
// What these rows do not read: the jaw's set against the band (tests/men.neckseen), the band's lean between the marks,
// and its back under the hair, which P3 does not show.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { readFileSync } from "node:fs";
import { config } from "../src/core/config";
import { seatEyes } from "../src/core/headset";
import { applyBody } from "../src/faces/body";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { parseGlb, repoPath } from "../src/scenes/sal/built/testing";

const HEAD_HEIGHT_M = 0.3413;
const BAND_UNDER_NECK_M = 0.06;
const OPEN_REACH_M = 0.11;
const FRONT_OF_NECK_M = 0.03;
const RIM_UNDER_NECK_M = 0.0;
const RIB: readonly [number, number, number] = [0.008, 0.008, 0.01];
const SATIN: readonly [number, number, number] = [0.006, 0.006, 0.008];
const PAINT_ROOM = 0.0005;

const BIN_DEG = 15;
const GAP_M = 0.001;
const SIDE: readonly (readonly [number, number])[] = [[0, 0.085], [0.123, 0.167], [0.254, 0.234]];
const SIDE_ROOM = 0.03;
const STATION_M = 0.006;
const EDGE_STEP_M = 0.001;
const FRONT: readonly (readonly [number, number])[] = [[0.076, 0.167], [0.193, 0.228]];
const FRONT_ROOM = 0.07;
const HEIGHT_M = 0.006;
const FACE_REACH_M = 0.3;
const SEAT_FOV_DEG = 70;
const SEAT_PX_HIGH = 1080;
const NECK_HALF_M = 0.03;
const P3_BARE = 0.164;
const BARE_BAR = 0.082;
const CHIN_SHARE = 0.8;
/** [yaw to his left, pitch down, shoulders' yaw], degrees: the looks of tests/men.neckseen. */
const SEAT_LOOKS: Record<string, [number, number, number]> = { you: [24.39, 2.66, 5.7], rest: [0, 28, 0] };
const WINDOW_PX = 240;

const ab = new THREE.Vector3(), ac = new THREE.Vector3(), ap = new THREE.Vector3(), bp = new THREE.Vector3(), cp = new THREE.Vector3(), q2 = new THREE.Vector3();
/** The distance of P from the triangle ABC (Ericson, Real-Time Collision Detection, 5.1.5). */
const pointTri = (P: THREE.Vector3, A: THREE.Vector3, B: THREE.Vector3, C: THREE.Vector3): number => {
  ab.subVectors(B, A); ac.subVectors(C, A); ap.subVectors(P, A);
  const d1 = ab.dot(ap), d2 = ac.dot(ap);
  if (d1 <= 0 && d2 <= 0) return P.distanceTo(A);
  bp.subVectors(P, B);
  const d3 = ab.dot(bp), d4 = ac.dot(bp);
  if (d3 >= 0 && d4 <= d3) return P.distanceTo(B);
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) return P.distanceTo(q2.copy(A).addScaledVector(ab, d1 / (d1 - d3)));
  cp.subVectors(P, C);
  const d5 = ab.dot(cp), d6 = ac.dot(cp);
  if (d6 >= 0 && d5 <= d6) return P.distanceTo(C);
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) return P.distanceTo(q2.copy(A).addScaledVector(ac, d2 / (d2 - d6)));
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) return P.distanceTo(q2.copy(B).lerp(C, (d4 - d3) / (d4 - d3 + (d5 - d6))));
  const dn = 1 / (va + vb + vc);
  return P.distanceTo(q2.copy(A).addScaledVector(ab, vb * dn).addScaledVector(ac, vc * dn));
};


const read = async (tier: "rough" | "film") => {
  const body = await parseGlb(repoPath("public", "assets", "men", `donnie-body.${tier}.glb`));
  const head = await parseGlb(repoPath("public", "assets", "men", `donnie-head.${tier}.glb`));
  const man = joinDonnie({ config, body: body.scene, animations: body.animations, head: headOf("Donnie", tier, head.scene), tier } as never);
  seatDonnie(man, config);
  man.pose("", 0);
  man.root.updateMatrixWorld(true);
  const neckBone = man.bones.find((o) => o.name === "neck");
  if (!neckBone) throw new Error("Donnie's file has no bone neck");
  const neck = neckBone.getWorldPosition(new THREE.Vector3());
  const band: THREE.Vector3[] = [];
  const bandEdges: THREE.Vector3[] = [];
  const jacket: THREE.Vector3[] = [];
  const faces: [THREE.Vector3, THREE.Vector3, THREE.Vector3][] = [];
  const is = (c: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, i: number, want: readonly [number, number, number]) =>
    Math.abs(c.getX(i) - want[0]) <= PAINT_ROOM && Math.abs(c.getY(i) - want[1]) <= PAINT_ROOM && Math.abs(c.getZ(i) - want[2]) <= PAINT_ROOM;
  man.root.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isMesh) return;
    const pos = mesh.geometry.getAttribute("position");
    const paint = mesh.name === "donnie_body" ? mesh.geometry.getAttribute("color") : undefined;
    const whole = mesh.name === "donnie_jacket_rib" ? band : mesh.name === "donnie_jacket_body" ? jacket : undefined;
    if (!whole && !paint) return;
    const at: (THREE.Vector3 | undefined)[] = [];
    const ofBand: (THREE.Vector3 | undefined)[] = [];
    for (let i = 0; i < pos.count; i++) {
      const to = whole ?? (is(paint!, i, RIB) ? band : is(paint!, i, SATIN) ? jacket : undefined);
      if (!to) continue;
      const p = mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld);
      to.push(p);
      if (to === jacket) at[i] = p;
      if (to === band) ofBand[i] = p;
    }
    // the jacket's faces: the main pass only (a shadow set stands after it, extras.shadowDraw)
    const index = mesh.geometry.getIndex();
    const set = mesh.userData.shadowDraw as { start: number; count: number } | undefined;
    const end = index ? (set ? set.start : index.count) : 0;
    for (let t = 0; index && t + 2 < end; t += 3) {
      const a = at[index.getX(t)], b = at[index.getX(t + 1)], c = at[index.getX(t + 2)];
      if (a && b && c && Math.min(a.distanceTo(neck), b.distanceTo(neck), c.distanceTo(neck)) < FACE_REACH_M) faces.push([a, b, c]);
      // the band's own lines: its faces' edges, a point every EDGE_STEP_M, so that a tier with few points is read on
      // the same lines as a tier with many (the rough has a point every 20 mm or so along the band)
      const d = ofBand[index.getX(t)], e = ofBand[index.getX(t + 1)], f = ofBand[index.getX(t + 2)];
      if (d && e && f) for (const [u, v] of [[d, e], [e, f], [f, d]] as const) {
        const n = Math.ceil(u.distanceTo(v) / EDGE_STEP_M);
        for (let k = 1; k < n; k++) bandEdges.push(u.clone().lerp(v, k / n));
      }
    }
  });
  const collar = band.filter((p) => p.y > neck.y - BAND_UNDER_NECK_M);
  const line = collar.concat(bandEdges.filter((p) => p.y > neck.y - BAND_UNDER_NECK_M));
  const front = jacket.filter((p) => Math.abs(p.z - neck.z) < OPEN_REACH_M && p.x < neck.x - FRONT_OF_NECK_M && p.y >= neck.y - RIM_UNDER_NECK_M);
  // The front edge's top is where the band begins on it (P3: where the zipper's teeth end and the band starts): on
  // each side the lowest of the band's points within STATION_M of its foremost one. (Read until B1863 as the jacket's
  // point nearest his middle over the bone neck's height: that landed on points 1092.5 to 1099.9 mm high from one
  // build to the next, MEASURED Dec 6, 2026.) The jacket's own points in front must still be there.
  const top = (side: THREE.Vector3[]) => {
    const fore = side.reduce((a, b) => (b.x < a.x ? b : a));
    return side.filter((p) => p.x < fore.x + STATION_M).reduce((a, b) => (b.y < a.y ? b : a));
  };
  const nearJ = front.filter((p) => p.z >= neck.z), farJ = front.filter((p) => p.z < neck.z);
  if (!nearJ.length || !farJ.length) throw new Error(`${tier}: jacket's front near ${nearJ.length}, far ${farJ.length} points`);
  const near = collar.filter((p) => p.z >= neck.z), far = collar.filter((p) => p.z < neck.z);
  if (!collar.length || !near.length || !far.length) throw new Error(`${tier}: band ${collar.length}, jacket's front near ${near.length}, far ${far.length} points`);
  const a = top(near), b = top(far);
  const edgeX = (a.x + b.x) / 2, edgeY = (a.y + b.y) / 2;
  // 1. one piece
  const deg = (p: THREE.Vector3) => (Math.atan2(Math.abs(p.z - neck.z), -(p.x - neck.x)) * 180) / Math.PI;
  const firstBin = Math.floor(Math.max(deg(a), deg(b)) / BIN_DEG) + 1;
  const bins: { side: string; fromDeg: number; points: number; gapM: number }[] = [];
  for (const side of ["near", "far"] as const) {
    for (let k = firstBin; k * BIN_DEG < 180; k++) {
      const inBin = collar.filter((p) => (side === "near" ? p.z >= neck.z : p.z < neck.z) && deg(p) >= k * BIN_DEG && deg(p) < (k + 1) * BIN_DEG);
      let gapM = Infinity;
      if (inBin.length) {
        const low = inBin.reduce((m, p) => (p.y < m.y ? p : m));
        for (const f of faces) gapM = Math.min(gapM, pointTri(low, f[0], f[1], f[2]));
      }
      bins.push({ side, fromDeg: k * BIN_DEG, points: inBin.length, gapM });
    }
  }
  // 2. from the side
  const side = SIDE.map(([behind, want]) => {
    const x = edgeX + behind * HEAD_HEIGHT_M;
    const at = line.filter((p) => (behind === 0 ? p.x < edgeX + 2 * STATION_M : Math.abs(p.x - x) < STATION_M));
    const topY = at.reduce((m, p) => Math.max(m, p.y), -Infinity);
    return { behind, want, points: at.length, over: (topY - edgeY) / HEAD_HEIGHT_M };
  });
  // 3. from the front
  const frontMarks = FRONT.map(([over, want]) => {
    const y = edgeY + over * HEAD_HEIGHT_M;
    const at = line.filter((p) => Math.abs(p.y - y) < HEIGHT_M);
    const foremost = (of: THREE.Vector3[]) => (of.length ? Math.abs(of.reduce((m, p) => (p.x < m.x ? p : m)).z - neck.z) : Infinity);
    const apart = (foremost(at.filter((p) => p.z >= neck.z)) + foremost(at.filter((p) => p.z < neck.z))) / 2;
    return { over, want, points: at.length, apart: apart / HEAD_HEIGHT_M };
  });
  return { tier, bandPoints: collar.length, faces: faces.length, edgeNear: a, edgeFar: b, neck, firstBin, bins, side, frontMarks };
};

/** What the seat sees under his chin at 70 degrees: the head's px between the chin and the first px of the body, column by column. */
const seat = async (tier: "rough" | "film", look: readonly [number, number, number]) => {
  const body = await parseGlb(repoPath("public", "assets", "men", `donnie-body.${tier}.glb`));
  const headFile = await parseGlb(repoPath("public", "assets", "men", `donnie-head.${tier}.glb`));
  const head = headOf("Donnie", tier, headFile.scene);
  const man = joinDonnie({ config, body: body.scene, animations: body.animations, head, tier } as never);
  seatDonnie(man, config);
  man.pose("", 0);
  man.root.updateMatrixWorld(true);
  const R = Math.PI / 180;
  applyBody(man.body, { head: { yaw: look[0] * R, pitch: look[1] * R, roll: 0 } } as never);
  const chest = man.bones.find((o) => o.name === "chest");
  if (!chest) throw new Error("Donnie's file has no bone chest");
  {
    // the shoulders' yaw: about the man's own up, on top of where the chest stands (as tests/men.neckseen lays it on)
    const m = man.root.getWorldQuaternion(new THREE.Quaternion());
    const about = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), look[2] * R);
    const want = m.clone().multiply(about).multiply(m.clone().invert()).multiply(chest.getWorldQuaternion(new THREE.Quaternion()));
    const parent = chest.parent ? chest.parent.getWorldQuaternion(new THREE.Quaternion()) : new THREE.Quaternion();
    chest.quaternion.copy(parent.invert()).multiply(want);
  }
  man.root.updateMatrixWorld(true);
  const ofHead = (o: THREE.Object3D): boolean => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (p === head.root) return true; return false; };
  const tris: { p: [THREE.Vector3, THREE.Vector3, THREE.Vector3]; kind: number; oneSided: boolean; flip: boolean }[] = [];
  const chinOf: THREE.Vector3[] = [];
  let furthest = 0;
  const carried: { p: THREE.Vector3; by: number }[] = [];
  let top = -Infinity, bottom = Infinity;
  man.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.visible) return;
    for (let p: THREE.Object3D | null = mesh; p; p = p.parent) if (!p.visible) return;
    const pos = mesh.geometry.getAttribute("position");
    const index = mesh.geometry.getIndex();
    if (!pos || !index) return;
    const isHead = ofHead(mesh);
    const at: THREE.Vector3[] = [];
    for (let i = 0; i < pos.count; i++) at.push(mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld));
    if (isHead) {
      const k = mesh.morphTargetDictionary?.jawOpen;
      const d = k === undefined ? undefined : mesh.geometry.morphAttributes.position?.[k];
      for (let i = 0; i < pos.count; i++) {
        // the head's height is read on the file's own points (its own frame, upright)
        top = Math.max(top, pos.getY(i)); bottom = Math.min(bottom, pos.getY(i));
        if (d) { const by = Math.hypot(d.getX(i), d.getY(i), d.getZ(i)); furthest = Math.max(furthest, by); carried.push({ p: at[i]!, by }); }
      }
    }
    const set = mesh.userData.shadowDraw as { start: number; count: number } | undefined;
    const end = set ? set.start : index.count;
    const material = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.Material;
    for (let t = 0; t + 2 < end; t += 3) tris.push({ p: [at[index.getX(t)]!, at[index.getX(t + 1)]!, at[index.getX(t + 2)]!], kind: isHead ? 1 : 2, oneSided: material.side !== THREE.DoubleSide, flip: material.side === THREE.BackSide });
  });
  for (const c of carried) if (c.by >= CHIN_SHARE * furthest) chinOf.push(c.p);
  if (!chinOf.length) throw new Error(`${tier}: the head's file holds no jawOpen that carries a point`);
  const eye = new THREE.Vector3(...seatEyes(config));
  const neck = man.bones.find((o) => o.name === "neck")!.getWorldPosition(new THREE.Vector3());
  const f = neck.clone().sub(eye).normalize();
  const r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize();
  const u = new THREE.Vector3().crossVectors(r, f);
  const scale = SEAT_PX_HIGH / 2 / Math.tan((SEAT_FOV_DEG * Math.PI) / 360);
  const N = WINDOW_PX, half = N / 2;
  const depth = new Float64Array(N * N).fill(Infinity);
  const what = new Uint8Array(N * N);
  const d = new THREE.Vector3();
  const px = (p: THREE.Vector3): [number, number, number] => { d.copy(p).sub(eye); const z = d.dot(f); return [half + (d.dot(r) / z) * scale, half - (d.dot(u) / z) * scale, z]; };
  for (const t of tris) {
    const [ax, ay, az] = px(t.p[0]), [bx, by, bz] = px(t.p[1]), [cx, cy, cz] = px(t.p[2]);
    if (az <= 0.01 || bz <= 0.01 || cz <= 0.01) continue;
    const den = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(den) < 1e-12) continue;
    // on this picture (y down) a triangle wound counter-clockwise in the room faces the eye when den is under 0
    if (t.oneSided && (den < 0) === t.flip) continue;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const qx = x + 0.5, qy = y + 0.5;
      const w1 = ((qx - ax) * (cy - ay) - (qy - ay) * (cx - ax)) / den;
      const w2 = ((bx - ax) * (qy - ay) - (by - ay) * (qx - ax)) / den;
      if (w1 < 0 || w2 < 0 || w1 + w2 > 1) continue;
      const z = 1 / ((1 - w1 - w2) / az + w1 / bz + w2 / cz);
      if (z < depth[y * N + x]!) { depth[y * N + x] = z; what[y * N + x] = t.kind; }
    }
  }
  let chin = px(chinOf[0]!);
  for (const p of chinOf) { const q = px(p); if (q[1] > chin[1]) chin = q; }
  const pxPerM = scale / chin[2];
  const halfPx = Math.round(NECK_HALF_M * pxPerM);
  const cx = Math.round(chin[0]), cy = Math.round(chin[1]);
  let bare = 0, columns = 0, open = 0;
  for (let x = cx - halfPx; x <= cx + halfPx; x++) {
    if (x < 0 || x >= N) throw new Error(`the window of ${N} px does not hold the chin's columns`);
    columns++;
    let y = cy + 1;
    while (y < N && what[y * N + x] === 1) { bare++; y++; }
    if (y >= N || what[y * N + x] === 0) open++; // the column ran out of the window or into nothing before it met his body
  }
  const headPx = (top - bottom) * pxPerM;
  return { tier, bare, columns, open, chin: [cx, cy] as const, pxPerMm: pxPerM / 1000, headPx, share: bare / columns / headPx, eyeToChinM: chin[2] };
};

describe("Donnie's collar is one ribbed band on his jacket's rim, as P3 draws it (B1825)", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: the band is one piece with the jacket from the front edge's top round the back, no gap over ${GAP_M * 1000} mm; its top line stands within ${SIDE_ROOM} of the head's height of P3's from the side and its inner edges within ${FRONT_ROOM} of P3's from the front`, async () => {
      const r = await read(tier);
      const mm = (v: number) => (v * 1000).toFixed(1);
      console.log(`collarband ${tier}: band ${r.bandPoints} points, jacket ${r.faces} faces near the neck; jacket's front edge's top near x ${mm(r.edgeNear.x)} y ${mm(r.edgeNear.y)} z ${mm(r.edgeNear.z)}, far x ${mm(r.edgeFar.x)} y ${mm(r.edgeFar.y)} z ${mm(r.edgeFar.z)}; neck x ${mm(r.neck.x)} y ${mm(r.neck.y)} z ${mm(r.neck.z)} mm`);
      console.log(`collarband ${tier} ONE PIECE (side, bin from deg, points, lowest point's gap to the jacket mm): ${r.bins.map((b) => `${b.side} ${b.fromDeg} ${b.points} ${Number.isFinite(b.gapM) ? mm(b.gapM) : "-"}`).join("; ")}`);
      console.log(`collarband ${tier} SIDE (behind the edge's top, P3, here, points): ${r.side.map((s) => `${s.behind} ${s.want} ${s.over.toFixed(3)} ${s.points}`).join("; ")}`);
      console.log(`collarband ${tier} FRONT (over the edge's top, P3, here, points): ${r.frontMarks.map((s) => `${s.over} ${s.want} ${s.apart.toFixed(3)} ${s.points}`).join("; ")}`);
      for (const b of r.bins) {
        expect(b.points, `${b.side} side, the bin from ${b.fromDeg} degrees: points of the band`).toBeGreaterThan(0);
        expect(b.gapM, `${b.side} side, the bin from ${b.fromDeg} degrees: the band's lowest point's gap to the jacket`).toBeLessThanOrEqual(GAP_M);
      }
      for (const s of r.side) expect(Math.abs(s.over - s.want), `from the side, ${s.behind} behind the edge's top: the band's top over the edge's top`).toBeLessThanOrEqual(SIDE_ROOM);
      for (const s of r.frontMarks) expect(Math.abs(s.apart - s.want), `from the front, ${s.over} over the edge's top: the band's inner edge from his middle`).toBeLessThanOrEqual(FRONT_ROOM);
    });
  }
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: from the seat at ${SEAT_FOV_DEG} degrees upright over ${SEAT_PX_HIGH} px, in the look at the player, his bare neck shows between his chin and what he wears: no less than ${BARE_BAR} of the head's height in the columns under the chin (P3's front: ${P3_BARE})`, async () => {
      const you = await seat(tier, SEAT_LOOKS.you!);
      const rest = await seat(tier, SEAT_LOOKS.rest!);
      for (const [name, r] of [["the look at the player", you], ["rest (28 down; no bar)", rest]] as const)
        console.log(`collarband ${tier} BARE NECK FROM THE SEAT, ${name}: ${r.bare} px of the head under the chin in ${r.columns} columns (${NECK_HALF_M * 1000} mm either side of the chin at px ${r.chin[0]}, ${r.chin[1]} of a window of ${WINDOW_PX}; ${r.open} columns did not meet his body), ${r.pxPerMm.toFixed(3)} px a mm at the chin ${r.eyeToChinM.toFixed(3)} m from the eye, the head ${r.headPx.toFixed(1)} px high: ${r.share.toFixed(3)} of the head's height (P3 ${P3_BARE})`);
      expect(you.open, "columns under the chin that did not meet his body").toBe(0);
      expect(you.share, "the bare neck under the chin, in the head's heights, in the look at the player").toBeGreaterThanOrEqual(BARE_BAR);
    });
  }
  it("rough: the file's triangles, both passes counted, are no more than pipeline/blender/donnie/rough_pack.json's trianglesBothPasses", async () => {
    const plan = JSON.parse(readFileSync(repoPath("pipeline", "blender", "donnie", "rough_pack.json"), "utf8")) as { limit: { trianglesBothPasses: number }; keep: string[] };
    const most = plan.limit.trianglesBothPasses;
    const body = await parseGlb(repoPath("public", "assets", "men", "donnie-body.rough.glb"));
    let triangles = 0, points = 0;
    body.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      // the plan's `keep` (the stand-in head, not drawn under a head of his own) is outside the plan's count
      if (!mesh.isMesh || plan.keep.includes(mesh.name)) return;
      triangles += (mesh.geometry.getIndex()?.count ?? 0) / 3;
      points += mesh.geometry.getAttribute("position").count;
    });
    console.log(`collarband rough TRIANGLES, both passes: ${triangles} against ${most}; points ${points}`);
    expect(most, "the plan's bar").toBe(10000);
    expect(triangles).toBeLessThanOrEqual(most);
  });
});
