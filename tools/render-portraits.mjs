#!/usr/bin/env node
// Renders all three men's caption face pictures (Sal, Vince, Donnie) from their built head GLBs
// in one studio setup: same framing (head + shoulders inside the ring, nothing cut by it),
// same neutral warm-dark ground, same lighting, zero second grading (B401 item 2, Faults 9, 18, 19).
// Re-run whenever any built head changes:
//   node tools/render-portraits.mjs [--sal <path>] [--vince <path>] [--donnie <path>] [--only sal,vince,donnie]
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { chromium } from "playwright";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2);
const flag = (k, def) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : def;
};
const hasFlag = (k) => argv.includes(`--${k}`);

const defaultHeadPath = (name) => {
  const candidates = [
    resolve(REPO_ROOT, `public/assets/men/${name}-head.film.glb`),
    resolve(REPO_ROOT, `public/models/${name}/${name}-head.film.glb`),
  ];
  return candidates.find((p) => existsSync(p)) ?? candidates[0];
};

const onlyFlag = flag("only", "");
const onlySet = onlyFlag ? new Set(onlyFlag.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean)) : null;

const ALL_HEADS = [
  { name: "sal", path: resolve(flag("sal", defaultHeadPath("sal"))), explicit: hasFlag("sal"), commit: flag("sal-commit", "") },
  { name: "vince", path: resolve(flag("vince", defaultHeadPath("vince"))), explicit: hasFlag("vince"), commit: flag("vince-commit", "") },
  { name: "donnie", path: resolve(flag("donnie", defaultHeadPath("donnie"))), explicit: hasFlag("donnie"), commit: flag("donnie-commit", "") },
];
const REQUESTED = onlySet ? ALL_HEADS.filter((h) => onlySet.has(h.name)) : ALL_HEADS;
const HEADS = [];
for (const h of REQUESTED) {
  if (existsSync(h.path)) {
    HEADS.push(h);
  } else if (h.explicit || onlySet) {
    throw new Error(`Head GLB not found for ${h.name}: ${h.path}`);
  } else {
    console.warn(`Skipping ${h.name}: no film head GLB at ${h.path}`);
  }
}
const OUT_DIR = resolve(flag("out", resolve(REPO_ROOT, "public/assets/ui")));
mkdirSync(OUT_DIR, { recursive: true });
if (HEADS.length === 0) {
  throw new Error("No film head GLBs found to render.");
}

const studioModule = `
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const canvas = document.getElementById("c");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, alpha: false });
renderer.setSize(512, 512, false);
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

// Single neutral warm-dark studio backdrop (same ground for all three men, no colour cast).
const bgCanvas = document.createElement("canvas");
bgCanvas.width = 512;
bgCanvas.height = 512;
const g = bgCanvas.getContext("2d");
const grad = g.createRadialGradient(256, 230, 30, 256, 256, 290);
grad.addColorStop(0, "#3a2b20");
grad.addColorStop(0.65, "#261c15");
grad.addColorStop(1, "#18110c");
g.fillStyle = grad;
g.fillRect(0, 0, 512, 512);
const bgTex = new THREE.CanvasTexture(bgCanvas);
bgTex.colorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = bgTex;

// Same neutral-warm room lighting for all three heads (no red/orange second grading).
const key = new THREE.DirectionalLight(0xfff1dc, 2.15);
key.position.set(0.65, 1.35, 1.4);
scene.add(key);

const fill = new THREE.DirectionalLight(0xe4e8f0, 0.72);
fill.position.set(-1.1, 0.35, 1.0);
scene.add(fill);

const rim = new THREE.DirectionalLight(0xffe6c8, 0.55);
rim.position.set(-0.4, 0.9, -1.2);
scene.add(rim);

const amb = new THREE.HemisphereLight(0xf6ede0, 0x2c221b, 0.52);
scene.add(amb);

const camera = new THREE.PerspectiveCamera(28, 1, 0.01, 20);
const loader = new GLTFLoader();

window.renderHead = async (base64Glb, name) => {
  const bin = Uint8Array.from(atob(base64Glb), (c) => c.charCodeAt(0));
  const gltf = await new Promise((resolve, reject) => loader.parse(bin.buffer, "", resolve, reject));
  const root = gltf.scene;
  const holder = new THREE.Group();
  holder.add(root);

  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  root.position.sub(center);
  // Subtle dark matte collar/shoulders pedestal tucked around the neck base so head-only GLBs have a clean bust silhouette
  // (hides jagged neck attachment seam on Vince & Donnie and keeps all three in one uniform bust style).
  const neckY = -size.y * 0.44;
  const collarMat = new THREE.MeshStandardMaterial({ color: 0x221b17, roughness: 0.92, metalness: 0.0 });
  const shoulders = new THREE.Mesh(
    new THREE.SphereGeometry(size.x * 0.72, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.52),
    collarMat,
  );
  shoulders.scale.set(1.05, 0.58, 0.72);
  shoulders.position.set(0, neckY - size.y * 0.28, -size.z * 0.05);
  holder.add(shoulders);

  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(size.x * 0.29, size.x * 0.36, size.y * 0.16, 28),
    collarMat,
  );
  collar.position.set(0, neckY + size.y * 0.02, -size.z * 0.05);
  holder.add(collar);

  // Subtle 14 deg three-quarter turn (consistent across all three men).
  holder.rotation.y = (14 * Math.PI) / 180;
  scene.add(holder);

  holder.updateMatrixWorld(true);
  const rbox = new THREE.Box3().setFromObject(root);
  const rsize = new THREE.Vector3();
  const rcenter = new THREE.Vector3();
  rbox.getSize(rsize);
  rbox.getCenter(rcenter);

  // Frame head + shoulders comfortably inside the circular ring (~72% height, nothing clipped by the ring).
  const maxExtent = Math.max(rsize.x, rsize.y);
  const halfFovRad = (camera.fov * 0.5 * Math.PI) / 180;
  const dist = (maxExtent * 0.5) / (Math.tan(halfFovRad) * 0.72) + rsize.z * 0.45;
  camera.position.set(rcenter.x, rcenter.y + rsize.y * 0.02, rcenter.z + dist);
  camera.lookAt(rcenter.x, rcenter.y - rsize.y * 0.06, rcenter.z);
  camera.updateProjectionMatrix();

  renderer.render(scene, camera);
  const dataUrl = canvas.toDataURL("image/png");

  scene.remove(holder);
  shoulders.geometry.dispose();
  collar.geometry.dispose();
  collarMat.dispose();
  root.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) m.dispose();
    }
  });
  return { dataUrl, size: [size.x, size.y, size.z] };
};
window.__ready = true;
`;

const server = await createServer({
  root: REPO_ROOT,
  server: { port: 0, host: "127.0.0.1" },
  logLevel: "error",
  plugins: [
    {
      name: "portrait-studio",
      resolveId(id) {
        if (id === "/__portrait_studio.js") return "\0portrait-studio";
      },
      load(id) {
        if (id === "\0portrait-studio") return studioModule;
      },
      configureServer(srv) {
        srv.middlewares.use((req, res, next) => {
          if (req.url === "/__portrait_studio.html") {
            res.setHeader("Content-Type", "text/html");
            res.end(`<!doctype html><html><body style="margin:0;background:#1d1510;"><canvas id="c" width="512" height="512"></canvas><script type="module" src="/__portrait_studio.js"></script></body></html>`);
            return;
          }
          next();
        });
      },
    },
  ],
});
await server.listen();
const baseUrl = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});

try {
  const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
  page.on("pageerror", (e) => console.error("PAGEERROR:", e.message));

  await page.goto(`${baseUrl}/__portrait_studio.html`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 });

  const manifestPath = resolve(OUT_DIR, "portraits.json");
  const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : { heads: {} };
  if (!manifest.heads) manifest.heads = {};
  for (const h of HEADS) {
    const buf = readFileSync(h.path);
    const sha256 = createHash("sha256").update(buf).digest("hex");
    const b64 = buf.toString("base64");
    const res = await page.evaluate(({ b64, name }) => window.renderHead(b64, name), { b64, name: h.name });
    const outPath = resolve(OUT_DIR, `portrait-${h.name}.png`);
    writeFileSync(outPath, Buffer.from(res.dataUrl.replace(/^data:image\/png;base64,/, ""), "base64"));
    manifest.heads[h.name] = {
      file: `portrait-${h.name}.png`,
      sha256,
      commit: h.commit || manifest.heads[h.name]?.commit || "unknown",
      renderedAt: new Date().toISOString(),
    };
    console.log(`Rendered ${h.name} -> ${outPath} (sha256: ${sha256}, bbox: ${res.size.map((v) => v.toFixed(3)).join(" x ")})`);
  }
  for (const h of ALL_HEADS) {
    if (h.commit && !manifest.heads[h.name]) {
      manifest.heads[h.name] = { file: `portrait-${h.name}.png`, commit: h.commit };
    }
  }
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Wrote head commits manifest -> ${manifestPath}`);
} finally {
  await browser.close();
  await server.close();
}
