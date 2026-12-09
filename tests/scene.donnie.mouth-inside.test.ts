// WHAT FILLS DONNIE'S OPEN MOUTH AT THE LAUGH, AS SEEN FROM THE SEAT (B2464 (2) (a), (c) and (d), lead, Dec 7, 2026, 5:01 AM MT).
//
// The blind reader ka7 on the sheet s43, the kind carried forward against the copy of F3: "(a) the inside is one flat
// dark brown with no tongue and no lighter floor"; "(c) the teeth are two square-ended blocks set apart from the
// lips: ... the lower a block 19 to 20 px tall against a bowed strip of 6, and the gap between the rows 15 to 16 px
// against 34".
//
// Read on a /tmp copy of the approved picture (never the file itself), the laughing face, in the middle band of 25
// columns, row by row down: 19 rows of upper teeth, 18 dark rows, 16 rows of lit tongue, 7 rows of lower teeth; 60
// rows from under the upper lip to the lower teeth's last row. So the tongue holds 16 / 60 = 0.27 of the opening and
// the lower teeth are 7 / 19 = 0.37 as tall as the upper (ka7's own count: 6 / 13 = 0.46). In the same band of the
// head's builder's still on the light's trial_a 4afd7ee6e my piece reads 0 rows of tongue, and 17 to 20 rows of lower
// teeth against 17 to 21 of upper (0.85 to 1.18), on both tiers, from the seat and from straight on his face.
//
// The row is counted here by what stands there, with no drawing, in the cell of tests/scene.donnie.mouth-rows (640 x
// 480 at 13.3 degrees from the seat's eye, aimed at the middle of his upper row, the picture turned so that his head
// stands upright, the laugh's peak). In each column of the middle third of his upper row: the px of upper teeth (1),
// the px of lower teeth (2), and between the upper row's last px and the lower row's first px the px of tongue (3),
// gum (4), hollow (5) and skin; the opening is the px from the upper row's first px to the lower row's last px. Each
// number is the median of the columns.
// The bars are mine, from the copy, until the lead rules them:
//   (a) the tongue holds no less than 0.20 of the opening (the copy's 0.27 less a quarter of it);
//   (c) the lower row is no more than 0.58 as tall as the upper (ka7's 0.46 for the copy and a quarter of it over).
// Whether the tongue and the floor are LIT is not counted here: that is read in a drawn still (the picture's readers).
//
// (d) "the teeth are too light and flat: ... with no shade from the lip on their top (top against middle 0.99 to 1.01
// against 0.92)". Read on the /tmp copy in the same band of 25 columns, each row of the upper teeth over the row's
// middle, top down: 0.64 0.73 0.81 0.88 0.93 0.96 0.98 0.99; the first 4 rows' mean 0.76 as the picture holds it,
// which is 0.54 as light (sRGB undone at the middle's lum 178). The head's builder's stills of my piece on 4afd7ee6e
// read 0.96 (film) and 0.97 (rough) there: no lamp of the page casts the lip's shade on the row. What this row reads:
// the PAINT of the upper row (its points' colour; the row's picture is one texel) at the first 4 px of the row under
// the lip, over the paint at the row's middle px, column by column in the same middle third, the median. It reads no
// lamp. The bar is mine until the lead rules it: no more than 0.68 as light (the copy's 0.54 and a quarter of it over).
//
// (B2504 (iii), lead, 6:10 AM MT: "a row first for the step between neighbouring tooth tops along the lower row, so that no
// end tooth stands as a step (bar from the copy by your own tool, sent with its number)".) Once the lower row bows with
// the lip (a trial, in /tmp only at this commit), the teeth near an end of the row may be left standing: in the trial
// kinds b3 and b4 my own look found the teeth at the picture's left end about twice as tall as the middle's. What this
// row reads, with no drawing, in the same cell: the top px of the lower teeth in each column that holds 2 px or more of
// them; a tooth's top is the highest of those within half a tooth to either side (a gap between two teeth is no step; a
// tooth: 1/12 of the upper row's columns, 9 px here); the step is the largest difference between two tooth tops one tooth
// apart along the row. The copy of F3 by /tmp/hd/lowtops.py on a /tmp copy (its columns 115 to 176 hold lower teeth, the
// map checked against the picture's own numbers column by column, a tooth taken as 9 px): 3 px; the row's tops go down
// 11 px over 50 columns there and no column of it is taller than its middle's 9. The bar is mine until the lead rules
// it: no more than 4 px (the copy's 3 and a quarter of it over, to the whole px). Beside it, with no bar: the height of
// the lower row's columns at their 90th part over the median of the middle third's (the copy: 1.0).
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { LAUGH_MIX_BY_MAN } from "../src/faces/live";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";

type Set = "film" | "rough";
const SEED = 1987;
const BASE = 1200;
const TICK = BASE + 60;
const EYE = [0, 1.32, 0.9] as const;
const LOOK = [0, 1.25, 0.898] as const;
const FOV = 13.3;
const W = 640;
const H = 480;
/** world.men.Donnie as the page holds it at a still (the same line as tests/scene.donnie.mouth-neck.test.ts), before the laugh is laid on it. */
const DONNIE_AT_THE_STILL = {"action":"idle","variant":0,"actionSince":4392,"busyUntil":null,"lookAt":"cards","lineId":null,"lineSince":3520,"temper":0,"tells":[],"args":[],"actionUntil":4408,"from":[0.497,0.865,0,0.5496,0.79,-0.1711,0,0,0,0,0,0],"carried":[],"cut":false,"cutOf":null,"lineAtStart":"D4.05","lineSinceAtStart":3520,"before":{"action":"look at his cards","variant":0,"since":4292,"line":"D4.05","lineSince":3520},"befores":[{"action":"look at his cards","variant":0,"since":4292,"line":"D4.05","lineSince":3520}],"idlePick":81102,"cards":"held","lineUntil":3663,"lookPoint":[0.497,0.865,0],"lookFromPoint":[0.34766400000000003,0.7824,-0.126104],"lookFromEyes":[0.398,0.8,-0.143],"lookFromShoulders":[0.2655925925925926,0.7537037037037037,-0.09855555555555555],"lookFromStand":[0.398,0.8,-0.143],"tellSince":{},"tellUntil":{},"lookSince":4416,"lookUntil":4560,"lookVariant":0,"lastVariant":{"ante":2,"play with his chain":0,"look at his cards":0},"nextBusinessAt":4795,"playerAt":[0,1.2,0.9,-0.18,0.7758,0.42,0.18,0.7758,0.42],"playerMovedAt":null,"inbox":[],"queue":[],"awaits":[],"startledAt":null,"lastLineId":"D4.05","head":[0.8384,1.287,-0.0003],"mouth":[0.7261,1.1263,-0.0002],"handL":[0.497,0.865,0],"handR":[0.5496,0.79,-0.1711]};

const parseGlb = (file: string): Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }> => {
  const g = globalThis as unknown as Record<string, unknown>;
  if (typeof g.self === "undefined") g.self = globalThis;
  if (typeof g.createImageBitmap === "undefined") g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  return new Promise((ok, no) => {
    const b = readFileSync(file);
    new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, "", (x) => ok({ scene: x.scene, animations: x.animations }), no);
  });
};

const peak = (): Record<string, number> => {
  const out: Record<string, number> = {};
  const mix = LAUGH_MIX_BY_MAN.Donnie;
  for (const [k, v] of Object.entries(mix.hold)) out[k] = (out[k] ?? 0) + (v ?? 0);
  for (const [k, v] of Object.entries(mix.pulse)) out[k] = Math.min(1, (out[k] ?? 0) + (v ?? 0));
  return out;
};

// The reading of the slits (B3002 (1), B3030; no bar). ACROSS: at each px of the cell last drawn, how far the nearest face's own
// normal lies across the picture (0 a face turned to the eye or up or down, 1 a wall seen edge-on between two teeth).
// SLIT_PAINT and SLIT_ACROSS only name what the reading counts; they are no bars.
const ACROSS = new Float32Array(W * H);
/** At each px of the cell last drawn, how far the normal the file gives its points there (the one the light is reckoned with) lies across the picture. */
const POINTS_ACROSS = new Float32Array(W * H);
/** At each px of the cell last drawn, the light reckoned on the normal the file gives its points there: his three lamps of LAMPS, each by its strength, the cosine of the normal to it and one over its distance squared (no cone, no shadow, no bounce). */
const LIT = new Float32Array(W * H);
/** The page's own lamps on Donnie as a still's record of the seat's page gives them (rough, his laugh): place in the room (m) and strength; his top, his fill, the table's lamp. */
const LAMPS = [[0.76, 2.51, 0, 6.2], [-0.25, 1.27, 0, 1.88], [0, 1.61, 0, 4.1074]] as const;
const SLIT_PAINT = 0.9;
const SLIT_ACROSS = 0.7;
// The slits' rows (B3067 (5), B3074 (2), B3108 (ii)).
// (a) A READING WITH NO BAR on both tiers (B3108 (ii): withdrawn as a bar, since it passes the kind the page draws darkest):
// the runs of SLIT_RUN or more columns inside his upper row, at the laugh's peak from the seat, whose points' normals lie over
// SLIT_NORMALS_OVER_FACES further across the picture than the faces they stand on. It was the lead's bar of B3074 (2), from reader
// ka7 on sheet m110 (dark slits 5 px or taller: the copy 0; rough 3, 2, 2; film 0, 0, 0).
// (b) His lamps reckoned on those normals (LIT). B3108 (ii): it STANDS AS A BAR FOR ROUGH, beside the page's own count (the
// browser row of tests/world.donnie.mouthpage: columns of the upper row under 0.8 of the row's light on the page's still), which
// ranks six kinds the same way: page 17, 26, 7, 0, 0, 0 against (b) 22, 27, 15, 0, 0, 0 (as built; each point given the normal
// of its own front faces; one light on a quarter, a half and the whole of his teeth; one normal). ON FILM IT IS A READING WITH NO
// BAR until a reader sees slits on film (his word). SLIT_LIT and SLIT_ENDS were their builder's proposal.
const SLIT_NORMALS_OVER_FACES = 0.3;
const SLIT_RUN = 3;
const SLIT_LIT = 0.25;
const SLIT_ENDS = 4;
type Row = { px: number; columns: number; first: number; last: number; centre: number; tallest: number };
const rowOf = (part: Uint8Array, which: number): Row => {
  const perColumn = new Int32Array(W);
  let px = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (part[y * W + x] === which) { perColumn[x]!++; px++; }
  let first = -1, last = -1, columns = 0, tallest = 0;
  for (let x = 0; x < W; x++) {
    if (perColumn[x]! < 2) continue;
    if (first < 0) first = x;
    last = x;
    columns++;
    tallest = Math.max(tallest, perColumn[x]!);
  }
  return { px, columns, first, last, centre: (first + last) / 2, tallest };
};

/** At each px of the cell, the part of his head's file nearest the eye (0 skin and hair, 1 to 5 the mouth's parts), 9 his body, 255 nothing. */
const cell = async (set: Set, from: "seat" | "face" | "seat, his head upright" = "seat"): Promise<{ part: Uint8Array; paint: Float32Array; mouth: Record<string, number>; headDownDeg: number; turnedFromTheEyeDeg: number; leanDeg: number }> => {
  const [body, headFile] = await Promise.all([parseGlb(`public/assets/men/donnie-body.${set}.glb`), parseGlb(`public/assets/men/donnie-head.${set}.glb`)]);
  const head = headOf("Donnie", set, headFile.scene);
  const m = joinDonnie({ config, body: body.scene, animations: body.animations, head });
  seatDonnie(m, config);
  const world = emptyWorld(config, SEED);
  world.tick = TICK;
  const man = JSON.parse(JSON.stringify(DONNIE_AT_THE_STILL)) as Record<string, unknown>;
  Object.assign(man, { lineId: null, lastLineId: null, lineSince: 0, lineUntil: 0, temper: 0, tells: [], action: "laugh", variant: 0, actionSince: BASE, actionUntil: BASE + 240, lookAt: "You", lookPoint: LOOK, lookFromPoint: LOOK, lookFromEyes: LOOK, lookFromShoulders: LOOK, lookFromStand: LOOK, lookSince: BASE - 120 });
  (world.men as unknown as Record<string, unknown>).Donnie = man;
  const face = m.drawAt(world, TICK).face;
  const mouth = peak();
  const shapes: Record<string, number> = {};
  for (const k of Object.keys(face.shapes)) shapes[k] = /^(jaw|viseme_|mouth|cheek)/.test(k) ? (mouth[k] ?? 0) : (face.shapes as Record<string, number>)[k]!;
  m.drawAt(world, TICK, { face: { ...face, shapes } });
  m.root.updateMatrixWorld(true);
  const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(m.body.mount.getWorldQuaternion(new THREE.Quaternion()));
  const headDownDeg = (Math.asin(-fwd.y) * 180) / Math.PI;

  // the aim: the middle of his upper row as it stands in the room
  const v = new THREE.Vector3();
  const aim = new THREE.Vector3();
  let n1 = 0;
  m.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const own = mesh.name === "teeth_upper";
    const p = mesh.name === "head" ? mesh.geometry.attributes._part : undefined;
    if (!p && !own) return;
    for (let i = 0; i < mesh.geometry.attributes.position!.count; i++) {
      if (!own && Math.round(p!.getX(i)) !== 1) continue;
      mesh.getVertexPosition(i, v);
      aim.add(v.applyMatrix4(mesh.matrixWorld));
      n1++;
    }
  });
  if (!n1) throw new Error(`his head's file (${set}) holds no upper teeth: neither points marked 1 in the head's _PART nor a draw named teeth_upper`);
  aim.multiplyScalar(1 / n1);

  const camera = new THREE.PerspectiveCamera(FOV, W / H, 0.05, 50);
  const toEye = new THREE.Vector3(EYE[0], EYE[1], EYE[2]).sub(aim);
  // how far his face is turned from the eye's line, about the room's upright (degrees; 0: he faces the eye)
  const turnedFromTheEyeDeg = ((Math.atan2(fwd.x, fwd.z) - Math.atan2(toEye.x, toEye.z)) * 180) / Math.PI;
  const headUp = new THREE.Vector3(0, 1, 0).applyQuaternion(m.body.mount.getWorldQuaternion(new THREE.Quaternion()));
  camera.position.set(EYE[0], EYE[1], EYE[2]);
  camera.lookAt(aim);
  camera.updateMatrixWorld(true);
  // how far his head leans in the seat's picture: the angle of his head's own up from the picture's up (degrees; positive: its top toward the picture's right)
  const e = camera.matrixWorld.elements;
  const leanDeg = (Math.atan2(headUp.x * e[0]! + headUp.y * e[1]! + headUp.z * e[2]!, headUp.x * e[4]! + headUp.y * e[5]! + headUp.z * e[6]!) * 180) / Math.PI;
  if (from !== "seat") {
    // "face": straight on his face, the same distance from his upper row on his head's own forward line.
    // "seat, his head upright": the seat's eye and line, the picture turned about that line so that his head's up is the picture's up.
    if (from === "face") camera.position.copy(aim).addScaledVector(fwd, toEye.length());
    camera.up.copy(headUp);
    camera.lookAt(aim);
    camera.updateMatrixWorld(true);
  }
  camera.updateProjectionMatrix();

  const part = new Uint8Array(W * H).fill(255);
  const depth = new Float32Array(W * H).fill(Infinity);
  /** At each px, the lum of the nearest face's own points' colour as light (1 where a draw holds no colour of its points). */
  const paint = new Float32Array(W * H).fill(1);
  m.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.visible || !mesh.geometry.attributes.position) return;
    let underHead = false;
    for (let p: THREE.Object3D | null = mesh; p; p = p.parent) if (p === m.body.mount) underHead = true;
    const marks = mesh.name === "head" ? mesh.geometry.attributes._part : undefined;
    const material = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.Material;
    const n = mesh.geometry.attributes.position.count;
    const colour = mesh.geometry.attributes.color;
    const lumOf = (i: number): number => (colour ? 0.2126 * colour.getX(i) + 0.7152 * colour.getY(i) + 0.0722 * colour.getZ(i) : 1);
    const wpos = new Float64Array(n * 3);
    // the points' own normals as the file gives them, in the room (the teeth hold no shape of their normals, so these are what the page lights)
    const given = mesh.geometry.attributes.normal;
    const wnor = new Float64Array(n * 3);
    if (given) {
      const nm = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
      for (let i = 0; i < n; i++) { v.set(given.getX(i), given.getY(i), given.getZ(i)).applyMatrix3(nm).normalize(); wnor[i * 3] = v.x; wnor[i * 3 + 1] = v.y; wnor[i * 3 + 2] = v.z; }
    }
    const sx = new Float64Array(n);
    const sy = new Float64Array(n);
    const sz = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      mesh.getVertexPosition(i, v);
      v.applyMatrix4(mesh.matrixWorld); wpos[i * 3] = v.x; wpos[i * 3 + 1] = v.y; wpos[i * 3 + 2] = v.z; v.project(camera);
      sx[i] = ((v.x + 1) / 2) * W;
      sy[i] = ((1 - v.y) / 2) * H;
      sz[i] = v.z;
    }
    const index = mesh.geometry.index;
    const count = index ? index.count : n;
    const at = (k: number): number => (index ? index.getX(k) : k);
    // a head file may hold its teeth as draws of their own, named teeth_upper and teeth_lower (B2348 (5)), in place of marks
    const named = mesh.name === "teeth_upper" ? 1 : mesh.name === "teeth_lower" ? 2 : mesh.name === "tongue" ? 3 : mesh.name === "gums" ? 4 : -1;
    const partOf = (i: number): number => {
      if (named >= 0) return named;
      const p = marks ? Math.round(marks.getX(i)) : 0;
      return p === 6 ? 0 : p;
    };
    for (let t = 0; t < count; t += 3) {
      const a = at(t), b = at(t + 1), c = at(t + 2);
      if (sz[a]! > 1 || sz[b]! > 1 || sz[c]! > 1 || sz[a]! < -1 || sz[b]! < -1 || sz[c]! < -1) continue;
      const ax = sx[a]!, ay = sy[a]!, bx = sx[b]!, by = sy[b]!, cx = sx[c]!, cy = sy[c]!;
      const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); // px, y down: a front face is negative
      if (area === 0) continue;
      if (material.side === THREE.FrontSide && area > 0) continue;
      if (material.side === THREE.BackSide && area < 0) continue;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx)));
      const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
      const what = underHead ? Math.min(partOf(a), partOf(b), partOf(c)) : 9;
      const la = lumOf(a), lb = lumOf(b), lc = lumOf(c);
      const ux = wpos[b * 3]! - wpos[a * 3]!, uy = wpos[b * 3 + 1]! - wpos[a * 3 + 1]!, uz = wpos[b * 3 + 2]! - wpos[a * 3 + 2]!;
      const qx = wpos[c * 3]! - wpos[a * 3]!, qy = wpos[c * 3 + 1]! - wpos[a * 3 + 1]!, qz = wpos[c * 3 + 2]! - wpos[a * 3 + 2]!;
      let nx = uy * qz - uz * qy, ny = uz * qx - ux * qz, nz = ux * qy - uy * qx; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      // the face's own left-right lean: the share of its normal that lies across the picture (camera's right)
      const ce = camera.matrixWorld.elements; const acrossShare = Math.abs(nx * ce[0]! + ny * ce[1]! + nz * ce[2]!);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area;
          const w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area;
          const w2 = 1 - w0 - w1;
          if (w0 < 0 || w1 < 0 || w2 < 0) continue;
          const z = w0 * sz[a]! + w1 * sz[b]! + w2 * sz[c]!;
          const i = y * W + x;
          if (z < depth[i]!) {
            depth[i] = z;
            part[i] = what;
            paint[i] = w0 * la + w1 * lb + w2 * lc;
            ACROSS[i] = acrossShare;
            const gx = w0 * wnor[a * 3]! + w1 * wnor[b * 3]! + w2 * wnor[c * 3]!, gy = w0 * wnor[a * 3 + 1]! + w1 * wnor[b * 3 + 1]! + w2 * wnor[c * 3 + 1]!, gz = w0 * wnor[a * 3 + 2]! + w1 * wnor[b * 3 + 2]! + w2 * wnor[c * 3 + 2]!;
            POINTS_ACROSS[i] = given ? Math.abs(gx * ce[0]! + gy * ce[1]! + gz * ce[2]!) / (Math.hypot(gx, gy, gz) || 1) : acrossShare;
            const gl = Math.hypot(gx, gy, gz) || 1;
            const wx = w0 * wpos[a * 3]! + w1 * wpos[b * 3]! + w2 * wpos[c * 3]!, wy = w0 * wpos[a * 3 + 1]! + w1 * wpos[b * 3 + 1]! + w2 * wpos[c * 3 + 1]!, wz = w0 * wpos[a * 3 + 2]! + w1 * wpos[b * 3 + 2]! + w2 * wpos[c * 3 + 2]!;
            let lit = 0;
            if (given) for (const [lx, ly, lz, strength] of LAMPS) { const dx = lx - wx, dy = ly - wy, dz = lz - wz; const d = Math.hypot(dx, dy, dz) || 1; lit += (strength * Math.max(0, (gx * dx + gy * dy + gz * dz) / (gl * d))) / (d * d); }
            LIT[i] = lit;
          }
        }
      }
    }
  });
  return { part, paint, mouth, headDownDeg, turnedFromTheEyeDeg, leanDeg };
};

const TONGUE_SHARE_BAR = 0.2;
const LOWER_OVER_UPPER_BAR = 0.58;
const TOP_SHADE_BAR = 0.68;
const TOP_ROWS = 4;
const TOOTH_TOPS_STEP_BAR = 4;

type Inside = { columns: number; upper: number; lower: number; between: number; tongue: number; gum: number; hollow: number; skin: number; opening: number; topOverMiddle: number; rowsOverMiddle: number[] };
const median = (a: number[]): number => {
  const s = [...a].sort((p, q) => p - q);
  return s.length ? (s.length % 2 ? s[(s.length - 1) / 2]! : (s[s.length / 2 - 1]! + s[s.length / 2]!) / 2) : 0;
};
/** Column by column over the middle third of his upper row: what stands from the row's first px down to the lower row's last px. */
const insideOf = (part: Uint8Array, paint: Float32Array): Inside => {
  const upper = rowOf(part, 1);
  const third = Math.floor((upper.last - upper.first + 1) / 3);
  const got: Record<keyof Omit<Inside, "columns" | "rowsOverMiddle">, number[]> = { upper: [], lower: [], between: [], tongue: [], gum: [], hollow: [], skin: [], opening: [], topOverMiddle: [] };
  const rows: number[][] = [];
  for (let x = upper.first + third; x <= upper.last - third; x++) {
    let u0 = -1, u1 = -1, l0 = -1, l1 = -1, nu = 0, nl = 0;
    for (let y = 0; y < H; y++) {
      const p = part[y * W + x];
      if (p === 1) { if (u0 < 0) u0 = y; u1 = y; nu++; }
      if (p === 2) { if (l0 < 0) l0 = y; l1 = y; nl++; }
    }
    if (u0 < 0 || l0 < 0 || l0 <= u1) continue;
    let tongue = 0, gum = 0, hollow = 0, skin = 0;
    for (let y = u1 + 1; y < l0; y++) {
      const p = part[y * W + x];
      if (p === 3) tongue++; else if (p === 4) gum++; else if (p === 5) hollow++; else if (p === 0) skin++;
    }
    // (d): the upper row's px of this column from its first down, each over the row's middle px (the paint as light)
    const own: number[] = [];
    for (let y = u0; y <= u1; y++) if (part[y * W + x] === 1) own.push(paint[y * W + x]!);
    const mid = median(own.slice(Math.floor(own.length * 0.4), Math.ceil(own.length * 0.6)));
    if (own.length > 2 * TOP_ROWS && mid > 0) {
      got.topOverMiddle.push(own.slice(0, TOP_ROWS).reduce((p, q) => p + q, 0) / TOP_ROWS / mid);
      own.slice(0, 8).forEach((c, k) => (rows[k] ??= []).push(c / mid));
    }
    got.upper.push(nu); got.lower.push(nl); got.between.push(l0 - u1 - 1); got.tongue.push(tongue); got.gum.push(gum); got.hollow.push(hollow); got.skin.push(skin); got.opening.push(l1 - u0 + 1);
  }
  return { columns: got.upper.length, upper: median(got.upper), lower: median(got.lower), between: median(got.between), tongue: median(got.tongue), gum: median(got.gum), hollow: median(got.hollow), skin: median(got.skin), opening: median(got.opening), topOverMiddle: median(got.topOverMiddle), rowsOverMiddle: rows.map((r) => Math.round(median(r) * 100) / 100) };
};

type Tops = { tooth: number; columns: number; first: number; last: number; step: number; at: number; tall90OverMiddle: number; every8: string };
/** The lower row's tooth tops along the row (B2504 (iii)): the largest difference between two of them one tooth apart. */
const topsOf = (part: Uint8Array): Tops => {
  const upper = rowOf(part, 1);
  const tooth = Math.max(2, Math.round(upper.columns / 12));
  const half = Math.floor(tooth / 2);
  const top = new Int32Array(W).fill(-1);
  const tall = new Int32Array(W);
  for (let x = 0; x < W; x++) {
    let t = -1, n = 0;
    for (let y = 0; y < H; y++) if (part[y * W + x] === 2) { if (t < 0) t = y; n++; }
    if (n >= 2) { top[x] = t; tall[x] = n; }
  }
  const held: number[] = [];
  for (let x = 0; x < W; x++) if (top[x]! >= 0) held.push(x);
  const env = new Int32Array(W).fill(-1);
  for (const x of held) {
    let best = top[x]!;
    for (let k = x - half; k <= x + half; k++) if (k >= 0 && k < W && top[k]! >= 0) best = Math.min(best, top[k]!);
    env[x] = best;
  }
  let step = 0, at = -1;
  for (const x of held) {
    if (x + tooth >= W || env[x + tooth]! < 0) continue;
    const d = Math.abs(env[x + tooth]! - env[x]!);
    if (d > step) { step = d; at = x; }
  }
  const first = held[0] ?? -1, last = held[held.length - 1] ?? -1;
  const third = (last - first + 1) / 3;
  const heights = held.map((x) => tall[x]!).sort((p, q) => p - q);
  const middle = median(held.filter((x) => x >= first + third && x <= last - third).map((x) => tall[x]!));
  const p90 = heights.length ? heights[Math.min(heights.length - 1, Math.floor(heights.length * 0.9))]! : 0;
  return { tooth, columns: held.length, first, last, step, at, tall90OverMiddle: middle ? p90 / middle : 0, every8: held.filter((_, k) => k % 8 === 0).map((x) => `${env[x]}/${tall[x]}`).join(" ") };
};

describe("what fills Donnie's open mouth at his laugh's peak, from the seat in the close cell (640 x 480 at 13.3 degrees, his head upright in the picture)", () => {
  for (const set of ["rough", "film"] as const) {
    let read: Promise<{ inside: Inside; tops: Tops; jawOpen: number }> | undefined;
    const reading = (): Promise<{ inside: Inside; tops: Tops; jawOpen: number }> => (read ??= cell(set, "seat, his head upright").then(({ part, paint, mouth }) => ({ inside: insideOf(part, paint), tops: topsOf(part), jawOpen: mouth.jawOpen ?? 0 })));
    it(`${set}: the reading with no bar of the slits and the dark ends of his upper row (B3002 (1), B3030): at his laugh's peak from the seat as the picture stands, it prints the runs of columns that are painted darker than the row, the runs where the faces in view lie across the picture, and the notches of the row's lower edge`, async () => {
      const { part, paint } = await cell(set, "seat");
      let x0 = -1, x1 = -1;
      for (let x = 0; x < W; x++) { let n = 0; for (let y = 0; y < H; y++) if (part[y * W + x] === 1) n++; if (n >= 1) { if (x0 < 0) x0 = x; x1 = x; } }
      const med = (a: number[]): number => { const b = [...a].sort((p, q) => p - q); return b.length ? b[b.length >> 1]! : 0; };
      const colPaint: number[] = [], colAcross: number[] = [], bottom: number[] = [], all: number[] = [];
      for (let x = x0; x <= x1; x++) {
        const own: number[] = []; let side = 0, last = -1;
        for (let y = 0; y < H; y++) if (part[y * W + x] === 1) { own.push(paint[y * W + x]!); all.push(paint[y * W + x]!); if (ACROSS[y * W + x]! > SLIT_ACROSS) side++; last = y; }
        colPaint.push(med(own)); colAcross.push(own.length ? side / own.length : 0); bottom.push(last);
      }
      const rowPaint = med(all);
      const runs = (is: (k: number) => boolean): { from: number; to: number }[] => { const out: { from: number; to: number }[] = []; for (let k = 0; k < colPaint.length; k++) if (is(k)) { if (out.length && out[out.length - 1]!.to === k - 1) out[out.length - 1]!.to = k; else out.push({ from: k, to: k }); } return out; };
      const n = colPaint.length;
      const dark = runs((k) => colPaint[k]! <= SLIT_PAINT * rowPaint);
      const across = runs((k) => colAcross[k]! > 0.5);
      const inner = (r: { from: number; to: number }): boolean => r.from > 0 && r.to < n - 1;
      const say = (r: { from: number; to: number }): string => `${x0 + r.from}${r.to > r.from ? ` to ${x0 + r.to}` : ""} (${r.to - r.from + 1} px, paint ${(Math.min(...colPaint.slice(r.from, r.to + 1)) / rowPaint).toFixed(2)} of the row's)`;
      const notches: string[] = [];
      for (let k = 3; k < n - 3; k++) { const around = Math.min(...bottom.slice(k - 3, k), ...bottom.slice(k + 1, k + 4)); if (around - bottom[k]! >= 2) notches.push(`${x0 + k} (${around - bottom[k]!} px)`); }
      const endLeft = dark.find((r) => r.from === 0), endRight = dark.find((r) => r.to === n - 1);
      console.log(`Donnie ${set}, cell ${W}x${H} at ${FOV} degrees from the seat, laugh's peak, the reading of the slits (no bar): upper row columns ${x0} to ${x1} (${n}); the row's paint as light ${rowPaint.toFixed(3)} (median of its px). Painted no more than ${SLIT_PAINT} of that, inside the row: ${dark.filter(inner).length} runs, ${dark.filter(inner).reduce((t, r) => t + r.to - r.from + 1, 0)} columns: ${dark.filter(inner).map(say).join("; ") || "none"}. At the row's ends: the picture's left ${endLeft ? say(endLeft) : "none"}; the picture's right ${endRight ? say(endRight) : "none"}. Faces lying more than ${SLIT_ACROSS} across the picture in over half of a column's px: ${across.filter(inner).length} runs inside the row, widths ${across.filter(inner).map((r) => r.to - r.from + 1).join(",") || "none"} at ${across.filter(inner).map((r) => x0 + r.from).join(",") || "none"}; at the ends ${across.filter((r) => !inner(r)).map((r) => r.to - r.from + 1).join(" and ") || "none"} columns. Notches of 2 px or more in the lower edge against the 3 columns at each side: ${notches.length}${notches.length ? `: ${notches.join(", ")}` : ""}`);
      expect(n).toBeGreaterThan(12);
    }, 120_000);
    it(`${set}: the reading with no bar of the slits by the normals against their faces (B3074 (2), withdrawn as a bar by B3108 (ii)): inside his upper row at his laugh's peak from the seat, it prints the runs of ${SLIT_RUN} or more columns whose points' own normals lie over ${SLIT_NORMALS_OVER_FACES} further across the picture than the faces they stand on`, async () => {
      const { part } = await cell(set, "seat");
      const med = (a: number[]): number => { const b = [...a].sort((p, q) => p - q); return b.length ? b[b.length >> 1]! : 0; };
      const over: number[] = []; let columns = 0;
      for (let x = 0; x < W; x++) {
        const points: number[] = [], faces: number[] = [];
        for (let y = 0; y < H; y++) if (part[y * W + x] === 1) { points.push(POINTS_ACROSS[y * W + x]!); faces.push(ACROSS[y * W + x]!); }
        if (!points.length) continue;
        columns++;
        if (med(points) - med(faces) > SLIT_NORMALS_OVER_FACES) over.push(x);
      }
      const runs: [number, number][] = [];
      for (const x of over) { if (runs.length && runs[runs.length - 1]![1] === x - 1) runs[runs.length - 1]![1] = x; else runs.push([x, x]); }
      const say = (r: [number, number][]): string => r.map(([a, b]) => `${a}+${b - a + 1}`).join(" ") || "none";
      const long = runs.filter(([a, b]) => b - a + 1 >= SLIT_RUN);
      console.log(`Donnie ${set}, cell ${W}x${H} at ${FOV} degrees from the seat, laugh's peak, the slits by the normals against their faces (a reading, no bar): ${columns} columns of upper teeth; ${over.length} columns over ${SLIT_NORMALS_OVER_FACES}, in ${runs.length} runs: ${say(runs)}; runs of ${SLIT_RUN} or more: ${long.length} (${say(long)})`);
      expect(columns).toBeGreaterThan(12);
    }, 120_000);
    it(set === "rough"
      ? `${set}: inside his upper row at his laugh's peak from the seat (the ${SLIT_ENDS} columns at each end left out), no column is lit under ${SLIT_LIT} of the row's median by his three lamps, reckoned on the normals the file gives its points (B3067 (5), B3108 (ii): the slits between his teeth)`
      : `${set}: the reading with no bar (B3108 (ii), until a reader sees slits on film) of the columns inside his upper row at his laugh's peak from the seat (the ${SLIT_ENDS} at each end left out) lit under ${SLIT_LIT} of the row's median by his three lamps, reckoned on the normals the file gives its points`, async () => {
      const { part, paint } = await cell(set, "seat");
      const med = (a: number[]): number => { const b = [...a].sort((p, q) => p - q); return b.length ? b[b.length >> 1]! : 0; };
      const at: number[] = [], lit: number[] = [], further: number[] = [];
      for (let x = 0; x < W; x++) {
        const points: number[] = [], faces: number[] = []; let t = 0;
        for (let y = 0; y < H; y++) if (part[y * W + x] === 1) { t += paint[y * W + x]! * LIT[y * W + x]!; points.push(POINTS_ACROSS[y * W + x]!); faces.push(ACROSS[y * W + x]!); }
        if (!points.length) continue;
        at.push(x); lit.push(t / points.length); further.push(med(points) - med(faces));
      }
      const row = med(lit);
      const inside = (k: number): boolean => k >= SLIT_ENDS && k < at.length - SLIT_ENDS;
      const under = (share: number): number[] => at.filter((_, k) => inside(k) && lit[k]! < share * row);
      const runsOf = (xs: number[]): string => { const out: [number, number][] = []; for (const x of xs) { if (out.length && out[out.length - 1]![1] === x - 1) out[out.length - 1]![1] = x; else out.push([x, x]); } return out.map(([a, b]) => `${a}+${b - a + 1}`).join(" ") || "none"; };
      const dark = under(SLIT_LIT);
      console.log(`Donnie ${set}, cell ${W}x${H} at ${FOV} degrees from the seat, laugh's peak, the slits by his lamps on the points' normals: ${at.length} columns of upper teeth, ${at.filter((_, k) => inside(k)).length} inside; lit under ${SLIT_LIT} of the row's median: ${dark.length} columns (${runsOf(dark)}); under 0.15: ${under(0.15).length}; under 0.35: ${under(0.35).length}; under 0.5: ${under(0.5).length}; under 0.7: ${under(0.7).length}. No bar: columns whose normals lie over ${SLIT_NORMALS_OVER_FACES} further across the picture than their faces: ${at.filter((_, k) => further[k]! > SLIT_NORMALS_OVER_FACES).length}`);
      expect(at.length).toBeGreaterThan(12);
      if (set === "rough") expect(dark.length, `columns lit under ${SLIT_LIT} of the row's median: ${runsOf(dark)}`).toBe(0);
    }, 120_000);
    it(`${set}: his tongue holds no less than ${TONGUE_SHARE_BAR} of the opening between his lips in the middle third of his upper row (the copy of F3: 0.27)`, async () => {
      const { inside: n, jawOpen } = await reading();
      const share = n.tongue / Math.max(1, n.opening);
      console.log(`Donnie ${set}, cell ${W}x${H} at ${FOV} degrees from the seat, his head upright in the picture, laugh's peak (jawOpen ${jawOpen}): the opening ${n.opening} px rows (median of ${n.columns} columns): upper teeth ${n.upper}, between the rows ${n.between} (tongue ${n.tongue}, gum ${n.gum}, hollow ${n.hollow}, skin ${n.skin}), lower teeth ${n.lower}; the tongue's share of the opening ${share.toFixed(3)} (bar ${TONGUE_SHARE_BAR}); lower over upper ${(n.lower / Math.max(1, n.upper)).toFixed(2)} (bar ${LOWER_OVER_UPPER_BAR})`);
      expect(n.columns).toBeGreaterThan(12);
      expect(share, `his tongue holds ${n.tongue} of the opening's ${n.opening} px rows (${share.toFixed(3)}); between the rows stand ${n.between}: gum ${n.gum}, hollow ${n.hollow}, skin ${n.skin}`).toBeGreaterThanOrEqual(TONGUE_SHARE_BAR);
    }, 60_000);
    it(`${set}: his lower row is no more than ${LOWER_OVER_UPPER_BAR} as tall as his upper row in the middle third of his upper row (the copy of F3: 0.37 by the band, 0.46 by the reader ka7)`, async () => {
      const { inside: n } = await reading();
      const over = n.lower / Math.max(1, n.upper);
      expect(n.columns).toBeGreaterThan(12);
      expect(over, `his lower row stands ${n.lower} px rows tall against his upper row's ${n.upper} (${over.toFixed(2)})`).toBeLessThanOrEqual(LOWER_OVER_UPPER_BAR);
    }, 60_000);
    it(`${set}: the paint of the first ${TOP_ROWS} px rows of his upper teeth under his lip is no more than ${TOP_SHADE_BAR} of the paint at the row's middle, as light (the copy of F3: 0.54 as light, 0.76 as the picture holds it)`, async () => {
      const { inside: n } = await reading();
      console.log(`Donnie ${set}: the paint of his upper row, px rows from under the lip down over the row's middle, as light (median of the columns): ${n.rowsOverMiddle.join(" ")}; the first ${TOP_ROWS} rows' mean ${n.topOverMiddle.toFixed(3)} (bar ${TOP_SHADE_BAR}); as a picture holds it ${Math.pow(n.topOverMiddle, 1 / 2.4).toFixed(2)} (the copy 0.76)`);
      expect(n.columns).toBeGreaterThan(12);
      expect(n.topOverMiddle, `the top ${TOP_ROWS} px rows of his upper teeth are painted ${n.topOverMiddle.toFixed(3)} of the row's middle`).toBeLessThanOrEqual(TOP_SHADE_BAR);
    }, 60_000);
    it(`${set}: no two tooth tops of his lower row one tooth apart stand more than ${TOOTH_TOPS_STEP_BAR} px apart in height (the copy of F3: 3 px)`, async () => {
      const { tops: t } = await reading();
      console.log(`Donnie ${set}: his lower row's tooth tops, ${t.columns} columns (x ${t.first} to ${t.last}), a tooth ${t.tooth} px: the largest step between two tops a tooth apart ${t.step} px at x ${t.at} (bar ${TOOTH_TOPS_STEP_BAR}); beside, no bar: the columns' height at the 90th part over the middle third's ${t.tall90OverMiddle.toFixed(2)} (the copy 1.0); every 8th column top/height: ${t.every8}`);
      expect(t.columns).toBeGreaterThan(40);
      expect(t.step, `two tooth tops of his lower row a tooth (${t.tooth} px) apart stand ${t.step} px apart in height at x ${t.at}`).toBeLessThanOrEqual(TOOTH_TOPS_STEP_BAR);
    }, 60_000);
  }
});

// HIS LOWER ROW STANDS LEVEL FROM SIDE TO SIDE (the lead's B2557 (2), Dec 7, 2026: "the bow the same on both sides of the
// row's middle, the ends eased; left less right within 1.5 mm on both tiers as a row of its own, seen failing on b5
// first"). The trial kind b5 (in /tmp only) let his right half of the lower row step down with the middle of the lip
// and held his left end, so that the row met the centre bar from the seat; read from the files by this row it stands
// 11.4 mm (film) and 10.3 mm (rough) higher at his left end than at his right, and from in front of his head the row
// runs uphill (STATED from my own look at the stills). What
// this row reads, with no drawing and no camera, from the head's file alone: the draw teeth_lower with the shapes of
// his laugh's peak laid on it (those of them the draw holds); the row's two ends are the outer eighth of its width at
// rest on either side (7.7 mm of the draw's 62); an end's top is its highest point at the peak; the number is the top at
// his left end (+x) less the top at his right end, in the file's own millimetres. The bar is the lead's: 1.5 mm.
const LEFT_LESS_RIGHT_BAR_MM = 1.5;
const lowerRowEnds = async (set: Set): Promise<{ leftMm: number; rightMm: number; widthMm: number; tops: string }> => {
  const headFile = await parseGlb(`public/assets/men/donnie-head.${set}.glb`);
  let row: THREE.Mesh | null = null;
  headFile.scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && mesh.name === "teeth_lower") row = mesh;
  });
  if (!row) throw new Error("his head's file has no draw named teeth_lower");
  const mesh = row as THREE.Mesh;
  const pos = mesh.geometry.attributes.position!;
  const dict = mesh.morphTargetDictionary ?? {};
  const steps = mesh.geometry.morphAttributes.position ?? [];
  const mouth = peak();
  let x0 = Infinity, x1 = -Infinity;
  for (let i = 0; i < pos.count; i++) { x0 = Math.min(x0, pos.getX(i)); x1 = Math.max(x1, pos.getX(i)); }
  const eighth = (x1 - x0) / 8;
  const top = new Array<number>(8).fill(-Infinity);
  for (let i = 0; i < pos.count; i++) {
    let y = pos.getY(i);
    for (const [k, v] of Object.entries(mouth)) {
      const at = steps[dict[k] ?? -1];
      if (at) y += at.getY(i) * v;
    }
    const b = Math.min(7, Math.floor((pos.getX(i) - x0) / eighth));
    top[b] = Math.max(top[b]!, y * 1000);
  }
  return { leftMm: top[7]!, rightMm: top[0]!, widthMm: (x1 - x0) * 1000, tops: top.map((t) => t.toFixed(1)).join(" ") };
};

describe("Donnie's lower row of teeth stands level from side to side at his laugh's peak, read from his head's file", () => {
  for (const set of ["rough", "film"] as const) {
    it(`${set}: the top of his lower row at his left end stands within ${LEFT_LESS_RIGHT_BAR_MM} mm of the top at his right end`, async () => {
      const e = await lowerRowEnds(set);
      const d = e.leftMm - e.rightMm;
      console.log(`Donnie ${set}: his lower row at his laugh's peak, from the file (${e.widthMm.toFixed(1)} mm wide at rest): the tops of its eight parts from his right to his left ${e.tops} mm; his left end less his right end ${d.toFixed(1)} mm (bar ${LEFT_LESS_RIGHT_BAR_MM})`);
      // the reading is of a row
      expect(e.widthMm).toBeGreaterThan(30);
      expect(Math.abs(d), `the top of his lower row stands ${d.toFixed(1)} mm higher at his left end than at his right (${e.tops})`).toBeLessThanOrEqual(LEFT_LESS_RIGHT_BAR_MM);
    }, 60_000);
  }
});
