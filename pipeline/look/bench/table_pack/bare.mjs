#!/usr/bin/env node
// A bare page of the packer's own (the lead's ruling B658, Dec 5, 2026): one or more GLB files, each drawn alone
// by three's own loader under ONE white light (a directional light; no room, no lamp, no other light, no sky),
// from one fixed camera, so that a packed or merged file can be set beside the file it was made from without
// src/scenes/table/draw.ts. Run from the repository's root:
//   node pipeline/look/bench/table_pack/bare.mjs --out <folder> [--grid] [--width 1280 --height 720] <label>=<file.glb> ...
// --grid sets the file's shapes out in rows by their order in the file (the things of the props file all sit at
// the origin); without it the file is drawn as it lies.
// Writes <folder>/<label>.png and <folder>/bare.json: for each file the renderer's draws and triangles for the
// one frame, each material's class and its pictures' sizes and colour spaces. Nothing in the repo is changed.
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { launch } from "../../../../tools/lib/browser.mjs";

const argv = process.argv.slice(2);
const flag = (name, fallback) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : fallback; };
const out = resolve(flag("out", "out/work/table_pack/bare"));
const width = Number(flag("width", "1280")), height = Number(flag("height", "720"));
const grid = argv.includes("--grid");
const files = argv.filter((a) => /^[\w.-]+=.+\.glb$/.test(a)).map((a) => ({ label: a.slice(0, a.indexOf("=")), path: resolve(a.slice(a.indexOf("=") + 1)) }));
if (!files.length) { console.error("usage: bare.mjs --out <folder> [--grid] <label>=<file.glb> ..."); process.exit(2); }
for (const f of files) if (f.path.includes(".film.")) { console.error(`bare.mjs: ${f.path} is a film file; not opened`); process.exit(2); }
mkdirSync(out, { recursive: true });

const root = process.cwd();
const TYPES = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html", ".glb": "model/gltf-binary" };
const PAGE = `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:#fff}</style><canvas id="c" width="${width}" height="${height}"></canvas>
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
<script type="module">
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("c"), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setClearColor(0x808080, 1);
window.draw = async (url, grid) => {
  const gltf = await new GLTFLoader().loadAsync(url);
  const scene = new THREE.Scene();
  const light = new THREE.DirectionalLight(0xffffff, 3);
  light.position.set(1.2, 3, 2);
  scene.add(light, gltf.scene);
  if (grid) {
    const kids = [...gltf.scene.children];
    const columns = Math.ceil(Math.sqrt(kids.length * 1.6));
    const step = 0.42;
    kids.forEach((k, i) => {
      const box = new THREE.Box3().setFromObject(k), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
      const s = 0.34 / Math.max(size.x, size.y, size.z);
      k.scale.multiplyScalar(s);
      k.position.set((i % columns) * step - mid.x * s, -Math.floor(i / columns) * step - mid.y * s, -mid.z * s);
    });
  }
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(gltf.scene), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
  const camera = new THREE.PerspectiveCamera(grid ? 20 : 38, ${width} / ${height}, 0.05, 100);
  if (grid) camera.position.set(mid.x + 0.9, mid.y + 1.3, mid.z + Math.max(size.x / (${width} / ${height}), size.y) * 3.1);
  else camera.position.set(mid.x + size.x * 0.28, mid.y + size.y * 1.5, mid.z + size.z * 0.62);
  camera.lookAt(mid);
  const pictures = new Set();
  const materials = new Map();
  gltf.scene.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) materials.set(m.uuid, m); });
  const picture = (t) => (t ? { name: t.name, size: [t.image.width, t.image.height], colorSpace: t.colorSpace, uuid: t.source.uuid.slice(0, 8) } : null);
  for (const m of materials.values()) for (const k of ["map", "normalMap", "roughnessMap", "metalnessMap", "specularIntensityMap", "clearcoatMap"]) if (m[k]) pictures.add(m[k].source.uuid);
  // Twice: the first draw uploads the pictures; the second is the frame counted and kept.
  renderer.render(scene, camera);
  renderer.info.reset();
  renderer.render(scene, camera);
  const shapes = [];
  gltf.scene.traverse((o) => { if (o.isMesh) shapes.push(o.name); });
  return {
    draws: renderer.info.render.calls, triangles: renderer.info.render.triangles, shapes: shapes.length, pictures: pictures.size,
    materials: [...materials.values()].map((m) => ({ name: m.name, class: m.type, standard: m.isMeshStandardMaterial === true, transparent: m.transparent, side: m.side, ior: m.ior, specularIntensity: m.specularIntensity, specularColor: m.specularColor?.toArray(), clearcoat: m.clearcoat, map: picture(m.map), normalMap: picture(m.normalMap), roughnessMap: picture(m.roughnessMap), metalnessMap: picture(m.metalnessMap), specularIntensityMap: picture(m.specularIntensityMap), clearcoatMap: picture(m.clearcoatMap) })),
    png: renderer.domElement.toDataURL("image/png"),
  };
};
window.ready = true;
</script>`;
const byUrl = new Map(files.map((f, i) => [`/glb/${i}.glb`, f.path]));
const server = createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  try {
    if (url === "/favicon.ico") { res.writeHead(204); res.end(); return; }
    if (url === "/") { res.writeHead(200, { "content-type": "text/html" }); res.end(PAGE); return; }
    const path = byUrl.get(url) ?? (url.startsWith("/node_modules/three/") ? join(root, url) : null);
    if (!path) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" });
    res.end(readFileSync(path));
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const { browser, page, consoleLines } = await launch({ width, height, frameLimit: true });
const record = { what: "bare page: three's GLTFLoader, one white DirectionalLight (intensity 3) and nothing else", width, height, grid, files: [] };
try {
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  for (const [i, f] of files.entries()) {
    const got = await page.evaluate(({ url, grid }) => window.draw(url, grid), { url: `/glb/${i}.glb`, grid });
    writeFileSync(join(out, `${f.label}.png`), Buffer.from(got.png.split(",")[1], "base64"));
    delete got.png;
    record.files.push({ label: f.label, file: f.path, ...got });
    console.log(`${f.label}: ${got.draws} draws, ${got.triangles} triangles, ${got.shapes} shapes, ${got.materials.length} materials, ${got.pictures} pictures`);
  }
  record.console = consoleLines.filter((l) => !l.startsWith("log:"));
} finally {
  await browser.close();
  server.close();
}
writeFileSync(join(out, "bare.json"), JSON.stringify(record, null, 2) + "\n");
if (record.console.length) console.log(record.console.join("\n"));
