#!/usr/bin/env node
/**
 * B5969 (2) & (5):
 *   (2) Read-only close still sweep at F1.03 f124 for sal_cigarClench in [1.0, 0.75, 0.5, 0.25, 0],
 *       printing flapPx and cigarPxInBox (same camera/box/classifier as tests/scene.sal.laugh-flap.browser.test.ts).
 *   (5) Bar 4 rest-close part mask check: determines whether all 17 px (rough) and 14 px (film)
 *       outside the mouth box x=[240..330], y=[235..330] (and x<=330) are cigar pixels.
 * Runs rough before film. Writes stills strictly under /dev/shm/brandon_sal/b5969/stills/.
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT = "/dev/shm/brandon_sal/b5969/stills";
fs.mkdirSync(OUT, { recursive: true });
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

const WEIGHTS = [1.0, 0.75, 0.5, 0.25, 0.0];
const F103_F124 = {
  eyeLookInLeft: 0.0855, eyeLookUpLeft: 0.2454,
  eyeLookInRight: 0.0819, eyeLookUpRight: 0.2454,
  jawOpen: 0.2957,
  mouthSmileLeft: 0.78, mouthSmileRight: 0.78,
  mouthFrownLeft: 0.4, mouthFrownRight: 0.4,
  mouthShrugLower: 0.6,
  mouthLowerDownLeft: 0.0788, mouthLowerDownRight: 0.0788,
  mouthUpperUpLeft: 0.1183, mouthUpperUpRight: 0.1183,
  browInnerUp: 0.12, browOuterUpLeft: 0.52, browOuterUpRight: 0.11,
  cheekSquintLeft: 0.6, cheekSquintRight: 0.6,
  noseSneerLeft: 0.14, noseSneerRight: 0.14,
  sal_cigarClench: 1.0, sal_laughUpperLip: 0.9949,
};

const REST_W = {
  eyeLookInLeft: 0.08552324861299636, eyeLookUpLeft: 0.24541049838408602,
  eyeLookInRight: 0.08185234886926906, eyeLookUpRight: 0.24541049838408602,
  mouthFrownLeft: 0.4, mouthFrownRight: 0.4,
  mouthShrugLower: 0.6,
  browInnerUp: 0.12, browOuterUpLeft: 0.52, browOuterUpRight: 0.11,
  cheekSquintLeft: 0.6, cheekSquintRight: 0.6,
  noseSneerLeft: 0.14, noseSneerRight: 0.14,
  sal_cigarClench: 1.0,
};

const port = 4500 + Math.floor(Math.random() * 400);
const srv = spawn("npx", ["vite", "--host", "127.0.0.1", "--port", String(port), "--strictPort", "--bypass-lock"], {
  cwd: ROOT, stdio: "ignore", detached: true,
});
const stopSrv = () => { try { if (srv.pid) process.kill(-srv.pid, "SIGTERM"); } catch {} };

const browser = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
});

try {
  for (let i = 0; i < 60; i++) {
    try { await fetch(`http://127.0.0.1:${port}/`); break; } catch { await new Promise((r) => setTimeout(r, 300)); }
  }

  for (const tier of ["rough", "film"]) {
    console.log(`\n=== ${tier.toUpperCase()} ===`);
    const ctx = await browser.newContext({ viewport: { width: 480, height: 480 } });
    const page = await ctx.newPage();
    try {
      await page.route("**/src/world/lights.ts*", async (route) => {
        const resp = await route.fetch();
        const body = (await resp.text()).replaceAll(
          "while (rootObj.parent) rootObj = rootObj.parent;",
          "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
        );
        return route.fulfill({ response: resp, body });
      });

      await page.goto(`http://127.0.0.1:${port}/?mode=capture&tier=${tier}&preset=hand.before-draw&dart=0`, {
        waitUntil: "domcontentloaded", timeout: 120_000,
      });
      await page.waitForFunction(() => Boolean(window.vrPoker?.ready), undefined, { timeout: 120_000 });
      await page.evaluate(() => window.vrPoker.ready);
      await page.evaluate(() => {
        window.vrPoker.setFormat(64, 64);
        window.vrPoker.still("room.v1", 0);
        window.vrPoker.setFormat(480, 480);
      });

      // (2) Sweep sal_cigarClench at F1.03 f124
      for (const w of WEIGHTS) {
        const pose = { ...F103_F124, sal_cigarClench: w };
        const res = await page.evaluate(({ pose }) => {
          const T = window.__THREE_REF;
          const root = window.__WORLD_ROOT;
          const v = window.vrPoker;
          const mount = root.getObjectByName("sal_head_mount");
          let headMesh = null;
          const cigarMeshes = [];
          const isUnderCigar = (obj) => {
            let cur = obj;
            while (cur && cur !== mount) {
              if (cur.name.toLowerCase().includes("cigar")) return true;
              cur = cur.parent;
            }
            return false;
          };
          mount.traverse((o) => {
            if (o.isMesh && isUnderCigar(o)) cigarMeshes.push(o);
            if (o.isMesh && o.visible && o.morphTargetDictionary?.jawOpen !== undefined) {
              if (!headMesh || o.name.startsWith("head")) headMesh = o;
              const arr = new Array(o.morphTargetInfluences.length).fill(0);
              for (const [k, val] of Object.entries(pose)) {
                const idx = o.morphTargetDictionary[k];
                if (idx !== undefined) arr[idx] = val;
              }
              o.morphTargetInfluences = new Proxy(arr, { set: () => true });
            }
          });
          root.updateMatrixWorld(true);
          const mouthW = new T.Vector3(0, -0.078, 0.05).applyMatrix4(headMesh.matrixWorld);
          const camPos = [mouthW.x, mouthW.y, mouthW.z + 0.30];
          const lookAt = [mouthW.x, mouthW.y, mouthW.z];
          v.setCamera(camPos, lookAt, 26.3);

          const readCanvas = () => {
            const gl = document.querySelector("canvas");
            const c = document.createElement("canvas");
            c.width = gl.width; c.height = gl.height;
            const g = c.getContext("2d");
            g.drawImage(gl, 0, 0);
            return { data: g.getImageData(0, 0, c.width, c.height).data, pw: c.width, ph: c.height, url: c.toDataURL("image/png") };
          };
          const setLayer = (ms, l) => { for (const m of ms) m.layers.set(l); };
          const prevCS = headMesh.castShadow;
          headMesh.castShadow = false;

          headMesh.layers.set(0); setLayer(cigarMeshes, 0); v.still("room.v1", 0); const normal = readCanvas();
          headMesh.layers.set(31); setLayer(cigarMeshes, 0); v.still("room.v1", 0); const noHead = readCanvas();
          headMesh.layers.set(31); setLayer(cigarMeshes, 31); v.still("room.v1", 0); const neither = readCanvas();

          headMesh.castShadow = prevCS; headMesh.layers.set(0); setLayer(cigarMeshes, 0);

          const cam = new T.PerspectiveCamera(26.3, 1.0, 0.05, 50);
          cam.position.set(camPos[0], camPos[1], camPos[2]);
          cam.lookAt(lookAt[0], lookAt[1], lookAt[2]);
          cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
          const proj = (lx, ly, lz) => {
            const p = new T.Vector3(lx, ly, lz).applyMatrix4(headMesh.matrixWorld).project(cam);
            return { x: (p.x * 0.5 + 0.5) * normal.pw, y: (-p.y * 0.5 + 0.5) * normal.ph };
          };
          const pTL = proj(0.024, -0.0705, 0.044);
          const pBR = proj(0.041, -0.0775, 0.044);
          const x0 = Math.max(0, Math.round(Math.min(pTL.x, pBR.x)));
          const x1 = Math.min(normal.pw - 1, Math.round(Math.max(pTL.x, pBR.x)));
          const y0 = Math.max(0, Math.round(Math.min(pTL.y, pBR.y)));
          const y1 = Math.min(normal.ph - 1, Math.round(Math.max(pTL.y, pBR.y)));
          let flapPx = 0, cigarPxInBox = 0;
          for (let y = y0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
              const i = (y * normal.pw + x) * 4;
              const isCigar = Math.abs(noHead.data[i] - neither.data[i]) + Math.abs(noHead.data[i + 1] - neither.data[i + 1]) + Math.abs(noHead.data[i + 2] - neither.data[i + 2]) > 18;
              if (!isCigar) continue;
              cigarPxInBox++;
              const occ = Math.abs(normal.data[i] - noHead.data[i]) + Math.abs(normal.data[i + 1] - noHead.data[i + 1]) + Math.abs(normal.data[i + 2] - noHead.data[i + 2]) > 24;
              if (occ) flapPx++;
            }
          }
          return { flapPx, cigarPxInBox, box: { x0, x1, y0, y1 }, url: normal.url };
        }, { pose });
        const png = Buffer.from(res.url.split(",")[1], "base64");
        fs.writeFileSync(path.join(OUT, `${tier}_f124_w${w.toFixed(2)}.png`), png);
        console.log(`  w=${w.toFixed(2)} | flapPx=${res.flapPx} cigarPxInBox=${res.cigarPxInBox} box=[${res.box.x0}..${res.box.x1},${res.box.y0}..${res.box.y1}]`);
      }

      // (5) Bar 4 rest-close part mask on x=[320..335], y=[328..338] (480x360 seat-eye fov=14)
      await page.setViewportSize({ width: 480, height: 360 });
      const maskRes = await page.evaluate(({ restW }) => {
        const root = window.__WORLD_ROOT;
        const v = window.vrPoker;
        v.setFormat(480, 360);
        const mount = root.getObjectByName("sal_head_mount");
        let headMesh = null;
        const cigarMeshes = [];
        const isUnderCigar = (obj) => {
          let cur = obj;
          while (cur && cur !== mount) {
            if (cur.name.toLowerCase().includes("cigar")) return true;
            cur = cur.parent;
          }
          return false;
        };
        mount.traverse((o) => {
          if (o.isMesh && isUnderCigar(o)) cigarMeshes.push(o);
          if (o.isMesh && o.visible && o.morphTargetDictionary?.jawOpen !== undefined) {
            if (!headMesh || o.name.startsWith("head")) headMesh = o;
            const arr = new Array(o.morphTargetInfluences.length).fill(0);
            for (const [k, val] of Object.entries(restW)) {
              const idx = o.morphTargetDictionary[k];
              if (idx !== undefined) arr[idx] = val;
            }
            o.morphTargetInfluences = new Proxy(arr, { set: () => true });
          }
        });
        root.updateMatrixWorld(true);
        const eL = mount.getObjectByName("eyeball_L").matrixWorld.elements;
        const eR = mount.getObjectByName("eyeball_R").matrixWorld.elements;
        const mid = [(eL[12] + eR[12]) * 0.5, (eL[13] + eR[13]) * 0.5 - 0.025, (eL[14] + eR[14]) * 0.5];
        v.setCamera([0, 1.25, 0.898], mid, 14.0);

        const readCanvas = () => {
          const gl = document.querySelector("canvas");
          const c = document.createElement("canvas");
          c.width = gl.width; c.height = gl.height;
          const g = c.getContext("2d");
          g.drawImage(gl, 0, 0);
          return { data: g.getImageData(0, 0, c.width, c.height).data, pw: c.width, ph: c.height };
        };
        const setLayer = (ms, l) => { for (const m of ms) m.layers.set(l); };
        headMesh.layers.set(0); setLayer(cigarMeshes, 0); v.still("room.v1", 0); const withCigar = readCanvas();
        headMesh.layers.set(0); setLayer(cigarMeshes, 31); v.still("room.v1", 0); const noCigar = readCanvas();
        setLayer(cigarMeshes, 0);

        // Return cigar mask for x in [320..335], y in [328..338]
        const mask = [];
        for (let y = 328; y <= 338; y++) {
          for (let x = 320; x <= 335; x++) {
            const i = (y * withCigar.pw + x) * 4;
            const d = Math.max(
              Math.abs(withCigar.data[i] - noCigar.data[i]),
              Math.abs(withCigar.data[i + 1] - noCigar.data[i + 1]),
              Math.abs(withCigar.data[i + 2] - noCigar.data[i + 2]),
            );
            if (d > 2) mask.push([x, y, d]);
          }
        }
        return { pw: withCigar.pw, ph: withCigar.ph, cigarMaskCount: mask.length, mask };
      }, { restW: REST_W });
      fs.writeFileSync(path.join(OUT, `${tier}_rest_close_cigar_mask.json`), JSON.stringify(maskRes));
      console.log(`  [Bar4 mask] ${tier} rest_close cigarMask pixels in [320..335,328..338]: ${maskRes.cigarMaskCount}`);
    } finally {
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  stopSrv();
}
