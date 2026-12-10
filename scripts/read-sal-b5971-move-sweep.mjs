#!/usr/bin/env node
/**
 * B5971 (4b): Read-only cigar +Z node move sweep (0, 25, 50, 75, 100% of 17.8mm rough / 17.0mm film)
 * on 657d3674f heads as they are, printing flapPx and cigarPxInBox at:
 *   - row pose (SAL_LAUGH from tests/scene.sal.laugh-flap.browser.test.ts, sal_cigarClench=0)
 *   - F1.03 f124 pose (sal_cigarClench=1.0)
 * Rough before film. Stills saved strictly under /dev/shm/brandon_sal/b5971/stills/.
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT = "/dev/shm/brandon_sal/b5971/stills";
fs.mkdirSync(OUT, { recursive: true });
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

const FRACS = [0.0, 0.25, 0.50, 0.75, 1.00];
const MOVE_M = { rough: 0.0178, film: 0.0170 };

const ROW_POSE = {
  mouthSmileLeft: 0.78, mouthSmileRight: 0.78,
  cheekSquintLeft: 0.6, cheekSquintRight: 0.6,
  browOuterUpLeft: 0.52, browOuterUpRight: 0.11,
  browInnerUp: 0.12,
  noseSneerLeft: 0.14, noseSneerRight: 0.14,
  jawOpen: 0.45,
  mouthLowerDownLeft: 0.16, mouthLowerDownRight: 0.16,
  mouthUpperUpLeft: 0.12, mouthUpperUpRight: 0.12,
};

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
    console.log(`\n=== ${tier.toUpperCase()} (full move = +${(MOVE_M[tier] * 1000).toFixed(1)} mm) ===`);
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

      // Initialize once per tier: find headMesh, cigarNode, cigarMeshes, camera, box, and render `neither` once
      await page.evaluate(({ moveM }) => {
        const T = window.__THREE_REF;
        const root = window.__WORLD_ROOT;
        const v = window.vrPoker;
        const mount = root.getObjectByName("sal_head_mount");
        let headMesh = null;
        let cigarNode = null;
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
          if (!cigarNode && o.name.toLowerCase() === "cigar") cigarNode = o;
          if (o.isMesh && isUnderCigar(o)) cigarMeshes.push(o);
          if (o.isMesh && o.visible && o.morphTargetDictionary?.jawOpen !== undefined) {
            if (!headMesh || o.name.startsWith("head")) headMesh = o;
          }
        });
        root.updateMatrixWorld(true);
        const mouthW = new T.Vector3(0, -0.078, 0.05).applyMatrix4(headMesh.matrixWorld);
        const camPos = [mouthW.x, mouthW.y, mouthW.z + 0.30];
        const lookAt = [mouthW.x, mouthW.y, mouthW.z];
        v.setCamera(camPos, lookAt, 26.3);

        const cam = new T.PerspectiveCamera(26.3, 1.0, 0.05, 50);
        cam.position.set(camPos[0], camPos[1], camPos[2]);
        cam.lookAt(lookAt[0], lookAt[1], lookAt[2]);
        cam.updateMatrixWorld(true); cam.updateProjectionMatrix();

        const readCanvas = () => {
          const gl = document.querySelector("canvas");
          const c = document.createElement("canvas");
          c.width = gl.width; c.height = gl.height;
          const g = c.getContext("2d");
          g.drawImage(gl, 0, 0);
          return { data: g.getImageData(0, 0, c.width, c.height).data, pw: c.width, ph: c.height, url: c.toDataURL("image/png") };
        };
        const setLayer = (ms, l) => { for (const m of ms) m.layers.set(l); };

        // Lock cigarNode.position.z via Proxy-free direct restore after each render; record build Z
        const buildZ = cigarNode.position.z;
        const baseZ = buildZ - moveM;
        headMesh.castShadow = false;
        headMesh.layers.set(31); setLayer(cigarMeshes, 31); v.still("room.v1", 0);
        const neither = readCanvas();
        headMesh.layers.set(0); setLayer(cigarMeshes, 0);

        const proj = (lx, ly, lz) => {
          const p = new T.Vector3(lx, ly, lz).applyMatrix4(headMesh.matrixWorld).project(cam);
          return { x: (p.x * 0.5 + 0.5) * neither.pw, y: (-p.y * 0.5 + 0.5) * neither.ph };
        };
        const pTL = proj(0.024, -0.0705, 0.044);
        const pBR = proj(0.041, -0.0775, 0.044);
        const box = {
          x0: Math.max(0, Math.round(Math.min(pTL.x, pBR.x))),
          x1: Math.min(neither.pw - 1, Math.round(Math.max(pTL.x, pBR.x))),
          y0: Math.max(0, Math.round(Math.min(pTL.y, pBR.y))),
          y1: Math.min(neither.ph - 1, Math.round(Math.max(pTL.y, pBR.y))),
        };
        window.__B5971 = { mount, headMesh, cigarNode, cigarMeshes, baseZ, moveM, neither, box, readCanvas, setLayer };
      }, { moveM: MOVE_M[tier] });

      for (const frac of FRACS) {
        const res = await page.evaluate(({ frac, rowPose, f124Pose }) => {
          const S = window.__B5971;
          const v = window.vrPoker;
          const targetZ = S.baseZ + frac * S.moveM;

          // Override cigarNode.position.z during v.still by wrapping position.set so applyHead doesn't reset it
          const origSet = S.cigarNode.position.set.bind(S.cigarNode.position);
          S.cigarNode.position.set = (x, y, z) => origSet(x, y, z + (frac - 1.0) * S.moveM);

          const applyPose = (pose) => {
            S.mount.traverse((o) => {
              if (o.isMesh && o.visible && o.morphTargetDictionary?.jawOpen !== undefined) {
                const arr = new Array(o.morphTargetInfluences.length).fill(0);
                for (const [k, val] of Object.entries(pose)) {
                  const idx = o.morphTargetDictionary[k];
                  if (idx !== undefined) arr[idx] = val;
                }
                o.morphTargetInfluences = new Proxy(arr, { set: () => true });
              }
            });
          };

          const measure = (normal, noHead) => {
            let flapPx = 0, cigarPxInBox = 0;
            for (let y = S.box.y0; y <= S.box.y1; y++) {
              for (let x = S.box.x0; x <= S.box.x1; x++) {
                const i = (y * normal.pw + x) * 4;
                const isCigar =
                  Math.abs(noHead.data[i] - S.neither.data[i]) +
                  Math.abs(noHead.data[i + 1] - S.neither.data[i + 1]) +
                  Math.abs(noHead.data[i + 2] - S.neither.data[i + 2]) > 18;
                if (!isCigar) continue;
                cigarPxInBox++;
                const occ =
                  Math.abs(normal.data[i] - noHead.data[i]) +
                  Math.abs(normal.data[i + 1] - noHead.data[i + 1]) +
                  Math.abs(normal.data[i + 2] - noHead.data[i + 2]) > 24;
                if (occ) flapPx++;
              }
            }
            return { flapPx, cigarPxInBox };
          };

          // 1) noHead at this cigar Z (pose doesn't matter since head is hidden, and cigarRide uses pose, so render noHead per pose if cigarRide differs!)
          applyPose(rowPose);
          S.headMesh.layers.set(31); S.setLayer(S.cigarMeshes, 0); v.still("room.v1", 0); const noHeadRow = S.readCanvas();
          S.headMesh.layers.set(0); S.setLayer(S.cigarMeshes, 0); v.still("room.v1", 0); const normRow = S.readCanvas();
          const mRow = measure(normRow, noHeadRow);

          applyPose(f124Pose);
          S.headMesh.layers.set(31); S.setLayer(S.cigarMeshes, 0); v.still("room.v1", 0); const noHeadF124 = S.readCanvas();
          S.headMesh.layers.set(0); S.setLayer(S.cigarMeshes, 0); v.still("room.v1", 0); const normF124 = S.readCanvas();
          const mF124 = measure(normF124, noHeadF124);

          S.cigarNode.position.set = origSet;
          return { mRow, mF124, urlRow: normRow.url, urlF124: normF124.url, box: S.box };
        }, { frac, rowPose: ROW_POSE, f124Pose: F103_F124 });

        const pct = Math.round(frac * 100);
        fs.writeFileSync(path.join(OUT, `${tier}_row_${pct}.png`), Buffer.from(res.urlRow.split(",")[1], "base64"));
        fs.writeFileSync(path.join(OUT, `${tier}_f124_${pct}.png`), Buffer.from(res.urlF124.split(",")[1], "base64"));
        console.log(
          `  ${String(pct).padStart(3)}% (+${(frac * MOVE_M[tier] * 1000).toFixed(2).padStart(5)}mm)` +
          ` | row  flapPx=${String(res.mRow.flapPx).padStart(3)} cigarPxInBox=${res.mRow.cigarPxInBox}` +
          ` | f124 flapPx=${String(res.mF124.flapPx).padStart(3)} cigarPxInBox=${res.mF124.cigarPxInBox}`
        );
      }
    } finally {
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  stopSrv();
}
