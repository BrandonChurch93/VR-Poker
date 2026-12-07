// B1961 (2)-(3): Probe for MSAA-only eyeball-through-skin leak pixels along Donnie's lower lids on the rough tier.
//
// At Donnie's "look at his cards" pose (hand.whole, default seed 2, 1280x720, 6x = 13.3 deg upright from the seat),
// renders the same frame four ways in the live Vite page without mutating repo files:
//   (A) rough4x: normal rough tier (4x hardware MSAA, both eyeballs visible)
//   (B) noEyeL:  rough 4x MSAA with Donnie's eyeball_L hidden
//   (C) noEyeR:  rough 4x MSAA with Donnie's eyeball_R hidden
//   (D) rough1x: msaaSamples = 0 (1 sample at pixel center, both eyeballs visible)
//
// A pixel is counted as an MSAA-only eyeball leak on closed skin when:
//   - rough1x matches noEye (closed skin at pixel center: L1(rough1x, noEye) <= 6), AND
//   - rough4x differs from both rough1x and noEye by >= 15 L1 RGB (1+ of the 4 MSAA sub-samples hit the eyeball).
//
// Usage:
//   node tools/donnie-lid-probe.mjs [--seed 2] [--fov 13.3] [--tier rough] [--json] [--check]
//
// Programmatic use:
//   import { probeDonnieLid } from "./tools/donnie-lid-probe.mjs";
//   const report = await probeDonnieLid({ root, seed: 2, fov: 13.3, tier: "rough" });
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { chromium } from "playwright";
import { createServer as createViteServer } from "vite";

const HERE = dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = resolve(HERE, "..");

const l1 = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);

export async function probeDonnieLid({
  root = DEFAULT_ROOT,
  seed = 2,
  fov = 13.3,
  tier = "rough",
  width = 1280,
  height = 720,
  crop = { x: 520, y: 380, w: 340, h: 140 },
  centerSkinMaxDiff = 6,
  msaaLeakMinDiff = 15,
} = {}) {
  const server = await createViteServer({ root, server: { port: 0, host: "127.0.0.1" }, logLevel: "silent" });
  await server.listen();
  const addr = server.httpServer.address();
  const url = `http://127.0.0.1:${addr.port}`;
  const browser = await chromium.launch({
    headless: true,
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
  });

  try {
    const ctx = await browser.newContext({ viewport: { width, height } });
    const page = await ctx.newPage();

    await page.route("**/src/capture/api.ts*", async (route) => {
      const resp = await route.fetch();
      let body = await resp.text();
      const target = "sampler.render({";
      if (body.includes(target)) {
        body = body.replace(
          target,
          "(window.__lidProbe = { scene: g.scene, camera: g.camera, sampler, renderer }), sampler.render({",
        );
        body = body.replace(
          "msaaSamples,\n",
          "msaaSamples: window.__lidProbe_overrideMsaa ?? msaaSamples,\n",
        );
      }
      await route.fulfill({ response: resp, body });
    });

    await page.goto(`${url}/?capture=1&tier=${encodeURIComponent(tier)}&preset=hand.whole&seed=${seed}`, { waitUntil: "load" });
    await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 60000 });
    await page.evaluate(() => window.vrPoker.ready);

    const state = await page.evaluate(({ fovDeg }) => {
      const vp = window.vrPoker;
      let w = vp.state();
      for (let i = 0; i < 600 && w.men.Donnie.action !== "look at his cards"; i++) {
        vp.step(10);
        w = vp.state();
      }
      vp.step(40);
      w = vp.state();
      const eye = w.hands.head.p;
      const head = w.men.Donnie.head;
      vp.setCamera(eye, head, fovDeg);
      return { tick: w.tick, action: w.men.Donnie.action, eye, head, fov: fovDeg };
    }, { fovDeg: fov });

    async function grabCrop() {
      return page.evaluate(async ({ x, y, w, h }) => {
        const dataUrl = await window.vrPoker.still("eyes");
        const img = new Image();
        img.src = dataUrl;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        const g = c.getContext("2d");
        g.drawImage(img, 0, 0);
        return Array.from(g.getImageData(x, y, w, h).data);
      }, crop);
    }

    // (A) Normal rough 4x MSAA, both eyeballs visible
    const img4x = await grabCrop();

    // (B) Hide Donnie's eyeball_L only
    await page.evaluate(({ eye, head, fovDeg }) => {
      const { scene } = window.__lidProbe;
      window.__lidProbe_eyeL = [];
      window.__lidProbe_eyeR = [];
      scene.traverse((o) => {
        if (!o.isMesh || !o.material?.name?.includes("donnie")) return;
        if (/^eyeball_L/.test(o.name)) window.__lidProbe_eyeL.push(o);
        if (/^eyeball_R/.test(o.name)) window.__lidProbe_eyeR.push(o);
      });
      for (const o of window.__lidProbe_eyeL) o.visible = false;
      window.vrPoker.setCamera(eye, head, fovDeg);
    }, { eye: state.eye, head: state.head, fovDeg: fov });
    const imgNoL = await grabCrop();

    // (C) Restore eyeball_L, hide eyeball_R only
    await page.evaluate(({ eye, head, fovDeg }) => {
      for (const o of window.__lidProbe_eyeL) o.visible = true;
      for (const o of window.__lidProbe_eyeR) o.visible = false;
      window.vrPoker.setCamera(eye, head, fovDeg);
    }, { eye: state.eye, head: state.head, fovDeg: fov });
    const imgNoR = await grabCrop();

    // (D) Restore eyeball_R, disable MSAA (msaaSamples = 0 -> 1 sample at pixel center)
    await page.evaluate(({ eye, head, fovDeg }) => {
      for (const o of window.__lidProbe_eyeR) o.visible = true;
      window.__lidProbe_overrideMsaa = 0;
      window.vrPoker.setCamera(eye, head, fovDeg);
    }, { eye: state.eye, head: state.head, fovDeg: fov });
    const img1x = await grabCrop();

    // Restore normal 4x MSAA and redraw once so scene/camera matrices are exact
    await page.evaluate(({ eye, head, fovDeg }) => {
      window.__lidProbe_overrideMsaa = null;
      window.vrPoker.setCamera(eye, head, fovDeg);
      window.vrPoker.still("eyes");
    }, { eye: state.eye, head: state.head, fovDeg: fov });

    const leaksL = [];
    const leaksR = [];
    for (let dy = 0; dy < crop.h; dy++) {
      for (let dx = 0; dx < crop.w; dx++) {
        const i = (dy * crop.w + dx) * 4;
        const p4 = [img4x[i], img4x[i + 1], img4x[i + 2]];
        const pL = [imgNoL[i], imgNoL[i + 1], imgNoL[i + 2]];
        const pR = [imgNoR[i], imgNoR[i + 1], imgNoR[i + 2]];
        const p1 = [img1x[i], img1x[i + 1], img1x[i + 2]];
        const d41 = l1(p4, p1);
        if (d41 < msaaLeakMinDiff) continue;
        const d4L = l1(p4, pL);
        const d1L = l1(p1, pL);
        if (d1L <= centerSkinMaxDiff && d4L >= msaaLeakMinDiff) {
          leaksL.push({ x: crop.x + dx, y: crop.y + dy, eye: "eyeball_L", rough4x: p4, noEye4x: pL, rough1x: p1, dAC: d41 });
        }
        const d4R = l1(p4, pR);
        const d1R = l1(p1, pR);
        if (d1R <= centerSkinMaxDiff && d4R >= msaaLeakMinDiff) {
          leaksR.push({ x: crop.x + dx, y: crop.y + dy, eye: "eyeball_R", rough4x: p4, noEye4x: pR, rough1x: p1, dAC: d41 });
        }
      }
    }
    leaksL.sort((a, b) => b.dAC - a.dAC);
    leaksR.sort((a, b) => b.dAC - a.dAC);

    // Exact morph weights + per-subsample triangle hits for all leak pixels
    const allTargets = [...leaksL, ...leaksR];
    const geom = await page.evaluate(({ targets, W, H }) => {
      const { scene, camera } = window.__lidProbe;
      scene.updateMatrixWorld(true);
      camera.updateMatrixWorld(true);
      const viewProj = camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse);
      const meshes = [];
      scene.traverse((o) => {
        if (o.isMesh && o.material?.name?.includes("donnie") && (o.name === "head" || /^eyeball_[LR]/.test(o.name))) {
          meshes.push(o);
        }
      });

      const sampleOffsets = [
        { name: "center", dx: 0, dy: 0 },
        { name: "s0", dx: -2 / 16, dy: -6 / 16 },
        { name: "s1", dx: 6 / 16, dy: -2 / 16 },
        { name: "s2", dx: -6 / 16, dy: 2 / 16 },
        { name: "s3", dx: 2 / 16, dy: 6 / 16 },
      ];

      const built = meshes.map((mesh) => {
        const geo = mesh.geometry;
        const posAttr = geo.attributes.position;
        const nVerts = posAttr.count;
        const morphed = new Float32Array(nVerts * 3);
        for (let i = 0; i < nVerts; i++) {
          morphed[i * 3] = posAttr.getX(i);
          morphed[i * 3 + 1] = posAttr.getY(i);
          morphed[i * 3 + 2] = posAttr.getZ(i);
        }
        const morphPos = geo.morphAttributes?.position;
        const inf = mesh.morphTargetInfluences;
        if (morphPos && inf) {
          const relative = geo.morphTargetsRelative;
          for (let m = 0; m < morphPos.length; m++) {
            const w = inf[m];
            if (!w) continue;
            const attr = morphPos[m];
            for (let i = 0; i < nVerts; i++) {
              if (relative) {
                morphed[i * 3] += attr.getX(i) * w;
                morphed[i * 3 + 1] += attr.getY(i) * w;
                morphed[i * 3 + 2] += attr.getZ(i) * w;
              } else {
                morphed[i * 3] += (attr.getX(i) - posAttr.getX(i)) * w;
                morphed[i * 3 + 1] += (attr.getY(i) - posAttr.getY(i)) * w;
                morphed[i * 3 + 2] += (attr.getZ(i) - posAttr.getZ(i)) * w;
              }
            }
          }
        }
        const mvp = viewProj.clone().multiply(mesh.matrixWorld).elements;
        const sx = new Float32Array(nVerts);
        const sy = new Float32Array(nVerts);
        const sz = new Float32Array(nVerts);
        for (let i = 0; i < nVerts; i++) {
          const x = morphed[i * 3], y = morphed[i * 3 + 1], z = morphed[i * 3 + 2];
          const cx = mvp[0] * x + mvp[4] * y + mvp[8] * z + mvp[12];
          const cy = mvp[1] * x + mvp[5] * y + mvp[9] * z + mvp[13];
          const cz = mvp[2] * x + mvp[6] * y + mvp[10] * z + mvp[14];
          const cw = mvp[3] * x + mvp[7] * y + mvp[11] * z + mvp[15];
          const iw = 1 / cw;
          sx[i] = (cx * iw * 0.5 + 0.5) * W;
          sy[i] = (0.5 - cy * iw * 0.5) * H;
          sz[i] = cz * iw;
        }
        const index = geo.index ? geo.index.array : null;
        const nTris = index ? index.length / 3 : nVerts / 3;
        const morphWeights = inf
          ? Object.fromEntries(
              Object.entries(mesh.morphTargetDictionary || {})
                .filter(([, idx]) => Math.abs(inf[idx]) > 1e-4)
                .map(([k, idx]) => [k, +inf[idx].toFixed(4)]),
            )
          : {};
        return { name: mesh.name, mat: mesh.material?.name, side: mesh.material?.side, sx, sy, sz, index, nTris, morphWeights };
      });

      const hitTest = (px, py) => {
        const hits = [];
        for (const m of built) {
          for (let t = 0; t < m.nTris; t++) {
            const i0 = m.index ? m.index[t * 3] : t * 3;
            const i1 = m.index ? m.index[t * 3 + 1] : t * 3 + 1;
            const i2 = m.index ? m.index[t * 3 + 2] : t * 3 + 2;
            const x0 = m.sx[i0], y0 = m.sy[i0], x1 = m.sx[i1], y1 = m.sy[i1], x2 = m.sx[i2], y2 = m.sy[i2];
            if (px < Math.min(x0, x1, x2) || px > Math.max(x0, x1, x2) || py < Math.min(y0, y1, y2) || py > Math.max(y0, y1, y2)) continue;
            const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
            if (Math.abs(area) < 1e-12) continue;
            const w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) / area;
            const w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) / area;
            const w2 = 1 - w0 - w1;
            if (w0 >= -1e-6 && w1 >= -1e-6 && w2 >= -1e-6) {
              const frontFacing = area < 0;
              const culled = (m.side === 0 && !frontFacing) || (m.side === 1 && frontFacing);
              if (culled) continue;
              const z = w0 * m.sz[i0] + w1 * m.sz[i1] + w2 * m.sz[i2];
              hits.push({ mesh: m.name, tri: t, verts: [i0, i1, i2], z: +z.toFixed(7) });
            }
          }
        }
        hits.sort((a, b) => a.z - b.z);
        return hits[0] || null;
      };

      const headMorphs = built.find((m) => m.name === "head")?.morphWeights ?? {};
      const details = targets.map((p) => {
        const samples = {};
        for (const s of sampleOffsets) samples[s.name] = hitTest(p.x + 0.5 + s.dx, p.y + 0.5 + s.dy);
        return { x: p.x, y: p.y, eye: p.eye, samples };
      });
      return { headMorphs, details };
    }, { targets: allTargets, W: width, H: height });

    return {
      state,
      tier,
      seed,
      fov,
      crop,
      headMorphs: geom.headMorphs,
      eyeball_L: { count: leaksL.length, pixels: leaksL },
      eyeball_R: { count: leaksR.length, pixels: leaksR },
      total: leaksL.length + leaksR.length,
      triangles: geom.details,
    };
  } finally {
    await browser.close();
    await server.close();
  }
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const argv = process.argv.slice(2);
  const flag = (name, fb) => {
    const i = argv.indexOf(`--${name}`);
    return i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : fb;
  };
  const json = argv.includes("--json");
  const check = argv.includes("--check");
  const report = await probeDonnieLid({
    root: flag("root", DEFAULT_ROOT),
    seed: Number(flag("seed", "2")),
    fov: Number(flag("fov", "13.3")),
    tier: flag("tier", "rough"),
  });
  if (json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`Donnie lower-lid MSAA probe (tier=${report.tier}, seed=${report.seed}, tick=${report.state.tick}, fov=${report.fov} deg):`);
    console.log(`  head morphs: ${JSON.stringify(report.headMorphs)}`);
    console.log(`  eyeball_L MSAA-only leak px: ${report.eyeball_L.count}`);
    for (const p of report.eyeball_L.pixels) {
      console.log(`    px=(${p.x},${p.y}) rough4x=${JSON.stringify(p.rough4x)} noEye4x=${JSON.stringify(p.noEye4x)} rough1x=${JSON.stringify(p.rough1x)} dAC=${p.dAC}`);
    }
    console.log(`  eyeball_R MSAA-only leak px: ${report.eyeball_R.count}`);
    for (const p of report.eyeball_R.pixels) {
      console.log(`    px=(${p.x},${p.y}) rough4x=${JSON.stringify(p.rough4x)} noEye4x=${JSON.stringify(p.noEye4x)} rough1x=${JSON.stringify(p.rough1x)} dAC=${p.dAC}`);
    }
    console.log(`  TOTAL MSAA-only leak px (both eyes): ${report.total}`);
  }
  if (check && report.total > 0) process.exit(1);
}
