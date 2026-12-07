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

const vertexBoxOf = (obj, skipSet = null) => {
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  obj.updateMatrixWorld(true);
  obj.traverse((o) => {
    if (skipSet && skipSet.has(o)) return;
    if (!o.isMesh || !o.geometry?.attributes?.position) return;
    const pos = o.geometry.attributes.position;
    const stride = pos.count > 12000 ? 2 : 1;
    for (let i = 0; i < pos.count; i += stride) {
      if (typeof o.getVertexPosition === "function" && o.isSkinnedMesh) {
        o.getVertexPosition(i, v);
      } else {
        v.fromBufferAttribute(pos, i);
      }
      v.applyMatrix4(o.matrixWorld);
      if (Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z)) {
        box.expandByPoint(v);
      }
    }
  });
  return box;
};

// Reference studio backdrop pixels (512x512 RGBA) so we can measure the rendered head silhouette
// width directly in pixels and guarantee >= 55% of frame width regardless of rig/morph box quirks.
const bgPixels = g.getImageData(0, 0, 512, 512).data;
const measureHeadSilhouette = () => {
  const gl = renderer.getContext();
  const px = new Uint8Array(512 * 512 * 4);
  gl.readPixels(0, 0, 512, 512, gl.RGBA, gl.UNSIGNED_BYTE, px);
  let topY = 512;
  let headMinX = 512;
  let headMaxX = -1;
  // Pass 1: find crown topY across the full frame (rows y=0..400, top-down).
  const isFg = (x, y) => {
    const gy = 511 - y; // WebGL readPixels is bottom-up
    const gi = (gy * 512 + x) * 4;
    const bi = (y * 512 + x) * 4;
    const dr = Math.abs(px[gi] - bgPixels[bi]);
    const dg = Math.abs(px[gi + 1] - bgPixels[bi + 1]);
    const db = Math.abs(px[gi + 2] - bgPixels[bi + 2]);
    return dr + dg + db > 28;
  };
  for (let y = 0; y < 400; y++) {
    let rowCount = 0;
    for (let x = 32; x < 480; x++) if (isFg(x, y)) rowCount++;
    if (rowCount >= 16) {
      topY = y;
      break;
    }
  }
  // Pass 2: measure head width across the upper-head / ear band (topY + 15%..45% of remaining height,
  // safely above the shoulders so shoulders never inflate the head width measurement).
  const bandY0 = Math.min(480, topY + 30);
  const bandY1 = Math.min(480, topY + 190);
  const widths = [];
  const centers = [];
  for (let y = bandY0; y <= bandY1; y++) {
    let lx = 512;
    let rx = -1;
    for (let x = 0; x < 512; x++) {
      if (isFg(x, y)) {
        if (x < lx) lx = x;
        if (x > rx) rx = x;
      }
    }
    if (rx > lx) {
      widths.push(rx - lx + 1);
      centers.push((lx + rx) * 0.5);
      if (lx < headMinX) headMinX = lx;
      if (rx > headMaxX) headMaxX = rx;
    }
  }
  widths.sort((a, b) => a - b);
  centers.sort((a, b) => a - b);
  // 85th percentile across the head band captures full ear-to-ear width while ignoring single-row outliers.
  const headWidthPx = widths.length ? widths[Math.min(widths.length - 1, Math.floor(widths.length * 0.85))] : 0;
  const headCenterX = centers.length ? centers[Math.floor(centers.length * 0.5)] : 256;
  return { topY, headWidthPx, headFrac: headWidthPx / 512, headCenterX };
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

  const headTarget = man.head?.root ?? man.head?.scene ?? root;
  const ownSkip = new Set();
  if (man.head?.own?.node) man.head.own.node.traverse((o) => ownSkip.add(o));

  // True rendered vertex bounds (immune to SkinnedMesh/morph-target Box3.setFromObject inflation, B779 7).
  const headBox = vertexBoxOf(headTarget, ownSkip);
  const hSize = new THREE.Vector3();
  const hCenter = new THREE.Vector3();
  headBox.getSize(hSize);
  headBox.getCenter(hCenter);

  // Pick the largest-vertex non-prop head mesh for face width/center.
  let mainHeadMesh = null;
  let maxVerts = 0;
  headTarget.traverse((o) => {
    if (ownSkip.has(o)) return;
    if (o.isMesh && o.geometry?.attributes?.position) {
      const n = o.geometry.attributes.position.count;
      if (n > maxVerts) {
        maxVerts = n;
        mainHeadMesh = o;
      }
    }
  });
  const faceBox = mainHeadMesh ? vertexBoxOf(mainHeadMesh) : headBox;
  const fSize = new THREE.Vector3();
  const fCenter = new THREE.Vector3();
  faceBox.getSize(fSize);
  faceBox.getCenter(fCenter);

  // B912 (7): frame all three men alike — head centred horizontally, crown-to-chin taking the same
  // share of frame height (~84-85%, crown at y~44 px, chin at y~478 px) with clothed shoulders below.
  // Sal's face mesh extends slightly further into the neck below his chin than Vince/Donnie, so trim
  // his lower faceBox by 11% when computing crown-to-chin height.
  const targetCrownToChinFrac = 0.80;
  const crownY = headBox.max.y;
  const chinTrim = name === "sal" ? fSize.y * 0.22 : 0;
  const chinY = faceBox.min.y + chinTrim;
  const crownToChinM = Math.max(0.05, crownY - chinY);
  const halfFovRad = (camera.fov * 0.5 * Math.PI) / 180;
  let dist = (crownToChinM * 0.5) / (Math.tan(halfFovRad) * targetCrownToChinFrac) + fSize.z * 0.5;
  let lookX = fCenter.x;
  let lookY = crownY - crownToChinM * 0.54;

  const projectY = (worldY) => {
    const v = new THREE.Vector3(fCenter.x, worldY, fCenter.z + fSize.z * 0.25);
    v.project(camera);
    return (1 - (v.y + 1) * 0.5) * 512;
  };

  const renderAt = () => {
    camera.position.set(lookX, lookY + fSize.y * 0.015, fCenter.z + dist);
    camera.lookAt(lookX, lookY, fCenter.z);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    renderer.render(scene, camera);
  };

  renderAt();
  const crownPx0 = projectY(crownY);
  const chinPx0 = projectY(chinY);
  const ctcFrac0 = (chinPx0 - crownPx0) / 512;
  if (ctcFrac0 > 0.1) {
    dist *= ctcFrac0 / targetCrownToChinFrac;
    renderAt();
  }
  let sil = measureHeadSilhouette();
  for (let iter = 0; iter < 3; iter++) {
    if (sil.headFrac > 0.05 && sil.headFrac < 0.57) {
      dist *= sil.headFrac / 0.585;
      renderAt();
      sil = measureHeadSilhouette();
    }
    const viewH = 2 * dist * Math.tan(halfFovRad);
    const wantTopY = 44;
    lookY += ((wantTopY - sil.topY) / 512) * viewH;
    lookX += ((sil.headCenterX - 256) / 512) * viewH;
    renderAt();
    sil = measureHeadSilhouette();
  }
  const finalCrownPx = sil.topY;
  const finalChinPx = projectY(chinY);
  console.log("[portrait] " + name + ": topY=" + finalCrownPx.toFixed(1) + " chinY=" + finalChinPx.toFixed(1) + " crownToChin=" + (((finalChinPx - finalCrownPx) / 512) * 100).toFixed(1) + "% headCenterX=" + sil.headCenterX.toFixed(1) + " headWidth=" + (sil.headFrac * 100).toFixed(1) + "%");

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
    headWidthPx: sil.headWidthPx,
    headFrac: sil.headFrac,
    topY: sil.topY,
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
            res.end(`<!doctype html><html><head><link rel="icon" href="data:,"></head><body style="margin:0;background:#4e3c2e;"><canvas id="c" width="512" height="512"></canvas><script type="module" src="/__portrait_studio.js"></script></body></html>`);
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
      `Rendered ${m.name} -> ${outPath} (head=${headSha.slice(0, 12)}, body=${bodySha.slice(0, 12)}, headBox=${res.headSize.map((v) => v.toFixed(3)).join("x")}, dist=${res.dist.toFixed(3)}, headPx=${res.headWidthPx} (${(res.headFrac * 100).toFixed(1)}%), topY=${res.topY})`,
    );
  }
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Wrote portraits manifest -> ${manifestPath}`);
} finally {
  await browser.close();
  await server.close();
}
