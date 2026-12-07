// WHAT FILLS DONNIE'S OPEN MOUTH AT THE LAUGH, AS SEEN FROM THE SEAT (B2464 (2) (a) and (c), lead, Dec 7, 2026, 5:01 AM MT).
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
const cell = async (set: Set, from: "seat" | "face" | "seat, his head upright" = "seat"): Promise<{ part: Uint8Array; mouth: Record<string, number>; headDownDeg: number; turnedFromTheEyeDeg: number; leanDeg: number }> => {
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
  m.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.visible || !mesh.geometry.attributes.position) return;
    let underHead = false;
    for (let p: THREE.Object3D | null = mesh; p; p = p.parent) if (p === m.body.mount) underHead = true;
    const marks = mesh.name === "head" ? mesh.geometry.attributes._part : undefined;
    const material = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.Material;
    const n = mesh.geometry.attributes.position.count;
    const sx = new Float64Array(n);
    const sy = new Float64Array(n);
    const sz = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      mesh.getVertexPosition(i, v);
      v.applyMatrix4(mesh.matrixWorld).project(camera);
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
          }
        }
      }
    }
  });
  return { part, mouth, headDownDeg, turnedFromTheEyeDeg, leanDeg };
};

const TONGUE_SHARE_BAR = 0.2;
const LOWER_OVER_UPPER_BAR = 0.58;

type Inside = { columns: number; upper: number; lower: number; between: number; tongue: number; gum: number; hollow: number; skin: number; opening: number };
const median = (a: number[]): number => {
  const s = [...a].sort((p, q) => p - q);
  return s.length ? (s.length % 2 ? s[(s.length - 1) / 2]! : (s[s.length / 2 - 1]! + s[s.length / 2]!) / 2) : 0;
};
/** Column by column over the middle third of his upper row: what stands from the row's first px down to the lower row's last px. */
const insideOf = (part: Uint8Array): Inside => {
  const upper = rowOf(part, 1);
  const third = Math.floor((upper.last - upper.first + 1) / 3);
  const got: Record<keyof Omit<Inside, "columns">, number[]> = { upper: [], lower: [], between: [], tongue: [], gum: [], hollow: [], skin: [], opening: [] };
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
    got.upper.push(nu); got.lower.push(nl); got.between.push(l0 - u1 - 1); got.tongue.push(tongue); got.gum.push(gum); got.hollow.push(hollow); got.skin.push(skin); got.opening.push(l1 - u0 + 1);
  }
  return { columns: got.upper.length, upper: median(got.upper), lower: median(got.lower), between: median(got.between), tongue: median(got.tongue), gum: median(got.gum), hollow: median(got.hollow), skin: median(got.skin), opening: median(got.opening) };
};

describe("what fills Donnie's open mouth at his laugh's peak, from the seat in the close cell (640 x 480 at 13.3 degrees, his head upright in the picture)", () => {
  for (const set of ["rough", "film"] as const) {
    let read: Promise<{ inside: Inside; jawOpen: number }> | undefined;
    const reading = (): Promise<{ inside: Inside; jawOpen: number }> => (read ??= cell(set, "seat, his head upright").then(({ part, mouth }) => ({ inside: insideOf(part), jawOpen: mouth.jawOpen ?? 0 })));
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
  }
});
