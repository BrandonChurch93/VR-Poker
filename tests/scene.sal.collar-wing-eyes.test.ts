// B4210 (2) & B4246: SAL'S COLLAR WINGS STAND BESIDE THE JAW AND OFF THE FACE FROM EVERY EYE OF A GRID.
//
// The two readers of sheet m305 put the second trial of the wings nearest the copy and still named teeth
// under the jaw: that trial was a cut fitted to two eyes. The form to build (B4210 (2)) is a wing that lies
// beside the jaw in depth from every eye of a grid. These rows hold that form to its two bars from 13 eyes.
//
// WHAT IS READ. The man alone, built in Node as the page builds him (night.later, seed 1987, line D2.10,
// tick 0, seated), every drawn mesh posed point by point and drawn into a depth picture from each eye:
//   close  eye (0, 1.25, 0.9) to (0.03, 1.16, -0.58), 30 deg, 768 x 768 (the collar's camera)
//   seat   eye (0, 1.2, 0.9) to (0, 1.0246, -0.0845), 70 deg, 1280 x 960
//   eL, eR the close aim from (-0.032, 1.2, 0.9) and (0.032, 1.2, 0.9)
//   a grid the close aim from x -0.15, 0, 0.15 by y 1.1, 1.2, 1.3 at z 0.9
// The wings are the cream islands of the shirt that start at the collar's foot (file height 0.92 to 0.96) and
// stand to 1.05 or over, under 0.2 m broad. A px of a wing is "over the face" when the head, without the
// wings, is the nearest thing there at or over 0.436 of the head file's drawn height (B4153).
//
// THE BARS (B4153; none is this file's own):
//   count  wing px over the face / wing px seen: at most 0.02 from each eye
//   run    the upright reach of the wing's top edge where it lies within 0.03 W of the head, over the wings'
//          whole breadth W: at least 0.30 W on the picture's left half and 0.24 W on its right half
//
// B4614: THE BARS FROM THE TWO READERS' ANSWERS OF SHEET m354 (w1, x1), read by parts in the same depth pictures.
// The readers read tones; these rows read which part is the nearest thing at each px, so no tone rule is in them.
//   W2     the head's breadth on the px row where the head's file height at its middle column first falls to
//          0.513 (x1's "px row of the nose's lower edge, ears left out": cell row 100 = still row 400 of the close
//          eye, where the head stands x 225 to 480 here and x 95 to 349 of the cell in x1's answer)
//   y_j    the lowest px row with a head px in the middle 0.16 W2 (x1's jaw line: the lowest skin above the knot)
//   run    (y_j - the wings' topmost px row on that side) / W2: at least 0.53 left, 0.46 right (the lower of the
//          two readers' reads of the copy, both in x1's W: x1 0.545 / 0.475; w1 0.45 / 0.39 of his W 233 = 0.530 /
//          0.459 of x1's 198)
//   width  the wing's px on the row half way between its top and y_j, on that side / W2: from 0.177 to 0.21 each
//          side (the floor x1's lesser read of the copy, 0.177 left, 0.192 right, B4696; the cap B4691's, to be
//          read after the change: the low collar as it stands reads broader; the strips of m354 0.06 to 0.09)
//   gap    px that are neither head nor wing, in a run of 6 px or fewer on one px row with the head at one end and
//          a wing at the other, rows from the wings' top to y_j, the middle 0.16 W2 left out: 0 px (the copy: none)
//   step   the wing's edge against the face, the topmost wing px of each column from the top tip inward (x1's rule
//          S; the first 3 columns at the tip and all within 0.10 W2 of the middle left out): a step is a jump 2 px
//          or more off the median of the 5 jumps on each side; its size is what it stands off that median: at most
//          5 px and at most 0.025 W2 (the copy: 5 px = 0.025 of its W)
//   pale   px of the shirt's cloth that is no wing (rough: the body mesh's cream points) within 6 px of the head,
//          rows to y_j, the middle 0.16 W2 left out: 0 px (the readers' small white square beside the cheek)
// The sixth bar of B4614, the dark px at the wings' fold, is tests/scene.sal.collar-fold-dark.browser.test.ts.
// The bars are the lead's by B4691 and B4696: the rows as pushed at 10:58 PM (16a583d49) with his cap on the width.
//
// A depth picture made in Node is not the page's still: no light, no paint, one sample a px. MEASURED on the
// first trial's form against the browser's stills: the run alike to 0.003 W; the count about 7% higher here
// (0.130 against 0.122 rough close). The look is read on sheets, never here.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";

type Tier = "rough" | "film";
const CLOTH_MESH: Record<Tier, string> = { rough: "sal_body", film: "sal_shirt" };
const FACE_FROM = 0.436;
const RUN_NEAR_W = 0.03;
const COUNT_AT_MOST = 0.02;
const RUN_LEFT_AT_LEAST = 0.3;
const RUN_RIGHT_AT_LEAST = 0.24;
const NOSE_ROW_HIGH = 0.513;
const KNOT_HALF_W = 0.08;
const STEP_KNOT_W = 0.1;
const NEAR_PX = 6;
const RUN2_LEFT_AT_LEAST = 0.53;
const RUN2_RIGHT_AT_LEAST = 0.46;
const WIDTH_AT_LEAST = 0.177;
const WIDTH_AT_MOST = 0.21;
const GAP_PX_AT_MOST = 0;
const STEP_PX_AT_MOST = 5;
const STEP_W_AT_MOST = 0.025;
const PALE_PX_AT_MOST = 0;

interface View { name: string; eye: [number, number, number]; aim: [number, number, number]; fov: number; w: number; h: number }
const CLOSE_AIM: [number, number, number] = [0.03, 1.16, -0.58];
const VIEWS: View[] = [
  { name: "close", eye: [0, 1.25, 0.9], aim: CLOSE_AIM, fov: 30, w: 768, h: 768 },
  { name: "seat", eye: [0, 1.2, 0.9], aim: [0, 1.0246, -0.0845], fov: 70, w: 1280, h: 960 },
  { name: "eL", eye: [-0.032, 1.2, 0.9], aim: CLOSE_AIM, fov: 30, w: 768, h: 768 },
  { name: "eR", eye: [0.032, 1.2, 0.9], aim: CLOSE_AIM, fov: 30, w: 768, h: 768 },
];
for (const y of [1.1, 1.2, 1.3]) for (const x of [-0.15, 0, 0.15]) VIEWS.push({ name: `x${x}_y${y}`, eye: [x, y, 0.9], aim: CLOSE_AIM, fov: 30, w: 768, h: 768 });

interface Drawn { mesh: THREE.Mesh; room: Float32Array; corners: Uint32Array; side: THREE.Side; flipped: boolean }
interface Man { drawn: Drawn[]; head: Drawn; cloth: Drawn; wing: Uint8Array; pale: Uint8Array; headHigh: Float32Array; islands: string; dispose: () => void }

async function build(tier: Tier): Promise<Man> {
  const take = makeWorldTake({ preset: "night.later", seed: 1987, line: "D2.10", captions: false });
  const man = await joinFromDisk(tier);
  seatSal(man, config);
  man.drawAt(worldAt(take, 0), 0);
  man.root.updateMatrixWorld(true);
  const shown = (o: THREE.Object3D): boolean => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const v = new THREE.Vector3();
  const drawn: Drawn[] = [];
  man.root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !shown(m)) return;
    const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.Material;
    if (mat.transparent && mat.opacity < 0.5) return;
    const pos = m.geometry.getAttribute("position");
    const room = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) { m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld); room.set([v.x, v.y, v.z], i * 3); }
    const idx = m.geometry.index;
    const corners = idx ? Uint32Array.from(idx.array as ArrayLike<number>) : Uint32Array.from({ length: pos.count }, (_, i) => i);
    drawn.push({ mesh: m, room, corners, side: mat.side, flipped: m.matrixWorld.determinant() < 0 });
  });
  const head = drawn.find((d) => d.mesh.name === "head");
  const cloth = drawn.find((d) => d.mesh.name === CLOTH_MESH[tier]);
  if (!head || !cloth) throw new Error(`${tier}: no head or no ${CLOTH_MESH[tier]} among ${drawn.map((d) => d.mesh.name).join(", ")}`);

  // the wings: islands of the cloth (points on one place joined, then by triangles), cream, from the collar's foot up
  const file = cloth.mesh.geometry.getAttribute("position");
  const colour = cloth.mesh.geometry.getAttribute("color");
  const count = file.count;
  const root = new Int32Array(count);
  for (let i = 0; i < count; i++) root[i] = i;
  const find = (a: number): number => { while (root[a] !== a) { root[a] = root[root[a]!]!; a = root[a]!; } return a; };
  const join = (a: number, b: number): void => { a = find(a); b = find(b); if (a !== b) root[b] = a; };
  const placed = new Map<string, number>();
  for (let i = 0; i < count; i++) {
    const key = `${Math.round(file.getX(i) * 20000)},${Math.round(file.getY(i) * 20000)},${Math.round(file.getZ(i) * 20000)}`;
    const was = placed.get(key);
    if (was === undefined) placed.set(key, i); else join(was, i);
  }
  for (let f = 0; f < cloth.corners.length; f += 3) { join(cloth.corners[f]!, cloth.corners[f + 1]!); join(cloth.corners[f]!, cloth.corners[f + 2]!); }
  const cream = (i: number): boolean => tier === "film" || !colour || (colour.getX(i) > 0.55 && colour.getY(i) > 0.4);
  const boxes = new Map<number, { points: number; creamPoints: number; y0: number; y1: number; x0: number; x1: number }>();
  for (let i = 0; i < count; i++) {
    const r = find(i);
    let box = boxes.get(r);
    if (!box) { box = { points: 0, creamPoints: 0, y0: Infinity, y1: -Infinity, x0: Infinity, x1: -Infinity }; boxes.set(r, box); }
    box.points++; if (cream(i)) box.creamPoints++;
    box.y0 = Math.min(box.y0, file.getY(i)); box.y1 = Math.max(box.y1, file.getY(i)); box.x0 = Math.min(box.x0, file.getX(i)); box.x1 = Math.max(box.x1, file.getX(i));
  }
  const wingRoots = new Set<number>();
  const told: string[] = [];
  for (const [r, box] of boxes) {
    if (box.creamPoints * 2 < box.points) continue;
    if (box.y0 < 0.92 || box.y0 > 0.96 || box.y1 < 1.05 || box.x1 - box.x0 >= 0.2) continue;
    wingRoots.add(r);
    told.push(`${box.points} points, x ${box.x0.toFixed(3)} to ${box.x1.toFixed(3)}, y ${box.y0.toFixed(3)} to ${box.y1.toFixed(3)}`);
  }
  const wing = new Uint8Array(count);
  for (let i = 0; i < count; i++) if (wingRoots.has(find(i))) wing[i] = 1;
  // the shirt's cloth that is no wing (B4614's pale bar): film the shirt's mesh, rough the body mesh's cream points
  const pale = new Uint8Array(count);
  for (let i = 0; i < count; i++) if (wing[i] === 0 && cream(i)) pale[i] = 1;

  // the head's height by its file's drawn box (with its morphs, as the page's box has it)
  const hp = head.mesh.geometry.getAttribute("position");
  head.mesh.geometry.computeBoundingBox();
  const hb = head.mesh.geometry.boundingBox!;
  const headHigh = new Float32Array(hp.count);
  for (let i = 0; i < hp.count; i++) headHigh[i] = (hp.getY(i) - hb.min.y) / (hb.max.y - hb.min.y);
  return { drawn, head, cloth, wing, pale, headHigh, islands: `${wingRoots.size} islands (${told.join("; ")})`, dispose: () => man.dispose() };
}

/** Draws triangles of room points into a depth picture; `put` is called for each px a triangle wins. */
function raster(cam: THREE.PerspectiveCamera, W: number, H: number, d: Drawn, keep: (a: number) => boolean, depth: Float32Array, put: (at: number, a: number, b: number, c: number, wa: number, wb: number, wc: number) => void): void {
  const n = d.room.length / 3;
  const sx = new Float32Array(n), sy = new Float32Array(n), sz = new Float32Array(n);
  const v = new THREE.Vector3(), e = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    v.set(d.room[i * 3]!, d.room[i * 3 + 1]!, d.room[i * 3 + 2]!);
    const behind = e.copy(v).applyMatrix4(cam.matrixWorldInverse).z > -cam.near;
    v.project(cam);
    sx[i] = (v.x * 0.5 + 0.5) * W; sy[i] = (1 - (v.y * 0.5 + 0.5)) * H; sz[i] = behind ? NaN : v.z;
  }
  for (let f = 0; f < d.corners.length; f += 3) {
    const a = d.corners[f]!, b = d.corners[f + 1]!, c = d.corners[f + 2]!;
    if (!keep(a)) continue;
    const az = sz[a]!, bz = sz[b]!, cz = sz[c]!;
    if (Number.isNaN(az) || Number.isNaN(bz) || Number.isNaN(cz)) continue;
    const ax = sx[a]!, ay = sy[a]!, bx = sx[b]!, by = sy[b]!, cx = sx[c]!, cy = sy[c]!;
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (area === 0) continue;
    const front = area < 0 !== d.flipped;
    if (d.side === THREE.FrontSide && !front) continue;
    if (d.side === THREE.BackSide && front) continue;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) {
      const py = y + 0.5;
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5;
        const wa = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area;
        const wb = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area;
        const wc = 1 - wa - wb;
        if (wa < 0 || wb < 0 || wc < 0) continue;
        const z = wa * az + wb * bz + wc * cz;
        const at = y * W + x;
        if (z < depth[at]!) { depth[at] = z; put(at, a, b, c, wa, wb, wc); }
      }
    }
  }
}

interface Read { eye: string; wingPx: number; widthPx: number; overFacePx: number; count: number; runLeft: number; runRight: number }

function read(man: Man, view: View): Read {
  const W = view.w, H = view.h;
  const cam = new THREE.PerspectiveCamera(view.fov, W / H, 0.05, 30);
  cam.position.set(...view.eye);
  cam.lookAt(...view.aim);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  // without the wings: 2 the head (with its file height), 3 anything else
  const depth = new Float32Array(W * H).fill(Infinity), bare = new Uint8Array(W * H), high = new Float32Array(W * H);
  for (const d of man.drawn) {
    const isHead = d === man.head, isCloth = d === man.cloth;
    raster(cam, W, H, d, (a) => !isCloth || man.wing[a] === 0, depth, (at, a, b, c, wa, wb, wc) => {
      bare[at] = isHead ? 2 : 3;
      high[at] = isHead ? wa * man.headHigh[a]! + wb * man.headHigh[b]! + wc * man.headHigh[c]! : 0;
    });
  }
  // then the wings over that: 1 where a wing is the nearest thing
  const seen = Uint8Array.from(bare);
  raster(cam, W, H, man.cloth, (a) => man.wing[a] === 1, depth, (at) => { seen[at] = 1; });
  let wingPx = 0, overFacePx = 0, left = W, right = -1;
  const top = new Int32Array(W).fill(-1);
  for (let y = H - 1; y >= 0; y--) for (let x = 0; x < W; x++) {
    const at = y * W + x;
    if (seen[at] !== 1) continue;
    wingPx++; top[x] = y; left = Math.min(left, x); right = Math.max(right, x);
    if (bare[at] === 2 && high[at]! >= FACE_FROM) overFacePx++;
  }
  const widthPx = right >= left ? right - left + 1 : 0;
  const near = RUN_NEAR_W * widthPx + 1, reach = Math.ceil(near), middle = (left + right) / 2;
  const run = (from: number, to: number): number => {
    let hi = Infinity, lo = -Infinity;
    for (let x = from; x <= to; x++) {
      const y = top[x]!;
      if (y < 0) continue;
      let beside = false;
      for (let dy = -reach; dy <= reach && !beside; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= H) continue;
        for (let dx = -reach; dx <= reach; dx++) {
          const xx = x + dx;
          if (xx < 0 || xx >= W || dx * dx + dy * dy > near * near) continue;
          if (seen[yy * W + xx] === 2) { beside = true; break; }
        }
      }
      if (!beside) continue;
      hi = Math.min(hi, y); lo = Math.max(lo, y);
    }
    return widthPx > 0 && lo >= hi ? (lo - hi + 1) / widthPx : 0;
  };
  return { eye: view.name, wingPx, widthPx, overFacePx, count: overFacePx / Math.max(1, wingPx), runLeft: widthPx > 0 ? run(left, Math.ceil(middle) - 1) : 0, runRight: widthPx > 0 ? run(Math.ceil(middle), right) : 0 };
}

interface Bars { eye: string; w2: number; jaw: number; runLeft: number; runRight: number; widthLeft: number; widthRight: number; gapPx: number; stepPx: number; stepAt: string; palePx: number }

/** B4614's bars by parts: 1 a wing, 2 the head, 4 the shirt's cloth that is no wing, 3 anything else, 0 nothing. */
function readBars(man: Man, view: View): Bars {
  const W = view.w, H = view.h;
  const cam = new THREE.PerspectiveCamera(view.fov, W / H, 0.05, 30);
  cam.position.set(...view.eye);
  cam.lookAt(...view.aim);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  const depth = new Float32Array(W * H).fill(Infinity), kind = new Uint8Array(W * H), high = new Float32Array(W * H);
  for (const d of man.drawn) {
    const isHead = d === man.head, isCloth = d === man.cloth;
    raster(cam, W, H, d, () => true, depth, (at, a, b, c, wa, wb, wc) => {
      kind[at] = isHead ? 2 : !isCloth ? 3 : man.wing[a] === 1 ? 1 : man.pale[a] === 1 && man.pale[b] === 1 && man.pale[c] === 1 ? 4 : 3;
      high[at] = isHead ? wa * man.headHigh[a]! + wb * man.headHigh[b]! + wc * man.headHigh[c]! : 0;
    });
  }
  const none: Bars = { eye: view.name, w2: 0, jaw: -1, runLeft: 0, runRight: 0, widthLeft: 0, widthRight: 0, gapPx: 0, stepPx: 0, stepAt: "", palePx: 0 };
  // W2 and the head's middle column
  let w2 = 0, mid = 0;
  for (let y = 0; y < H && w2 === 0; y++) {
    let l = -1, r = -1;
    for (let x = 0; x < W; x++) if (kind[y * W + x] === 2) { if (l < 0) l = x; r = x; }
    if (l < 0) continue;
    const m = (l + r) >> 1;
    if (kind[y * W + m] !== 2 || high[y * W + m]! > NOSE_ROW_HIGH) continue;
    w2 = r - l + 1; mid = (l + r) / 2;
  }
  if (w2 === 0) return none;
  const knot = KNOT_HALF_W * w2;
  let jaw = -1;
  for (let y = H - 1; y >= 0 && jaw < 0; y--) for (let x = Math.ceil(mid - knot); x <= mid + knot; x++) if (kind[y * W + x] === 2) { jaw = y; break; }
  if (jaw < 0) return none;
  const isLeft = (x: number): boolean => x < mid;
  // the wings' top on each side, the run and the width half way up
  const top = [H, H], tipX = [-1, -1];
  for (let y = 0; y <= jaw; y++) for (let x = 0; x < W; x++) {
    if (kind[y * W + x] !== 1) continue;
    const s = isLeft(x) ? 0 : 1;
    if (y < top[s]!) { top[s] = y; tipX[s] = x; }
  }
  const run = (s: number): number => (top[s]! <= jaw ? (jaw - top[s]!) / w2 : 0);
  const width = (s: number): number => {
    if (top[s]! > jaw) return 0;
    const y = Math.round((top[s]! + jaw) / 2);
    let n = 0;
    for (let x = 0; x < W; x++) if (kind[y * W + x] === 1 && isLeft(x) === (s === 0)) n++;
    return n / w2;
  };
  // the gap: short runs on a px row between the head and a wing
  let gapPx = 0;
  for (let y = Math.min(top[0]!, top[1]!); y <= jaw; y++) {
    let x = 1;
    while (x < W - 1) {
      const k = kind[y * W + x]!;
      if (k === 1 || k === 2) { x++; continue; }
      let e = x;
      while (e < W - 1 && kind[y * W + e + 1] !== 1 && kind[y * W + e + 1] !== 2) e++;
      const a = kind[y * W + x - 1]!, b = e + 1 < W ? kind[y * W + e + 1]! : 0;
      if (e - x + 1 <= NEAR_PX && ((a === 1 && b === 2) || (a === 2 && b === 1))) for (let q = x; q <= e; q++) if (Math.abs(q + 0.5 - mid) > knot) gapPx++;
      x = e + 1;
    }
  }
  // the steps of the edge against the face (x1's rule S)
  let stepPx = 0, stepAt = "";
  for (const s of [0, 1]) {
    if (tipX[s]! < 0) continue;
    const dir = s === 0 ? 1 : -1, tops: number[] = [], cols: number[] = [];
    for (let x = tipX[s]!; Math.abs(x + 0.5 - mid) > STEP_KNOT_W * w2 && x >= 0 && x < W; x += dir) {
      let t = -1;
      for (let y = 0; y <= Math.min(H - 1, jaw + 12); y++) if (kind[y * W + x] === 1) { t = y; break; }
      if (t < 0) break;
      tops.push(t); cols.push(x);
    }
    const jumps = tops.slice(1).map((t, i) => t - tops[i]!);
    for (let i = 3; i < jumps.length; i++) {
      const near = [...jumps.slice(Math.max(0, i - 5), i), ...jumps.slice(i + 1, i + 6)].sort((p, q) => p - q);
      if (near.length < 4) continue;
      const median = (near[(near.length - 1) >> 1]! + near[near.length >> 1]!) / 2;
      const off = Math.abs(jumps[i]! - median);
      if (off >= 2 && off > stepPx) { stepPx = off; stepAt = `(${cols[i]}, ${tops[i]}) ${jumps[i]! > 0 ? "+" : ""}${jumps[i]} against ${median}`; }
    }
  }
  // the pale cloth that is no wing, beside the head
  let palePx = 0;
  for (let y = 0; y <= jaw; y++) for (let x = 0; x < W; x++) {
    if (kind[y * W + x] !== 4 || Math.abs(x + 0.5 - mid) <= knot) continue;
    let beside = false;
    for (let dy = -NEAR_PX; dy <= NEAR_PX && !beside; dy++) for (let dx = -NEAR_PX; dx <= NEAR_PX; dx++) {
      const xx = x + dx, yy = y + dy;
      if (dx * dx + dy * dy > NEAR_PX * NEAR_PX || xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
      if (kind[yy * W + xx] === 2) { beside = true; break; }
    }
    if (beside) palePx++;
  }
  return { eye: view.name, w2, jaw, runLeft: run(0), runRight: run(1), widthLeft: width(0), widthRight: width(1), gapPx, stepPx, stepAt, palePx };
}

describe("Sal's collar wings from 13 eyes (B4210 (2), B4246)", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: from each eye the wings' top edge runs up beside the head (0.30 W left, 0.24 W right) with at most 0.02 of their px over the face`, async () => {
      await readTheList();
      const man = await build(tier);
      try {
        const reads = VIEWS.map((view) => read(man, view));
        console.log(`${tier}: wings ${man.islands}\n` + reads.map((r) => `   ${r.eye.padEnd(12)} count ${String(r.overFacePx).padStart(5)} of ${String(r.wingPx).padStart(6)} = ${r.count.toFixed(4)}; run ${r.runLeft.toFixed(3)} W left, ${r.runRight.toFixed(3)} W right; W ${r.widthPx} px`).join("\n"));
        for (const r of reads) expect(r.wingPx, `${tier} ${r.eye}: wing px seen`).toBeGreaterThan(0);
        const short = reads.filter((r) => r.runLeft < RUN_LEFT_AT_LEAST || r.runRight < RUN_RIGHT_AT_LEAST).map((r) => `${r.eye} ${r.runLeft.toFixed(3)}, ${r.runRight.toFixed(3)}`);
        const over = reads.filter((r) => r.count > COUNT_AT_MOST).map((r) => `${r.eye} ${r.count.toFixed(4)}`);
        expect.soft(short, `${tier}: eyes whose run is under ${RUN_LEFT_AT_LEAST} W left or ${RUN_RIGHT_AT_LEAST} W right`).toEqual([]);
        expect.soft(over, `${tier}: eyes whose count is over ${COUNT_AT_MOST}`).toEqual([]);
      } finally {
        man.dispose();
      }
    }, 120_000);
  }
});

describe("Sal's collar wings against the readers' bars of sheet m354 (B4614)", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: from each eye the wings run 0.53 W left and 0.46 W right over the jaw line, stand 0.177 to 0.21 W broad half way up, with no gap to the head, no step over 5 px in the edge against the face and no pale cloth beside the head`, async () => {
      await readTheList();
      const man = await build(tier);
      try {
        const reads = VIEWS.map((view) => readBars(man, view));
        console.log(`${tier}: B4614's bars\n` + reads.map((r) => `   ${r.eye.padEnd(12)} W2 ${r.w2} px, jaw row ${r.jaw}; run ${r.runLeft.toFixed(3)}, ${r.runRight.toFixed(3)}; width ${r.widthLeft.toFixed(3)}, ${r.widthRight.toFixed(3)}; gap ${r.gapPx} px; step ${r.stepPx} px${r.stepAt ? " at " + r.stepAt : ""}; pale ${r.palePx} px`).join("\n"));
        for (const r of reads) expect(r.w2, `${tier} ${r.eye}: the head's breadth`).toBeGreaterThan(0);
        const fmt = (r: Bars, a: number, b: number): string => `${r.eye} ${a.toFixed(3)}, ${b.toFixed(3)}`;
        expect.soft(reads.filter((r) => r.runLeft < RUN2_LEFT_AT_LEAST || r.runRight < RUN2_RIGHT_AT_LEAST).map((r) => fmt(r, r.runLeft, r.runRight)), `${tier}: eyes whose run over the jaw line is under ${RUN2_LEFT_AT_LEAST} W left or ${RUN2_RIGHT_AT_LEAST} W right`).toEqual([]);
        expect.soft(reads.filter((r) => r.widthLeft < WIDTH_AT_LEAST || r.widthRight < WIDTH_AT_LEAST || r.widthLeft > WIDTH_AT_MOST || r.widthRight > WIDTH_AT_MOST).map((r) => fmt(r, r.widthLeft, r.widthRight)), `${tier}: eyes whose wing is under ${WIDTH_AT_LEAST} W or over ${WIDTH_AT_MOST} W broad half way up`).toEqual([]);
        expect.soft(reads.filter((r) => r.gapPx > GAP_PX_AT_MOST).map((r) => `${r.eye} ${r.gapPx} px`), `${tier}: eyes with gap px between the head and a wing`).toEqual([]);
        expect.soft(reads.filter((r) => r.stepPx > Math.min(STEP_PX_AT_MOST, STEP_W_AT_MOST * r.w2)).map((r) => `${r.eye} ${r.stepPx} px at ${r.stepAt}`), `${tier}: eyes with a step over ${STEP_PX_AT_MOST} px or ${STEP_W_AT_MOST} W in the edge against the face`).toEqual([]);
        expect.soft(reads.filter((r) => r.palePx > PALE_PX_AT_MOST).map((r) => `${r.eye} ${r.palePx} px`), `${tier}: eyes with pale cloth that is no wing beside the head`).toEqual([]);
      } finally {
        man.dispose();
      }
    }, 120_000);
  }
});
