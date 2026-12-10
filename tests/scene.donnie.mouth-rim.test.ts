// THE RIM OVER DONNIE'S UPPER TEETH AS SEEN FROM THE SEAT (B2446 (6), lead, Dec 7, 2026, 4:35 AM MT).
//
// "The rim over the upper teeth: 5 to 8 rows in every kind where F3's copy has 0." Read by parts on the light's
// trial_a 4afd7ee6e in the head's builder's still (pipeline/mouth/cell_read.py, the laugh): on film 8 rows, of
// which 3 are the upper lip's own underside (the lip's inner face, lit at lum 39 to 42 where the lip's last row holds
// 89) and 5 are gum (lum 49 falling to 25 at the teeth); on rough 7 rows, the lip's inner face and skin seen from
// behind with a little gum. With the light's mouth box off the rows stay 8 and 7; with the gum's shade off they
// stay 8 and 7; with the lip's underside not drawn 4 and 6 rows stay, all gum.
//
// So the row is counted here by what stands there, with no drawing, in the cell of tests/scene.donnie.mouth-rows
// (640 x 480 at 13.3 degrees from the seat's eye, aimed at the middle of his upper row, the picture turned so that
// his head stands upright, the laugh's peak): in each column of the middle third of his upper row, the px right
// above the row's top px that are gum (4), hollow (5) or the upper lip's inner face (an all-skin triangle of the
// mouth's box that stands more than 3 mm behind the lip's foremost point in the head file's own frame at rest). The rim is the median of the columns.
// The bar (B2469 (1), lead, 5:13 AM MT): 0 rows of gum and hollow, F3's 0. The lip's inner face is told beside in the
// same print as a reading and has no bar here, "since no fit of yours can move it": it is the head's own skin.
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
const CELL_EYE = EYE, CELL_FOV = FOV, CELL_W = W, CELL_H = H;
type View = { eye: readonly [number, number, number]; fov: number; w: number; h: number };
/** the upper lip's inner face: skin of the mouth's box (the head file's own frame at rest, metres) whose triangle stands more than this far behind the lip's foremost point */
const BEHIND_THE_LIP = 0.003;
const LIP_BOX = { x: 0.03, yLow: -0.1, yHigh: -0.07, zLow: 0.02 };
const LIP_FRONT = { x: 0.014, yLow: -0.092, yHigh: -0.082 };
/** F3's copy: the lip's last row stands on the teeth's first row, no row between (cell_read.py on a /tmp copy of the approved picture's laughing face) */
const F3_RIM_ROWS = 0;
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
const rowOf = (part: Uint8Array, which: number, W = CELL_W, H = CELL_H): Row => {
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
const cell = async (set: Set, from: "seat" | "face" | "seat, his head upright" = "seat", view?: View): Promise<{ part: Uint8Array; mouth: Record<string, number>; headDownDeg: number; turnedFromTheEyeDeg: number; leanDeg: number }> => {
  // the cell: this file's own (640 x 480 at 13.3 degrees from 0, 1.32, 0.90) unless a view is given (the band's rows, B2941 (4)(a))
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
    // the head's own points at rest, and the upper lip's foremost point in the middle of the mouth
    const rest = mesh.name === "head" ? mesh.geometry.attributes.position : undefined;
    let lipFront = -Infinity;
    if (rest && marks) for (let i = 0; i < n; i++) if (Math.round(marks.getX(i)) === 0 && Math.abs(rest.getX(i)) < LIP_FRONT.x && rest.getY(i) > LIP_FRONT.yLow && rest.getY(i) < LIP_FRONT.yHigh) lipFront = Math.max(lipFront, rest.getZ(i));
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
      // the upper lip's inner face: an all-skin triangle of the mouth's box that stands behind the lip's front at rest
      let inner = false;
      if (what === 0 && rest && Math.max(partOf(a), partOf(b), partOf(c)) === 0) {
        const z = (rest.getZ(a) + rest.getZ(b) + rest.getZ(c)) / 3, yy = (rest.getY(a) + rest.getY(b) + rest.getY(c)) / 3, xx = (rest.getX(a) + rest.getX(b) + rest.getX(c)) / 3;
        inner = Math.abs(xx) < LIP_BOX.x && yy > LIP_BOX.yLow && yy < LIP_BOX.yHigh && z > LIP_BOX.zLow && z < lipFront - BEHIND_THE_LIP;
      }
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
            part[i] = inner ? 7 : what;
          }
        }
      }
    }
  });
  return { part, mouth, headDownDeg, turnedFromTheEyeDeg, leanDeg };
};

type Rim = { rows: number; gum: number; hollow: number; lipInner: number; gumAndHollow: number; columns: number; whole: { columns: number; columnsWithGumOrHollow: number; gumPx: number; hollowPx: number; lipInnerPx: number; tallestGumAndHollow: number; tallestAll: number } };
const rimOf = (part: Uint8Array, W = CELL_W, H = CELL_H): Rim => {
  const upper = rowOf(part, 1, W, H);
  const third = Math.floor(upper.columns / 3);
  const all: number[] = [], gum: number[] = [], hollow: number[] = [], down: number[] = [];
  for (let x = upper.first + third; x <= upper.last - third; x++) {
    let top = -1;
    for (let y = 0; y < H; y++) if (part[y * W + x] === 1) { top = y; break; }
    if (top < 0) continue;
    let g = 0, h = 0, d = 0;
    for (let y = top - 1; y >= 0; y--) {
      const p = part[y * W + x]!;
      if (p === 4) g++;
      else if (p === 5) h++;
      else if (p === 7) d++;
      else break;
    }
    all.push(g + h + d); gum.push(g); hollow.push(h); down.push(d);
  }
  const median = (a: number[]): number => { const s = [...a].sort((p, q) => p - q); return s.length ? (s[(s.length - 1) >> 1]! + s[s.length >> 1]!) / 2 : NaN; };
  // the same run over EVERY column of the row, as px in all (B2941 (4)(a): the ends of the row are read too)
  const whole = { columns: 0, columnsWithGumOrHollow: 0, gumPx: 0, hollowPx: 0, lipInnerPx: 0, tallestGumAndHollow: 0, tallestAll: 0 };
  for (let x = upper.first; x <= upper.last; x++) {
    let top = -1;
    for (let y = 0; y < H; y++) if (part[y * W + x] === 1) { top = y; break; }
    if (top < 0) continue;
    let g = 0, h = 0, d = 0;
    for (let y = top - 1; y >= 0; y--) {
      const p = part[y * W + x]!;
      if (p === 4) g++;
      else if (p === 5) h++;
      else if (p === 7) d++;
      else break;
    }
    whole.columns++; whole.gumPx += g; whole.hollowPx += h; whole.lipInnerPx += d;
    if (g + h > 0) whole.columnsWithGumOrHollow++;
    whole.tallestGumAndHollow = Math.max(whole.tallestGumAndHollow, g + h); whole.tallestAll = Math.max(whole.tallestAll, g + h + d);
  }
  return { rows: median(all), gum: median(gum), hollow: median(hollow), lipInner: median(down), gumAndHollow: median(gum.map((g, k) => g + hollow[k]!)), columns: all.length, whole };
};

describe("the rim over Donnie's upper teeth at his laugh's peak, from the seat in the close cell (640 x 480 at 13.3 degrees, his head upright in the picture)", () => {
  for (const set of ["rough", "film"] as const) {
    it(`${set}: no row of gum or hollow stands right above his upper teeth in the middle third of the row (F3's ${F3_RIM_ROWS}); the lip's inner face is told beside`, async () => {
      const { part, mouth } = await cell(set, "seat, his head upright");
      const rim = rimOf(part);
      if (process.env.MOUTH_RIM_COLUMN) {
        // the middle column of his upper row, from 14 px above the row's top px down to it: each px's part (7: the lip's inner face)
        const upper = rowOf(part, 1);
        const x = Math.round(upper.centre);
        let top = 0;
        while (top < H && part[top * W + x] !== 1) top++;
        console.log(`Donnie ${set}, column ${x}, rows ${top - 14} to ${top}: ` + Array.from({ length: 15 }, (_, k) => part[(top - 14 + k) * W + x]).join(" "));
      }
      console.log(`Donnie ${set}, cell ${W}x${H} at ${FOV} degrees from the seat, his head upright in the picture, laugh's peak (jawOpen ${mouth.jawOpen}): the rim over his upper teeth ${rim.rows} px rows (median of ${rim.columns} columns): gum and hollow ${rim.gumAndHollow} (gum ${rim.gum}, hollow ${rim.hollow}); beside, no bar: the lip's inner face ${rim.lipInner}`);
      expect(rim.columns).toBeGreaterThan(12);
      expect(rim.gumAndHollow, `gum and hollow stand ${rim.gumAndHollow} px rows above his upper teeth (gum ${rim.gum}, hollow ${rim.hollow}); beside, no bar: the lip's inner face ${rim.lipInner}, all three ${rim.rows}`).toBeLessThanOrEqual(F3_RIM_ROWS);
    }, 60_000);
  }
});

// THE BAND BETWEEN HIS UPPER LIP AND HIS UPPER TEETH AS THE READERS' SHEET HOLDS IT (B2941 (4)(a), lead, Dec 7, 2026, 4:12 PM MT).
//
// Both blind readers on sheet s59: "a dark band of the hollow's colour between the upper lip and the upper teeth in
// every cell (6 to 7 px at the middle in row 1, 2 in row 2, 4 in row 3, 1 in row 4); the copy has none, its lip lies
// straight on the teeth." The sheet's rows: rough close, rough from the seat, film close, film from the seat. The row
// is asked "by parts (the lip's inner rim, the hollow's wall, or the row's place)".
//
// So the same count as above, in the sheet's two views (1600 x 900 from the seat's eye 0, 1.25, 0.898, at 26.3
// degrees and at 70, the picture as the seat holds it, not turned upright): in each column of the middle third of
// his upper row, the px right above the row's top px that are gum (4), hollow (5) or the lip's inner face (7, as
// above: skin of the mouth's box more than 3 mm behind the lip's foremost point). The bar is the copy's 0 on all
// three together, the median of the columns; the print says each part. The row above keeps its own bar (gum and
// hollow 0) and its own cell. What is the lip's inner face is the head's own skin and not this fit's to move
// (B2469, B2941 (4)(a)): the print is what goes to Donnie's head's builder.
const SEAT_EYE = [0, 1.25, 0.898] as const;
const BAND_VIEWS = [
  { name: "close (1600 x 900 at 26.3 degrees from the seat's eye)", view: { eye: SEAT_EYE, fov: 26.3, w: 1600, h: 900 } },
  { name: "from the seat (1600 x 900 at 70 degrees)", view: { eye: SEAT_EYE, fov: 70, w: 1600, h: 900 } },
] as const;
const F3_BAND_ROWS = 0;

describe("the band between Donnie's upper lip and his upper teeth at his laugh's peak, as the readers' sheet holds it (B2941 (4)(a))", () => {
  for (const set of ["rough", "film"] as const) {
    for (const { name, view } of BAND_VIEWS) {
      it(`${set}, ${name}: no px row of gum, hollow or the lip's inner face stands between his lip and his upper teeth in the middle third of the row (F3's ${F3_BAND_ROWS})`, async () => {
        const { part } = await cell(set, "seat", view);
        const rim = rimOf(part, view.w, view.h);
        console.log(`Donnie ${set}, ${name}, laugh's peak: the band over his upper teeth ${rim.rows} px rows (median of ${rim.columns} columns of the row's middle third; bar ${F3_BAND_ROWS}); by parts, each a median of its own: the lip's inner face ${rim.lipInner}, gum ${rim.gum}, hollow ${rim.hollow}. Over all ${rim.whole.columns} columns of the row, px in all: gum ${rim.whole.gumPx}, hollow ${rim.whole.hollowPx} (in ${rim.whole.columnsWithGumOrHollow} columns, the tallest run ${rim.whole.tallestGumAndHollow} px), the lip's inner face ${rim.whole.lipInnerPx}; the tallest run of all three ${rim.whole.tallestAll} px`);
        expect(rim.columns, "the picture holds the middle third of his upper row").toBeGreaterThanOrEqual(4);
        expect(rim.rows, `the band stands ${rim.rows} px rows between his lip and his upper teeth: the lip's inner face ${rim.lipInner}, gum ${rim.gum}, hollow ${rim.hollow}`).toBeLessThanOrEqual(F3_BAND_ROWS);
      }, 60_000);
      // THE PIECE'S OWN SHARE of the band (B2941 (4)(a), (3)(b)): gum and hollow are this fit's; the lip's inner face is the head's.
      // Read over EVERY column of the row, since the middle third's median hides the row's ends: MEASURED on 45aaf7481
      // close, rough gum 175 px and hollow 9 px in 45 of 118 columns (a run of 13 px), film gum 624 px in 100 of 125.
      it(`${set}, ${name}: no px of the piece's gum or hollow stands between his lip and his upper teeth in any column of the row`, async () => {
        const { part } = await cell(set, "seat", view);
        const { whole } = rimOf(part, view.w, view.h);
        expect(whole.columns, "the picture holds his upper row").toBeGreaterThanOrEqual(12);
        expect({ gumPx: whole.gumPx, hollowPx: whole.hollowPx }, `gum and hollow stand over his upper teeth in ${whole.columnsWithGumOrHollow} of ${whole.columns} columns, the tallest run ${whole.tallestGumAndHollow} px`).toEqual({ gumPx: 0, hollowPx: 0 });
      }, 60_000);
    }
  }
});
