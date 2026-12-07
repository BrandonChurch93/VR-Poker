// The sign of green in the hands' normal pictures (rulings B2719, 2 and B2755, 2).
//
// The hand files carry no tangents. three's GLTFLoader then sets the material's normalScale to (1, -1) and the
// page's shader builds the tangent frame from the picture's own u and v, so green over the middle leans the normal
// toward the picture's TOP. pipeline/blender/hands/normal_picture.py's `normal_rgb` is the one piece of maths that
// writes every normal picture of the hand files (build_hands.py, height_to_normal_png).
//
// Row 1 draws one known dent: a flat square facing the eye whose normal picture is one round hollow made by
// `normal_rgb`, loaded through three's GLTFLoader as the page loads the hands, with one light from above. A hollow
// lit from above has its upper wall in shade and its lower wall lit.
//   MEASURED Dec 7, 2026 with the writer as it stood (ny = -dh/drow): the flat 137.0, the upper wall 178.6, the
//   lower wall 0.0: the hollow was lit as a bump. With green turned over: 0.0 and 178.5.
//
// Row 2 reads the cloth's normal picture in the four hand files that stand: the groove under the hem (the height
// falls into it from the cuff's side, the sheet's v 0.188, and rises out of it on the sleeve's side, v 0.200; the
// sheet's v runs up the picture). As a hollow its wall on the cuff's side leans toward the picture's top (green
// over 128) and its wall on the sleeve's side toward the foot (green under 128).
//   MEASURED on the files as they stood at pass 53: film 111 and 144, rough 97 and 152 (a ridge).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

/** How far a wall of the drawn hollow must stand off the flat, of 255. */
const LEAST_WALL_OFF_FLAT = 20;
/** How far the median green of a wall of the hem's groove must stand off the middle (128), of 255. */
const LEAST_GREEN_OFF_MIDDLE = 8;
/** The groove's two walls, the sheet's v (from the picture's foot). */
const WALL_CUFF_V = 0.188;
const WALL_SLEEVE_V = 0.2;
/** Where the denim's own sheet lies on the rough tier's one sheet, in px of a sheet 1280 wide (x, from the foot, size). */
const ROUGH_DENIM = { x: 736, fromFoot: 528, size: 512, sheet: 1280 };

const PAGE = `<!doctype html><meta charset="utf-8">
<script type="importmap">{"imports":{"three":"/build/three.module.js","three/addons/":"/examples/jsm/"}}</script>
<canvas id="c" width="256" height="256"></canvas>
<script type="module">
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
const canvas = document.getElementById("c");
const renderer = new THREE.WebGLRenderer({ canvas, preserveDrawingBuffer: true });
renderer.setSize(256, 256, false);
const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
camera.position.set(0, 0, 5);
const light = new THREE.DirectionalLight(0xffffff, 3);
light.position.set(0, 1, 0.6);
scene.add(light);
const gltf = await new GLTFLoader().loadAsync("/square.glb");
scene.add(gltf.scene);
let about = null;
gltf.scene.traverse((o) => { if (o.material) about = { normalScale: o.material.normalScale.toArray(), tangents: Boolean(o.geometry.attributes.tangent) }; });
renderer.render(scene, camera);
const flat = document.createElement("canvas");
flat.width = 256; flat.height = 256;
const ctx = flat.getContext("2d");
ctx.drawImage(canvas, 0, 0);
const lumAt = (x, y) => { const d = ctx.getImageData(x - 4, y - 4, 9, 9).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; return s / 81; };
window.signRead = { ...about, three: THREE.REVISION, flat: lumAt(128, 20), upper: lumAt(128, 90), lower: lumAt(128, 166) };
</script>`;

type SignRead = { normalScale: [number, number]; tangents: boolean; three: string; flat: number; upper: number; lower: number };

const drawSquare = async (): Promise<SignRead> => {
  const dir = mkdtempSync(join(tmpdir(), "hands-normal-sign-"));
  execFileSync("python3", [resolve(process.cwd(), "pipeline/blender/hands/normal_picture.py"), "--square", join(dir, "square.glb")]);
  writeFileSync(join(dir, "index.html"), PAGE);
  const served = await serveDirs([dir, resolve(process.cwd(), "node_modules/three")]);
  const { browser, page } = await launch({ width: 300, height: 300 });
  try {
    await page.goto(served.address, { waitUntil: "load" });
    await page.waitForFunction("Boolean(window.signRead)", null, { timeout: 60000 });
    return (await page.evaluate("window.signRead")) as SignRead;
  } finally {
    await browser.close().catch(() => {});
    await served.close().catch(() => {});
    rmSync(dir, { recursive: true, force: true });
  }
};

type Picture = { width: number; height: number; rgb: Uint8Array };

const decodePng = (buf: Buffer): Picture => {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("not a PNG");
  let off = 8, width = 0, height = 0, colourType = 6, depth = 8;
  const idat: Buffer[] = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.subarray(off + 4, off + 8).toString("ascii");
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      depth = data[8]!;
      colourType = data[9]!;
      if (data[12] !== 0) throw new Error("an interlaced PNG is not read");
    } else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    off += 12 + len;
  }
  const bpp = colourType === 6 ? 4 : colourType === 2 ? 3 : 0;
  if (bpp === 0 || depth !== 8) throw new Error(`PNG colour type ${colourType}, depth ${depth} is not read`);
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * bpp;
  const rows = new Uint8Array(height * stride);
  const paeth = (a: number, b: number, c: number) => {
    const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const at = y * stride;
    const from = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const v = raw[from + x]!;
      const a = x >= bpp ? rows[at + x - bpp]! : 0;
      const b = y > 0 ? rows[at - stride + x]! : 0;
      const c = x >= bpp && y > 0 ? rows[at - stride + x - bpp]! : 0;
      rows[at + x] = filter === 1 ? (v + a) & 255 : filter === 2 ? (v + b) & 255 : filter === 3 ? (v + ((a + b) >> 1)) & 255 : filter === 4 ? (v + paeth(a, b, c)) & 255 : v;
    }
  }
  const rgb = new Uint8Array(width * height * 3);
  for (let i = 0; i < width * height; i++) for (let k = 0; k < 3; k++) rgb[i * 3 + k] = rows[i * bpp + k]!;
  return { width, height, rgb };
};

const pictureOf = (file: string, name: string): Picture => {
  const glb = readFileSync(resolve(__dirname, "../public/models/hands", file));
  const jsonLength = glb.readUInt32LE(12);
  const json = JSON.parse(glb.subarray(20, 20 + jsonLength).toString("utf8"));
  const bin = glb.subarray(20 + jsonLength + 8);
  const image = (json.images as { name: string; bufferView: number }[]).find((i) => i.name === name);
  if (!image) throw new Error(`${file} holds no picture named ${name}`);
  const view = json.bufferViews[image.bufferView];
  return decodePng(Buffer.from(bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength)));
};


const median = (a: number[]): number => {
  const s = [...a].sort((x, y) => x - y);
  return s.length % 2 ? s[s.length >> 1]! : (s[s.length / 2 - 1]! + s[s.length / 2]!) / 2;
};

/** The median green along the cloth's line at a v of its own sheet. */
const greenAt = (side: string, tier: string, v: number): number => {
  const p = tier === "film" ? pictureOf(`${side}-hand.film.glb`, "denim_normal") : pictureOf(`${side}-hand.rough.glb`, "rough_sheet_normal");
  const k = tier === "film" ? 1 : p.width / ROUGH_DENIM.sheet;
  const size = tier === "film" ? p.width : Math.round(ROUGH_DENIM.size * k);
  const x0 = tier === "film" ? 0 : Math.round(ROUGH_DENIM.x * k);
  const yTop = tier === "film" ? 0 : p.height - Math.round(ROUGH_DENIM.fromFoot * k);
  const y = yTop + Math.round((1 - v) * size - 0.5);
  const line: number[] = [];
  for (let x = x0; x < x0 + size; x++) line.push(p.rgb[(y * p.width + x) * 3 + 1]!);
  return median(line);
};

describe("the hands' normal pictures: green leans the normal toward the picture's top (rulings B2719, 2 and B2755, 2)", () => {
  it("a hollow written by the hands' writer, through the page's loader with no tangents, is lit as a hollow: upper wall in shade, lower wall lit", async () => {
    const r = await drawSquare();
    console.log(`[normal-sign] three r${r.three}; tangents ${r.tangents}; normalScale ${r.normalScale.join(", ")}; the flat ${r.flat.toFixed(1)}, the hollow's upper wall ${r.upper.toFixed(1)}, its lower wall ${r.lower.toFixed(1)}`);
    expect(r.tangents).toBe(false);
    expect(r.normalScale).toEqual([1, -1]);
    expect(r.upper).toBeLessThanOrEqual(r.flat - LEAST_WALL_OFF_FLAT);
    expect(r.lower).toBeGreaterThanOrEqual(r.flat + LEAST_WALL_OFF_FLAT);
  }, 120000);

  for (const side of ["left", "right"]) {
    for (const tier of ["film", "rough"]) {
      it(`${side}, ${tier}: the groove under the hem is a hollow in the cloth's normal picture that stands`, () => {
        const cuff = greenAt(side, tier, WALL_CUFF_V);
        const sleeve = greenAt(side, tier, WALL_SLEEVE_V);
        console.log(`[normal-sign] ${side} ${tier}: median green on the groove's wall on the cuff's side ${cuff}, on the sleeve's side ${sleeve}`);
        expect(cuff).toBeGreaterThanOrEqual(128 + LEAST_GREEN_OFF_MIDDLE);
        expect(sleeve).toBeLessThanOrEqual(128 - LEAST_GREEN_OFF_MIDDLE);
      });
    }
  }
});
