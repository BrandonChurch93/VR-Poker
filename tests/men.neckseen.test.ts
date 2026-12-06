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
const LAUGH: Record<string, number> = { jawOpen: 0.5, mouthSmileLeft: 1, mouthSmileRight: 1, mouthLowerDownLeft: 1, mouthLowerDownRight: 1, cheekSquintLeft: 0.75, cheekSquintRight: 0.75 };
/** [yaw to his left, pitch down, shoulders' yaw], degrees, and the face's shapes. */
const POSES: Record<string, { look: [number, number, number]; shapes: Record<string, number> }> = {
  rest: { look: [0, 28, 0], shapes: {} },
  laugh: { look: [0, 28, 0], shapes: LAUGH },
  you: { look: [24.39, 2.66, 5.7], shapes: {} },
  sal: { look: [-20.64, 0.6, 0], shapes: {} },
};

const HEAD = 1, FRONT = 2, INSIDE = 3, WEDGE = 4;

const load = async (tier: "rough" | "film") => {
  const body = await parseGlb(repoPath("public", "assets", "men", `donnie-body.${tier}.glb`));
  const head = await parseGlb(repoPath("public", "assets", "men", `donnie-head.${tier}.glb`));
  const man = joinDonnie({ config, body: body.scene, animations: body.animations, head: headOf("Donnie", tier, head.scene), tier } as never);
  seatDonnie(man, config);
  return man;
};

const draw = (man: Awaited<ReturnType<typeof load>>, name: keyof typeof POSES) => {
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
    if (isHead && mesh.morphTargetDictionary && mesh.morphTargetInfluences) for (const [k, i] of Object.entries(mesh.morphTargetDictionary)) mesh.morphTargetInfluences[i] = shapes[k] ?? 0;
    const sk = mesh as THREE.SkinnedMesh;
    if (sk.isSkinnedMesh) sk.skeleton.update();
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
    if (isHead) headTris += end / 3; else bodyTris += end / 3;
    for (let t = 0; t + 2 < end; t += 3) {
      const ia = index.getX(t), ib = index.getX(t + 1), ic = index.getX(t + 2);
      if (sz[ia]! < 0.05 || sz[ib]! < 0.05 || sz[ic]! < 0.05) continue;
      const ax = sx[ia]!, ay = sy[ia]!, bx = sx[ib]!, by = sy[ib]!, cx = sx[ic]!, cy = sy[ic]!;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx) - 0.5));
      const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy) - 0.5));
      if (x0 > x1 || y0 > y1) continue;
      const A = at[ia]!, B = at[ib]!, C = at[ic]!;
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
          if (z < depth[k]!) { depth[k] = z; what[k] = kind; whose[k] = drawNo; }
        }
      }
    }
  });
  const count = { head: 0, bodyFront: 0, bodyInside: 0, wedge: 0, bare: 0 };
  let headLowestRow = -1;
  const wedgeOf = new Map<string, number>();
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const v = what[y * W + x]!;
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
  for (let y = Math.max(0, Math.ceil(Math.min(a[1], b[1]))); y <= Math.min(H - 1, Math.floor(Math.max(a[1], b[1]))); y++) {
    const t = (y + 0.5 - a[1]) / (b[1] - a[1]);
    const cx = a[0] + (b[0] - a[0]) * t;
    const half = (HALF_WIDTH_M * scale) / (a[2] + (b[2] - a[2]) * t);
    for (let x = Math.max(0, Math.ceil(cx - half)); x <= Math.min(W - 1, Math.floor(cx + half)); x++) { strip++; if (!what[y * W + x]) count.bare++; }
  }
  return { count, headLowestRow, headTris, bodyTris, strip, wedgeOf: [...wedgeOf].map(([k2, v]) => `${k2} ${v}`).join(", "), px: [W, H] as const };
};

describe("Donnie's neck and collar from the seat in four poses: nothing bare, no inside of the body, no inside of the collar beside the neck (B1395 (3), B1440 (2) and (3))", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: at rest, at the laugh, in the look at the player and in the look at Sal, every px of the window is his head's or the outside of his body`, async () => {
      const man = await load(tier);
      const read = Object.keys(POSES).map((name) => ({ name, r: draw(man, name) }));
      for (const { name, r } of read) {
        console.log(
          `MEASURED Donnie ${tier}, ${name} (look ${POSES[name]!.look.join(", ")}), from the seat's eyes, a window of ${r.px[0]} by ${r.px[1]} px at ${FOV_DEG} degrees over ${PX_HIGH} px: ` +
            `the head ${r.count.head} px (its lowest row ${r.headLowestRow}), the body's outside ${r.count.bodyFront}, the body's inside ${r.count.bodyInside}, ` +
            `the inside of what stands round the neck ${r.count.wedge}${r.wedgeOf ? ` (${r.wedgeOf})` : ""}, nothing of the man in the strip of ${r.strip} px from the bone neck to the bone head ${r.count.bare} ` +
            `(${r.headTris} triangles of the head's draws, ${r.bodyTris} of the body's main pass)`,
        );
      }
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
