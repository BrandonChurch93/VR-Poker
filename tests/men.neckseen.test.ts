// DONNIE'S NECK AND COLLAR FROM THE SEAT, IN FOUR POSES (the lead's B1395 (3) and B1440 (2), (3), Dec 6, 2026).
//
// The body's neck piece is out of Donnie's body files (B1395 (1)): what the seat sees between his chin and his
// collar is his head's own neck. And the jacket's stand collar is fitted to that neck (B1440 (2):
// pipeline/blender/donnie/body.json, jacket.collar.fitToNeck), so the seat does not look in between the two.
// Both hold only under a head whose neck is the one the body was fitted to. These rows read THE FILES THIS TREE
// HOLDS, not a name: they draw the man from the seat by geometry and count what is met first.
//
// Read in Node with three.js, no page and no light: the body and head files as the game joins them (joinDonnie,
// headOf), seated (seatDonnie), posed at the file's rest (`pose("", 0)`), then the look laid on by the game's own
// rule (src/faces/body.ts applyBody: the neck takes faces.live.neckShare of the turn) and the shoulders' yaw on
// the chest. The four poses are the ones the heads' probe draws (pipeline/heads/donnie/tripo/neck_probe.mjs):
//   rest    yaw 0, pitch 28 down (MEASURED on the page at the take's frame 33: 0.18, 28, 0)
//   laugh   the same, with the probe's laugh on the face (jawOpen 0.5, the smile, the lower lip, the cheeks)
//   you     the look at the player: yaw 24.39 to his left, pitch 2.66 down, shoulders 5.7
//   sal     the look at Sal: yaw 20.64 to his right, pitch 0.6 down
// From seatEyes(config), a picture PX_HIGH px high at FOV_DEG (the probe's own scale, about 2 px a millimetre at
// his neck), aimed midway between the bones `neck` and `head`; a window of it WINDOW px round that aim is drawn:
// every triangle of the head's draws and of the body's main pass (a shadow set after a mesh's own triangles is
// not in the picture; a one-sided draw's away-facing triangles are not drawn), nearest first. Each px is
//   head        the head's,
//   bodyFront   the body's, facing the seat,
//   bodyInside  the body's, facing away (a two-sided cloth seen from inside: the seat looks into him),
//   wedge       the body's, where the face turned to the seat ALSO faces the neck's own axis (the upright line
//               through the bone `neck`; within WEDGE_COS of it, level), is an upright wall (WALL_UP) and stands
//               in the collar's heights (COLLAR_LOW_M under the bone to COLLAR_HIGH_M over it) and within
//               COLLAR_REACH_M of the axis:
//               the inside of what stands round the neck, seen beside the neck,
//   bare        nothing of the man, inside the strip from the bone `neck` to the bone `head`, HALF_WIDTH_M to
//               either side (well inside the neck's own half width: beside the neck the room is rightly seen).
// The bars, each pose, each tier: bare 0, bodyInside 0, wedge 0. Two different heads give two different lines
// (the head's px, its lowest px row, and the counts): the line is printed. It reads no clock and no night.
import { mkdirSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { config } from "../src/core/config";
import { seatEyes } from "../src/core/headset";
import { applyBody } from "../src/faces/body";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { parseGlb, repoPath } from "../src/scenes/sal/built/testing";

const FOV_DEG = 17;
const PX_HIGH = 720;
/** The window drawn, px either side of the aim: [left, right, up, down]. */
const WINDOW = [260, 260, 110, 170] as const;
/** Half the bare strip's width, metres. */
const HALF_WIDTH_M = 0.03;
const WEDGE_COS = 0.5;
/** The collar's own heights about the bone `neck` and its inside wall's reach from the bone's upright line, metres (MEASURED on the body files of Dec 6, 2026: the collar stands 8.7 mm under the bone to 48.4 mm over it; its inside wall 46 to 86 mm from the line). */
const COLLAR_LOW_M = 0.012;
const COLLAR_HIGH_M = 0.052;
const COLLAR_REACH_M = 0.09;
/** An upright wall: the face's own up-and-down share is under this. */
const WALL_UP = 0.5;
const HEAD_MOUNT = "donnie_head_mount";
const CHEST = "chest";
const WIDEST: Record<string, number> = { viseme_aa: 1, jawOpen: 0.749 };
const LINE_E1_10_F17: Record<string, number> = {
  jawOpen: 0.6784, eyeSquintLeft: 0.2, eyeSquintRight: 0.212, mouthLeft: 0.082, mouthSmileLeft: 0.624, mouthSmileRight: 0.624, mouthFrownLeft: 0.11, mouthFrownRight: 0.11,
  browDownRight: 0.271, browInnerUp: 0.388, browOuterUpLeft: 0.537, browOuterUpRight: 0.467, cheekSquintLeft: 0.773, cheekSquintRight: 0.773,
};
const LAUGH: Record<string, number> = { jawOpen: 0.5, mouthSmileLeft: 1, mouthSmileRight: 1, mouthLowerDownLeft: 1, mouthLowerDownRight: 1, cheekSquintLeft: 0.75, cheekSquintRight: 0.75 };
/** [yaw to his left, pitch down, shoulders' yaw], degrees, and the face's shapes. */
const POSES: Record<string, { look: [number, number, number]; shapes: Record<string, number> }> = {
  rest: { look: [0, 28, 0], shapes: {} },
  laugh: { look: [0, 28, 0], shapes: LAUGH },
  you: { look: [24.39, 2.66, 5.7], shapes: {} },
  sal: { look: [-20.64, 0.6, 0], shapes: {} },
  // B1702 (5), B1716 (4), B1717 (6): the widest speech shape (viseme_aa 1 with jawOpen 0.749, the largest jawOpen
  // in any man's line: Donnie's head's builder's reading), in the three looks his probe draws it in.
  // his line with the widest jaw of his own: E1.10 frame 17 (jawOpen 0.6784 and the row's other shapes over 0.05, read by
  // Donnie's head's builder's lines_jaw.py; the shapes under 0.05 are left at 0)
  line: { look: [0, 28, 0], shapes: LINE_E1_10_F17 },
  widest: { look: [0, 28, 0], shapes: WIDEST },
  youWidest: { look: [24.39, 2.66, 5.7], shapes: WIDEST },
  salWidest: { look: [-20.64, 0.6, 0], shapes: WIDEST },
};
/** A body's triangle is skin-coloured when each of its colour's three numbers stands within SKIN_ROOM of this (his film body's own skin material, donnie_clay_skin, MEASURED Dec 6, 2026; linear). Said here, not tuned toward. */
const SKIN: readonly [number, number, number] = [0.68, 0.4, 0.28];
const SKIN_ROOM = 0.1;
/** The body's triangles read for the crossing: those with a corner within this of the bone `neck`, metres. */
const CROSS_REACH_M = 0.2;
/** A piece of the crossing's line is seen from the seat when nothing drawn stands more than this in front of it, metres. */
const SEEN_ROOM_M = 0.001;
/** A triangle of the head is of the jaw's set when the widest speech shape carries each of its corners over this share of the way it carries the point it carries furthest (Donnie's head's builder's set, his mail of 12:07 PM MT, Dec 6, 2026). */
const JAW_SHARE = 0.5;
/** The lead's B1731 (3), Dec 6, 2026: the least gap between the jaw's set and the body, metres. Said by him, not tuned toward. */
const JAW_GAP_M = 0.002;
/** How many px beside the neck's own are named on each row of the strip (B1731 (6)); a reading, no bar. */
const BESIDE_PX = 6;
/** With NECK_JAW_DUMP: the jaw's points written are those within this of the body near the neck, metres. */
const JAW_DUMP_REACH_M = 0.03;
/** Gaps are looked for no further than this, metres; a least gap printed as this is this or more. */
const GAP_REACH_M = 0.012;

const HEAD = 1, FRONT = 2, INSIDE = 3, WEDGE = 4;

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

const load = async (tier: "rough" | "film") => {
  const body = await parseGlb(repoPath("public", "assets", "men", `donnie-body.${tier}.glb`));
  const head = await parseGlb(repoPath("public", "assets", "men", `donnie-head.${tier}.glb`));
  const man = joinDonnie({ config, body: body.scene, animations: body.animations, head: headOf("Donnie", tier, head.scene), tier } as never);
  seatDonnie(man, config);
  return man;
};

const draw = (man: Awaited<ReturnType<typeof load>>, name: keyof typeof POSES, tier: string) => {
  const { look, shapes } = POSES[name]!;
  const R = Math.PI / 180;
  man.pose("", 0);
  man.root.updateMatrixWorld(true);
  applyBody(man.body, { head: { yaw: look[0] * R, pitch: look[1] * R, roll: 0 } } as never);
  const chest = man.bones.find((o) => o.name === CHEST);
  if (!chest) throw new Error(`Donnie's file has no bone ${CHEST}`);
  {
    // the shoulders' yaw: about the man's own up, on top of where the chest stands
    const m = man.root.getWorldQuaternion(new THREE.Quaternion());
    const about = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), look[2] * R);
    const want = m.clone().multiply(about).multiply(m.clone().invert()).multiply(chest.getWorldQuaternion(new THREE.Quaternion()));
    const parent = chest.parent ? chest.parent.getWorldQuaternion(new THREE.Quaternion()) : new THREE.Quaternion();
    chest.quaternion.copy(parent.invert()).multiply(want);
  }
  man.root.updateMatrixWorld(true);
  const underMount = (o: THREE.Object3D): boolean => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (p.name === HEAD_MOUNT) return true; return false; };
  const bone = (n: string) => {
    const b = man.bones.find((o) => o.name === n);
    if (!b) throw new Error(`Donnie's file has no bone ${n}`);
    return b.getWorldPosition(new THREE.Vector3());
  };
  const eye = new THREE.Vector3(...seatEyes(config));
  const low = bone("neck"), high = bone("head");
  const aim = low.clone().add(high).multiplyScalar(0.5);
  const f = aim.clone().sub(eye).normalize();
  const r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize();
  const u = new THREE.Vector3().crossVectors(r, f);
  const scale = PX_HIGH / 2 / Math.tan((FOV_DEG * R) / 2);
  const W = WINDOW[0] + WINDOW[1], H = WINDOW[2] + WINDOW[3];
  const depth = new Float64Array(W * H).fill(Infinity);
  const what = new Uint8Array(W * H);
  // the nearest of the head's own triangles at each px, whatever stands in front of it; and whether the
  // nearest thing is a skin-coloured triangle of the body
  const headDepth = new Float64Array(W * H).fill(Infinity);
  const skinFirst = new Uint8Array(W * H);
  const headTri: { p: THREE.Vector3[]; travel: number }[] = [];
  let jawTravel = 0;
  // world -> the body file's own frame, for what the chest carries (the collar is weighted to the chest alone)
  let toBodyFile: THREE.Matrix4 | null = null;
  const bodyTri: { p: THREE.Vector3[]; draw: number }[] = [];
  const shapesMet = new Set<string>();
  const whose = new Uint16Array(W * H);
  const draws: string[] = [];
  let headTris = 0, bodyTris = 0;
  const d = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), n = new THREE.Vector3(), mid = new THREE.Vector3(), toAxis = new THREE.Vector3();
  man.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    for (let p: THREE.Object3D | null = mesh; p; p = p.parent) if (!p.visible) return;
    const g = mesh.geometry;
    const pos = g.getAttribute("position");
    const index = g.index;
    if (!pos || !index) return;
    const isHead = underMount(mesh);
    const drawNo = draws.push(mesh.name || mesh.parent?.name || "?") - 1;
    if (isHead && mesh.morphTargetDictionary && mesh.morphTargetInfluences) for (const [k, i] of Object.entries(mesh.morphTargetDictionary)) { mesh.morphTargetInfluences[i] = shapes[k] ?? 0; if (k in shapes) shapesMet.add(k); }
    const sk = mesh as THREE.SkinnedMesh;
    if (sk.isSkinnedMesh) sk.skeleton.update();
    if (!isHead && sk.isSkinnedMesh && !toBodyFile) {
      const i = sk.skeleton.bones.indexOf(chest as THREE.Bone);
      if (i >= 0) toBodyFile = new THREE.Matrix4().multiplyMatrices(chest.matrixWorld, sk.skeleton.boneInverses[i]!).multiply(sk.bindMatrix).invert();
    }
    // how far the widest speech shape, from the face at rest, carries each of the head's points in this pose, metres
    const travel = new Float64Array(pos.count);
    const jawNo = isHead ? mesh.morphTargetDictionary?.["jawOpen"] : undefined;
    if (jawNo !== undefined && mesh.morphTargetInfluences && mesh.morphTargetDictionary) {
      const now = mesh.morphTargetInfluences.slice();
      const shut: THREE.Vector3[] = [];
      mesh.morphTargetInfluences.fill(0);
      for (let i = 0; i < pos.count; i++) shut.push(mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld));
      for (const [k, v] of Object.entries(WIDEST)) { const i = mesh.morphTargetDictionary[k]; if (i !== undefined) mesh.morphTargetInfluences[i] = v; }
      const p1 = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) { travel[i] = mesh.getVertexPosition(i, p1).applyMatrix4(mesh.matrixWorld).distanceTo(shut[i]!); if (travel[i]! > jawTravel) jawTravel = travel[i]!; }
      for (let i = 0; i < now.length; i++) mesh.morphTargetInfluences[i] = now[i]!;
    }
    const at: THREE.Vector3[] = [];
    const sx = new Float64Array(pos.count), sy = new Float64Array(pos.count), sz = new Float64Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      const p = mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld);
      at.push(p);
      d.subVectors(p, eye);
      const z = d.dot(f);
      sz[i] = z;
      sx[i] = (d.dot(r) / z) * scale + WINDOW[0];
      sy[i] = (-d.dot(u) / z) * scale + WINDOW[2];
    }
    // The main pass only: a shadow set stands after the mesh's own triangles (extras.shadowDraw, in indices).
    const set = mesh.userData.shadowDraw as { start: number; count: number } | undefined;
    const end = set ? set.start : index.count;
    const material = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.Material;
    const twoSided = material.side === THREE.DoubleSide;
    const base = (material as THREE.MeshStandardMaterial).color ?? new THREE.Color(1, 1, 1);
    const paint = (material as THREE.MeshStandardMaterial).vertexColors ? g.getAttribute("color") : undefined;
    const skinOf = (ia: number, ib: number, ic: number): boolean => {
      let cr = base.r, cg = base.g, cb = base.b;
      if (paint) { cr *= (paint.getX(ia) + paint.getX(ib) + paint.getX(ic)) / 3; cg *= (paint.getY(ia) + paint.getY(ib) + paint.getY(ic)) / 3; cb *= (paint.getZ(ia) + paint.getZ(ib) + paint.getZ(ic)) / 3; }
      return Math.abs(cr - SKIN[0]) <= SKIN_ROOM && Math.abs(cg - SKIN[1]) <= SKIN_ROOM && Math.abs(cb - SKIN[2]) <= SKIN_ROOM;
    };
    if (isHead) headTris += end / 3; else bodyTris += end / 3;
    for (let t = 0; t + 2 < end; t += 3) {
      const ia = index.getX(t), ib = index.getX(t + 1), ic = index.getX(t + 2);
      // every triangle is kept for the crossing and the gap, in the window or out of it
      if (isHead) headTri.push({ p: [at[ia]!, at[ib]!, at[ic]!], travel: Math.min(travel[ia]!, travel[ib]!, travel[ic]!) });
      else if (Math.min(at[ia]!.distanceTo(low), at[ib]!.distanceTo(low), at[ic]!.distanceTo(low)) < CROSS_REACH_M) bodyTri.push({ p: [at[ia]!, at[ib]!, at[ic]!], draw: drawNo });
      if (sz[ia]! < 0.05 || sz[ib]! < 0.05 || sz[ic]! < 0.05) continue;
      const ax = sx[ia]!, ay = sy[ia]!, bx = sx[ib]!, by = sy[ib]!, cx = sx[ic]!, cy = sy[ic]!;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx) - 0.5));
      const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy) - 0.5));
      if (x0 > x1 || y0 > y1) continue;
      const A = at[ia]!, B = at[ib]!, C = at[ic]!;
      const skin = !isHead && skinOf(ia, ib, ic);
      n.crossVectors(e1.subVectors(B, A), e2.subVectors(C, A));
      mid.copy(A).add(B).add(C).multiplyScalar(1 / 3);
      const facesTheSeat = n.dot(d.subVectors(mid, eye)) < 0;
      if (!facesTheSeat && !twoSided) continue; // not drawn
      let kind = isHead ? HEAD : facesTheSeat ? FRONT : INSIDE;
      if (!isHead) {
        // the face turned to the seat, against the neck's own axis
        if (!facesTheSeat) n.negate();
        toAxis.set(low.x - mid.x, 0, low.z - mid.z);
        const reach = toAxis.length();
        const up = mid.y - low.y;
        if (reach > 1e-6 && reach < COLLAR_REACH_M && up > -COLLAR_LOW_M && up < COLLAR_HIGH_M && n.lengthSq() > 0 && Math.abs(n.normalize().y) < WALL_UP && n.dot(toAxis.divideScalar(reach)) > WEDGE_COS) kind = WEDGE;
      }
      const den = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (Math.abs(den) < 1e-12) continue;
      const za = sz[ia]!, zb = sz[ib]!, zc = sz[ic]!;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const w1 = ((px - ax) * (cy - ay) - (py - ay) * (cx - ax)) / den;
          const w2 = ((bx - ax) * (py - ay) - (by - ay) * (px - ax)) / den;
          const w0 = 1 - w1 - w2;
          if (w0 < 0 || w1 < 0 || w2 < 0) continue;
          const z = 1 / (w0 / za + w1 / zb + w2 / zc);
          const k = y * W + x;
          if (z < depth[k]!) { depth[k] = z; what[k] = kind; whose[k] = drawNo; skinFirst[k] = skin ? 1 : 0; }
          if (isHead && z < headDepth[k]!) headDepth[k] = z;
        }
      }
    }
  });
  const count = { head: 0, bodyFront: 0, bodyInside: 0, wedge: 0, bare: 0, headCovered: 0, headCoveredBySkin: 0 };
  const coveredBy = new Map<string, number>();
  let headLowestRow = -1;
  const wedgeOf = new Map<string, number>();
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const v = what[y * W + x]!;
      if (v !== 0 && v !== HEAD && headDepth[y * W + x]! < Infinity) {
        // a px of the head with something of the body in front of it
        count.headCovered++;
        if (skinFirst[y * W + x]) count.headCoveredBySkin++;
        const by = `${draws[whose[y * W + x]!]!}${skinFirst[y * W + x] ? " (skin-coloured)" : ""}`;
        coveredBy.set(by, (coveredBy.get(by) ?? 0) + 1);
      }
      if (v === HEAD) { count.head++; if (y > headLowestRow) headLowestRow = y; }
      else if (v === FRONT) count.bodyFront++;
      else if (v === INSIDE) count.bodyInside++;
      else if (v === WEDGE) { count.wedge++; const n2 = draws[whose[y * W + x]!]!; wedgeOf.set(n2, (wedgeOf.get(n2) ?? 0) + 1); }
    }
  }
  // the bare strip: from the bone `neck` to the bone `head` on the picture, HALF_WIDTH_M to either side
  const on = (p: THREE.Vector3) => { d.subVectors(p, eye); const z = d.dot(f); return [(d.dot(r) / z) * scale + WINDOW[0], (-d.dot(u) / z) * scale + WINDOW[2], z] as const; };
  const a = on(low), b = on(high);
  let strip = 0;
  // WHAT STANDS BESIDE THE NECK (the lead's B1731 (6)): on each row of the strip, from the strip's middle
  // outward past the head's own px, the BESIDE_PX px next to the neck at the viewer's left and right, by draw.
  const beside = { left: new Map<string, number>(), right: new Map<string, number>() };
  const KIND = ["nothing of the man", "head", "outside", "inside", "the inside of what stands round the neck"];
  for (let y = Math.max(0, Math.ceil(Math.min(a[1], b[1]))); y <= Math.min(H - 1, Math.floor(Math.max(a[1], b[1]))); y++) {
    const t = (y + 0.5 - a[1]) / (b[1] - a[1]);
    const cx = a[0] + (b[0] - a[0]) * t;
    const half = (HALF_WIDTH_M * scale) / (a[2] + (b[2] - a[2]) * t);
    for (let x = Math.max(0, Math.ceil(cx - half)); x <= Math.min(W - 1, Math.floor(cx + half)); x++) { strip++; if (!what[y * W + x]) count.bare++; }
    const mid = Math.round(cx);
    if (mid >= 0 && mid < W && what[y * W + mid] === HEAD) {
      for (const [side, step] of [["left", -1], ["right", 1]] as const) {
        let x = mid;
        while (x >= 0 && x < W && what[y * W + x] === HEAD) x += step;
        for (let n2 = 0; n2 < BESIDE_PX && x >= 0 && x < W; n2++, x += step) {
          const v = what[y * W + x]!;
          const k2 = v === 0 ? KIND[0]! : `${draws[whose[y * W + x]!]!} ${KIND[v]!}`;
          beside[side].set(k2, (beside[side].get(k2) ?? 0) + 1);
        }
      }
    }
  }
  // THE CROSSING: where the head's own surface goes through the body's (the jaw through the collar). The line
  // the two surfaces share, in mm, and how much of it the seat sees (nothing drawn more than SEEN_ROOM_M in
  // front of it). A neck that stands inside a collar and touches nothing has no such line.
  // THE JAW is the part of the head that the shape jawOpen carries at least JAW_SHARE of the way it carries
  // the point it carries furthest (the chin): the neck under it enters the collar and the tee by build and
  // its line is printed with no bar; the jaw's line has the bar.
  const cross = { mm: 0, seenMm: 0, jawMm: 0, jawSeenMm: 0, jawPairs: 0, jawTris: 0, by: new Map<string, number>(), pairsBy: new Map<string, number>() };
  {
    const n1 = new THREE.Vector3(), n2 = new THREE.Vector3(), L = new THREE.Vector3(), q = new THREE.Vector3();
    const span = (T: THREE.Vector3[], n: THREE.Vector3, P: THREE.Vector3): [THREE.Vector3, THREE.Vector3] | null => {
      // where triangle T goes through the plane (n, P): two points, or none
      const dd = T.map((v) => n.dot(q.subVectors(v, P)));
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < 3; i++) {
        const j = (i + 1) % 3;
        const a2 = dd[i]!, b2 = dd[j]!;
        if ((a2 > 0 && b2 < 0) || (a2 < 0 && b2 > 0)) pts.push(T[i]!.clone().lerp(T[j]!, a2 / (a2 - b2)));
        else if (a2 === 0) pts.push(T[i]!.clone());
      }
      return pts.length >= 2 ? [pts[0]!, pts[pts.length - 1]!] : null;
    };
    const boxOf = (T: THREE.Vector3[]) => [Math.min(T[0]!.x, T[1]!.x, T[2]!.x), Math.max(T[0]!.x, T[1]!.x, T[2]!.x), Math.min(T[0]!.y, T[1]!.y, T[2]!.y), Math.max(T[0]!.y, T[1]!.y, T[2]!.y), Math.min(T[0]!.z, T[1]!.z, T[2]!.z), Math.max(T[0]!.z, T[1]!.z, T[2]!.z)] as const;
    const bodyBox = bodyTri.map((b2) => boxOf(b2.p));
    const all = bodyBox.reduce((m, b2) => [Math.min(m[0]!, b2[0]), Math.max(m[1]!, b2[1]), Math.min(m[2]!, b2[2]), Math.max(m[3]!, b2[3]), Math.min(m[4]!, b2[4]), Math.max(m[5]!, b2[5])], [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity]);
    for (const hd of headTri) {
      const Hd = hd.p;
      const jaw = jawTravel > 0 && hd.travel > JAW_SHARE * jawTravel;
      const hb = boxOf(Hd);
      if (hb[0] > all[1]! || hb[1] < all[0]! || hb[2] > all[3]! || hb[3] < all[2]! || hb[4] > all[5]! || hb[5] < all[4]!) continue;
      n1.crossVectors(e1.subVectors(Hd[1]!, Hd[0]!), e2.subVectors(Hd[2]!, Hd[0]!));
      if (n1.lengthSq() < 1e-20) continue;
      for (let bi = 0; bi < bodyTri.length; bi++) {
        const bb = bodyBox[bi]!;
        if (hb[0] > bb[1] || hb[1] < bb[0] || hb[2] > bb[3] || hb[3] < bb[2] || hb[4] > bb[5] || hb[5] < bb[4]) continue;
        const Bd = bodyTri[bi]!.p;
        n2.crossVectors(e1.subVectors(Bd[1]!, Bd[0]!), e2.subVectors(Bd[2]!, Bd[0]!));
        if (n2.lengthSq() < 1e-20) continue;
        L.crossVectors(n1, n2);
        if (L.lengthSq() < 1e-24) continue;
        L.normalize();
        const s1 = span(Hd, n2, Bd[0]!), s2 = span(Bd, n1, Hd[0]!);
        if (!s1 || !s2) continue;
        const t1 = [L.dot(s1[0]), L.dot(s1[1])].sort((x, y) => x - y), t2 = [L.dot(s2[0]), L.dot(s2[1])].sort((x, y) => x - y);
        const from = Math.max(t1[0]!, t2[0]!), to = Math.min(t1[1]!, t2[1]!);
        if (!(to > from)) continue;
        const len = (to - from) * 1000;
        cross.mm += len;
        if (jaw) { cross.jawMm += len; cross.jawPairs++; const by = draws[bodyTri[bi]!.draw]!; cross.pairsBy.set(by, (cross.pairsBy.get(by) ?? 0) + 1); }
        // the piece's middle, on the picture
        const at0 = s1[0].clone().addScaledVector(L, (from + to) / 2 - L.dot(s1[0]));
        d.subVectors(at0, eye);
        const z = d.dot(f);
        const x = Math.floor((d.dot(r) / z) * scale + WINDOW[0]), y = Math.floor((-d.dot(u) / z) * scale + WINDOW[2]);
        if (x >= 0 && x < W && y >= 0 && y < H && z <= depth[y * W + x]! + SEEN_ROOM_M) {
          cross.seenMm += len;
          if (jaw) {
            cross.jawSeenMm += len;
            const by = draws[bodyTri[bi]!.draw]!;
            cross.by.set(by, (cross.by.get(by) ?? 0) + len);
          }
        }
      }
    }
  }
  // THE LEAST GAP between the jaw's set and the body (B1731 (3)): the least distance of two triangles that do
  // not cut each other lies between a corner of one and the other, or between two of their edges; read for
  // every pair whose boxes stand within GAP_REACH_M of each other. A pair that cuts has gap 0.
  const gap = { least: cross.jawPairs ? 0 : GAP_REACH_M, by: new Map<string, number>(), under: 0, at: null as THREE.Vector3 | null, leastApart: GAP_REACH_M };
  {
    const d1v = new THREE.Vector3(), d2v = new THREE.Vector3(), rv = new THREE.Vector3(), c1 = new THREE.Vector3(), c2 = new THREE.Vector3();
    const segSeg = (P1: THREE.Vector3, Q1: THREE.Vector3, P2: THREE.Vector3, Q2: THREE.Vector3): number => {
      // the least distance of two segments (Ericson, 5.1.9)
      d1v.subVectors(Q1, P1); d2v.subVectors(Q2, P2); rv.subVectors(P1, P2);
      const a2 = d1v.dot(d1v), e3 = d2v.dot(d2v), f2 = d2v.dot(rv);
      let s2 = 0, t2 = 0;
      if (a2 <= 1e-18 && e3 <= 1e-18) return P1.distanceTo(P2);
      if (a2 <= 1e-18) t2 = Math.min(1, Math.max(0, f2 / e3));
      else {
        const c3 = d1v.dot(rv);
        if (e3 <= 1e-18) s2 = Math.min(1, Math.max(0, -c3 / a2));
        else {
          const b3 = d1v.dot(d2v), den = a2 * e3 - b3 * b3;
          s2 = den > 1e-24 ? Math.min(1, Math.max(0, (b3 * f2 - c3 * e3) / den)) : 0;
          t2 = (b3 * s2 + f2) / e3;
          if (t2 < 0) { t2 = 0; s2 = Math.min(1, Math.max(0, -c3 / a2)); } else if (t2 > 1) { t2 = 1; s2 = Math.min(1, Math.max(0, (b3 - c3) / a2)); }
        }
      }
      return c1.copy(P1).addScaledVector(d1v, s2).distanceTo(c2.copy(P2).addScaledVector(d2v, t2));
    };
    const box = (T: THREE.Vector3[]) => [Math.min(T[0]!.x, T[1]!.x, T[2]!.x), Math.max(T[0]!.x, T[1]!.x, T[2]!.x), Math.min(T[0]!.y, T[1]!.y, T[2]!.y), Math.max(T[0]!.y, T[1]!.y, T[2]!.y), Math.min(T[0]!.z, T[1]!.z, T[2]!.z), Math.max(T[0]!.z, T[1]!.z, T[2]!.z)] as const;
    const jawSet = headTri.filter((hd) => jawTravel > 0 && hd.travel > JAW_SHARE * jawTravel);
    cross.jawTris = jawSet.length;
    const jb = jawSet.map((hd) => box(hd.p));
    const jAll = jb.reduce((m, b2) => [Math.min(m[0]!, b2[0]), Math.max(m[1]!, b2[1]), Math.min(m[2]!, b2[2]), Math.max(m[3]!, b2[3]), Math.min(m[4]!, b2[4]), Math.max(m[5]!, b2[5])], [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity]);
    const R = GAP_REACH_M;
    for (const bd of bodyTri) {
      const bb = box(bd.p);
      if (bb[0] > jAll[1]! + R || bb[1] < jAll[0]! - R || bb[2] > jAll[3]! + R || bb[3] < jAll[2]! - R || bb[4] > jAll[5]! + R || bb[5] < jAll[4]! - R) continue;
      const B = bd.p;
      let least = R;
      for (let j = 0; j < jawSet.length; j++) {
        const hb = jb[j]!;
        if (bb[0] > hb[1] + least || bb[1] < hb[0] - least || bb[2] > hb[3] + least || bb[3] < hb[2] - least || bb[4] > hb[5] + least || bb[5] < hb[4] - least) continue;
        const J = jawSet[j]!.p;
        for (let i = 0; i < 3; i++) {
          least = Math.min(least, pointTri(J[i]!, B[0]!, B[1]!, B[2]!), pointTri(B[i]!, J[0]!, J[1]!, J[2]!));
          for (let k2 = 0; k2 < 3; k2++) least = Math.min(least, segSeg(J[i]!, J[(i + 1) % 3]!, B[k2]!, B[(k2 + 1) % 3]!));
        }
      }
      if (least < R) {
        const by = draws[bd.draw]!;
        if (least < (gap.by.get(by) ?? R)) gap.by.set(by, least);
        if (least < gap.least) gap.least = least;
        if (least < gap.leastApart) { gap.leastApart = least; gap.at = new THREE.Vector3().add(B[0]!).add(B[1]!).add(B[2]!).multiplyScalar(1 / 3); }
        if (least < JAW_GAP_M) gap.under++;
      }
    }
  }
  // THE JAW'S ROOM, for the body's build (pipeline/look/bench/men_ring/mkjaw.py): with NECK_JAW_DUMP=<folder>
  // the points of the jaw's set (corners, edges' middles, middle) that stand within JAW_DUMP_REACH_M of a
  // triangle of the body near the neck are written in the body file's own frame as Blender has it
  // (x, y to his back, z up; metres), as the chest carries them. Not read by any test.
  const dumpTo = process.env["NECK_JAW_DUMP"];
  if (dumpTo && toBodyFile) {
    const jawSet = headTri.filter((hd) => jawTravel > 0 && hd.travel > JAW_SHARE * jawTravel);
    const pts: THREE.Vector3[] = [];
    for (const hd of jawSet) {
      const [A, B, C] = hd.p as [THREE.Vector3, THREE.Vector3, THREE.Vector3];
      pts.push(A, B, C, A.clone().lerp(B, 0.5), B.clone().lerp(C, 0.5), C.clone().lerp(A, 0.5), A.clone().add(B).add(C).multiplyScalar(1 / 3));
    }
    const lo = new THREE.Vector3(Infinity, Infinity, Infinity), hi = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
    for (const b2 of bodyTri) for (const v of b2.p) { lo.min(v); hi.max(v); }
    const cell = JAW_DUMP_REACH_M;
    const grid = new Map<string, number[]>();
    bodyTri.forEach((b2, i) => {
      const xs = b2.p.map((v) => v.x), ys = b2.p.map((v) => v.y), zs = b2.p.map((v) => v.z);
      for (let x = Math.floor(Math.min(...xs) / cell); x <= Math.floor(Math.max(...xs) / cell); x++)
        for (let y = Math.floor(Math.min(...ys) / cell); y <= Math.floor(Math.max(...ys) / cell); y++)
          for (let z = Math.floor(Math.min(...zs) / cell); z <= Math.floor(Math.max(...zs) / cell); z++) { const k2 = `${x},${y},${z}`; (grid.get(k2) ?? grid.set(k2, []).get(k2)!).push(i); }
    });
    const near = (P: THREE.Vector3): boolean => {
      if (P.x < lo.x - cell || P.y < lo.y - cell || P.z < lo.z - cell || P.x > hi.x + cell || P.y > hi.y + cell || P.z > hi.z + cell) return false;
      const cx = Math.floor(P.x / cell), cy = Math.floor(P.y / cell), cz = Math.floor(P.z / cell);
      for (let x = cx - 1; x <= cx + 1; x++) for (let y = cy - 1; y <= cy + 1; y++) for (let z = cz - 1; z <= cz + 1; z++) {
        const list = grid.get(`${x},${y},${z}`);
        if (list) for (const i of list) { const T = bodyTri[i]!.p; if (pointTri(P, T[0]!, T[1]!, T[2]!) < cell) return true; }
      }
      return false;
    };
    const out: number[] = [];
    const seen = new Set<string>();
    const q = new THREE.Vector3();
    for (const P of pts) {
      if (!near(P)) continue;
      q.copy(P).applyMatrix4(toBodyFile);
      // glTF (x, y up, z to his front) -> Blender (x, y to his back, z up), to 0.5 mm
      const bx = Math.round(q.x * 2000) / 2000, by = Math.round(-q.z * 2000) / 2000, bz = Math.round(q.y * 2000) / 2000;
      const k2 = `${bx},${by},${bz}`;
      if (seen.has(k2)) continue;
      seen.add(k2);
      out.push(bx, by, bz);
    }
    const blo = lo.clone().applyMatrix4(toBodyFile), bhi = hi.clone().applyMatrix4(toBodyFile);
    mkdirSync(dumpTo, { recursive: true });
    writeFileSync(`${dumpTo}/jaw.${tier}.${String(name)}.json`, JSON.stringify({ pose: name, look, shapes, jawTriangles: jawSet.length, reachM: cell, bodyNearNeckBoxCorners: [[blo.x, -blo.z, blo.y], [bhi.x, -bhi.z, bhi.y]], points: out }));
  }
  return {
    gap: { leastMm: gap.least * 1000, under: gap.under, at: gap.at && toBodyFile ? gap.at.clone().applyMatrix4(toBodyFile).toArray().map((v) => v.toFixed(4)).join(", ") : "", by: [...gap.by].map(([k2, v]) => `${k2} ${(v * 1000).toFixed(1)}`).join(", ") },
    count, headLowestRow, headTris, bodyTris, strip, wedgeOf: [...wedgeOf].map(([k2, v]) => `${k2} ${v}`).join(", "), px: [W, H] as const,
    coveredBy: [...coveredBy].map(([k2, v]) => `${k2} ${v}`).join(", "),
    cross: { mm: cross.mm, seenMm: cross.seenMm, jawMm: cross.jawMm, jawSeenMm: cross.jawSeenMm, jawPairs: cross.jawPairs, jawTris: cross.jawTris, pairsBy: [...cross.pairsBy].map(([k2, v]) => `${k2} ${v}`).join(", "), by: [...cross.by].map(([k2, v]) => `${k2} ${v.toFixed(1)}`).join(", ") },
    jawTravelMm: jawTravel * 1000,
    shapesMet: [...shapesMet].sort().join(", "),
    beside: { left: [...beside.left].map(([k2, v]) => `${k2} ${v}`).join(", "), right: [...beside.right].map(([k2, v]) => `${k2} ${v}`).join(", ") },
  };
};

describe("Donnie's neck and collar from the seat in four poses: nothing bare, no inside of the body, no inside of the collar beside the neck (B1395 (3), B1440 (2) and (3))", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: at rest, at the laugh, in the look at the player, in the look at Sal, at his line with the widest jaw and at the widest speech shape in each look, every px of the window is his head's or the outside of his body, no px of his head stands behind a skin-coloured piece of the body, and no triangle of the jaw's set passes through the body or stands under 2 mm from it`, async () => {
      const man = await load(tier);
      const read = Object.keys(POSES).map((name) => ({ name, r: draw(man, name, tier) }));
      for (const { name, r } of read) {
        console.log(
          `MEASURED Donnie ${tier}, ${name} (look ${POSES[name]!.look.join(", ")}), from the seat's eyes, a window of ${r.px[0]} by ${r.px[1]} px at ${FOV_DEG} degrees over ${PX_HIGH} px: ` +
            `the head ${r.count.head} px (its lowest row ${r.headLowestRow}), the body's outside ${r.count.bodyFront}, the body's inside ${r.count.bodyInside}, ` +
            `the inside of what stands round the neck ${r.count.wedge}${r.wedgeOf ? ` (${r.wedgeOf})` : ""}, nothing of the man in the strip of ${r.strip} px from the bone neck to the bone head ${r.count.bare} ` +
            `(${r.headTris} triangles of the head's draws, ${r.bodyTris} of the body's main pass); ` +
            `px of the head with the body in front ${r.count.headCovered}${r.coveredBy ? ` (${r.coveredBy})` : ""}, of them by a skin-coloured triangle of the body ${r.count.headCoveredBySkin}; ` +
            `the line where the head's surface goes through the body's ${r.cross.mm.toFixed(1)} mm, seen from the seat ${r.cross.seenMm.toFixed(1)} mm (the neck in the collar and the tee, no bar); ` +
            `beside the neck, the ${BESIDE_PX} px next to the head's on each row of the strip: at the viewer's left ${r.beside.left || "none"}; at the viewer's right ${r.beside.right || "none"}; ` +
            `THE JAW'S SET (${r.cross.jawTris} triangles of the head that the widest speech shape carries over ${JAW_SHARE} of the ${r.jawTravelMm.toFixed(1)} mm it carries the chin) against the body's triangles within ${CROSS_REACH_M * 1000} mm of the bone neck: ` +
            `pairs that pass through each other ${r.cross.jawPairs}${r.cross.pairsBy ? ` (${r.cross.pairsBy})` : ""}, their line ${r.cross.jawMm.toFixed(1)} mm, seen from the seat ${r.cross.jawSeenMm.toFixed(1)} mm${r.cross.by ? ` (${r.cross.by})` : ""}; ` +
            `least gap ${r.gap.leastMm.toFixed(1)} mm${r.gap.leastMm >= GAP_REACH_M * 1000 ? " or more" : ""}${r.gap.by ? ` (by draw: ${r.gap.by}${r.gap.at ? `; the nearest triangle of the body that does not cut the set has its middle at (${r.gap.at}) m of the chest's bind, three.js axes` : ""})` : ""}, triangles of the body under ${JAW_GAP_M * 1000} mm from the set ${r.gap.under}`,
        );
      }
      // B1702 (5): no px of his head stands behind another skin-coloured draw (the body's old neck piece did).
      for (const { name, r } of read) expect(r.count.headCoveredBySkin, `${name}: px of the head behind a skin-coloured triangle of the body`).toBe(0);
      // B1717 (6), B1731 (3): in the eight poses no triangle of the jaw's set passes through a triangle of the
      // collar or of the tee, and the least gap between them is 2 mm or more. Read here against every triangle
      // of the body near the neck (the rough body is one draw, so the collar and the tee are not told apart
      // from the rest of it; a wider set than the lead's, none narrower). Said by the lead, not tuned toward.
      const notMet: string[] = [];
      for (const { name, r } of read) {
        if (Object.keys(POSES[name]!.shapes).length) expect(r.shapesMet, `${name}: the head's file holds the shapes the pose names`).toBe(Object.keys(POSES[name]!.shapes).sort().join(", "));
        expect(r.jawTravelMm, `${name}: the head's file holds a widest speech shape that carries the chin`).toBeGreaterThan(1);
        expect(r.cross.jawTris, `${name}: triangles of the jaw's set`).toBeGreaterThan(100);
        if (r.cross.jawPairs > 0 || r.gap.leastMm < JAW_GAP_M * 1000) notMet.push(`${name}: ${r.cross.jawPairs} pairs pass through, least gap ${r.gap.leastMm.toFixed(1)} mm`);
      }
      expect(notMet, "poses where the jaw's set passes through the body or stands under 2 mm from it").toEqual([]);
      for (const { name, r } of read) {
        expect(r.headTris, `${name}: the head's triangles`).toBeGreaterThan(500);
        expect(r.bodyTris, `${name}: the body's triangles`).toBeGreaterThan(5000);
        expect(r.count.head, `${name}: px of the head`).toBeGreaterThan(0);
        expect(r.count.bare, `${name}: px of the strip that meet nothing of the man`).toBe(0);
        expect(r.count.bodyInside, `${name}: px that meet the body's inside first`).toBe(0);
        expect(r.count.wedge, `${name}: px of the inside of what stands round the neck, seen beside the neck`).toBe(0);
      }
    });
  }
});
