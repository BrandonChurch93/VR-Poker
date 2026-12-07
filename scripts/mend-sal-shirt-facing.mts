// B2344 (1)(4), B2373 (1)(2)(3): THE SHIRT'S FACING BESIDE SAL'S NECK, made in the two committed body files.
//
// What the files had: a flat sheet of shirt (film sal_shirt, 636 triangles of one island at y 1.063 to 1.092; rough
// sal_body, 29 shirt-coloured triangles in two mirrored pieces) lying loose between the collar's band and the
// coat: joined to nothing, ending short of the vest's rim in front, so the eye met it as a cream piece standing
// free of the collar and met the neck under it (tests/scene.sal.shirt-under.test.ts).
//
// What this script does, on sal-body.film.glb and sal-body.rough.glb where builtPaths finds them (FACES_BODY_DIR,
// else out/work/sal, else public/assets/men), shirt triangles only:
//   1. takes that sheet out (the band stays);
//   2. lays a new one on each side: it begins ON the band's own points (the same places, so the mesh is joined
//      there), runs out level under the coat's shoulder beside and behind the neck as the old sheet did, and in
//      front comes down under the vest's rim, below everything the jaw sweeps at his cards and in the laugh, to
//      the vest's wall (each tier's own vest and coat, by rays from the neck's axis);
//   3. binds it to the chest alone and marks its points and triangles in the mesh's extras (`shirtFacing`), so
//      scripts/add-sal-collar-yield.mts leaves it standing when collar and vest give way.
// The yields' shapes (collarYield, vestYieldL, vestYieldR) name points by number, so they are taken off here and
// laid again by `npx tsx scripts/add-sal-collar-yield.mts`, then `npm run sal:roughcloth`. That is the order.
//
// A second run finds the mark and writes nothing: the bytes of the first run stand (B2344 (1)).
// A file that carries an OLDER facing (the mark's `v` under VERSION) has that facing taken out by its mark and
// this one laid in its place; the bytes are those of a first run on the unmended file (MEASURED, B2461 (4)).
//
// VERSION 2 (B2461 (4)): the sheet goes from its front height to its side height between 30 and 40 degrees, not
// 38 and 48. With 38/48 the foot of the film head's neck stood 1 to 15 mm before the sheet at 38 to 42 degrees, so
// at rest the eye met 73 px of the sheet between neck and coat CUT OFF from the collar by a line of neck one px
// wide; with 30/40 the sheet covers that foot and the same cream runs on from the leaf's edge beside the neck to
// the coat. An earlier ramp (28/36) puts the sheet 5 mm before the leaf's own fold at 33 degrees: not taken.
// The jaw at 30 degrees of pitch goes 6 mm INTO a sheet that stands at 30/40 (tests/scene.sal.pitch30-clearance:
// look-at-his-cards.1 step 12, MEASURED), so the sheet gives way with the collar: the mark carries, point by
// point, a share (underShare) of the way from where the sheet stands to where version 1 had it (`under`, in
// micrometres), and scripts/add-sal-collar-yield.mts writes that way into the shape collarYield. At rest and with
// the head turned the shape is at 0 and the sheet stands at 30/40; under the jaw it has gone that share down.
// The shade's rule and its three numbers are version 1's: a point's shade goes with its own height (the side
// height carries shadeSide), so between 30 and 48 degrees a point that now stands higher is shaded as the side is
// (up to 25 percent under version 1 at the same angle). With version 1's shade kept at those angles on the higher
// sheet, the rough page's row of bright px by the jaw reads left 143, right 70 against bars of 60 and 50 at rest
// (tests/scene.sal.collar.browser.test.ts, MEASURED); with the shade going by the height it reads 47 and 10.
// pipeline/blender/sal/build_body.py is not changed and does not make this sheet (B2344 (2)).
import fs from "node:fs";
import path from "node:path";
import { builtPaths } from "../src/scenes/sal/built/testing";

type Tier = "film" | "rough";
const MARK = "shirtFacing";
/** The collar's band, told from the rest of the shirt: wholly inside this ring about the neck's axis, and reaching behind it. */
const BAND = { rhoMax: 0.17, yMin: 1.035, yMax: 1.105, behindZ: -0.1 };
const VERSION = 2;

/** The numbers of the sheet (metres and degrees, in the body file's frame: +x his left, y up, +z his front). */
const DEFAULTS = {
  /** The neck's axis, about which the sheet is laid out: x 0, this z. Angles from his front (0) round his side (90). */
  axisZ: -0.025,
  /** Where the sheet begins in front and ends behind, and how far apart its spokes stand. */
  frontDeg: 24, backDeg: 150, stepDegFilm: 4, stepDegRough: 7,
  /** Beside and behind the neck: level, as the old sheet lay. */
  sideY: 1.085, sideOuterY: 1.08, sideReach: 0.235,
  /** In front: under the jaw's lowest sweep (1.010 at 25 degrees, MEASURED) and under the vest's rim. */
  frontY: 1.03, frontOuterY: 0.995, frontReach: 0.3,
  /** Film: up to the first angle the sheet begins at the band's foot (under the collar's leaf), from the second at its top row. */
  footFromDeg: 40, footToDeg: 50,
  /** Between these angles the sheet goes from its front height to its side height. */
  rampFromDeg: 30, rampToDeg: 40,
  /** Under the jaw the sheet goes toward where it lies with these angles: version 1's. */
  underRampFromDeg: 38, underRampToDeg: 48,
  /** How much of the way to that place a point goes with collarYield at 1. MEASURED: at 1 an edge of the sheet is
   *  3.22 times its length at rest (tests/scene.sal.collar-yield-edges, bar 1.5), at 0.4 1.61, at 0.3 1.41; at 0.3
   *  the jaw stands 1.81 mm off the sheet in the laugh and 3.81 mm at his cards (pitch30-clearance, film). */
  underShare: 0.3,
  /** How far out from the band the sheet reaches its height (the shoulder of the profile). */
  shoulder: 0.02,
  /** Kept clear of the coat's inner wall and of the vest's. */
  coatClear: 0.012, vestClear: 0.006,
  /** A spoke shorter than this is not laid (behind the neck the coat's wall comes in to the band). */
  minSpoke: 0.012,
  /** Rows between band and edge (film, rough). */
  rowsFilm: 5, rowsRough: 3,
  /** The shade baked into the corners' colour: 1 at the band, this at the edge under the coat. */
  shadeEdge: 0.6,
  /** The same shade once more at the side and behind, where the sheet lies under the coat's collar and the jaw: 1 in front, this at the side. */
  shadeSide: 0.75,
  /** No corner is darker than this share of the band's colour (the rough file tells its cloth by colour). */
  shadeFloor: 0.5,
};
type Params = typeof DEFAULTS;
const PARAMS: Params = { ...DEFAULTS, ...(process.env.SAL_FACING ? (JSON.parse(process.env.SAL_FACING) as Partial<Params>) : {}) };

// ---------------------------------------------------------------------------------------------------------------
// The file

interface Glb { json: any; bin: Buffer }
function readGlb(buf: Buffer): Glb {
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error("Not a GLB");
  let off = 12;
  let json: any = null;
  let bin: Buffer = Buffer.alloc(0);
  while (off < buf.length) {
    const len = buf.readUInt32LE(off);
    const type = buf.readUInt32LE(off + 4);
    const chunk = buf.subarray(off + 8, off + 8 + len);
    if (type === 0x4e4f534a) json = JSON.parse(chunk.toString("utf8"));
    else if (type === 0x004e4942) bin = Buffer.from(chunk);
    off += 8 + len;
  }
  return { json, bin };
}
function writeGlb(json: any, bin: Buffer): Buffer {
  const jsonRaw = Buffer.from(JSON.stringify(json), "utf8");
  const jsonChunk = Buffer.concat([jsonRaw, Buffer.alloc((4 - (jsonRaw.length % 4)) % 4, 0x20)]);
  const binChunk = Buffer.concat([bin, Buffer.alloc((4 - (bin.length % 4)) % 4, 0x00)]);
  const total = 12 + 8 + jsonChunk.length + 8 + binChunk.length;
  const out = Buffer.alloc(total);
  out.writeUInt32LE(0x46546c67, 0);
  out.writeUInt32LE(2, 4);
  out.writeUInt32LE(total, 8);
  out.writeUInt32LE(jsonChunk.length, 12);
  out.writeUInt32LE(0x4e4f534a, 16);
  jsonChunk.copy(out, 20);
  const off = 20 + jsonChunk.length;
  out.writeUInt32LE(binChunk.length, off);
  out.writeUInt32LE(0x004e4942, off + 4);
  binChunk.copy(out, off + 8);
  return out;
}

const COMPONENTS: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const BYTES: Record<number, number> = { 5121: 1, 5123: 2, 5125: 4, 5126: 4 };
/** One accessor's numbers, as doubles (a float is read and written back bit for bit through Math.fround). */
function readAccessor(glb: Glb, index: number): { data: Float64Array; size: number; componentType: number } {
  const acc = glb.json.accessors[index];
  const size = COMPONENTS[acc.type]!;
  const bytes = BYTES[acc.componentType];
  if (!size || !bytes || acc.sparse || typeof acc.bufferView !== "number") throw new Error(`accessor ${index}: a kind this script does not read`);
  const view = glb.json.bufferViews[acc.bufferView];
  if (view.byteStride && view.byteStride !== size * bytes) throw new Error(`accessor ${index}: its view is interleaved`);
  const at = (view.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  const data = new Float64Array(acc.count * size);
  for (let i = 0; i < data.length; i++) {
    const o = at + i * bytes;
    data[i] = acc.componentType === 5126 ? glb.bin.readFloatLE(o) : acc.componentType === 5125 ? glb.bin.readUInt32LE(o) : acc.componentType === 5123 ? glb.bin.readUInt16LE(o) : glb.bin.readUInt8(o);
  }
  return { data, size, componentType: acc.componentType };
}
function packAccessor(data: ArrayLike<number>, componentType: number): Buffer {
  const bytes = BYTES[componentType]!;
  const out = Buffer.alloc(data.length * bytes);
  for (let i = 0; i < data.length; i++) {
    const v = data[i]!;
    if (componentType === 5126) out.writeFloatLE(v, i * 4);
    else if (componentType === 5125) out.writeUInt32LE(v, i * 4);
    else if (componentType === 5123) out.writeUInt16LE(v, i * 2);
    else out.writeUInt8(v, i);
  }
  return out;
}

/** Takes a shape off every mesh that carries it; gives back the accessors its targets named. */
function stripShape(json: any, shape: string): number[] {
  const stale: number[] = [];
  for (const mesh of json.meshes ?? []) {
    const names: string[] | undefined = mesh.extras?.targetNames;
    if (!names) continue;
    const idx = names.indexOf(shape);
    if (idx < 0) continue;
    names.splice(idx, 1);
    if (mesh.weights && idx < mesh.weights.length) mesh.weights.splice(idx, 1);
    for (const prim of mesh.primitives ?? []) {
      if (prim.targets && idx < prim.targets.length) {
        const [gone] = prim.targets.splice(idx, 1);
        for (const a of Object.values(gone ?? {})) if (typeof a === "number") stale.push(a);
      }
      if (prim.targets && prim.targets.length === 0) delete prim.targets;
    }
    if (names.length === 0) {
      delete mesh.extras.targetNames;
      if (Object.keys(mesh.extras).length === 0) delete mesh.extras;
      if (mesh.weights && mesh.weights.length === 0) delete mesh.weights;
    }
  }
  return stale;
}
/** The shapes' accessors and views leave the lists' ends (scripts/add-sal-collar-yield.mts writes them last). */
function dropStaleTail(json: any, stale: number[]): void {
  const named = new Set<number>();
  for (const mesh of json.meshes ?? []) for (const prim of mesh.primitives ?? []) {
    for (const a of Object.values(prim.attributes ?? {})) named.add(a as number);
    if (typeof prim.indices === "number") named.add(prim.indices);
    for (const t of prim.targets ?? []) for (const a of Object.values(t)) named.add(a as number);
  }
  for (const skin of json.skins ?? []) if (typeof skin.inverseBindMatrices === "number") named.add(skin.inverseBindMatrices);
  for (const anim of json.animations ?? []) for (const smp of anim.samplers ?? []) { named.add(smp.input); named.add(smp.output); }
  const staleSet = new Set(stale.filter((a) => !named.has(a)));
  const staleViews = new Set<number>();
  while (json.accessors.length > 0 && staleSet.has(json.accessors.length - 1)) {
    const acc = json.accessors.pop();
    if (typeof acc.bufferView === "number") staleViews.add(acc.bufferView);
    if (acc.sparse) { staleViews.add(acc.sparse.indices.bufferView); staleViews.add(acc.sparse.values.bufferView); }
  }
  const used = new Set<number>();
  for (const acc of json.accessors) {
    if (typeof acc.bufferView === "number") used.add(acc.bufferView);
    if (acc.sparse) { used.add(acc.sparse.indices.bufferView); used.add(acc.sparse.values.bufferView); }
  }
  for (const img of json.images ?? []) if (typeof img.bufferView === "number") used.add(img.bufferView);
  while (json.bufferViews.length > 0 && staleViews.has(json.bufferViews.length - 1) && !used.has(json.bufferViews.length - 1)) json.bufferViews.pop();
}

// ---------------------------------------------------------------------------------------------------------------
// The mesh

/** The rough body's shirt, by the colour its build painted on the corners (tests/scene.sal.seen.ts, roughKind). */
const shirtColoured = (r: number, g: number, b: number): boolean => r > 0.35 && g > 0.25 && r - b >= 0.15 && r >= g && g >= b && b < 0.5;
const vestColoured = (r: number, _g: number, b: number): boolean => r < 0.2 && b > r && b > 0.1;

/** Triangles joined through points that stand in one place (to 0.01 mm); gives each triangle its piece. */
function pieces(pos: Float64Array, tris: readonly number[], idx: Float64Array): Map<number, number[]> {
  const parent = new Map<string, string>();
  const find = (a: string): string => { let r = a; while (parent.get(r) !== r) r = parent.get(r)!; let c = a; while (parent.get(c) !== r) { const n = parent.get(c)!; parent.set(c, r); c = n; } return r; };
  const key = (i: number): string => `${Math.round(pos[i * 3]! * 1e5)},${Math.round(pos[i * 3 + 1]! * 1e5)},${Math.round(pos[i * 3 + 2]! * 1e5)}`;
  for (const t of tris) {
    const k = [key(idx[t * 3]!), key(idx[t * 3 + 1]!), key(idx[t * 3 + 2]!)];
    for (const q of k) if (!parent.has(q)) parent.set(q, q);
    parent.set(find(k[1]!), find(k[0]!));
    parent.set(find(k[2]!), find(k[0]!));
  }
  const rootId = new Map<string, number>();
  const out = new Map<number, number[]>();
  for (const t of tris) {
    const r = find(key(idx[t * 3]!));
    let id = rootId.get(r);
    if (id === undefined) { id = rootId.size; rootId.set(r, id); out.set(id, []); }
    out.get(id)!.push(t);
  }
  return out;
}
const boundsOf = (pos: Float64Array, idx: Float64Array, tris: readonly number[]): { min: number[]; max: number[] } => {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const t of tris) for (let k = 0; k < 3; k++) for (let a = 0; a < 3; a++) {
    const v = pos[idx[t * 3 + k]! * 3 + a]!;
    if (v < min[a]!) min[a] = v;
    if (v > max[a]!) max[a] = v;
  }
  return { min, max };
};

/** The nearest meeting of a ray with a list of triangles, further out than `from`; Infinity when none. */
function firstHit(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, tri: Float64Array, from: number): number {
  let best = Infinity;
  for (let t = 0; t < tri.length; t += 9) {
    const ax = tri[t]!, ay = tri[t + 1]!, az = tri[t + 2]!;
    const e1x = tri[t + 3]! - ax, e1y = tri[t + 4]! - ay, e1z = tri[t + 5]! - az;
    const e2x = tri[t + 6]! - ax, e2y = tri[t + 7]! - ay, e2z = tri[t + 8]! - az;
    const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    if (Math.abs(det) < 1e-12) continue;
    const inv = 1 / det;
    const tx = ox - ax, ty = oy - ay, tz = oz - az;
    const u = (tx * px + ty * py + tz * pz) * inv;
    if (u < 0 || u > 1) continue;
    const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
    const v = (dx * qx + dy * qy + dz * qz) * inv;
    if (v < 0 || u + v > 1) continue;
    const s = (e2x * qx + e2y * qy + e2z * qz) * inv;
    if (s > from && s < best) best = s;
  }
  return best;
}
/** A mesh's triangles as nine numbers each, those `take` says yes to. */
function trianglesOf(glb: Glb, meshName: string, take?: (corners: number[], col: Float64Array | null) => boolean): Float64Array {
  const mesh = glb.json.meshes.find((m: any) => m.name === meshName);
  if (!mesh) throw new Error(`no mesh ${meshName}`);
  const prim = mesh.primitives[0];
  const pos = readAccessor(glb, prim.attributes.POSITION).data;
  const idx = readAccessor(glb, prim.indices).data;
  const col = typeof prim.attributes.COLOR_0 === "number" ? readAccessor(glb, prim.attributes.COLOR_0).data : null;
  const out: number[] = [];
  for (let t = 0; t < idx.length; t += 3) {
    const c = [idx[t]!, idx[t + 1]!, idx[t + 2]!];
    if (take && !take(c, col)) continue;
    for (const i of c) out.push(pos[i * 3]!, pos[i * 3 + 1]!, pos[i * 3 + 2]!);
  }
  return Float64Array.from(out);
}

const smooth01 = (t: number): number => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };
const f32 = Math.fround;

interface Sheet { pos: number[]; nor: number[]; col: number[]; tris: number[]; joined: number; spokes: number }

/**
 * One side's sheet. `band` are the band's points on that side (x already turned to +x), each with the corner it
 * came from; `side` is +1 for his left, -1 for his right (the points are turned back and the winding with them).
 */
function sheetOf(tier: Tier, p: Params, side: 1 | -1, band: { x: number; y: number; z: number }[], vest: Float64Array, coat: Float64Array, bandColour: [number, number, number]): Sheet {
  const rad = Math.PI / 180;
  const cyl = (x: number, z: number): { deg: number; rho: number } => ({ deg: Math.atan2(x, z - p.axisZ) / rad, rho: Math.hypot(x, z - p.axisZ) });
  const step = tier === "film" ? p.stepDegFilm : p.stepDegRough;
  const rows = tier === "film" ? p.rowsFilm : p.rowsRough;
  // the spokes: each begins on a point of the band's edge. Film: the band's top row (the highest of the band
  // within 3 degrees). Rough: the band beside the neck is a low ring (y 1.041 to 1.048), so the ring's outer row.
  const edge = band
    .map((b) => ({ ...cyl(b.x, b.z), y: b.y, x: b.x, z: b.z }))
    .filter((b) => b.deg >= p.frontDeg - step && b.deg <= p.backDeg + step && (tier === "film" || b.y <= 1.05));
  const measure = (b: { rho: number; y: number }): number => (tier === "film" ? b.y : b.rho);
  const onEdge = edge
    .filter((b) => { let top = -Infinity; for (const o of edge) if (Math.abs(o.deg - b.deg) <= 3 && measure(o) > top) top = measure(o); return measure(b) >= top - 0.002; })
    .sort((a, b) => a.deg - b.deg || b.y - a.y || b.rho - a.rho);
  const spokes: { deg: number; rho: number; y: number; x: number; z: number }[] = [];
  let last: number | null = null;
  for (const b of onEdge) {
    if (b.deg < p.frontDeg || b.deg > p.backDeg) continue;
    if (last !== null && b.deg < last + step) continue;
    last = b.deg;
    // Film, in front: the collar's leaf hangs outside the band from the band's top row down (to 50 degrees), so
    // there the sheet begins at the band's foot, under the leaf, and climbs the band's own column to its top row
    // behind the leaf's end.
    if (tier === "film") {
      const w = smooth01((b.deg - p.footFromDeg) / (p.footToDeg - p.footFromDeg));
      const column = edge.filter((o) => Math.abs(o.deg - b.deg) <= 2.5);
      let foot = Infinity;
      for (const o of column) if (o.y < foot) foot = o.y;
      const want = foot + (b.y - foot) * w;
      let pick = b, miss = Infinity;
      for (const o of column) {
        const d = Math.abs(o.y - want);
        if (d < miss - 1e-4 || (Math.abs(d - miss) <= 1e-4 && o.rho > pick.rho)) { pick = o; miss = d; }
      }
      spokes.push(pick);
    } else spokes.push(b);
  }
  // The columns of the sheet: one at every spoke; between two spokes that stand further apart than the step,
  // more of them, beginning on the straight line between the two band points (the band's own edge there); and in
  // front of the first spoke a fan of them that all begin on its point.
  type Col = { deg: number; rho: number; y: number; x: number; z: number };
  const cols: Col[] = [];
  if (spokes.length > 0) {
    const first = spokes[0]!;
    for (let d = p.frontDeg; d < first.deg - step / 2; d += step) cols.push({ ...first, deg: d });
  }
  spokes.forEach((s, i) => {
    cols.push(s);
    const next = spokes[i + 1];
    if (!next) return;
    const n = Math.ceil((next.deg - s.deg) / (step * 1.25)) - 1;
    for (let k = 1; k <= n; k++) {
      const t = k / (n + 1);
      const x = s.x + (next.x - s.x) * t, y = s.y + (next.y - s.y) * t, z = s.z + (next.z - s.z) * t;
      cols.push({ ...cyl(x, z), x, y, z });
    }
  });
  const grid: number[][][] = []; // [column][row] -> [x, y, z, shade]
  for (const s of cols) {
    const w = smooth01((s.deg - p.rampFromDeg) / (p.rampToDeg - p.rampFromDeg)); // 0 in front, 1 at the side
    const yIn = tier === "film" ? Math.min(s.y, p.frontY + (p.sideY - p.frontY) * w) : p.frontY + (p.sideY - p.frontY) * w;
    const yOut = p.frontOuterY + (p.sideOuterY - p.frontOuterY) * w;
    const dx = Math.sin(s.deg * rad), dz = Math.cos(s.deg * rad);
    const reach = p.frontReach + (p.sideReach - p.frontReach) * w;
    // the walls, read at the edge's own height: the coat's inner side and the vest's
    // (the vest's also 15 and 30 mm lower, so that a row level with the vest's rim does not reach out over it)
    const wall = (y: number): number => Math.min(
      firstHit(0, y, p.axisZ, side * dx, 0, dz, coat, 0.03) - p.coatClear,
      firstHit(0, y, p.axisZ, side * dx, 0, dz, vest, 0.03) - p.vestClear,
      firstHit(0, y - 0.015, p.axisZ, side * dx, 0, dz, vest, 0.03) - p.vestClear,
      firstHit(0, y - 0.03, p.axisZ, side * dx, 0, dz, vest, 0.03) - p.vestClear,
    );
    const out = Math.min(reach, wall(yOut));
    if (out - s.rho < p.minSpoke) continue;
    const knee = Math.min(s.rho + p.shoulder, s.rho + (out - s.rho) * 0.5);
    const line: number[][] = [];
    for (let r = 0; r <= rows; r++) {
      if (r === 0) { line.push([s.x, s.y, s.z, 1]); continue; }
      const t = (r - 1) / (rows - 1);
      const y = yIn + (yOut - yIn) * t;
      // no row stands outside the walls at its own height
      const rho = Math.max(s.rho + 0.002 * r, Math.min(knee + (out - knee) * t, wall(y)));
      const shade = Math.max(p.shadeFloor, (1 + (p.shadeEdge - 1) * smooth01((rho - s.rho) / (out - s.rho))) * (1 + (p.shadeSide - 1) * w));
      line.push([rho * dx, y, p.axisZ + rho * dz, shade]);
    }
    grid.push(line);
  }
  const sheet: Sheet = { pos: [], nor: [], col: [], tris: [], joined: spokes.length, spokes: grid.length };
  if (grid.length < 2) return sheet;
  // film: corners shared (a smooth sheet); rough: each triangle its own corners, as the rough body is built
  const at = (i: number, r: number): number[] => grid[i]![r]!;
  const put = (q: number[]): number => {
    sheet.pos.push(f32(side * q[0]!), f32(q[1]!), f32(q[2]!));
    sheet.col.push(f32(bandColour[0] * q[3]!), f32(bandColour[1] * q[3]!), f32(bandColour[2] * q[3]!));
    sheet.nor.push(0, 0, 0);
    return sheet.pos.length / 3 - 1;
  };
  const face = (a: number, b: number, c: number): void => { if (side === 1) sheet.tris.push(a, b, c); else sheet.tris.push(a, c, b); };
  const same = (a: number[], b: number[]): boolean => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  if (tier === "film") {
    const id: number[][] = grid.map((line, i) => line.map((q, r) => (r === 0 && i > 0 && same(q, at(i - 1, 0)) ? -1 : put(q))));
    for (let i = 1; i < grid.length; i++) if (id[i]![0] === -1) id[i]![0] = id[i - 1]![0]!;
    for (let i = 0; i + 1 < grid.length; i++) for (let r = 0; r < rows; r++) {
      // seen from above, his left: columns go round from front to back, rows go outward; the upper side is the front
      face(id[i]![r]!, id[i]![r + 1]!, id[i + 1]![r + 1]!);
      if (id[i]![r] !== id[i + 1]![r]) face(id[i]![r]!, id[i + 1]![r + 1]!, id[i + 1]![r]!);
    }
  } else {
    for (let i = 0; i + 1 < grid.length; i++) for (let r = 0; r < rows; r++) {
      face(put(at(i, r)), put(at(i, r + 1)), put(at(i + 1, r + 1)));
      if (!same(at(i, r), at(i + 1, r))) face(put(at(i, r)), put(at(i + 1, r + 1)), put(at(i + 1, r)));
    }
  }
  // normals: each corner the mean of its triangles' (film), or its triangle's own (rough)
  for (let t = 0; t < sheet.tris.length; t += 3) {
    const [a, b, c] = [sheet.tris[t]!, sheet.tris[t + 1]!, sheet.tris[t + 2]!];
    const ux = sheet.pos[b * 3]! - sheet.pos[a * 3]!, uy = sheet.pos[b * 3 + 1]! - sheet.pos[a * 3 + 1]!, uz = sheet.pos[b * 3 + 2]! - sheet.pos[a * 3 + 2]!;
    const vx = sheet.pos[c * 3]! - sheet.pos[a * 3]!, vy = sheet.pos[c * 3 + 1]! - sheet.pos[a * 3 + 1]!, vz = sheet.pos[c * 3 + 2]! - sheet.pos[a * 3 + 2]!;
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const i of [a, b, c]) { sheet.nor[i * 3] += nx; sheet.nor[i * 3 + 1] += ny; sheet.nor[i * 3 + 2] += nz; }
  }
  for (let i = 0; i < sheet.nor.length; i += 3) {
    const l = Math.hypot(sheet.nor[i]!, sheet.nor[i + 1]!, sheet.nor[i + 2]!) || 1;
    sheet.nor[i] = f32(sheet.nor[i]! / l); sheet.nor[i + 1] = f32(sheet.nor[i + 1]! / l); sheet.nor[i + 2] = f32(sheet.nor[i + 2]! / l);
  }
  return sheet;
}

function mend(tier: Tier, p: Params): void {
  const file = path.resolve(builtPaths(tier).body);
  const glb = readGlb(fs.readFileSync(file));
  const json = glb.json;
  const meshName = tier === "film" ? "sal_shirt" : "sal_body";
  const mesh = json.meshes.find((m: any) => m.name === meshName);
  if (!mesh) throw new Error(`${tier}: no mesh ${meshName}`);
  const old = mesh.extras?.[MARK] as { v: number; points: [number, number]; triangles: [number, number]; tookOut: { points: number; triangles: number } } | undefined;
  if (old && old.v >= VERSION) {
    console.log(`[${tier}] ${path.relative(process.cwd(), file)}: the facing is in the file (${JSON.stringify({ ...old, under: undefined })}); nothing written`);
    return;
  }
  const stale: number[] = [];
  for (const shape of ["collarYield", "vestYieldL", "vestYieldR", "vestYield"]) stale.push(...stripShape(json, shape));
  dropStaleTail(json, stale);
  const prim = mesh.primitives[0];
  if (mesh.primitives.length !== 1 || prim.targets) throw new Error(`${tier}: ${meshName} carries a shape this script does not know`);
  const A = prim.attributes;
  const names = ["POSITION", "NORMAL", "TEXCOORD_0", "COLOR_0", "JOINTS_0", "WEIGHTS_0"] as const;
  for (const n of Object.keys(A)) if (!(names as readonly string[]).includes(n)) throw new Error(`${tier}: ${meshName} has ${n}, which this script does not write`);
  const att = Object.fromEntries(names.map((n) => [n, readAccessor(glb, A[n])])) as Record<(typeof names)[number], ReturnType<typeof readAccessor>>;
  const index = readAccessor(glb, prim.indices);
  const pos = att.POSITION.data, col = att.COLOR_0.data, idx = index.data;
  const nPoints = pos.length / 3, nTris = idx.length / 3;

  // the shirt's triangles and their pieces
  // an older facing in the file: its triangles are the file's last, by its own mark; they go, and the pieces
  // below are told without them (the facing lies ON the band's points)
  const gone = new Set<number>();
  if (old) {
    const [t0, tn] = old.triangles, [p0, pn] = old.points;
    if (t0 + tn !== nTris || p0 + pn !== nPoints) throw new Error(`${tier}: the older facing's mark (${JSON.stringify(old)}) does not name the mesh's last points and triangles (${nPoints}, ${nTris})`);
    for (let t = t0; t < nTris; t++) {
      for (let k = 0; k < 3; k++) if (idx[t * 3 + k]! < p0) throw new Error(`${tier}: triangle ${t} of the older facing uses a point that is not its own`);
      gone.add(t);
    }
  }
  const shirtTris: number[] = [];
  for (let t = 0; t < nTris; t++) {
    if (gone.has(t)) continue;
    if (tier === "rough") {
      let r = 0, g = 0, b = 0;
      for (let k = 0; k < 3; k++) { const i = idx[t * 3 + k]!; r += col[i * 3]! / 3; g += col[i * 3 + 1]! / 3; b += col[i * 3 + 2]! / 3; }
      if (!shirtColoured(r, g, b)) continue;
    }
    shirtTris.push(t);
  }
  const parts = pieces(pos, shirtTris, idx);
  // 1. the loose sheet
  const goneParts: number[] = [];
  for (const tris of old ? [] : parts.values()) {
    const b = boundsOf(pos, idx, tris);
    const loose = tier === "film"
      ? b.min[1]! >= 1.06 && b.max[1]! <= 1.095 && b.max[0]! > 0.2 && b.min[0]! < -0.2
      : b.min[1]! >= 1.06 && b.max[1]! <= 1.08 && Math.min(Math.abs(b.min[0]!), Math.abs(b.max[0]!)) >= 0.09 && Math.max(Math.abs(b.min[0]!), Math.abs(b.max[0]!)) <= 0.21 && b.min[2]! >= 0.07 && b.max[2]! <= 0.12;
    if (!loose) continue;
    goneParts.push(tris.length);
    for (const t of tris) gone.add(t);
  }
  goneParts.sort((a, b) => b - a);
  const expected = tier === "film" ? [636] : [16, 13];
  if (!old && JSON.stringify(goneParts) !== JSON.stringify(expected)) throw new Error(`${tier}: the loose sheet read as pieces of ${JSON.stringify(goneParts)} triangles, not ${JSON.stringify(expected)}: not the file this mend was written on`);

  // 2. the band: every piece of shirt that lies wholly in the ring round the neck and reaches behind it
  //    (tests/scene.sal.shirt-under.test.ts tells the band by the same rule)
  const bandTris: number[] = [];
  for (const tris of parts.values()) {
    if (gone.has(tris[0]!)) continue;
    let ring = true, zMin = Infinity;
    for (const t of tris) for (let k = 0; k < 3; k++) {
      const i = idx[t * 3 + k]!;
      const x = pos[i * 3]!, y = pos[i * 3 + 1]!, z = pos[i * 3 + 2]!;
      if (Math.hypot(x, z - p.axisZ) > BAND.rhoMax || y < BAND.yMin || y > BAND.yMax) ring = false;
      if (z < zMin) zMin = z;
    }
    if (ring && zMin < BAND.behindZ) bandTris.push(...tris);
  }
  if (bandTris.length === 0) throw new Error(`${tier}: no band found`);
  const bandPoints = [...new Set(bandTris.flatMap((t) => [idx[t * 3]!, idx[t * 3 + 1]!, idx[t * 3 + 2]!]))].sort((a, b) => a - b);
  const one = bandPoints[0]!;
  const bandColour: [number, number, number] = [col[one * 3]!, col[one * 3 + 1]!, col[one * 3 + 2]!];
  const uv: [number, number] = [att.TEXCOORD_0.data[one * 2]!, att.TEXCOORD_0.data[one * 2 + 1]!];
  const chest = (json.skins[0].joints as number[]).findIndex((n) => json.nodes[n].name === "chest");
  if (chest < 0) throw new Error(`${tier}: no joint named chest`);

  // the walls the sheet stays inside of
  const vest = tier === "film"
    ? trianglesOf(glb, "sal_waistcoat")
    : trianglesOf(glb, "sal_body", (c, cl) => c.every((i) => vestColoured(cl![i * 3]!, cl![i * 3 + 1]!, cl![i * 3 + 2]!)));
  const coat = trianglesOf(glb, "sal_jacket");

  // 3. take the loose sheet's triangles and the points only they used out; lay the new sheet after the rest
  const usedByKept = new Uint8Array(nPoints), usedByGone = new Uint8Array(nPoints);
  for (let t = 0; t < nTris; t++) for (let k = 0; k < 3; k++) (gone.has(t) ? usedByGone : usedByKept)[idx[t * 3 + k]!] = 1;
  const remap = new Int32Array(nPoints).fill(-1);
  let kept = 0;
  for (let i = 0; i < nPoints; i++) if (usedByKept[i] || !usedByGone[i]) remap[i] = kept++;
  const outAtt: Record<string, number[]> = Object.fromEntries(names.map((n) => [n, [] as number[]]));
  for (let i = 0; i < nPoints; i++) {
    if (remap[i]! < 0) continue;
    for (const n of names) { const a = att[n]; for (let k = 0; k < a.size; k++) outAtt[n]!.push(a.data[i * a.size + k]!); }
  }
  const outIdx: number[] = [];
  for (let t = 0; t < nTris; t++) if (!gone.has(t)) for (let k = 0; k < 3; k++) outIdx.push(remap[idx[t * 3 + k]!]!);
  const firstPoint = kept, firstTri = outIdx.length / 3;
  const said: string[] = [];
  const underUm: number[] = [];
  let gives = 0, farthestUm = 0;
  for (const side of [1, -1] as const) {
    const band = bandPoints.filter((i) => side * pos[i * 3]! > -1e-6).map((i) => ({ x: side * pos[i * 3]!, y: pos[i * 3 + 1]!, z: pos[i * 3 + 2]! }));
    const sheet = sheetOf(tier, p, side, band, vest, coat, bandColour);
    // where the same sheet lies under the jaw: the same columns and rows with version 1's ramp
    const under = sheetOf(tier, { ...p, rampFromDeg: p.underRampFromDeg, rampToDeg: p.underRampToDeg }, side, band, vest, coat, bandColour);
    if (under.pos.length !== sheet.pos.length || JSON.stringify(under.tris) !== JSON.stringify(sheet.tris)) throw new Error(`${tier}: the sheet under the jaw is not the same columns and rows as the sheet at rest`);
    for (let i = 0; i < sheet.pos.length; i += 3) {
      const d = [0, 1, 2].map((k) => Math.round((under.pos[i + k]! - sheet.pos[i + k]!) * p.underShare * 1e6));
      underUm.push(d[0]!, d[1]!, d[2]!);
      const far = Math.round(Math.hypot(d[0]!, d[1]!, d[2]!));
      if (far > 0) gives++;
      if (far > farthestUm) farthestUm = far;
    }
    const base = outAtt.POSITION!.length / 3;
    outAtt.POSITION!.push(...sheet.pos);
    outAtt.NORMAL!.push(...sheet.nor);
    outAtt.COLOR_0!.push(...sheet.col);
    for (let i = 0; i < sheet.pos.length / 3; i++) {
      outAtt.TEXCOORD_0!.push(uv[0], uv[1]);
      outAtt.JOINTS_0!.push(chest, 0, 0, 0);
      outAtt.WEIGHTS_0!.push(1, 0, 0, 0);
    }
    for (const i of sheet.tris) outIdx.push(base + i);
    said.push(`${side === 1 ? "left" : "right"} ${sheet.joined} points of the band, ${sheet.spokes} columns, ${sheet.pos.length / 3} points, ${sheet.tris.length / 3} triangles`);
  }
  const nNewPoints = outAtt.POSITION!.length / 3 - firstPoint, nNewTris = outIdx.length / 3 - firstTri;

  // 4. the bytes: each view of the mesh's accessors gets its new bytes; the binary is laid again view by view
  const newBytes = new Map<number, Buffer>();
  const setAccessor = (accIndex: number, data: number[], componentType: number, size: number, minMax: boolean): void => {
    const acc = json.accessors[accIndex];
    newBytes.set(acc.bufferView, packAccessor(data, componentType));
    acc.byteOffset = 0;
    acc.count = data.length / size;
    if (minMax || acc.min || acc.max) {
      const min = new Array<number>(size).fill(Infinity), max = new Array<number>(size).fill(-Infinity);
      for (let i = 0; i < data.length; i++) { const v = componentType === 5126 ? f32(data[i]!) : data[i]!; const k = i % size; if (v < min[k]!) min[k] = v; if (v > max[k]!) max[k] = v; }
      acc.min = min; acc.max = max;
    }
  };
  const viewUsers = new Map<number, number>();
  for (const acc of json.accessors) if (typeof acc.bufferView === "number") viewUsers.set(acc.bufferView, (viewUsers.get(acc.bufferView) ?? 0) + 1);
  for (const n of names) {
    if (viewUsers.get(json.accessors[A[n]].bufferView) !== 1) throw new Error(`${tier}: ${n}'s view is shared`);
    setAccessor(A[n], outAtt[n]!, att[n].componentType, att[n].size, n === "POSITION");
  }
  if (viewUsers.get(json.accessors[prim.indices].bufferView) !== 1) throw new Error(`${tier}: the index's view is shared`);
  setAccessor(prim.indices, outIdx, index.componentType, 1, false);
  const chunks: Buffer[] = [];
  let length = 0;
  json.bufferViews.forEach((view: any, v: number) => {
    if ((view.buffer ?? 0) !== 0) throw new Error("a view outside the binary");
    const bytes = newBytes.get(v) ?? glb.bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength);
    const pad = (4 - (length % 4)) % 4;
    if (pad) { chunks.push(Buffer.alloc(pad)); length += pad; }
    view.byteOffset = length;
    view.byteLength = bytes.length;
    chunks.push(bytes);
    length += bytes.length;
  });
  const bin = Buffer.concat(chunks);
  json.buffers[0].byteLength = bin.length;
  mesh.extras = mesh.extras ?? {};
  mesh.extras[MARK] = { v: VERSION, points: [firstPoint, nNewPoints], triangles: [firstTri, nNewTris], tookOut: old ? old.tookOut : { points: nPoints - kept, triangles: gone.size }, under: underUm };
  const out = writeGlb(json, bin);
  fs.writeFileSync(file, out);
  console.log(`[${tier}] ${path.relative(process.cwd(), file)}: took out ${gone.size} triangles and ${nPoints - kept} points of ${old ? `the facing of version ${old.v}` : "the loose sheet"}; laid ${nNewTris} triangles on ${nNewPoints} points (${said.join("; ")}; ${gives} points give way with the collar, the farthest ${(farthestUm / 1000).toFixed(2)} mm), points ${firstPoint}.., triangles ${firstTri}..; ${meshName} now ${outAtt.POSITION!.length / 3} points, ${outIdx.length / 3} triangles; file ${out.length} bytes. Now: npx tsx scripts/add-sal-collar-yield.mts, then npm run sal:roughcloth.`);
}

for (const tier of ["film", "rough"] as const) mend(tier, PARAMS);
