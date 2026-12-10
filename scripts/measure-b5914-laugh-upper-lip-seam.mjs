#!/usr/bin/env node
/**
 * B5914 (1)(c): Measure the projected and visible pixel opening of the rough-head
 * sal_laughUpperLip seam between head (_PART=0) vertices (3378, 3401) and omitted
 * mouth-piece (_PART=5) vertices (6479, 6481) at the greatest sal_laughUpperLip weight,
 * from the seat (fov=38) and close (fov=14) in the live rough capture page.
 * Pure read; no GLB modified.
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PROF = "/dev/shm/brandon_sal/tmp/chrome_b5914_read";
fs.rmSync(PROF, { recursive: true, force: true });
fs.mkdirSync(PROF, { recursive: true });
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

const W = 480, H = 360;
const SEAT_EYE = [0, 1.25, 0.898];
const SHOTS = [
  { id: "laugh_seat",  fov: 38.0, yOff:  0.000 },
  { id: "laugh_close", fov: 14.0, yOff: -0.025 },
];

const port = 4600 + Math.floor(Math.random() * 300);
const baseUrl = `http://127.0.0.1:${port}/`;
const srv = spawn("npx", ["vite", "--port", String(port), "--strictPort", "--bypass-lock"], {
  cwd: ROOT, stdio: "ignore", detached: true,
});

let context;
try {
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(baseUrl); if (r.ok) break; } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  context = await chromium.launchPersistentContext(PROF, {
    headless: true,
    viewport: { width: W, height: H },
    args: [
      "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
      "--enable-webgl", "--ignore-gpu-blocklist", "--disable-gpu-vsync",
      "--disable-frame-rate-limit", "--force-color-profile=srgb", "--force-device-scale-factor=1",
    ],
  });
  const page = context.pages()[0] || (await context.newPage());
  await page.goto(
    `${baseUrl}?mode=capture&preset=night.first&line=F1.03&seed=1988&tier=rough&dart=0&width=${W}&height=${H}&v=b5914_${Date.now()}`,
    { waitUntil: "domcontentloaded" },
  );
  await page.waitForFunction(() => Boolean(window.vrPoker?.ready), null, { timeout: 90_000 });
  await page.evaluate(() => window.vrPoker.ready);

  // Find peak sal_laughUpperLip frame in F1.03 take (check f110..f160)
  const peak = await page.evaluate(async ({ w, h }) => {
    const v = window.vrPoker;
    v.setCaptions(false);
    const tk = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "F1.03" });
    await v.loadTake(tk.text);
    v.setFormat(w, h);
    let root = window.vrPokerWorld?.lights?.group;
    while (root && root.parent) root = root.parent;
    const mount = root.getObjectByName("sal_head_mount");
    let headMesh = null;
    mount.traverse((o) => { if (o.isMesh && o.name === "head") headMesh = o; });
    const ulIdx = headMesh.morphTargetDictionary["sal_laughUpperLip"];
    let bestF = 124, bestW = -1;
    for (const f of [118, 120, 122, 124, 126, 128, 130, 134, 136, 140, 145, 150]) {
      await v.frame(f);
      const wVal = headMesh.morphTargetInfluences[ulIdx] ?? 0;
      if (wVal > bestW) { bestW = wVal; bestF = f; }
    }
    return { bestF, bestW, ulIdx };
  }, { w: W, h: H });
  console.log("Peak F1.03 sal_laughUpperLip on live rough page:", JSON.stringify(peak));

  for (const s of SHOTS) {
    const res = await page.evaluate(async ({ s, peak, seatEye, w, h }) => {
      const v = window.vrPoker;
      await v.frame(peak.bestF);
      let root = window.vrPokerWorld?.lights?.group;
      while (root && root.parent) root = root.parent;
      const mount = root.getObjectByName("sal_head_mount");
      root.updateMatrixWorld(true);
      const eL = mount.getObjectByName("eyeball_L").matrixWorld.elements;
      const eR = mount.getObjectByName("eyeball_R").matrixWorld.elements;
      const mid = [(eL[12] + eR[12]) * 0.5, (eL[13] + eR[13]) * 0.5 + s.yOff, (eL[14] + eR[14]) * 0.5];
      v.setCamera(seatEye, mid, s.fov);
      await v.frame(peak.bestF);

      let headMesh = null;
      mount.traverse((o) => { if (o.isMesh && o.name === "head") headMesh = o; });
      const geom = headMesh.geometry;
      const posAttr = geom.getAttribute("position");
      const nVerts = posAttr.count;
      const morphs = geom.morphAttributes.position || [];
      const infl = headMesh.morphTargetInfluences || [];
      const matW = headMesh.matrixWorld.elements;

      // Build posed world positions for all head vertices
      const worldPos = new Float64Array(nVerts * 3);
      for (let i = 0; i < nVerts; i++) {
        let x = posAttr.getX(i), y = posAttr.getY(i), z = posAttr.getZ(i);
        for (let m = 0; m < morphs.length; m++) {
          const wt = infl[m] || 0;
          if (wt !== 0) {
            x += wt * morphs[m].getX(i);
            y += wt * morphs[m].getY(i);
            z += wt * morphs[m].getZ(i);
          }
        }
        worldPos[i * 3 + 0] = matW[0] * x + matW[4] * y + matW[8] * z + matW[12];
        worldPos[i * 3 + 1] = matW[1] * x + matW[5] * y + matW[9] * z + matW[13];
        worldPos[i * 3 + 2] = matW[2] * x + matW[6] * y + matW[10] * z + matW[14];
      }

      // Build exact perspective camera basis (same as Three.js PerspectiveCamera.lookAt)
      const cam = seatEye;
      const fz = [cam[0] - mid[0], cam[1] - mid[1], cam[2] - mid[2]];
      const fzLen = Math.hypot(fz[0], fz[1], fz[2]);
      const az = [fz[0] / fzLen, fz[1] / fzLen, fz[2] / fzLen];
      const up = [0, 1, 0];
      const rx = [up[1] * az[2] - up[2] * az[1], up[2] * az[0] - up[0] * az[2], up[0] * az[1] - up[1] * az[0]];
      const rxLen = Math.hypot(rx[0], rx[1], rx[2]);
      const ax = [rx[0] / rxLen, rx[1] / rxLen, rx[2] / rxLen];
      const ay = [az[1] * ax[2] - az[2] * ax[1], az[2] * ax[0] - az[0] * ax[2], az[0] * ax[1] - az[1] * ax[0]];
      const fLen = 1.0 / Math.tan((s.fov * Math.PI) / 360.0);
      const aspect = w / h;

      const proj = (vi) => {
        const px = worldPos[vi * 3] - cam[0];
        const py = worldPos[vi * 3 + 1] - cam[1];
        const pz = worldPos[vi * 3 + 2] - cam[2];
        const cx = px * ax[0] + py * ax[1] + pz * ax[2];
        const cy = px * ay[0] + py * ay[1] + pz * ay[2];
        const cz = -(px * az[0] + py * az[1] + pz * az[2]);
        const ndcX = (cx * (fLen / aspect)) / cz;
        const ndcY = (cy * fLen) / cz;
        return { x: (ndcX * 0.5 + 0.5) * w, y: (0.5 - ndcY * 0.5) * h, z: cz, wpos: [worldPos[vi*3], worldPos[vi*3+1], worldPos[vi*3+2]] };
      };

      const p3378 = proj(3378), p6479 = proj(6479), p3401 = proj(3401), p6481 = proj(6481);
      const p6478 = proj(6478), p6480 = proj(6480), p6482 = proj(6482), p6419 = proj(6419);
      const d1_px = Math.hypot(p3378.x - p6479.x, p3378.y - p6479.y);
      const d2_px = Math.hypot(p3401.x - p6481.x, p3401.y - p6481.y);
      const d1_mm = Math.hypot(p3378.wpos[0]-p6479.wpos[0], p3378.wpos[1]-p6479.wpos[1], p3378.wpos[2]-p6479.wpos[2]) * 1000;
      const d2_mm = Math.hypot(p3401.wpos[0]-p6481.wpos[0], p3401.wpos[1]-p6481.wpos[1], p3401.wpos[2]-p6481.wpos[2]) * 1000;

      // Exact ray-triangle visibility test across the bounding box of the open seam quad AND the 4 hanging _PART=5 tris
      const xs = [p3378.x, p3401.x, p6481.x, p6479.x, p6478.x, p6480.x, p6482.x];
      const ys = [p3378.y, p3401.y, p6481.y, p6479.y, p6478.y, p6480.y, p6482.y];
      const x0 = Math.max(0, Math.floor(Math.min(...xs)) - 2);
      const x1 = Math.min(w - 1, Math.ceil(Math.max(...xs)) + 2);
      const y0 = Math.max(0, Math.floor(Math.min(...ys)) - 2);
      const y1 = Math.min(h - 1, Math.ceil(Math.max(...ys)) + 2);

      const rayTri = (ox, oy, oz, dx, dy, dz, a, b, c) => {
        const e1x = b[0]-a[0], e1y = b[1]-a[1], e1z = b[2]-a[2];
        const e2x = c[0]-a[0], e2y = c[1]-a[1], e2z = c[2]-a[2];
        const px = dy*e2z - dz*e2y, py = dz*e2x - dx*e2z, pz = dx*e2y - dy*e2x;
        const det = e1x*px + e1y*py + e1z*pz;
        if (Math.abs(det) < 1e-12) return null;
        const inv = 1 / det;
        const tx = ox-a[0], ty = oy-a[1], tz = oz-a[2];
        const u = (tx*px + ty*py + tz*pz) * inv;
        if (u < -1e-6 || u > 1 + 1e-6) return null;
        const qx = ty*e1z - tz*e1y, qy = tz*e1x - tx*e1z, qz = tx*e1y - ty*e1x;
        const vv = (dx*qx + dy*qy + dz*qz) * inv;
        if (vv < -1e-6 || u + vv > 1 + 1e-6) return null;
        const t = (e2x*qx + e2y*qy + e2z*qz) * inv;
        return t > 1e-5 ? { t, front: det > 0 } : null;
      };

      const seamTris = [
        [p3378.wpos, p3401.wpos, p6481.wpos],
        [p3378.wpos, p6481.wpos, p6479.wpos],
      ];
      const hangTris = [
        [p6482.wpos, p6481.wpos, p6419.wpos],
        [p6481.wpos, p6480.wpos, p6419.wpos],
        [p6480.wpos, p6479.wpos, p6419.wpos],
        [p6479.wpos, p6478.wpos, p6419.wpos],
      ];
      // Collect head triangles near the seam box for exact front-occlusion test (excluding the 4 hang tris themselves)
      const idxAttr = geom.getIndex();
      const nearTris = [];
      const sMinX = Math.min(p3378.wpos[0], p3401.wpos[0], p6479.wpos[0], p6481.wpos[0]) - 0.025;
      const sMaxX = Math.max(p3378.wpos[0], p3401.wpos[0], p6479.wpos[0], p6481.wpos[0]) + 0.025;
      const sMinY = Math.min(p3378.wpos[1], p3401.wpos[1], p6479.wpos[1], p6481.wpos[1]) - 0.025;
      const sMaxY = Math.max(p3378.wpos[1], p3401.wpos[1], p6479.wpos[1], p6481.wpos[1]) + 0.025;
      const sMinZ = Math.min(p3378.wpos[2], p3401.wpos[2], p6479.wpos[2], p6481.wpos[2]) - 0.025;
      const sMaxZ = Math.max(p3378.wpos[2], p3401.wpos[2], p6479.wpos[2], p6481.wpos[2]) + 0.035;
      for (let t = 0; t < idxAttr.count; t += 3) {
        const i0 = idxAttr.getX(t), i1 = idxAttr.getX(t + 1), i2 = idxAttr.getX(t + 2);
        const isHang = (i0 === 6479 || i1 === 6479 || i2 === 6479 || i0 === 6481 || i1 === 6481 || i2 === 6481);
        const ax0 = worldPos[i0*3], ay0 = worldPos[i0*3+1], az0 = worldPos[i0*3+2];
        const ax1 = worldPos[i1*3], ay1 = worldPos[i1*3+1], az1 = worldPos[i1*3+2];
        const ax2 = worldPos[i2*3], ay2 = worldPos[i2*3+1], az2 = worldPos[i2*3+2];
        if (Math.max(ax0,ax1,ax2) < sMinX || Math.min(ax0,ax1,ax2) > sMaxX) continue;
        if (Math.max(ay0,ay1,ay2) < sMinY || Math.min(ay0,ay1,ay2) > sMaxY) continue;
        if (Math.max(az0,az1,az2) < sMinZ || Math.min(az0,az1,az2) > sMaxZ) continue;
        nearTris.push({ v: [[ax0,ay0,az0], [ax1,ay1,az1], [ax2,ay2,az2]], isHang });
      }

      let totalSeamPx = 0, visibleSeamPx = 0, occludedSeamPx = 0;
      let totalHangFrontPx = 0, visibleHangFrontPx = 0, visibleHangAnyPx = 0;
      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          const ndcX = ((px + 0.5) / w) * 2 - 1;
          const ndcY = 1 - ((py + 0.5) / h) * 2;
          const rcx = (ndcX * aspect) / fLen;
          const rcy = ndcY / fLen;
          const rcz = -1.0;
          let dx = rcx * ax[0] + rcy * ay[0] + rcz * az[0];
          let dy = rcx * ax[1] + rcy * ay[1] + rcz * az[1];
          let dz = rcx * ax[2] + rcy * ay[2] + rcz * az[2];
          const dl = Math.hypot(dx, dy, dz);
          dx /= dl; dy /= dl; dz /= dl;

          let minOtherT = 1e9;
          for (const nt of nearTris) {
            if (nt.isHang) continue;
            const h = rayTri(cam[0], cam[1], cam[2], dx, dy, dz, nt.v[0], nt.v[1], nt.v[2]);
            if (h !== null && h.front && h.t < minOtherT) minOtherT = h.t;
          }

          let tSeam = null;
          for (const st of seamTris) {
            const h = rayTri(cam[0], cam[1], cam[2], dx, dy, dz, st[0], st[1], st[2]);
            if (h !== null && (tSeam === null || h.t < tSeam)) tSeam = h.t;
          }
          if (tSeam !== null) {
            totalSeamPx++;
            if (tSeam < minOtherT - 1e-4) visibleSeamPx++; else occludedSeamPx++;
          }

          let tHangF = null, tHangA = null;
          for (const ht of hangTris) {
            const h = rayTri(cam[0], cam[1], cam[2], dx, dy, dz, ht[0], ht[1], ht[2]);
            if (h !== null) {
              if (tHangA === null || h.t < tHangA) tHangA = h.t;
              if (h.front && (tHangF === null || h.t < tHangF)) tHangF = h.t;
            }
          }
          if (tHangF !== null) {
            totalHangFrontPx++;
            if (tHangF < minOtherT - 1e-4) visibleHangFrontPx++;
          }
          if (tHangA !== null && tHangA < minOtherT - 1e-4) visibleHangAnyPx++;
        }
      }
      return {
        shot: s.id, fov: s.fov, weight: peak.bestW, frame: peak.bestF,
        d1_mm: +d1_mm.toFixed(4), d2_mm: +d2_mm.toFixed(4),
        d1_px: +d1_px.toFixed(3), d2_px: +d2_px.toFixed(3),
        totalSeamPx, visibleSeamPx, occludedSeamPx,
        totalHangFrontPx, visibleHangFrontPx, visibleHangAnyPx,
        bbox: [x0, y0, x1, y1],
      };
    }, { s, peak, seatEye: SEAT_EYE, w: W, h: H });
    console.log("RESULT:", JSON.stringify(res));
  }
} finally {
  if (context) await context.close().catch(() => {});
  try { process.kill(-srv.pid, "SIGTERM"); } catch {}
  fs.rmSync(PROF, { recursive: true, force: true });
}
