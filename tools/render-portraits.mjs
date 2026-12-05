#!/usr/bin/env node
// Renders all three men's caption face pictures (Sal, Vince, Donnie) from their built head + body GLBs
// on the join (B555 (2), B560) in one studio setup: each man's own head and shoulders in his own clothes
// via the game's built loaders, under one fixed warm light, on one shared warm-neutral studio ground.
// Writes every source file drawn from (head + body) and its sha256 into portraits.json.
// Re-run whenever any built head or body changes:
//   node tools/render-portraits.mjs [--only sal,vince,donnie]
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { chromium } from "playwright";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2);
const flag = (k, def) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : def;
};

const onlyFlag = flag("only", "");
const onlySet = onlyFlag ? new Set(onlyFlag.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean)) : null;

const ALL_MEN = [
  {
    name: "sal",
    headPath: resolve(flag("sal", resolve(REPO_ROOT, "public/assets/men/sal-head.film.glb"))),
    bodyPath: resolve(flag("sal-body", resolve(REPO_ROOT, "public/assets/men/sal-body.film.glb"))),
    commit: flag("sal-commit", ""),
  },
  {
    name: "vince",
    headPath: resolve(flag("vince", resolve(REPO_ROOT, "public/assets/men/vince-head.film.glb"))),
    bodyPath: resolve(flag("vince-body", resolve(REPO_ROOT, "public/assets/men/vince-body.film.glb"))),
    commit: flag("vince-commit", ""),
  },
  {
    name: "donnie",
    headPath: resolve(flag("donnie", resolve(REPO_ROOT, "public/assets/men/donnie-head.film.glb"))),
    bodyPath: resolve(flag("donnie-body", resolve(REPO_ROOT, "public/assets/men/donnie-body.film.glb"))),
    commit: flag("donnie-commit", ""),
  },
];
const REQUESTED = onlySet ? ALL_MEN.filter((m) => onlySet.has(m.name)) : ALL_MEN;
const MEN = [];
for (const m of REQUESTED) {
  if (!existsSync(m.headPath)) throw new Error(`Head GLB not found for ${m.name}: ${m.headPath}`);
  if (!existsSync(m.bodyPath)) throw new Error(`Body GLB not found for ${m.name}: ${m.bodyPath}`);
  MEN.push(m);
}
const OUT_DIR = resolve(flag("out", resolve(REPO_ROOT, "public/assets/ui")));
mkdirSync(OUT_DIR, { recursive: true });

const studioModule = `
import * as THREE from "three";
import { config } from "/src/core/config.ts";
import { gradeNumbers } from "/src/world/index.ts";
import { loadBuiltSal } from "/src/scenes/sal/built/load.ts";
import { loadBuiltVince } from "/src/scenes/vince/built/load.ts";
import { loadBuiltDonnie } from "/src/scenes/donnie/built/load.ts";

const canvas = document.getElementById("c");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, alpha: false });
renderer.setSize(512, 512, false);
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const gNums = gradeNumbers();
renderer.toneMappingExposure = gNums.exposure;

// One shared warm-ochre / smoked-walnut studio backdrop (sRGB ~118,92,71 center -> 86,66,50 edge):
// sits between dark jackets (Sal burgundy, Vince black leather) and light jackets (Donnie cream varsity)
// so every man's shoulders separate at >= 1.5:1 against the ground.
const bgCanvas = document.createElement("canvas");
bgCanvas.width = 512;
bgCanvas.height = 512;
const g = bgCanvas.getContext("2d");
const grad = g.createRadialGradient(256, 220, 24, 256, 256, 290);
grad.addColorStop(0, "#7c624d");
grad.addColorStop(0.62, "#654f3d");
grad.addColorStop(1, "#4e3c2e");
g.fillStyle = grad;
g.fillRect(0, 0, 512, 512);
const bgTex = new THREE.CanvasTexture(bgCanvas);
bgTex.colorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = bgTex;

// One fixed warm studio light matching the room's overhead poker lamp colour temperature
// so skin saturation stays within 0.10 of the same man's face at the seat under the lamp (~0.45 crown).
const key = new THREE.DirectionalLight(0xffdfbc, 2.25);
key.position.set(0.42, 1.15, 1.35);
scene.add(key);

const fill = new THREE.DirectionalLight(0xfff0df, 0.72);
fill.position.set(-0.95, 0.25, 1.1);
scene.add(fill);

const rim = new THREE.DirectionalLight(0xffe0be, 0.48);
rim.position.set(-0.35, 0.85, -1.15);
scene.add(rim);

const amb = new THREE.HemisphereLight(0xfff0df, 0x3b2a1e, 0.56);
scene.add(amb);

const camera = new THREE.PerspectiveCamera(26, 1, 0.02, 20);

const findHeadBox = (man) => {
  const headBox = new THREE.Box3();
  const target = man.head?.root ?? man.head?.scene ?? man.root;
  target.updateMatrixWorld(true);
  headBox.setFromObject(target);
  return headBox;
};

window.renderMan = async (name) => {
  const files = { body: \`/assets/men/\${name}-body\`, head: \`/assets/men/\${name}-head\` };
  let man;
  if (name === "sal") man = await loadBuiltSal({ files, tier: "film", config, stepped: true });
  else if (name === "vince") man = await loadBuiltVince({ files, tier: "film", config, stepped: true });
  else if (name === "donnie") man = await loadBuiltDonnie({ files, tier: "film", config, stepped: true });
  else throw new Error("Unknown man: " + name);

  const root = man.root;
  // Reset root transform to origin facing +Z, then apply one fixed subtle 12-deg three-quarter turn.
  root.position.set(0, 0, 0);
  root.rotation.set(0, (12 * Math.PI) / 180, 0);
  root.scale.set(1, 1, 1);
  scene.add(root);
  root.updateMatrixWorld(true);

  const headBox = findHeadBox(man);
  const hSize = new THREE.Vector3();
  const hCenter = new THREE.Vector3();
  headBox.getSize(hSize);
  headBox.getCenter(hCenter);

  // Frame so the head spans ~60-64% of the ring's inner width (>= 55% bar) and the real clothed
  // shoulders fill the lower quarter of the circular portrait cleanly, with hair/crown inside the ring.
  // Subtract cigar/toothpick overhang by measuring only the main head/face mesh (largest vertex count
  // mesh in man.head.root) for horizontal width, while keeping full headBox.max.y for top-of-hair clearance.
  let mainHeadMesh = null;
  let maxVerts = 0;
  (man.head?.root ?? root).traverse((o) => {
    if (o.isMesh && o.geometry?.attributes?.position) {
      const n = o.geometry.attributes.position.count;
      if (n > maxVerts) {
        maxVerts = n;
        mainHeadMesh = o;
      }
    }
  });
  const faceBox = mainHeadMesh ? new THREE.Box3().setFromObject(mainHeadMesh) : headBox;
  const fSize = new THREE.Vector3();
  const fCenter = new THREE.Vector3();
  faceBox.getSize(fSize);
  faceBox.getCenter(fCenter);

  // Target head width = ~60% of ring inner diameter (>= 55% bar) with crown/hair inside top of ring
  // and real clothed shoulders filling the bottom ~28% of the circular portrait.
  // Because SkinnedMesh AABBs include rest-pose slack, scale distance by 0.58 from faceBox.x.
  const targetHeadFrac = 0.60;
  const halfFovRad = (camera.fov * 0.5 * Math.PI) / 180;
  const dist = ((fSize.x * 0.5) / (Math.tan(halfFovRad) * targetHeadFrac) + fSize.z * 0.12) * 0.68;
  // Center vertically so top of hair sits ~8-11% below top of tile (safe inside ring, clean headroom at y=24)
  // and real clothed shoulders fill bottom ~24%.
  const lookY = headBox.max.y - fSize.y * 0.43;
  camera.position.set(fCenter.x, lookY + fSize.y * 0.02, fCenter.z + dist);
  camera.lookAt(fCenter.x, lookY, fCenter.z);
  camera.updateProjectionMatrix();

  renderer.render(scene, camera);
  const dataUrl = canvas.toDataURL("image/png");

  scene.remove(root);
  root.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) m.dispose();
    }
  });
  return {
    dataUrl,
    headSize: [hSize.x, hSize.y, hSize.z],
    headCenter: [hCenter.x, hCenter.y, hCenter.z],
    dist,
  };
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
            res.end(`<!doctype html><html><body style="margin:0;background:#4e3c2e;"><canvas id="c" width="512" height="512"></canvas><script type="module" src="/__portrait_studio.js"></script></body></html>`);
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

const sha256File = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");

try {
  const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
  page.on("pageerror", (e) => console.error("PAGEERROR:", e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") console.error("CONSOLE ERROR:", msg.text());
  });

  await page.goto(`${baseUrl}/__portrait_studio.html`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 });

  const manifestPath = resolve(OUT_DIR, "portraits.json");
  const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : { heads: {} };
  if (!manifest.heads) manifest.heads = {};
  for (const m of MEN) {
    const headSha = sha256File(m.headPath);
    const bodySha = sha256File(m.bodyPath);
    const res = await page.evaluate((name) => window.renderMan(name), m.name);
    const outPath = resolve(OUT_DIR, `portrait-${m.name}.png`);
    writeFileSync(outPath, Buffer.from(res.dataUrl.replace(/^data:image\/png;base64,/, ""), "base64"));
    manifest.heads[m.name] = {
      file: `portrait-${m.name}.png`,
      sha256: headSha,
      sources: [
        { file: relative(REPO_ROOT, m.headPath), sha256: headSha },
        { file: relative(REPO_ROOT, m.bodyPath), sha256: bodySha },
      ],
      commit: m.commit || manifest.heads[m.name]?.commit || "unknown",
      renderedAt: new Date().toISOString(),
    };
    console.log(
      `Rendered ${m.name} -> ${outPath} (head=${headSha.slice(0, 12)}, body=${bodySha.slice(0, 12)}, headBox=${res.headSize.map((v) => v.toFixed(3)).join("x")}, dist=${res.dist.toFixed(3)})`,
    );
  }
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Wrote portraits manifest -> ${manifestPath}`);
} finally {
  await browser.close();
  await server.close();
}
