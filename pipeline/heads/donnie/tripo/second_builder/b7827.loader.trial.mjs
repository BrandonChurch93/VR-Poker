// B7827 5 (i): WHETHER THREE'S LOADER DECODES A PICTURE IN NODE: THE TRIAL. Rule and forecasts F208 to F212 in B7827_5_1_2_0.
// Pushed BEFORE it is run. Plain node; no test file imported; no start; nothing written but its json. The stand-ins are those
// of tests/scene.men.heads.test.ts lines 39 to 41 (self; createImageBitmap giving a 1 by 1 thing), with a count added.
// usage: node b7827.loader.trial.mjs <tree> <scratch film head> <out.json>
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
const [tree, scratch, fout] = process.argv.slice(2);
const g = globalThis; const calls = [];
if (typeof g.self === "undefined") g.self = globalThis;
const had = typeof g.createImageBitmap;
g.createImageBitmap = async (blob) => { calls.push(blob && typeof blob.size === "number" ? blob.size : -1); return { width: 1, height: 1, close() {} }; };
const { GLTFLoader } = await import(pathToFileURL(tree + "/node_modules/three/examples/jsm/loaders/GLTFLoader.js").href);
const sha8 = (b) => createHash("sha256").update(b).digest("hex").slice(0, 8);
const zeroPictures = (buf) => {
  const b = Buffer.from(buf); const jl = b.readUInt32LE(12); const json = JSON.parse(b.subarray(20, 20 + jl).toString("utf8")); const bin0 = 20 + jl + 8; let n = 0, bytes = 0;
  for (const im of json.images ?? []) { if (im.bufferView === undefined) continue; const v = json.bufferViews[im.bufferView]; const o = bin0 + (v.byteOffset ?? 0); b.fill(0, o, o + v.byteLength); n++; bytes += v.byteLength; }
  return { b, n, bytes };
};
const parse = (b) => new Promise((ok, no) => new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), "", ok, no));
const one = async (name, b) => {
  calls.length = 0; const errs = []; const ce = console.error; console.error = (...a) => errs.push(a.map(String).join(" ").slice(0, 160));
  const o = { name, bytes: b.length, sha256: sha8(b) };
  try {
    const x = await parse(b); let meshes = 0; const pics = new Set();
    x.scene.traverse((m) => { if (m.isMesh) { meshes++; for (const mat of Array.isArray(m.material) ? m.material : [m.material]) for (const k of ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "emissiveMap"]) if (mat[k]) pics.add(mat[k]); } });
    o.parses = true; o.meshes = meshes; o.picturesOnMaterials = pics.size; o.pictureSizes = [...pics].map((t) => [t.image?.width ?? null, t.image?.height ?? null, t.image?.data ? "has data" : "no px"]);
  } catch (e) { o.parses = false; o.error = String(e).slice(0, 200); }
  console.error = ce; o.standInCalls = calls.length; o.standInBytes = [...calls]; o.errorsPrinted = errs; return o;
};
const page = readFileSync(tree + "/public/assets/men/donnie-head.film.glb"); const scr = readFileSync(scratch); const z = zeroPictures(page);
const out = { what: "B7827 5 (i): whether three's GLTFLoader decodes a picture in node, by a trial on plain node with the tests' own stand-ins; no test file imported, no start, no file written but this", node: process.version, createImageBitmapBefore: had, runs: [] };
out.runs.push(await one("the page's film head", page)); out.runs.push(await one("my scratch film head", scr));
const r3 = await one("the page's film head, every picture's bytes set to 0 in memory", z.b); r3.picturesZeroed = z.n; r3.bytesZeroed = z.bytes; out.runs.push(r3);
for (const r of out.runs) console.log(JSON.stringify(r));
writeFileSync(fout, JSON.stringify(out, null, 1)); process.exit(0);
