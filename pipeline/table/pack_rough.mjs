#!/usr/bin/env node
// PACKS THE TABLE'S TWO ROUGH FILES ONTO THREE SHEETS (the lead's ruling B658, Dec 5, 2026).
//
//   node pipeline/table/pack_rough.mjs (--keep-shapes | --merge-table) <table.rough.glb> <table_props.rough.glb>
//        <table out.glb> <props out.glb> [--size <sheet>=<W>x<H>]... [--scale <material>=<factor>]...
//        [--quality <1-100>] [--gutter <pixels>] [--names cast=<name>,flat=<name>] [--pack-cards]
//        [--sheet <name>=<material>,...]... [--align <power of two>] [--lossless] [--no-specular-picture]
//        [--own-materials] [--own-samplers] [--pictures <folder>] [--record <file.json>]
//
// B681 (Dec 5, 2026) added: the small specular picture that keeps each thing's own reflectance (THE SPECULAR
// PICTURE below; --no-specular-picture leaves it out), each thing's own normal scale kept without bringing the
// normal back to length 1 (sheetNormalScale below), --align (ALIGNED PLACES below), --sheet (a named sheet more,
// for things the page samples differently), --lossless (PNG for colour and normal), and --own-materials and
// --own-samplers, which are for measuring one cause at a time and not for a file that goes to the page.
//
// It is a step to run again after every export (pipeline/blender/table/make_table.sh, make_props.sh): it reads
// the two exported rough files and writes two packed files to the paths given. It never writes over what it
// reads, and it opens no film file (a path with ".film." in it is refused).
//
// THE THREE SHEETS, each one material with three pictures (colour, normal, rough-metal):
//   table  the table that does not move: every material of the table's file;
//   solid  every material of the props' file that is not see-through;
//   clear  every material of the props' file that is see-through (alphaMode BLEND).
// The cards (the mesh table.thing.cards) keep their own material and their own three pictures, byte for byte,
// unless --pack-cards is given: the table's card shader (src/scenes/table/draw.ts, forGlbCardAtlas) moves a
// card's UVs by `v > 0.33` in the cards' own picture, and would read a sheet wrongly.
//
// WHAT A SHAPE KEEPS, AND WHAT MOVES
//   --keep-shapes  every node, mesh and run of triangles keeps its name, its triangles, their order and its
//                  place; only its UVs move to the sheet, and its material becomes the sheet's. A corner is
//                  doubled only where two of its triangles lay in different repeats of a picture (below).
//   --merge-table  as above, and the table's file becomes two shapes: `table.cast` (what casts a shadow: every
//                  shape not named in FLAT) and `table.flat` (felt, line, tape). The names are --names'.
//                  Each merged node's `extras.runs` says where each old shape's triangles lie in the new list.
//
// A PICTURE THAT REPEATS (UVs outside 0 to 1) is drawn out first: each triangle is moved by whole repeats into
// the one repeat that begins at the material's cut (the cut, along u and along v, that makes the stretch its
// triangles then cover the shortest), and the material's place on the sheet is the picture drawn out, repeat
// after repeat, over that stretch. Nothing is turned and nothing is mirrored, so the tangents the file carries
// stay true. A place on the sheet is the part of the picture the material's triangles use, to whole pixels, at
// the picture's own pixels (scale 1) unless SCALE below or --scale says less, and round it a gutter of the same
// picture continued (what the file's own repeating sampler showed at a border). Where a material's three
// pictures differ in size its place has the pixels of the largest.
//
// THE SIZE OF A SHEET. With no --size a sheet is as wide (a whole 16 pixels, at most WIDTH below) and as high (a
// whole 16) as holds its places in the fewest pixels; it is not a power of two. --size <sheet>=<W>x<H> pins a
// sheet, and the tool stops with what is needed when the places do not fit.
//
// ONE MATERIAL FOR MANY. What differed between the old materials is written into the pictures:
//   - base colour factor: into the colour picture; normal scale: into the normal picture (x and y scaled, made
//     unit length again); roughness and metal factors: into green and blue of the rough-metal picture;
//   - clearcoat: red of the rough-metal picture holds each material's clearcoat over the sheet's greatest; the
//     sheet's material reads it as its clearcoat picture (KHR_materials_clearcoat). No clearcoat on a sheet, no
//     such entry;
//   - specular: alpha of the rough-metal picture holds each material's strength, and the sheet's material reads
//     it as its specular picture (KHR_materials_specular). One number a pixel cannot hold both a strength and a
//     colour factor over 1, nor two indices of refraction. The sheet takes the index and colour factor of most
//     of its triangles; for those the result is the old one. For the others the alpha is the old reflectance at
//     normal incidence over the sheet's, held to 1: `specularResidual` in the record names each and its error.
// The picture of the rough-metal sheet is therefore a PNG with alpha; colour and normal are JPEGs, except the
// colour of the clear sheet (its alpha is how much it covers).
//
// Same input and same arguments give the same bytes (no clock, no random number).
//
// The JPEG and PNG readers and writers are the ones playwright-core carries (jpeg-js and pngjs, in
// playwright-core/lib/utilsBundle); playwright-core is already a dev dependency. No browser is started. A JPEG's
// planes are turned to red, green and blue here, as libjpeg does it (jpegOf below says why).
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join, resolve } from "node:path";

// A refusal is one line and exit code 1, not a stack.
process.on("uncaughtException", (e) => { console.error(String(e?.message ?? e).startsWith("pack_rough") ? e.message : `pack_rough: ${e?.message ?? e}`); process.exit(1); });

const { jpegjs, PNG } = createRequire(import.meta.url)("playwright-core/lib/utilsBundle");
if (typeof jpegjs?.decode !== "function" || typeof jpegjs?.encode !== "function" || typeof PNG?.sync?.read !== "function") {
  throw new Error("pack_rough: playwright-core/lib/utilsBundle no longer carries jpegjs and PNG; this tool reads and writes its pictures with them");
}

/** The shapes of the table's file that lie flat and cast no shadow a viewer would miss; every other shape of that file casts. */
const FLAT = ["table.felt", "table.the-line", "table.rail.tape"];
/** The shapes of the props' file left as they are unless --pack-cards. */
const KEPT = ["table.thing.cards"];
/**
 * The scale of a material's place on its sheet when no --scale names it: 1. The table builder's pin of Dec 5, 2026:
 * the crate and the side table may go to 0.8 of today's pixels; the felt, the rail, the tape, the line and every
 * thing on the felt stay 1.
 */
const SCALE = { "table.side-crate.mat": 0.8, "table.side-table.mat": 0.8 };
/** Each sheet's widest when no --size pins it; its width and height are then the whole 16 pixels that hold its places in the fewest pixels. */
const WIDTH = { table: 2048, solid: 2048, clear: 1024 };
const SHEETS = ["table", "solid", "clear"];
const TOOL = "pipeline/table/pack_rough.mjs";

// ---------------------------------------------------------------- arguments
const argv = process.argv.slice(2);
const usage = () => {
  console.error(`usage: node ${TOOL} [--merge-table | --keep-shapes] <table.rough.glb> <table_props.rough.glb> <table out.glb> <props out.glb>\n       [--size <sheet>=<W>x<H>]... [--scale <material>=<factor>]... [--quality <1-100>] [--gutter <pixels>]\n       [--names cast=<name>,flat=<name>] [--pack-cards] [--sheet <name>=<material>,... | --sheet none]... [--keep <material>,... | --keep none] [--pack-clear] [--align <power of two>]\n       [--lossless] [--no-specular-picture] [--own-materials] [--own-samplers] [--pictures <folder>] [--record <file.json>]\n       sheets: ${SHEETS.join(", ")}`);
  process.exit(2);
};
// What stands when an option is not given (the lead's ruling B727, Dec 5, 2026: "(e) with --merge-table"): the table
// merged to two shapes; --align 16 --gutter 8; the stacks and the rolls on a sheet of their own (`sharp`); every
// see-through material (alphaMode BLEND) and the lighter and the keys left on their own pictures, so no `clear` sheet.
const DEFAULT = { mode: "merge-table", gutter: 8, align: 16, sheet: "sharp=prop.stack.mat,prop.roll.mat", keep: ["prop.lighter.mat", "prop.keys.mat"] };
const opt = { keep: null, packClear: false, sheetGiven: false, sheet: {}, mode: null, size: {}, scale: {}, quality: 90, gutter: DEFAULT.gutter, names: { cast: "table.cast", flat: "table.flat" }, packCards: false, pictures: null, record: null, lossless: false, own: false, ownSamplers: false, specularPicture: true, align: DEFAULT.align };
const sheetOption = (text) => { const m = /^([\w-]+)=(.+)$/.exec(text); if (!m) usage(); if (!SHEETS.includes(m[1])) { SHEETS.push(m[1]); WIDTH[m[1]] = 2048; } for (const name of m[2].split(",")) opt.sheet[name] = m[1]; };
const paths = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  const next = () => (i + 1 < argv.length ? argv[++i] : usage());
  if (a === "--keep-shapes" || a === "--merge-table") { if (opt.mode) usage(); opt.mode = a.slice(2); }
  else if (a === "--size") { const m = /^(\w+)=(\d+)x(\d+)$/.exec(next()); if (!m || !SHEETS.includes(m[1])) usage(); opt.size[m[1]] = [Number(m[2]), Number(m[3])]; }
  else if (a === "--sheet") { const text = next(); opt.sheetGiven = true; if (text !== "none") sheetOption(text); }
  else if (a === "--scale") { const m = /^(.+)=([0-9.]+)$/.exec(next()); if (!m || !(Number(m[2]) > 0)) usage(); opt.scale[m[1]] = Number(m[2]); }
  else if (a === "--quality") { opt.quality = Number(next()); if (!(opt.quality >= 1 && opt.quality <= 100)) usage(); }
  else if (a === "--gutter") { opt.gutter = Number(next()); if (!Number.isInteger(opt.gutter) || opt.gutter < 0) usage(); }
  else if (a === "--names") { for (const part of next().split(",")) { const m = /^(cast|flat)=(.+)$/.exec(part); if (!m) usage(); opt.names[m[1]] = m[2]; } }
  else if (a === "--pack-cards") opt.packCards = true;
  else if (a === "--keep") { const text = next(); opt.keep ??= []; if (text !== "none") opt.keep.push(...text.split(",")); }
  else if (a === "--pack-clear") opt.packClear = true;
  else if (a === "--lossless") opt.lossless = true;
  else if (a === "--own-materials") opt.own = true;
  else if (a === "--own-samplers") opt.ownSamplers = true;
  else if (a === "--align") { opt.align = Number(next()); if (!Number.isInteger(opt.align) || opt.align < 1 || (opt.align & (opt.align - 1)) !== 0 || opt.align > 256) usage(); }
  else if (a === "--no-specular-picture") opt.specularPicture = false;
  else if (a === "--pictures") opt.pictures = next();
  else if (a === "--record") opt.record = next();
  else if (a.startsWith("--")) usage();
  else paths.push(a);
}
if (paths.length !== 4) usage();
opt.mode ??= DEFAULT.mode;
opt.keep ??= [...DEFAULT.keep];
if (!opt.sheetGiven) sheetOption(DEFAULT.sheet);
const [tableIn, propsIn, tableOut, propsOut] = paths;
for (const p of [...paths, opt.pictures, opt.record]) if (p && /\.film\./.test(basename(p))) throw new Error(`pack_rough: ${p} is a film file; this tool opens none`);
if (resolve(tableIn) === resolve(tableOut) || resolve(propsIn) === resolve(propsOut) || resolve(tableOut) === resolve(propsOut)) throw new Error("pack_rough: an output path is one of the inputs, or both outputs are one path");

const sha = (b) => createHash("sha256").update(b).digest("hex");

// ---------------------------------------------------------------- reading a GLB
const SIZE = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
const COUNT = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const ARRAY = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const readGlb = (path) => {
  const raw = readFileSync(path);
  if (raw.toString("ascii", 0, 4) !== "glTF") throw new Error(`${path} is not a GLB`);
  const jsonLen = raw.readUInt32LE(12);
  const gltf = JSON.parse(raw.toString("utf8", 20, 20 + jsonLen));
  const binLen = raw.readUInt32LE(20 + jsonLen);
  const bin = raw.subarray(28 + jsonLen, 28 + jsonLen + binLen);
  /** An accessor's numbers, tightly packed, as a typed array of its own component type. */
  const read = (index) => {
    const a = gltf.accessors[index];
    if (a.sparse) throw new Error(`${path}: accessor ${index} is sparse: not read by this tool`);
    const view = gltf.bufferViews[a.bufferView];
    const n = COUNT[a.type];
    const size = SIZE[a.componentType];
    const stride = view.byteStride ?? n * size;
    const start = (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const Out = ARRAY[a.componentType];
    if (!Out) throw new Error(`${path}: accessor ${index}: component type ${a.componentType} is not read by this tool`);
    const out = new Out(a.count * n);
    const bytes = new Uint8Array(out.buffer);
    for (let i = 0; i < a.count; i++) bytes.set(bin.subarray(start + i * stride, start + i * stride + n * size), i * n * size);
    return out;
  };
  const imageBytes = (index) => {
    const im = gltf.images[index];
    if (im.bufferView === undefined) throw new Error(`${path}: image ${im.name} is not inside the file`);
    const view = gltf.bufferViews[im.bufferView];
    return bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength);
  };
  return { path, raw, gltf, read, imageBytes };
};

/**
 * A JPEG as RGBA bytes, as a browser reads it. The bundled reader gives the planes; its own change to red, green
 * and blue cuts every number down to a whole one (MEASURED Dec 5, 2026: a flat 145, 143, 146 came back 145, 142,
 * 145) and repeats each colour sample over its 2 x 2 pixels. So the planes are taken as they are and the two last
 * steps are done here as libjpeg does them, the reader a browser and Pillow use: colour samples at half size
 * (4:2:0, what the exporter writes) are spread with its 9, 3, 3, 1 weights, and the change to red, green and blue
 * uses its whole-number tables, rounded.
 */
const jpegOf = (bytes, name) => {
  // The frame header: the components and how each is sampled.
  let samples = null;
  for (let p = 2; p + 4 <= bytes.length && bytes[p] === 0xff; ) {
    const marker = bytes[p + 1], length = (bytes[p + 2] << 8) | bytes[p + 3];
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      samples = Array.from({ length: bytes[p + 9] }, (_, i) => [bytes[p + 11 + i * 3] >> 4, bytes[p + 11 + i * 3] & 15]);
      break;
    }
    if (marker === 0xda) break;
    p += 2 + length;
  }
  if (!samples) throw new Error(`${name}: a JPEG with no frame header`);
  const d = jpegjs.decode(bytes, { useTArray: true, formatAsRGBA: true, tolerantDecoding: false, colorTransform: false });
  const w = d.width, h = d.height, data = d.data;
  if (samples.length === 1) return { w, h, data };
  const text = samples.map((x) => x.join("x")).join(",");
  const half = text === "2x2,1x1,1x1";
  if (samples.length !== 3 || (!half && text !== "1x1,1x1,1x1")) throw new Error(`${name}: a JPEG sampled ${text}; this tool reads grey, 4:4:4 and 4:2:0`);
  if (half) {
    const cw = (w + 1) >> 1, ch = (h + 1) >> 1;
    for (const c of [1, 2]) {
      const small = new Uint8Array(cw * ch);
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) small[y * cw + x] = data[(y * 2 * w + x * 2) * 4 + c];
      const sums = new Int32Array(cw);
      for (let y = 0; y < h; y++) {
        const row = y >> 1, near = Math.max(0, Math.min(ch - 1, y & 1 ? row + 1 : row - 1));
        for (let x = 0; x < cw; x++) sums[x] = small[row * cw + x] * 3 + small[near * cw + x];
        for (let x = 0; x < w; x++) {
          const i = x >> 1, here = sums[i];
          let v;
          if (x & 1) v = i + 1 < cw ? (here * 3 + sums[i + 1] + 7) >> 4 : (here * 4 + 7) >> 4;
          else v = i > 0 ? (here * 3 + sums[i - 1] + 8) >> 4 : (here * 4 + 8) >> 4;
          data[(y * w + x) * 4 + c] = v;
        }
      }
    }
  }
  const clamp = (x) => (x < 0 ? 0 : x > 255 ? 255 : x);
  for (let i = 0; i < w * h * 4; i += 4) {
    const Y = data[i], cb = data[i + 1] - 128, cr = data[i + 2] - 128;
    data[i] = clamp(Y + ((91881 * cr + 32768) >> 16));
    data[i + 1] = clamp(Y + ((-22554 * cb - 46802 * cr + 32768) >> 16));
    data[i + 2] = clamp(Y + ((116130 * cb + 32768) >> 16));
  }
  return { w, h, data };
};

/** A picture of the file as RGBA bytes. */
const decoded = new Map();
const pictureOf = (file, textureIndex) => {
  const key = `${file.path}#${textureIndex}`;
  if (decoded.has(key)) return decoded.get(key);
  const source = file.gltf.textures[textureIndex].source;
  const im = file.gltf.images[source];
  const bytes = file.imageBytes(source);
  let out;
  if (im.mimeType === "image/jpeg") {
    out = { ...jpegOf(bytes, `${file.path}: ${im.name}`), name: im.name, alpha: false };
  } else if (im.mimeType === "image/png") {
    const d = PNG.sync.read(Buffer.from(bytes));
    out = { w: d.width, h: d.height, data: new Uint8Array(d.data.buffer, d.data.byteOffset, d.data.length), name: im.name, alpha: d.alpha === true || d.colorType === 6 || d.colorType === 4 };
  } else throw new Error(`${file.path}: image ${im.name} is ${im.mimeType}: this tool reads JPEG and PNG`);
  decoded.set(key, out);
  return out;
};

// ---------------------------------------------------------------- the shapes, their triangles moved to the first repeat
/**
 * Where a repeating picture is cut, along one axis: the start `a` (0 to 1) for which the stretch [a, a + L] that
 * holds every triangle, each moved by whole repeats to begin at or after `a`, is shortest. `spans` are the
 * triangles' [least, greatest] along the axis. A picture that does not repeat is cut at its own least corner.
 */
const cutOf = (spans) => {
  const EPS = 1e-6;
  const frac = (x) => { const f = x - Math.floor(x + EPS); return f < 0 ? 0 : f; };
  const starts = spans.map(([lo]) => frac(lo));
  const lengths = spans.map(([lo, hi]) => hi - lo);
  const candidates = [...new Set([0, ...starts.map((x) => Math.round(x * 1e6) / 1e6)])].sort((x, y) => x - y);
  let best = { a: 0, L: Infinity };
  for (const a of candidates) {
    let L = 0;
    for (let i = 0; i < starts.length && L < best.L; i++) {
      let d = starts[i] - a;
      if (d < -EPS) d += 1;
      if (d < 0) d = 0;
      L = Math.max(L, d + lengths[i]);
    }
    if (L < best.L - 1e-9) best = { a, L };
  }
  return best.a;
};
/** The spans of a run's triangles along u and along v. */
const spansOf = (file, primitive) => {
  const uv = file.read(primitive.attributes.TEXCOORD_0);
  const index = file.read(primitive.indices);
  const u = [], v = [];
  for (let t = 0; t < index.length; t += 3) {
    const [a, b, c] = [index[t], index[t + 1], index[t + 2]];
    u.push([Math.min(uv[a * 2], uv[b * 2], uv[c * 2]), Math.max(uv[a * 2], uv[b * 2], uv[c * 2])]);
    v.push([Math.min(uv[a * 2 + 1], uv[b * 2 + 1], uv[c * 2 + 1]), Math.max(uv[a * 2 + 1], uv[b * 2 + 1], uv[c * 2 + 1])]);
  }
  return { u, v };
};
/**
 * One run of triangles (a glTF primitive): its corners' UVs with each triangle moved by whole repeats so that
 * its least corner lies in the one repeat that begins at the material's cut. A corner that two triangles need
 * in different repeats is doubled: `from[i]` is the old corner the new corner i copies. Corners keep their
 * order; the doubles follow them.
 */
const moved = (file, primitive, cut) => {
  const uv = file.read(primitive.attributes.TEXCOORD_0);
  const index = Uint32Array.from(file.read(primitive.indices));
  const count = uv.length / 2;
  const EPS = 1e-6;
  const from = Array.from({ length: count }, (_, i) => i);
  const shift = new Array(count).fill(null);
  const doubles = new Map();
  const out = new Uint32Array(index.length);
  for (let t = 0; t < index.length; t += 3) {
    const [a, b, c] = [index[t], index[t + 1], index[t + 2]];
    const su = Math.floor(Math.min(uv[a * 2], uv[b * 2], uv[c * 2]) - cut[0] + EPS);
    const sv = Math.floor(Math.min(uv[a * 2 + 1], uv[b * 2 + 1], uv[c * 2 + 1]) - cut[1] + EPS);
    for (let k = 0; k < 3; k++) {
      const v = index[t + k];
      if (shift[v] === null) shift[v] = [su, sv];
      if (shift[v][0] === su && shift[v][1] === sv) { out[t + k] = v; continue; }
      const key = `${v}:${su}:${sv}`;
      if (!doubles.has(key)) { doubles.set(key, from.length); from.push(v); shift.push([su, sv]); }
      out[t + k] = doubles.get(key);
    }
  }
  const at = new Float64Array(from.length * 2);
  for (let i = 0; i < from.length; i++) {
    const s = shift[i] ?? [Math.floor(uv[from[i] * 2] - cut[0] + EPS), Math.floor(uv[from[i] * 2 + 1] - cut[1] + EPS)];
    at[i * 2] = uv[from[i] * 2] - s[0];
    at[i * 2 + 1] = uv[from[i] * 2 + 1] - s[1];
  }
  return { index: out, from, uv: at, oldUv: uv, oldIndex: index, oldCount: count };
};

/** The triangles' area on the thing (square metres, the node's scale counted) and in UV, for the pixels a metre. */
const areas = (pos, scale, uv, index) => {
  let world = 0;
  let inUv = 0;
  for (let t = 0; t < index.length; t += 3) {
    const [a, b, c] = [index[t], index[t + 1], index[t + 2]];
    const e1 = [0, 1, 2].map((k) => (pos[b * 3 + k] - pos[a * 3 + k]) * scale[k]);
    const e2 = [0, 1, 2].map((k) => (pos[c * 3 + k] - pos[a * 3 + k]) * scale[k]);
    world += 0.5 * Math.hypot(e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]);
    inUv += 0.5 * Math.abs((uv[b * 2] - uv[a * 2]) * (uv[c * 2 + 1] - uv[a * 2 + 1]) - (uv[c * 2] - uv[a * 2]) * (uv[b * 2 + 1] - uv[a * 2 + 1]));
  }
  return { world, inUv };
};

const f0 = (ior) => ((ior - 1) / (ior + 1)) ** 2;
/** What a material says beside its pictures, with glTF's defaults filled in. */
const numbersOf = (m) => {
  const pbr = m.pbrMetallicRoughness ?? {};
  const spec = m.extensions?.KHR_materials_specular ?? {};
  const coat = m.extensions?.KHR_materials_clearcoat ?? {};
  const colour = spec.specularColorFactor ?? [1, 1, 1];
  for (const e of Object.keys(m.extensions ?? {})) if (!["KHR_materials_specular", "KHR_materials_clearcoat", "KHR_materials_ior"].includes(e)) throw new Error(`${m.name}: the extension ${e} is not one this tool can put on a sheet`);
  for (const k of ["specularTexture", "specularColorTexture"]) if (spec[k]) throw new Error(`${m.name}: it has a ${k} already; this tool writes the sheet's own`);
  for (const k of ["clearcoatTexture", "clearcoatRoughnessTexture", "clearcoatNormalTexture"]) if (coat[k]) throw new Error(`${m.name}: it has a ${k}; not put on a sheet by this tool`);
  if (m.occlusionTexture || m.emissiveTexture || (m.emissiveFactor ?? [0, 0, 0]).some((x) => x !== 0)) throw new Error(`${m.name}: an occlusion or emissive entry is not put on a sheet by this tool`);
  if (Math.max(...colour) - Math.min(...colour) > 1e-6) throw new Error(`${m.name}: its specular colour factor is not grey; one number a pixel cannot hold it`);
  for (const t of [pbr.baseColorTexture, pbr.metallicRoughnessTexture, m.normalTexture]) {
    if (!t) throw new Error(`${m.name}: it has not all three pictures (colour, normal, rough-metal)`);
    if ((t.texCoord ?? 0) !== 0 || t.extensions) throw new Error(`${m.name}: a picture on a second UV set or with a transform is not read by this tool`);
  }
  return {
    colourFactor: pbr.baseColorFactor ?? [1, 1, 1, 1],
    metal: pbr.metallicFactor ?? 1,
    rough: pbr.roughnessFactor ?? 1,
    normalScale: m.normalTexture.scale ?? 1,
    ior: m.extensions?.KHR_materials_ior?.ior ?? 1.5,
    specular: spec.specularFactor ?? 1,
    specularColour: colour[0],
    clearcoat: coat.clearcoatFactor ?? 0,
    clearcoatRoughness: coat.clearcoatRoughnessFactor ?? 0,
    blend: (m.alphaMode ?? "OPAQUE") === "BLEND",
    alphaMode: m.alphaMode ?? "OPAQUE",
    doubleSided: m.doubleSided === true,
  };
};

// ---------------------------------------------------------------- placing rectangles: the lowest free place, then the leftmost
/** The rectangles put down in the order given, each at the lowest free place that is `W` wide enough, then the leftmost. */
const place = (rects, W) => {
  let line = [{ x: 0, y: 0, w: W }];
  const at = new Map();
  let height = 0;
  for (const r of rects) {
    let best = null;
    for (let i = 0; i < line.length; i++) {
      const x = line[i].x;
      if (x + r.w > W) break;
      let y = 0;
      for (let j = i, left = r.w; left > 0 && j < line.length; j++) { y = Math.max(y, line[j].y); left -= line[j].w; }
      if (!best || y < best.y) best = { x, y };
    }
    if (!best) return null;
    at.set(r.name, best);
    height = Math.max(height, best.y + r.h);
    const next = [];
    for (const s of line) {
      if (s.x + s.w <= best.x || s.x >= best.x + r.w) { next.push(s); continue; }
      if (s.x < best.x) next.push({ x: s.x, y: s.y, w: best.x - s.x });
      if (s.x + s.w > best.x + r.w) next.push({ x: best.x + r.w, y: s.y, w: s.x + s.w - (best.x + r.w) });
    }
    next.push({ x: best.x, y: best.y + r.h, w: r.w });
    next.sort((a, b) => a.x - b.x);
    line = next;
  }
  return { at, height };
};
const byName = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
const lower = (got, best) => got && (!best || got.height < best.height);
/** The lowest of four sorted orders: by height, by width, by pixels, by the longer side; the greatest first. */
const placeSorted = (rects, W) => {
  if (rects.some((r) => r.w > W)) return null;
  let best = null;
  for (const key of [(r) => r.h, (r) => r.w, (r) => r.w * r.h, (r) => Math.max(r.w, r.h)]) {
    const order = [...rects].sort((a, b) => key(b) - key(a) || byName(a, b));
    const got = place(order, W);
    if (lower(got, best)) best = { ...got, order };
  }
  return best;
};
/**
 * The order of putting down that needs the least height: every order when the rectangles are 8 or fewer; else the
 * best sorted order, then bettered by exchanging two rectangles for as long as an exchange helps.
 */
const placeLowest = (rects, W) => {
  const sorted = [...rects].sort(byName);
  if (sorted.some((r) => r.w > W)) return null;
  let best = null;
  if (sorted.length <= 8) {
    const walk = (done, left) => {
      if (!left.length) { const got = place(done, W); if (lower(got, best)) best = { ...got, order: done }; return; }
      for (let i = 0; i < left.length; i++) walk([...done, left[i]], [...left.slice(0, i), ...left.slice(i + 1)]);
    };
    walk([], sorted);
    return best;
  }
  best = placeSorted(sorted, W);
  for (let better = true; better; ) {
    better = false;
    for (let i = 0; i < sorted.length; i++) for (let j = i + 1; j < sorted.length; j++) {
      const order = [...best.order];
      [order[i], order[j]] = [order[j], order[i]];
      const got = place(order, W);
      if (lower(got, best)) { best = { ...got, order }; better = true; }
    }
  }
  return best;
};

// ---------------------------------------------------------------- one file
const record = { tool: TOOL, mode: opt.mode, arguments: { size: opt.size, sheet: opt.sheet, keep: opt.keep, packClear: opt.packClear, scale: opt.scale, quality: opt.quality, gutter: opt.gutter, names: opt.names, packCards: opt.packCards, lossless: opt.lossless, specularPicture: opt.specularPicture, ownMaterials: opt.own, ownSamplers: opt.ownSamplers, align: opt.align }, files: [], sheets: [], shapes: [] };
const pictureFiles = [];

const keepMet = new Set();
const pack = (inPath, outPath, sheetOf, merge) => {
  const file = readGlb(inPath);
  const { gltf } = file;
  if ((gltf.animations ?? []).length || (gltf.skins ?? []).length) throw new Error(`${inPath}: animations or skins are not carried by this tool`);
  if ((gltf.buffers ?? []).length !== 1) throw new Error(`${inPath}: this tool reads a GLB with one buffer`);
  const nodeOfMesh = new Map();
  gltf.nodes.forEach((n, i) => { if (n.mesh !== undefined) { if (nodeOfMesh.has(n.mesh)) throw new Error(`${inPath}: the mesh ${gltf.meshes[n.mesh].name} is used by two nodes`); nodeOfMesh.set(n.mesh, i); } });

  // Which sheet each material goes to (null: kept as it is), and the runs of triangles that use it.
  const keptMaterials = new Set();
  gltf.meshes.forEach((mesh) => { if (KEPT.includes(mesh.name) && !opt.packCards) for (const p of mesh.primitives) keptMaterials.add(p.material); });
  // --keep <material>,...: a material left out of the sheets, on its own pictures byte for byte, as the cards are.
  gltf.materials.forEach((m, i) => { if (opt.keep.includes(m.name)) { keptMaterials.add(i); keepMet.add(m.name); } });
  // Every see-through material is kept the same way unless --pack-clear is given: the glass shader of draw.ts reads
  // the picture's alpha between bars, and a neighbour's pixels at the smaller copies of a shared sheet move it (B709).
  if (!opt.packClear) gltf.materials.forEach((m, i) => { if (m.alphaMode === "BLEND") keptMaterials.add(i); });
  const runs = [];
  gltf.meshes.forEach((mesh, meshIndex) => {
    mesh.primitives.forEach((p, primitiveIndex) => {
      if ((p.mode ?? 4) !== 4) throw new Error(`${mesh.name}: a run that is not triangles`);
      if (p.targets) throw new Error(`${mesh.name}: morph targets are not carried`);
      for (const k of Object.keys(p.attributes)) if (!["POSITION", "NORMAL", "TEXCOORD_0", "TANGENT"].includes(k)) throw new Error(`${mesh.name}: the attribute ${k} is not carried by this tool`);
      if (p.attributes.TEXCOORD_0 === undefined || p.indices === undefined) throw new Error(`${mesh.name}: a run with no UVs or no index`);
      runs.push({ mesh, meshIndex, primitiveIndex, primitive: p, kept: keptMaterials.has(p.material), node: gltf.nodes[nodeOfMesh.get(meshIndex)] });
    });
  });
  // Where each material's picture is cut, from all the triangles that use it; then every run's triangles moved to that repeat.
  const cuts = new Map();
  gltf.materials.forEach((_, materialIndex) => {
    const mine = runs.filter((r) => !r.kept && r.primitive.material === materialIndex);
    if (!mine.length) return;
    const spans = mine.map((r) => spansOf(file, r.primitive));
    cuts.set(materialIndex, [cutOf(spans.flatMap((s) => s.u)), cutOf(spans.flatMap((s) => s.v))]);
  });
  for (const r of runs) if (!r.kept) Object.assign(r, moved(file, r.primitive, cuts.get(r.primitive.material)));
  for (const r of runs) if (!r.kept && keptMaterials.has(r.primitive.material)) throw new Error(`${r.mesh.name}: it shares a material with a shape that is kept as it is`);

  // Each material's place: what its triangles cover of its picture, to whole pixels of its largest picture.
  const places = new Map(); // material index -> place
  gltf.materials.forEach((m, materialIndex) => {
    const mine = runs.filter((r) => !r.kept && r.primitive.material === materialIndex);
    if (!mine.length) return;
    const numbers = numbersOf(m);
    const sheet = opt.sheet[m.name] ?? sheetOf(m, numbers);
    const pictures = { colour: pictureOf(file, m.pbrMetallicRoughness.baseColorTexture.index), normal: pictureOf(file, m.normalTexture.index), roughMetal: pictureOf(file, m.pbrMetallicRoughness.metallicRoughnessTexture.index) };
    const w = Math.max(pictures.colour.w, pictures.normal.w, pictures.roughMetal.w);
    const h = Math.max(pictures.colour.h, pictures.normal.h, pictures.roughMetal.h);
    let lo = [Infinity, Infinity], hi = [-Infinity, -Infinity];
    for (const r of mine) for (let i = 0; i < r.uv.length; i += 2) { lo = [Math.min(lo[0], r.uv[i]), Math.min(lo[1], r.uv[i + 1])]; hi = [Math.max(hi[0], r.uv[i]), Math.max(hi[1], r.uv[i + 1])]; }
    const px0 = Math.floor(lo[0] * w + 1e-6), py0 = Math.floor(lo[1] * h + 1e-6);
    const px1 = Math.max(px0 + 2, Math.ceil(hi[0] * w - 1e-6)), py1 = Math.max(py0 + 2, Math.ceil(hi[1] * h - 1e-6));
    const scale = opt.scale[m.name] ?? SCALE[m.name] ?? 1;
    const rw = Math.max(2, Math.round((px1 - px0) * scale)), rh = Math.max(2, Math.round((py1 - py0) * scale));
    const repeats = mine.some((r) => r.oldUv.some((x) => x < -1e-6 || x > 1 + 1e-6));
    places.set(materialIndex, { name: m.name, sheet, numbers, pictures, w, h, px0, py0, px1, py1, rw, rh, scale, triangles: mine.reduce((s, r) => s + r.index.length / 3, 0), repeats });
  });
  for (const name of Object.keys(opt.scale)) if (!gltf.materials.some((m) => m.name === name) && !record.unknownScale?.includes(name)) (record.unknownScale ??= []).push(name);

  // ---- the new file's numbers: every accessor in its own view, each view starting on a multiple of 4 ----
  const chunks = [];
  let length = 0;
  const views = [];
  const accessors = [];
  const putBytes = (bytes, target) => {
    const pad = (4 - (length % 4)) % 4;
    if (pad) { chunks.push(Buffer.alloc(pad)); length += pad; }
    views.push({ buffer: 0, byteOffset: length, byteLength: bytes.length, ...(target ? { target } : {}) });
    chunks.push(bytes);
    length += bytes.length;
    return views.length - 1;
  };
  const put = (array, componentType, type, target, extra = {}) => {
    const view = putBytes(Buffer.from(array.buffer, array.byteOffset, array.byteLength), target);
    accessors.push({ bufferView: view, componentType, count: array.length / COUNT[type], type, ...extra });
    return accessors.length - 1;
  };
  const carried = new Map();
  /** An accessor of the old file, taken over as it is (its numbers, its type, its min and max). */
  const carry = (index, target) => {
    if (carried.has(index)) return carried.get(index);
    const a = gltf.accessors[index];
    const extra = {};
    for (const k of ["min", "max", "normalized", "name"]) if (a[k] !== undefined) extra[k] = a[k];
    const at = put(file.read(index), a.componentType, a.type, target, extra);
    carried.set(index, at);
    return at;
  };

  // ---- the sheets of this file ----
  const images = [];
  const textures = [];
  const samplers = [{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }];
  const materials = [];
  const sheetMaterial = new Map(); // sheet name -> new material index
  const ownMaterial = new Map(); // --own-materials: old material's name -> new material index
  const nearestSampler = () => { const text = JSON.stringify({ magFilter: 9728, minFilter: 9728, wrapS: 33071, wrapT: 33071 }); let at = samplers.findIndex((x) => JSON.stringify(x) === text); if (at < 0) { samplers.push(JSON.parse(text)); at = samplers.length - 1; } return at; };
  const sheetNames = SHEETS.filter((s) => [...places.values()].some((p) => p.sheet === s));
  for (const sheetName of sheetNames) {
    const members = [...places.values()].filter((p) => p.sheet === sheetName);
    const G = opt.gutter;
    // ALIGNED PLACES (--align A). The page reads a picture at smaller copies of itself (each pixel the mean of 2 x 2 of
    // the copy before); a thing a few pixels high on the screen is read four or five copies down. A place whose
    // pixels sit on the sheet where they sat in their own picture, give or take a whole A, has in the sheet's copies
    // the very pixels its own picture's copies had, down to the copy where one pixel is A x A. So each place is put
    // at such a spot: its box on the sheet is a whole A wide and high and starts on a whole A, and what the box has
    // beyond the place is more gutter (the picture continued), never empty.
    const A = opt.align, STEP = Math.max(16, A);
    const mod = (a, n) => ((a % n) + n) % n;
    for (const p of members) {
      const one = p.rw === p.px1 - p.px0 && p.rh === p.py1 - p.py0;
      p.gl = G + (one ? mod(p.px0 - G, A) : 0); p.gt = G + (one ? mod(p.py0 - G, A) : 0);
      p.boxW = Math.ceil((p.gl + p.rw + G) / A) * A; p.boxH = Math.ceil((p.gt + p.rh + G) / A) * A;
      p.gr = p.boxW - p.rw - p.gl; p.gb = p.boxH - p.rh - p.gt;
    }
    const rects = members.map((p) => ({ name: p.name, w: p.boxW, h: p.boxH }));
    const used = rects.reduce((sum, r) => sum + r.w * r.h, 0);
    let W, H, placed;
    if (opt.size[sheetName]) {
      [W, H] = opt.size[sheetName];
      placed = placeLowest(rects, W);
      if (!placed) throw new Error(`the ${sheetName} sheet: a place is wider than the sheet's ${W}; give a wider --size or a --scale`);
      if (placed.height > H) throw new Error(`the ${sheetName} sheet: its ${members.length} places need ${W}x${placed.height}, more than the ${W}x${H} given (${used} pixels with gutters); give a larger --size or a --scale`);
    } else {
      // No --size: the width (a whole 16 pixels, to the sheet's widest) whose least height (a whole 16) gives the
      // fewest pixels. Every width is tried with the sorted orders; the three best are then tried with every order.
      const least = Math.ceil(Math.max(...rects.map((r) => r.w)) / STEP) * STEP;
      if (least > WIDTH[sheetName]) throw new Error(`the ${sheetName} sheet: a place is wider than the sheet's widest, ${WIDTH[sheetName]}; give a --size or a --scale`);
      const tries = [];
      for (let w = least; w <= WIDTH[sheetName]; w += STEP) { const got = placeSorted(rects, w); if (got) tries.push({ w, area: w * Math.ceil(got.height / STEP) * STEP }); }
      tries.sort((x, y) => x.area - y.area || x.w - y.w);
      let best = null;
      for (const t of tries.slice(0, 3)) {
        const got = placeLowest(rects, t.w);
        const area = t.w * Math.ceil(got.height / STEP) * STEP;
        if (!best || area < best.area) best = { area, w: t.w, got };
      }
      W = best.w; placed = best.got; H = Math.ceil(placed.height / STEP) * STEP;
    }
    const at = placed.at;
    for (const p of members) {
      const box = at.get(p.name);
      if (box.x % A || box.y % A || W % A || H % A) throw new Error(`the ${sheetName} sheet: ${p.name} does not lie on a whole ${A} (${box.x}, ${box.y} on ${W}x${H}); give a --size in whole ${A}s`);
      p.x = box.x + p.gl; p.y = box.y + p.gt; p.W = W; p.H = H;
    }

    // What one material cannot say twice: the sheet's index of refraction, specular colour factor and clearcoat.
    const groups = new Map();
    for (const p of members) { const key = `${p.numbers.ior}|${p.numbers.specularColour}`; groups.set(key, (groups.get(key) ?? 0) + p.triangles); }
    const [mostKey] = [...groups.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
    const [sheetIor, sheetSpecularColour] = mostKey.split("|").map(Number);
    const sheetCoat = Math.max(...members.map((p) => p.numbers.clearcoat));
    // One material has one normal scale. The page multiplies a normal's two sideways numbers by it and only then brings
    // the normal to length 1, and the smaller copies of a picture are plain means of its pixels. So a thing's own scale
    // is carried by writing its sideways numbers times (its scale / the sheet's greatest) and NOT bringing the normal
    // back to length 1 here: the page then works the same sum it works today, at every smaller copy too.
    const sheetNormalScale = Math.max(...members.map((p) => p.numbers.normalScale));
    const coatRoughness = new Set(members.filter((p) => p.numbers.clearcoat > 0).map((p) => p.numbers.clearcoatRoughness));
    if (coatRoughness.size > 1) throw new Error(`the ${sheetName} sheet: its materials' clearcoats differ in roughness; one material cannot hold both`);
    const blends = new Set(members.map((p) => p.numbers.alphaMode));
    if (blends.size > 1) throw new Error(`the ${sheetName} sheet: its materials differ in alphaMode (${[...blends].join(", ")})`);
    const blend = members[0].numbers.blend;
    const residual = [];

    const colour = new Uint8Array(W * H * 4);
    const normal = new Uint8Array(W * H * 4);
    const roughMetal = new Uint8Array(W * H * 4);
    // Where no place lies: mid grey (see-through on the see-through sheet), a flat normal, rough 1 and metal 0.
    const fill = (data, r, g, b, a) => { data[0] = r; data[1] = g; data[2] = b; data[3] = a; new Uint32Array(data.buffer).fill(new Uint32Array(data.buffer, 0, 1)[0]); };
    fill(colour, 128, 128, 128, blend ? 0 : 255); fill(normal, 128, 128, 255, 255); fill(roughMetal, 0, 255, 0, 255);
    const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    const toSrgb = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
    const byte = (x) => Math.max(0, Math.min(255, Math.round(x)));
    /**
     * A picture drawn out to a place with its gutter, repeating: bytes copied one to one when the place has the
     * picture's own pixels, else each pixel the mean of `sub` x `sub` samples, each read between its four neighbours.
     */
    const drawn = (pic, p, sub) => {
      const w = p.rw + p.gl + p.gr, h = p.rh + p.gt + p.gb;
      const fx = pic.w / p.w, fy = pic.h / p.h;
      const stepX = (p.px1 - p.px0) / p.rw, stepY = (p.py1 - p.py0) / p.rh;
      const wrap = (i, n) => ((i % n) + n) % n;
      if (fx === 1 && fy === 1 && stepX === 1 && stepY === 1) {
        const out = new Uint8Array(w * h * 4);
        const column = new Int32Array(w);
        for (let x = 0; x < w; x++) column[x] = wrap(p.px0 + x - p.gl, pic.w) * 4;
        for (let y = 0; y < h; y++) {
          const row = wrap(p.py0 + y - p.gt, pic.h) * pic.w * 4;
          for (let x = 0, o = y * w * 4; x < w; x++, o += 4) {
            const i = row + column[x];
            out[o] = pic.data[i]; out[o + 1] = pic.data[i + 1]; out[o + 2] = pic.data[i + 2]; out[o + 3] = pic.data[i + 3];
          }
        }
        return out;
      }
      const out = new Float32Array(w * h * 4);
      const xa = new Int32Array(w * sub), xb = new Int32Array(w * sub), tx = new Float64Array(w * sub);
      for (let x = 0; x < w; x++) for (let i = 0; i < sub; i++) {
        const sx = (p.px0 + (x - p.gl + (i + 0.5) / sub) * stepX) * fx - 0.5;
        const x0 = Math.floor(sx);
        xa[x * sub + i] = wrap(x0, pic.w) * 4; xb[x * sub + i] = wrap(x0 + 1, pic.w) * 4; tx[x * sub + i] = sx - x0;
      }
      const n = sub * sub;
      for (let y = 0; y < h; y++) for (let j = 0; j < sub; j++) {
        const sy = (p.py0 + (y - p.gt + (j + 0.5) / sub) * stepY) * fy - 0.5;
        const y0 = Math.floor(sy), ty = sy - y0;
        const ra = wrap(y0, pic.h) * pic.w * 4, rb = wrap(y0 + 1, pic.h) * pic.w * 4;
        for (let x = 0, o = y * w * 4; x < w; x++, o += 4) for (let i = 0; i < sub; i++) {
          const k = x * sub + i, t = tx[k];
          for (let c = 0; c < 4; c++) {
            const top = pic.data[ra + xa[k] + c] * (1 - t) + pic.data[ra + xb[k] + c] * t;
            const low = pic.data[rb + xa[k] + c] * (1 - t) + pic.data[rb + xb[k] + c] * t;
            out[o + c] += (top * (1 - ty) + low * ty) / n;
          }
        }
      }
      return out;
    };
    for (const p of members) {
      const n = p.numbers;
      const sub = Math.max(1, Math.ceil((p.px1 - p.px0) / p.rw - 1e-9), Math.ceil((p.py1 - p.py0) / p.rh - 1e-9));
      // The alpha a pixel of this material gets in the rough-metal picture: its reflectance at normal incidence over the sheet's.
      // With the specular picture (the default) the alpha is the material's own strength and the small picture holds
      // its own reflectance at normal incidence; without it (--no-specular-picture) one number has to do for both.
      const wanted = opt.specularPicture ? n.specular : (n.specular * n.specularColour * f0(n.ior)) / (sheetSpecularColour * f0(sheetIor));
      const alpha = Math.min(1, wanted);
      const exact = opt.specularPicture || (Math.abs(n.ior - sheetIor) < 1e-6 && Math.abs(n.specularColour - sheetSpecularColour) < 1e-6);
      p.reflectance = (n.specularColour * f0(n.ior)) / f0(sheetIor);
      if (!exact) residual.push({ material: p.name, ior: n.ior, specularFactor: n.specular, specularColourFactor: n.specularColour, alphaWritten: +alpha.toFixed(4), reflectanceAtNormalIncidenceOverToday: +(alpha / wanted).toFixed(4), strengthAtGrazingOverToday: +(alpha / n.specular).toFixed(4) });
      p.specularAlpha = alpha;
      const coat = byte((sheetCoat > 0 ? n.clearcoat / sheetCoat : 0) * 255), alphaByte = byte(alpha * 255);
      const plainColour = n.colourFactor.slice(0, 3).every((x) => x === 1);
      const c = drawn(p.pictures.colour, p, sub), v = drawn(p.pictures.normal, p, sub), r = drawn(p.pictures.roughMetal, p, sub);
      const hasAlpha = p.pictures.colour.alpha;
      // A normal copied one to one at the sheet's own scale keeps today's bytes; any other has its sideways numbers
      // scaled and is left at the length it has (see sheetNormalScale).
      const normalOver = n.normalScale / sheetNormalScale;
      p.normalOver = normalOver;
      const normalAsIs = v instanceof Uint8Array && normalOver === 1;
      const w = p.rw + p.gl + p.gr, h = p.rh + p.gt + p.gb;
      const start = (y) => ((p.y - p.gt + y) * W + (p.x - p.gl)) * 4;
      // Colour: the factor baked in linear light; see-through only on the see-through sheet.
      const alphaFactor = n.colourFactor[3];
      if (c instanceof Uint8Array && plainColour) for (let y = 0; y < h; y++) colour.set(c.subarray(y * w * 4, (y + 1) * w * 4), start(y));
      else for (let y = 0; y < h; y++) for (let x = 0, i = y * w * 4, o = start(y); x < w; x++, i += 4, o += 4) {
        if (plainColour) { colour[o] = byte(c[i]); colour[o + 1] = byte(c[i + 1]); colour[o + 2] = byte(c[i + 2]); }
        else for (let k = 0; k < 3; k++) colour[o + k] = byte(toSrgb(toLinear(c[i + k] / 255) * n.colourFactor[k]) * 255);
        colour[o + 3] = c[i + 3];
      }
      for (let y = 0; y < h; y++) for (let x = 0, o = start(y) + 3; x < w; x++, o += 4) colour[o] = blend ? byte((hasAlpha ? colour[o] : 255) * alphaFactor) : 255;
      // Normal.
      if (normalAsIs) for (let y = 0; y < h; y++) normal.set(v.subarray(y * w * 4, (y + 1) * w * 4), start(y));
      else for (let y = 0; y < h; y++) for (let x = 0, i = y * w * 4, o = start(y); x < w; x++, i += 4, o += 4) {
        normal[o] = byte((v[i] - 127.5) * normalOver + 127.5); normal[o + 1] = byte((v[i + 1] - 127.5) * normalOver + 127.5); normal[o + 2] = byte(v[i + 2]);
      }
      for (let y = 0; y < h; y++) for (let x = 0, o = start(y) + 3; x < w; x++, o += 4) normal[o] = 255;
      // Rough-metal: clearcoat in red, rough in green, metal in blue, specular strength in alpha.
      const asIs = r instanceof Uint8Array && n.rough === 1 && n.metal === 1;
      for (let y = 0; y < h; y++) for (let x = 0, i = y * w * 4, o = start(y); x < w; x++, i += 4, o += 4) {
        roughMetal[o] = coat; roughMetal[o + 3] = alphaByte;
        if (asIs) { roughMetal[o + 1] = r[i + 1]; roughMetal[o + 2] = r[i + 2]; }
        else { roughMetal[o + 1] = byte(r[i + 1] * n.rough); roughMetal[o + 2] = byte(r[i + 2] * n.metal); }
      }
    }

    const jpeg = (data) => Buffer.from(jpegjs.encode({ data, width: W, height: H }, opt.quality).data);
    const png = (data) => PNG.sync.write({ data: Buffer.from(data.buffer, data.byteOffset, data.length), width: W, height: H }, { colorType: 6, inputColorType: 6, inputHasAlpha: true, deflateLevel: 9, filterType: 4 });
    const loss = !opt.lossless;
    const made = [
      { what: "colour", bytes: blend || !loss ? png(colour) : jpeg(colour), mimeType: blend || !loss ? "image/png" : "image/jpeg" },
      { what: "normal", bytes: loss ? jpeg(normal) : png(normal), mimeType: loss ? "image/jpeg" : "image/png" },
      { what: "roughmetal", bytes: png(roughMetal), mimeType: "image/png" },
    ];
    // THE SPECULAR PICTURE. One material has one index of refraction and one specular colour factor, and the sheet's
    // things differ in both. What they change is one number a thing: its reflectance at normal incidence. The small
    // picture holds that number for each place, over the sheet's greatest (the sheet's specular colour factor), as
    // KHR_materials_specular's specularColorTexture (grey, sRGB as that extension reads it). It is the same number
    // over a whole place, so it is small: one pixel for CELL x CELL of the sheet, read at its nearest pixel with no
    // smaller copies. CELL is no wider than the two gutters between two places, so no pixel of it lies on two.
    let CELL = 1;
    while (CELL * 2 <= Math.max(1, 2 * G) && CELL < 16 && W % (CELL * 2) === 0 && H % (CELL * 2) === 0) CELL *= 2;
    const sheetReflectance = Math.max(...members.map((p) => p.reflectance));
    const needsSpecularPicture = opt.specularPicture && !opt.own && members.some((p) => Math.abs(p.reflectance - sheetReflectance) > 1e-6);
    let specularSize = null;
    if (needsSpecularPicture) {
      const sw = W / CELL, sh = H / CELL;
      const small = new Uint8Array(sw * sh * 4).fill(255);
      const owner = new Int16Array(sw * sh).fill(-1);
      members.forEach((p, k) => {
        const value = byte(toSrgb(p.reflectance / sheetReflectance) * 255);
        p.reflectanceWritten = toLinear(value / 255) * sheetReflectance;
        for (let y = Math.floor(p.y / CELL); y <= Math.floor((p.y + p.rh - 1) / CELL); y++) for (let x = Math.floor(p.x / CELL); x <= Math.floor((p.x + p.rw - 1) / CELL); x++) {
          const i = y * sw + x;
          if (owner[i] >= 0 && owner[i] !== k) throw new Error(`the ${sheetName} sheet: a pixel of the specular picture lies on two places (${members[owner[i]].name}, ${p.name}); give a wider --gutter`);
          owner[i] = k; small[i * 4] = value; small[i * 4 + 1] = value; small[i * 4 + 2] = value;
        }
      });
      const bytes = PNG.sync.write({ data: Buffer.from(small.buffer), width: sw, height: sh }, { colorType: 6, inputColorType: 6, inputHasAlpha: true, deflateLevel: 9, filterType: 4 });
      made.push({ what: "specular", bytes, mimeType: "image/png", sampler: nearestSampler(), size: [sw, sh] });
      specularSize = [sw, sh];
    }
    const textureAt = {};
    for (const m of made) {
      images.push({ name: `table.sheet.${sheetName}.${m.what}`, mimeType: m.mimeType, bufferView: putBytes(m.bytes) });
      textures.push({ sampler: m.sampler ?? 0, source: images.length - 1 });
      textureAt[m.what] = textures.length - 1;
      pictureFiles.push({ name: `${sheetName}.${m.what}.${m.mimeType === "image/png" ? "png" : "jpg"}`, bytes: m.bytes });
    }
    const sheetColourFactor = opt.specularPicture && !opt.own ? sheetReflectance : sheetSpecularColour;
    const extensions = { KHR_materials_specular: { specularColorFactor: [sheetColourFactor, sheetColourFactor, sheetColourFactor], specularTexture: { index: textureAt.roughmetal }, ...(needsSpecularPicture ? { specularColorTexture: { index: textureAt.specular } } : {}) } };
    if (Math.abs(sheetIor - 1.5) > 1e-9) extensions.KHR_materials_ior = { ior: sheetIor };
    if (sheetCoat > 0) extensions.KHR_materials_clearcoat = { clearcoatFactor: sheetCoat, clearcoatTexture: { index: textureAt.roughmetal }, ...([...coatRoughness][0] ? { clearcoatRoughnessFactor: [...coatRoughness][0] } : {}) };
    const regions = {};
    for (const p of members) regions[p.name] = { x: p.x, y: p.y, width: p.rw, height: p.rh, of: [p.px0, p.py0, p.px1, p.py1], ofPicture: [p.w, p.h], scale: p.scale };
    materials.push({
      name: `table.sheet.${sheetName}`,
      ...(blend ? { alphaMode: "BLEND" } : {}),
      ...(members.some((p) => p.numbers.doubleSided) ? { doubleSided: true } : {}),
      normalTexture: { index: textureAt.normal, ...(sheetNormalScale !== 1 ? { scale: sheetNormalScale } : {}) },
      pbrMetallicRoughness: { baseColorTexture: { index: textureAt.colour }, metallicRoughnessTexture: { index: textureAt.roughmetal } },
      extensions,
      extras: { packedBy: TOOL, sheet: sheetName, size: [W, H], gutter: G, regions },
    });
    sheetMaterial.set(sheetName, materials.length - 1);
    // --own-materials (a measuring aid, not for the page): each old material stays a material of its own, with its
    // own index, specular and clearcoat numbers, reading the sheet's three pictures.
    if (opt.own) for (const p of members) {
      const n = p.numbers, ext = {};
      if (n.specular !== 1 || n.specularColour !== 1) ext.KHR_materials_specular = { ...(n.specular !== 1 ? { specularFactor: n.specular } : {}), ...(n.specularColour !== 1 ? { specularColorFactor: [n.specularColour, n.specularColour, n.specularColour] } : {}) };
      if (Math.abs(n.ior - 1.5) > 1e-9) ext.KHR_materials_ior = { ior: n.ior };
      if (n.clearcoat > 0) ext.KHR_materials_clearcoat = { clearcoatFactor: n.clearcoat, ...(n.clearcoatRoughness ? { clearcoatRoughnessFactor: n.clearcoatRoughness } : {}) };
      // --own-samplers (with --own-materials): each such material also reads the sheet through textures of its own, so
      // that what the page sets on one thing's picture (its anisotropy) does not reach another's.
      const mine = { ...textureAt };
      if (opt.ownSamplers) { samplers.push({ ...samplers[0] }); for (const what of ["colour", "normal", "roughmetal"]) { textures.push({ sampler: samplers.length - 1, source: textures[textureAt[what]].source }); mine[what] = textures.length - 1; } }
      materials.push({ name: p.name, ...(blend ? { alphaMode: "BLEND" } : {}), ...(n.doubleSided ? { doubleSided: true } : {}), normalTexture: { index: mine.normal, ...(sheetNormalScale !== 1 ? { scale: sheetNormalScale } : {}) }, pbrMetallicRoughness: { baseColorTexture: { index: mine.colour }, metallicRoughnessTexture: { index: mine.roughmetal } }, ...(Object.keys(ext).length ? { extensions: ext } : {}), extras: { packedBy: TOOL, sheet: sheetName, ownMaterial: true } });
      ownMaterial.set(p.name, materials.length - 1);
    }
    const before = new Set();
    for (const p of members) for (const pic of Object.values(p.pictures)) before.add(pic);
    record.sheets.push({
      sheet: sheetName, file: outPath, material: `table.sheet.${sheetName}`, size: [W, H], gutter: G,
      pictures: made.map((m) => ({ what: m.what, mimeType: m.mimeType, bytes: m.bytes.length, sha256: sha(m.bytes) })),
      memoryBytes: Math.round(3 * W * H * 4 * (4 / 3)) + (specularSize ? specularSize[0] * specularSize[1] * 4 : 0),
      specularPicture: specularSize ? { size: specularSize, cell: CELL, memoryBytes: specularSize[0] * specularSize[1] * 4, reads: "nearest pixel, no smaller copies" } : null,
      memoryBytesBefore: Math.round([...before].reduce((s, pic) => s + pic.w * pic.h * 4 * (4 / 3), 0)),
      picturesBefore: before.size, materialsBefore: members.length,
      pixelsUsed: members.reduce((s, p) => s + p.rw * p.rh, 0), pixelsWithGutters: rects.reduce((s, r) => s + r.w * r.h, 0),
      ior: sheetIor, specularColourFactor: sheetColourFactor, clearcoatFactor: sheetCoat, specularResidual: residual,
      places: members.map((p) => ({ material: p.name, x: p.x, y: p.y, width: p.rw, height: p.rh, ofPicturePixels: [p.px0, p.py0, p.px1, p.py1], picture: [p.w, p.h], scale: p.scale, repeats: p.repeats, normalScale: p.numbers.normalScale, normalScaleOverSheet: +p.normalOver.toFixed(6), metalFactorBaked: p.numbers.metal, roughFactorBaked: p.numbers.rough, clearcoat: p.numbers.clearcoat, specularAlpha: +p.specularAlpha.toFixed(4), ior: p.numbers.ior, specularFactor: p.numbers.specular, specularColourFactor: p.numbers.specularColour, reflectanceOverSheetIndex: +p.reflectance.toFixed(5), ...(p.reflectanceWritten !== undefined ? { reflectanceWritten: +p.reflectanceWritten.toFixed(5), reflectanceWrittenOverToday: +(p.reflectanceWritten / p.reflectance).toFixed(4) } : {}) })),
    });
  }

  // ---- kept materials (the cards): their pictures byte for byte ----
  const keptAt = new Map();
  const keptTexture = new Map();
  const keepTexture = (ref) => {
    if (!ref) return ref;
    if (!keptTexture.has(ref.index)) {
      const t = gltf.textures[ref.index];
      const im = gltf.images[t.source];
      const s = gltf.samplers?.[t.sampler];
      let samplerAt;
      if (s) { const text = JSON.stringify(s); samplerAt = samplers.findIndex((x) => JSON.stringify(x) === text); if (samplerAt < 0) { samplers.push(s); samplerAt = samplers.length - 1; } }
      images.push({ name: im.name, mimeType: im.mimeType, bufferView: putBytes(Buffer.from(file.imageBytes(t.source))) });
      textures.push({ ...(samplerAt !== undefined ? { sampler: samplerAt } : {}), source: images.length - 1 });
      keptTexture.set(ref.index, textures.length - 1);
    }
    return { ...ref, index: keptTexture.get(ref.index) };
  };
  for (const index of [...keptMaterials].sort((a, b) => a - b)) {
    const m = gltf.materials[index];
    const pbr = m.pbrMetallicRoughness ?? {};
    materials.push({ ...m, ...(m.normalTexture ? { normalTexture: keepTexture(m.normalTexture) } : {}), ...(m.occlusionTexture ? { occlusionTexture: keepTexture(m.occlusionTexture) } : {}), ...(m.emissiveTexture ? { emissiveTexture: keepTexture(m.emissiveTexture) } : {}), pbrMetallicRoughness: { ...pbr, ...(pbr.baseColorTexture ? { baseColorTexture: keepTexture(pbr.baseColorTexture) } : {}), ...(pbr.metallicRoughnessTexture ? { metallicRoughnessTexture: keepTexture(pbr.metallicRoughnessTexture) } : {}) } });
    if (JSON.stringify(m.extensions ?? {}).includes('"index"')) throw new Error(`${m.name}: a kept material with a picture in an extension is not carried`);
    keptAt.set(index, materials.length - 1);
  }

  // ---- the shapes ----
  const builtRuns = runs.map((r) => {
    const scale = r.node.scale ?? [1, 1, 1];
    const pos = file.read(r.primitive.attributes.POSITION);
    if (r.kept) {
      const uv = file.read(r.primitive.attributes.TEXCOORD_0);
      const index = file.read(r.primitive.indices);
      const m = gltf.materials[r.primitive.material];
      const pic = pictureOf(file, m.pbrMetallicRoughness.baseColorTexture.index);
      const a = areas(pos, scale, uv, index);
      record.shapes.push({ file: outPath, shape: r.mesh.name, run: r.primitiveIndex, materialBefore: m.name, materialAfter: m.name, sheet: null, kept: true, trianglesBefore: index.length / 3, trianglesAfter: index.length / 3, cornersBefore: uv.length / 2, cornersAfter: uv.length / 2, pixelsAMetreBefore: +Math.sqrt((a.inUv * pic.w * pic.h) / a.world).toFixed(1), pixelsAMetreAfter: +Math.sqrt((a.inUv * pic.w * pic.h) / a.world).toFixed(1), ratio: 1, uvAfter: null, uvInside: null });
      return { ...r, material: keptAt.get(r.primitive.material) };
    }
    const p = places.get(r.primitive.material);
    const n = r.from.length;
    const uv = new Float32Array(n * 2);
    let lo = [Infinity, Infinity], hi = [-Infinity, -Infinity];
    for (let i = 0; i < n; i++) {
      const u = Math.fround((p.x + ((r.uv[i * 2] * p.w - p.px0) / (p.px1 - p.px0)) * p.rw) / p.W);
      const v = Math.fround((p.y + ((r.uv[i * 2 + 1] * p.h - p.py0) / (p.py1 - p.py0)) * p.rh) / p.H);
      uv[i * 2] = u; uv[i * 2 + 1] = v;
      lo = [Math.min(lo[0], u), Math.min(lo[1], v)]; hi = [Math.max(hi[0], u), Math.max(hi[1], v)];
    }
    const doubled = n !== r.oldCount;
    const grown = (accessor, width) => {
      const old = file.read(accessor);
      if (!(old instanceof Float32Array)) throw new Error(`${r.mesh.name}: an attribute that is not floats`);
      const out = new Float32Array(n * width);
      for (let i = 0; i < n; i++) for (let k = 0; k < width; k++) out[i * width + k] = old[r.from[i] * width + k];
      return out;
    };
    const before = areas(pos, scale, r.oldUv, r.oldIndex);
    const newPos = doubled ? grown(r.primitive.attributes.POSITION, 3) : pos;
    const after = areas(newPos, scale, uv, r.index);
    const colourPic = p.pictures.colour;
    const beforeDensity = Math.sqrt((before.inUv * colourPic.w * colourPic.h) / before.world);
    const afterDensity = Math.sqrt((after.inUv * p.W * p.H) / after.world);
    record.shapes.push({ file: outPath, shape: r.mesh.name, run: r.primitiveIndex, materialBefore: p.name, materialAfter: `table.sheet.${p.sheet}`, sheet: p.sheet, kept: false, trianglesBefore: r.oldIndex.length / 3, trianglesAfter: r.index.length / 3, cornersBefore: r.oldCount, cornersAfter: n, pixelsAMetreBefore: +beforeDensity.toFixed(1), pixelsAMetreAfter: +afterDensity.toFixed(1), ratio: +(afterDensity / beforeDensity).toFixed(4), uvBefore: [[...r.oldUv].reduce((a, x, i) => (i % 2 ? a : Math.min(a, x)), Infinity), [...r.oldUv].reduce((a, x, i) => (i % 2 ? Math.min(a, x) : a), Infinity), [...r.oldUv].reduce((a, x, i) => (i % 2 ? a : Math.max(a, x)), -Infinity), [...r.oldUv].reduce((a, x, i) => (i % 2 ? Math.max(a, x) : a), -Infinity)].map((x) => +x.toFixed(4)), uvAfter: [lo[0], lo[1], hi[0], hi[1]].map((x) => +x.toFixed(5)), uvInside: lo[0] >= 0 && lo[1] >= 0 && hi[0] <= 1 && hi[1] <= 1 });
    return { ...r, material: opt.own ? ownMaterial.get(p.name) : sheetMaterial.get(p.sheet), newUv: uv, doubled, grown, n };
  });

  const meshes = [];
  let nodes;
  if (!merge) {
    gltf.meshes.forEach((mesh, meshIndex) => {
      const primitives = builtRuns.filter((r) => r.meshIndex === meshIndex).map((r) => {
        const p = r.primitive;
        if (r.kept) return { ...p, attributes: Object.fromEntries(Object.entries(p.attributes).map(([k, a]) => [k, carry(a, 34962)])), indices: carry(p.indices, 34963), material: r.material };
        const attributes = {};
        for (const [k, a] of Object.entries(p.attributes)) {
          if (k === "TEXCOORD_0") attributes[k] = put(r.newUv, 5126, "VEC2", 34962);
          else if (!r.doubled) attributes[k] = carry(a, 34962);
          else { const old = gltf.accessors[a]; attributes[k] = put(r.grown(a, COUNT[old.type]), 5126, old.type, 34962, k === "POSITION" ? { min: old.min, max: old.max } : {}); }
        }
        const oldIndex = gltf.accessors[p.indices];
        const indices = !r.doubled ? carry(p.indices, 34963) : r.n <= 65535 && oldIndex.componentType !== 5125 ? put(Uint16Array.from(r.index), 5123, "SCALAR", 34963) : put(r.index, 5125, "SCALAR", 34963);
        return { ...p, attributes, indices, material: r.material };
      });
      meshes.push({ ...mesh, primitives });
    });
    nodes = gltf.nodes;
  } else {
    for (const n of gltf.nodes) {
      if (n.mesh === undefined || n.children?.length) throw new Error(`${inPath}: --merge-table reads a file whose every node is one shape with no children (${n.name})`);
      for (const k of ["translation", "rotation", "scale", "matrix"]) if (n[k]) throw new Error(`${inPath}: --merge-table: the node ${n.name} is moved, turned or scaled; its shape is not where its numbers say`);
    }
    for (const name of FLAT) if (!gltf.meshes.some((m) => m.name === name)) throw new Error(`${inPath}: --merge-table: the flat shape ${name} is not in the file`);
    if (builtRuns.some((r) => r.kept)) throw new Error(`${inPath}: --merge-table: a kept shape cannot be merged`);
    nodes = [];
    for (const [group, flat] of [[opt.names.cast, false], [opt.names.flat, true]]) {
      const parts = builtRuns.filter((r) => FLAT.includes(r.mesh.name) === flat);
      const material = new Set(parts.map((r) => r.material));
      if (material.size !== 1) throw new Error(`${group}: its parts are not on one sheet`);
      const total = parts.reduce((s, r) => s + r.n, 0);
      const triangles = parts.reduce((s, r) => s + r.index.length / 3, 0);
      const names = ["POSITION", "NORMAL", "TEXCOORD_0", "TANGENT"].filter((k) => parts.every((r) => r.primitive.attributes[k] !== undefined));
      for (const r of parts) for (const k of Object.keys(r.primitive.attributes)) if (!names.includes(k)) throw new Error(`${group}: ${r.mesh.name} has ${k} and another part has not`);
      const all = Object.fromEntries(names.map((k) => [k, new Float32Array(total * (k === "TEXCOORD_0" ? 2 : k === "TANGENT" ? 4 : 3))]));
      const index = total <= 65535 ? new Uint16Array(triangles * 3) : new Uint32Array(triangles * 3);
      let v0 = 0, i0 = 0;
      const where = [];
      for (const r of parts) {
        for (const k of names) all[k].set(k === "TEXCOORD_0" ? r.newUv : r.grown(r.primitive.attributes[k], k === "TANGENT" ? 4 : 3), v0 * (k === "TEXCOORD_0" ? 2 : k === "TANGENT" ? 4 : 3));
        for (let i = 0; i < r.index.length; i++) index[i0 + i] = r.index[i] + v0;
        where.push({ name: r.mesh.name, run: r.primitiveIndex, start: i0, count: r.index.length, firstCorner: v0, corners: r.n });
        v0 += r.n; i0 += r.index.length;
      }
      const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < total; i++) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], all.POSITION[i * 3 + k]); max[k] = Math.max(max[k], all.POSITION[i * 3 + k]); }
      const attributes = Object.fromEntries(names.map((k) => [k, put(all[k], 5126, k === "TEXCOORD_0" ? "VEC2" : k === "TANGENT" ? "VEC4" : "VEC3", 34962, k === "POSITION" ? { min, max } : {})]));
      meshes.push({ name: group, primitives: [{ attributes, indices: put(index, total <= 65535 ? 5123 : 5125, "SCALAR", 34963), material: [...material][0] }] });
      nodes.push({ name: group, mesh: meshes.length - 1, extras: { castShadow: !flat, mergedBy: TOOL, runs: where } });
      record.shapes.push({ file: outPath, shape: group, merged: true, castShadow: !flat, from: where.map((w) => w.name), trianglesBefore: triangles, trianglesAfter: triangles, cornersAfter: total });
    }
  }

  const pad = (4 - (length % 4)) % 4;
  if (pad) { chunks.push(Buffer.alloc(pad)); length += pad; }
  const used = new Set();
  for (const m of materials) for (const e of Object.keys(m.extensions ?? {})) used.add(e);
  const { extensionsUsed: _used, images: _images, textures: _textures, samplers: _samplers, materials: _materials, meshes: _meshes, nodes: _nodes, accessors: _accessors, bufferViews: _views, buffers: _buffers, scenes, ...rest } = gltf;
  const outJson = {
    ...rest,
    ...(used.size ? { extensionsUsed: [...used].sort() } : {}),
    scenes: merge ? scenes.map((s) => ({ ...s, nodes: nodes.map((_, i) => i) })) : scenes,
    nodes, materials, meshes, textures, images, accessors, bufferViews: views, samplers, buffers: [{ byteLength: length }],
  };
  let text = Buffer.from(JSON.stringify(outJson), "utf8");
  if (text.length % 4) text = Buffer.concat([text, Buffer.alloc(4 - (text.length % 4), 0x20)]);
  const head = Buffer.alloc(12);
  head.write("glTF", 0, "ascii"); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + text.length + 8 + length, 8);
  const jh = Buffer.alloc(8); jh.writeUInt32LE(text.length, 0); jh.write("JSON", 4, "ascii");
  const bh = Buffer.alloc(8); bh.writeUInt32LE(length, 0); bh.write("BIN\0", 4, "ascii");
  const out = Buffer.concat([head, jh, text, bh, ...chunks]);
  mkdirSync(dirname(resolve(outPath)), { recursive: true });
  writeFileSync(outPath, out);
  record.files.push({
    from: { file: inPath, bytes: file.raw.length, sha256: sha(file.raw), shapes: gltf.meshes.length, runs: runs.length, materials: gltf.materials.length, pictures: (gltf.images ?? []).length, triangles: runs.reduce((s, r) => s + gltf.accessors[r.primitive.indices].count / 3, 0) },
    to: { file: outPath, bytes: out.length, sha256: sha(out), shapes: meshes.length, runs: meshes.reduce((s, m) => s + m.primitives.length, 0), materials: materials.length, pictures: images.length, triangles: meshes.reduce((s, m) => s + m.primitives.reduce((q, p) => q + accessors[p.indices].count / 3, 0), 0) },
  });
};

pack(tableIn, tableOut, () => "table", opt.mode === "merge-table");
pack(propsIn, propsOut, (_m, numbers) => (numbers.blend ? "clear" : "solid"), false);
for (const name of opt.keep) if (!keepMet.has(name)) { console.error(`${TOOL}: --keep ${name}: neither file has a material of that name (the files are written as if it were not asked)`); process.exitCode = 1; }
if (record.unknownScale) { const known = record.unknownScale.filter((n) => !record.sheets.some((s) => s.places.some((p) => p.material === n))); if (known.length) throw new Error(`--scale names a material that is in neither file: ${known.join(", ")}`); delete record.unknownScale; }

if (opt.pictures) {
  mkdirSync(opt.pictures, { recursive: true });
  for (const p of pictureFiles) writeFileSync(join(opt.pictures, p.name), p.bytes);
}
const mb = (n) => (n / 1048576).toFixed(2);
for (const s of record.sheets) {
  console.log(`sheet ${s.sheet}: ${s.size[0]}x${s.size[1]}, ${s.materialsBefore} materials and ${s.picturesBefore} pictures into 1 and ${s.pictures.length}; pictures' memory ${mb(s.memoryBytesBefore)} MB -> ${mb(s.memoryBytes)} MB; ${((100 * s.pixelsWithGutters) / (s.size[0] * s.size[1])).toFixed(0)}% of the sheet used; in the file ${s.pictures.map((p) => `${p.what} ${p.bytes}`).join(", ")} bytes`);
  for (const r of s.specularResidual) console.log(`    specular of ${r.material}: reflectance at normal incidence ${r.reflectanceAtNormalIncidenceOverToday} of today's, strength at grazing ${r.strengthAtGrazingOverToday} of today's`);
}
const low = record.shapes.filter((s) => s.ratio !== undefined && s.ratio < 0.8);
for (const s of low) console.log(`    UNDER 0.8 of today's pixels a metre: ${s.shape} (${s.materialBefore}) ${s.pixelsAMetreBefore} -> ${s.pixelsAMetreAfter}`);
const outside = record.shapes.filter((s) => s.uvInside === false);
if (outside.length) throw new Error(`UVs outside 0 to 1 after packing: ${outside.map((s) => s.shape).join(", ")}`);
for (const f of record.files) {
  console.log(`${f.to.file}: ${f.from.shapes} shapes, ${f.from.materials} materials, ${f.from.pictures} pictures, ${f.from.triangles} triangles, ${f.from.bytes} bytes -> ${f.to.shapes} shapes, ${f.to.materials} materials, ${f.to.pictures} pictures, ${f.to.triangles} triangles, ${f.to.bytes} bytes; sha256 ${f.to.sha256}`);
  if (f.from.triangles !== f.to.triangles) throw new Error(`${f.to.file}: the triangles changed (${f.from.triangles} -> ${f.to.triangles})`);
}
if (opt.record) { mkdirSync(dirname(resolve(opt.record)), { recursive: true }); writeFileSync(opt.record, `${JSON.stringify(record, null, 2)}\n`); }
