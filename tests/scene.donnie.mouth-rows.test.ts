// DONNIE'S TWO ROWS OF TEETH AS SEEN FROM THE SEAT IN THE CLOSE CELL (B2348 (4), lead, Dec 7, 2026, 2:37 AM MT).
//
// Both readers on the sheet e25 name his lower teeth "a short slanted row with a pale knob at its end and a black
// wedge beside it" (B2338 (9)). The lead's bars, in the cell at 13.3 degrees: the lower row's centre within 3 px of
// the upper row's centre, and its seen width no less than F3's share of the upper row less a quarter.
//
// F3's share, read on a /tmp copy of the approved picture (never the file itself), the laughing face, px of the
// 2400 x 1792 picture: the upper row 99 to 102 px wide, the lower row 78 px wide, so 0.77 to 0.79 of the upper row
// (two thresholds of the teeth's cream, columns holding 2 px or more); the centres 2.5 to 3 px apart. The bar is
// 0.77 - 0.25 = 0.52.
//
// The cell is the faces' owner's (tests/faces.donnie-laugh-mouth.test.ts): 640 x 480 at 13.3 degrees from the seat's
// eye 0, 1.32, 0.90. Here it is aimed at the middle of his upper row, so that the mouth stands in the cell's middle
// whatever his head does. Counted in Node with three.js and no drawing, as tests/scene.donnie.mouth-neck.test.ts
// counts: body and head joined by the game's own joiner and posed by the game's own drawAt while he laughs and looks
// at the seat (the world of pipeline/mouth/proof.mjs: the laugh begun 60 ticks before, his look on the seat's eye);
// the mouth is the laugh's peak as src/faces/live.ts mixes it (hold + pulse). At each px the part nearest the eye is
// read from the head file's own _PART (1 upper teeth, 2 lower teeth), or from draws named teeth_upper and
// teeth_lower where a head file holds its teeth so. A row's width is the count of the cell's
// columns that hold 2 px or more of it; its centre is the middle of its first and last such column.
//
// THE CENTRES' VIEW (B2595 (2), lead, Dec 7, 2026, 8:08 AM MT). The bar of 3 px was read off the copy of F3, and until
// this ruling the row read our head from the seat. MEASURED on the copy's laughing face (python on a /tmp copy): the
// distances from the middle between his two eyes to his head's outline at the left and at the right, as
// (right - left) / (right + left), at the eyes' height and 40, 80 and 120 px under it: -0.005, -0.009, -0.010, -0.002.
// MEASURED on our head the same way (this file's cell, the eye turned about his head's upright from his face's
// forward line toward the seat): 0 degrees +0.002 to +0.005, 3 degrees +0.060 to +0.068, 15 degrees +0.204 to
// +0.257, the seat with his head upright +0.202 to +0.260; this file reads his face 15.3 degrees from the seat's
// line. So the copy's head faces the eye within about 1 degree and the seat's eye stands 15.3 degrees off his face:
// the row was comparing two different views. Ruled: the centres are read at the copy's own view, the eye on his
// face's forward line at the same distance, the bar of 3 px unchanged on both tiers; the seat's reading is printed
// beside it and binds nothing by itself. The seen width's bar is read from the seat as before.
//
// THE PLACE ACROSS HIS MOUTH (B2601 (4), lead, Dec 7, 2026, 8:38 AM MT: "write a second row for it in your own files
// (a place bar across the mouth), seen failing on a copy with the row moved 5 mm"). The centres' row reads the rows as
// they are SEEN, and with the eye straight on his face the two ends of the seen lower row are his lower lip's, not the
// row's own: MEASURED on a rough trial with the lower row moved 5 mm to one side (lowerShiftMm x 5), the seen centres
// read -2.5 px and passed. The second row reads where the rows STAND: every point of each row at the laugh's peak,
// seen or hidden by his lips, laid into the same cell at the copy's own view; the middle of the lower row's first and
// last px across against the upper row's. Its bar is the centres' own 3 px (about 1.3 mm at this cell's 0.44 mm a px);
// the number is carried over from the centres' row and is the lead's to rule.
//
// THE UPPER ROW'S HEIGHT (B2899 (1), lead, Dec 7, 2026, 3:29 PM MT). Both readers of the sheet s56 found the upper row of
// 2fd851bbc too tall: ka7 0.35 to 0.37 of the opening's height, mo2 0.36 to 0.40, where the copy of F3 reads 0.29 to
// 0.31 (their numbers, off the pictures). The lead's bar: "the upper row's height over the opening's at the laugh within
// 0.27 to 0.35 on both tiers, close and from the seat". Read here by parts and with no drawing, in the two views of the
// sheets' stills: the eye at the seat's 0, 1.25, 0.898, 1600 x 900, at 26.3 degrees (close) and at 70 degrees (the
// seat's own), aimed at the middle of his upper row. In each column of the picture the upper row's height is the count
// of px whose nearest part is the upper teeth, and the opening's height is the count of px whose nearest part is any of
// the mouth's piece (teeth, tongue, gums, hollow). The bar's share is the readers' own measure (ka7: "Height over the
// opening's (tallest)"; mo2: "tallest 23 ... 23/63 = 0.37"): the row's tallest column over the opening's tallest
// column. Beside it and binding nothing, the middle half of the upper row's columns (a quarter of its width left off at
// each end): the median over those columns of the row's height over the opening's. A px of the row that the paint
// shades dark is still the row's here, and a px of the piece painted in the lip's colour is still the opening's; the
// readers' numbers are off drawn pictures by colour, so the two readings are not the same reading (said in the report).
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
const CELL_EYE = EYE;
const LOOK = [0, 1.25, 0.898] as const;
const FOV = 13.3;
const W = 640;
const H = 480;
const CELL_FOV = FOV, CELL_W = W, CELL_H = H;
const F3_SHARE = 0.77;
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
type Stand = { points: number; first: number; last: number; middle: number };
type View = { eye: readonly [number, number, number]; fov: number; w: number; h: number };
const cell = async (set: Set, from: "seat" | "face" | "seat, his head upright" = "seat", view?: View): Promise<{ part: Uint8Array; mouth: Record<string, number>; headDownDeg: number; turnedFromTheEyeDeg: number; leanDeg: number; stand: Record<1 | 2, Stand> }> => {
  // the cell: this file's own (640 x 480 at 13.3 degrees from 0, 1.32, 0.90) unless a view is given (the height's rows, B2899 (1))
  const EYE = view?.eye ?? CELL_EYE, FOV = view?.fov ?? CELL_FOV, W = view?.w ?? CELL_W, H = view?.h ?? CELL_H;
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

  // where each row STANDS in this view: every point of the row, seen or hidden, across the cell (px)
  const stand: Record<1 | 2, Stand> = { 1: { points: 0, first: Infinity, last: -Infinity, middle: NaN }, 2: { points: 0, first: Infinity, last: -Infinity, middle: NaN } };
  m.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry.attributes.position) return;
    const own = mesh.name === "teeth_upper" ? 1 : mesh.name === "teeth_lower" ? 2 : 0;
    const marks = mesh.name === "head" ? mesh.geometry.attributes._part : undefined;
    if (!own && !marks) return;
    for (let i = 0; i < mesh.geometry.attributes.position.count; i++) {
      const k = own || Math.round(marks!.getX(i));
      if (k !== 1 && k !== 2) continue;
      mesh.getVertexPosition(i, v);
      const x = ((v.applyMatrix4(mesh.matrixWorld).project(camera).x + 1) / 2) * W;
      const r = stand[k];
      r.points++;
      r.first = Math.min(r.first, x);
      r.last = Math.max(r.last, x);
    }
  });
  for (const k of [1, 2] as const) stand[k].middle = (stand[k].first + stand[k].last) / 2;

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
  return { part, mouth, headDownDeg, turnedFromTheEyeDeg, leanDeg, stand };
};

describe("Donnie's two rows of teeth at his laugh's peak in the close cell (640 x 480 at 13.3 degrees)", () => {
  for (const set of ["rough", "film"] as const) {
    it(`${set}: with the eye straight on his face, as the copy of F3 holds him, his lower row's centre stands within 3 px of his upper row's; from the seat it is seen no less than ${(F3_SHARE - 0.25).toFixed(2)} as wide (F3's ${F3_SHARE} less a quarter)`, async () => {
      const { part, mouth, headDownDeg, turnedFromTheEyeDeg, leanDeg } = await cell(set);
      const upper = rowOf(part, 1);
      const lower = rowOf(part, 2);
      const count = (k: number): number => part.reduce((s, p) => s + (p === k ? 1 : 0), 0);
      const share = lower.columns / Math.max(1, upper.columns);
      const apart = lower.centre - upper.centre;
      console.log(`Donnie ${set}, cell ${W}x${H} at ${FOV} degrees from the seat, laugh's peak (jawOpen ${mouth.jawOpen}, mouthUpperUpLeft ${mouth.mouthUpperUpLeft ?? 0}), head ${headDownDeg.toFixed(1)} degrees down: upper row ${upper.px} px, ${upper.columns} columns (x ${upper.first} to ${upper.last}), tallest ${upper.tallest}; lower row ${lower.px} px, ${lower.columns} columns (x ${lower.first} to ${lower.last}), tallest ${lower.tallest}; lower over upper ${share.toFixed(3)} (bar ${(F3_SHARE - 0.25).toFixed(2)}); centres apart ${apart.toFixed(1)} px (bar 3); tongue ${count(3)} px, gums ${count(4)} px, hollow ${count(5)} px, skin ${count(0)} px, body ${count(9)} px`);
      if (process.env.MOUTH_ROWS_MAP) {
        // the cell's middle as letters, for the eye: . skin, U upper teeth, L lower teeth, T tongue, g gums, # hollow, b body
        const letter: Record<number, string> = { 0: ".", 1: "U", 2: "L", 3: "T", 4: "g", 5: "#", 9: "b", 255: " " };
        const lines: string[] = [];
        for (let y = 200; y < 300; y += 2) lines.push(Array.from({ length: 180 }, (_, i) => letter[part[y * W + 240 + i]!] ?? "?").join(""));
        console.log(lines.join("\n"));
      }
      // beside the bar's reading, not a bar: his head's lean in the seat's picture, the same two rows from the seat with the
      // picture turned so that his head stands upright, and the same two rows with the eye straight on his face at the same distance, so
      // that what his head's turn from the seat does to the rows is told apart from where the rows stand in his mouth
      const on = await cell(set, "face");
      const onUpper = rowOf(on.part, 1);
      const onLower = rowOf(on.part, 2);
      const up = await cell(set, "seat, his head upright");
      const upUpper = rowOf(up.part, 1);
      const upLower = rowOf(up.part, 2);
      console.log(`Donnie ${set}: his face is turned ${turnedFromTheEyeDeg.toFixed(1)} degrees from the seat's line and his head leans ${leanDeg.toFixed(1)} degrees in the seat's picture; from the seat with the picture turned so that his head stands upright: upper row ${upUpper.columns} columns (x ${upUpper.first} to ${upUpper.last}), lower row ${upLower.columns} columns (x ${upLower.first} to ${upLower.last}), lower over upper ${(upLower.columns / Math.max(1, upUpper.columns)).toFixed(3)}, centres apart ${(upLower.centre - upUpper.centre).toFixed(1)} px; with the eye straight on his face: upper row ${onUpper.columns} columns (x ${onUpper.first} to ${onUpper.last}), lower row ${onLower.columns} columns (x ${onLower.first} to ${onLower.last}), lower over upper ${(onLower.columns / Math.max(1, onUpper.columns)).toFixed(3)}, centres apart ${(onLower.centre - onUpper.centre).toFixed(1)} px`);
      // the cell holds his mouth: an upper row is there and skin stands around it
      expect(upper.columns).toBeGreaterThan(40);
      expect(count(0)).toBeGreaterThan(20_000);
      // B2595 (2): the centres at the copy's own view; the seat's reading stands beside it in the words and binds nothing
      const onApart = onLower.centre - onUpper.centre;
      expect(Math.abs(onApart), `with the eye straight on his face his lower row's centre stands ${onApart.toFixed(1)} px from his upper row's (from the seat, beside: ${apart.toFixed(1)} px)`).toBeLessThanOrEqual(3);
      expect(share, `his lower row is seen ${share.toFixed(3)} as wide as his upper row`).toBeGreaterThanOrEqual(F3_SHARE - 0.25);
    }, 60_000);
    it(`${set}: with the eye straight on his face, his lower row's own points, seen or hidden by his lips, stand with their middle within 3 px of his upper row's across his mouth (B2601 (4))`, async () => {
      const { stand } = await cell(set, "face");
      const off = stand[2].middle - stand[1].middle;
      console.log(`Donnie ${set}, the rows' own points with the eye straight on his face: upper row ${stand[1].points} points, x ${stand[1].first.toFixed(1)} to ${stand[1].last.toFixed(1)} px, middle ${stand[1].middle.toFixed(1)}; lower row ${stand[2].points} points, x ${stand[2].first.toFixed(1)} to ${stand[2].last.toFixed(1)} px, middle ${stand[2].middle.toFixed(1)}; the lower row's middle stands ${off.toFixed(1)} px from the upper row's (bar 3)`);
      expect(stand[1].points, "his upper row holds points").toBeGreaterThan(100);
      expect(stand[2].points, "his lower row holds points").toBeGreaterThan(100);
      expect(Math.abs(off), `his lower row's own middle stands ${off.toFixed(1)} px from his upper row's across his mouth`).toBeLessThanOrEqual(3);
    }, 60_000);
  }
});

/** B2899 (1): the upper row's tallest column over the opening's tallest column (the bar's share); beside it, in the middle half of the row's columns, the median of the row's height over the opening's. */
const heightShare = (part: Uint8Array, w: number, h: number): { share: number; tallestUpper: number; tallestOpening: number; middleShare: number; upper: number; opening: number; columns: number; first: number; last: number } => {
  const up = new Int32Array(w);
  const open = new Int32Array(w);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = part[y * w + x]!;
      if (p < 1 || p > 5) continue;
      open[x]!++;
      if (p === 1) up[x]!++;
    }
  }
  let first = -1, last = -1, tallestUpper = 0, tallestOpening = 0;
  for (let x = 0; x < w; x++) {
    tallestOpening = Math.max(tallestOpening, open[x]!);
    if (up[x]! < 2) continue;
    if (first < 0) first = x;
    last = x;
    tallestUpper = Math.max(tallestUpper, up[x]!);
  }
  const from = Math.ceil(first + (last - first) / 4), to = Math.floor(last - (last - first) / 4);
  const shares: number[] = [], ups: number[] = [], opens: number[] = [];
  for (let x = from; x <= to; x++) {
    if (!open[x]) continue;
    shares.push(up[x]! / open[x]!);
    ups.push(up[x]!);
    opens.push(open[x]!);
  }
  const median = (a: number[]): number => {
    const b = [...a].sort((p, q) => p - q);
    return b.length ? (b.length % 2 ? b[(b.length - 1) / 2]! : (b[b.length / 2 - 1]! + b[b.length / 2]!) / 2) : NaN;
  };
  return { share: tallestUpper / Math.max(1, tallestOpening), tallestUpper, tallestOpening, middleShare: median(shares), upper: median(ups), opening: median(opens), columns: shares.length, first, last };
};

const SEAT_EYE = [0, 1.25, 0.898] as const;
const HEIGHT_VIEWS = [
  { name: "close (1600 x 900 at 26.3 degrees from the seat's eye)", view: { eye: SEAT_EYE, fov: 26.3, w: 1600, h: 900 } },
  { name: "from the seat (1600 x 900 at 70 degrees)", view: { eye: SEAT_EYE, fov: 70, w: 1600, h: 900 } },
] as const;
const HEIGHT_LOW = 0.27;
const HEIGHT_HIGH = 0.35;

describe("Donnie's upper row at his laugh's peak stands 0.27 to 0.35 of his opening's height (B2899 (1))", () => {
  for (const set of ["rough", "film"] as const) {
    for (const { name, view } of HEIGHT_VIEWS) {
      it(`${set}, ${name}: his upper row's tallest column is ${HEIGHT_LOW} to ${HEIGHT_HIGH} of his opening's tallest`, async () => {
        const { part } = await cell(set, "seat", view);
        const r = heightShare(part, view.w, view.h);
        console.log(`Donnie ${set}, ${name}, laugh's peak: upper row x ${r.first} to ${r.last}, tallest column ${r.tallestUpper} px; the opening's tallest column ${r.tallestOpening} px; the share ${r.share.toFixed(3)} (bar ${HEIGHT_LOW} to ${HEIGHT_HIGH}); beside it, in the row's middle half (${r.columns} columns): the row's height ${r.upper} px, the opening's ${r.opening} px (medians), the median of the columns' shares ${r.middleShare.toFixed(3)}`);
        expect(r.columns, "the picture holds his upper row").toBeGreaterThanOrEqual(8);
        expect(r.share, `his upper row stands ${r.share.toFixed(3)} of his opening's height (${r.tallestUpper} px of ${r.tallestOpening} px)`).toBeGreaterThanOrEqual(HEIGHT_LOW);
        expect(r.share, `his upper row stands ${r.share.toFixed(3)} of his opening's height (${r.tallestUpper} px of ${r.tallestOpening} px)`).toBeLessThanOrEqual(HEIGHT_HIGH);
      }, 60_000);
    }
  }
});
