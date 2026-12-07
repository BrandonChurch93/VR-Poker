// B2204 (2): Sal laugh skin-flap check (film skin row 11773 / verts 6082, 6080, 6073 and rough counterpart).
// Bar: 0 px of head skin occluding the cigar barrel inside the mouth-opening flap window at Sal's laugh,
// on both film and rough tiers, dart=0.
import { describe, expect, it } from "vitest";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

type TierName = "film" | "rough";

const SAL_LAUGH: Record<string, number> = {
  mouthSmileLeft: 0.78,
  mouthSmileRight: 0.78,
  cheekSquintLeft: 0.6,
  cheekSquintRight: 0.6,
  browOuterUpLeft: 0.52,
  browOuterUpRight: 0.11,
  browInnerUp: 0.12,
  noseSneerLeft: 0.14,
  noseSneerRight: 0.14,
  jawOpen: 0.45,
  mouthLowerDownLeft: 0.16,
  mouthLowerDownRight: 0.16,
  mouthUpperUpLeft: 0.12,
  mouthUpperUpRight: 0.12,
};

interface TierFlapRead {
  tier: TierName;
  flapPx: number;
  cigarPxInBox: number;
  box: { x0: number; x1: number; y0: number; y1: number };
}

async function measureLaughFlap(): Promise<TierFlapRead[]> {
  const port = 4500 + Math.floor(Math.random() * 400);
  const srv = spawn("npx", ["vite", "--host", "127.0.0.1", "--port", String(port), "--strictPort", "--bypass-lock"], {
    cwd: ROOT,
    stdio: "ignore",
    detached: true,
  });
  const stopSrv = () => {
    try {
      if (srv.pid) process.kill(-srv.pid, "SIGTERM");
    } catch {
      // ignore
    }
  };

  const browser = await chromium.launch({
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
  });

  try {
    for (let i = 0; i < 60; i++) {
      try {
        await fetch(`http://127.0.0.1:${port}/`);
        break;
      } catch {
        await new Promise((r) => setTimeout(r, 300));
      }
    }

    const W = 480;
    const H = 480;
    const results: TierFlapRead[] = [];

    for (const tier of ["film", "rough"] as const) {
      const ctx = await browser.newContext({ viewport: { width: W, height: H } });
      const page = await ctx.newPage();
      try {
        await page.route(
          "**/src/world/lights.ts*",
          async (route: { fetch: () => Promise<{ text: () => Promise<string> }>; fulfill: (opts: unknown) => Promise<void> }) => {
            const resp = await route.fetch();
            const body = (await resp.text()).replaceAll(
              "while (rootObj.parent) rootObj = rootObj.parent;",
              "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
            );
            return route.fulfill({ response: resp, body });
          },
        );

        await page.goto(`http://127.0.0.1:${port}/?mode=capture&tier=${tier}&preset=hand.before-draw&dart=0`, {
          waitUntil: "domcontentloaded",
          timeout: 120_000,
        });
        await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready), undefined, {
          timeout: 120_000,
        });
        await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
        await page.evaluate(
          ([w, h]: [number, number]) => {
            const v = (window as unknown as { vrPoker: { setFormat: (a: number, b: number) => void; still: (s: string, t: number) => void } }).vrPoker;
            v.setFormat(64, 64);
            v.still("room.v1", 0);
            v.setFormat(w, h);
          },
          [W, H] as [number, number],
        );

        const read: TierFlapRead = await page.evaluate(
          ({ tierName, laugh, w, h }: { tierName: TierName; laugh: Record<string, number>; w: number; h: number }) => {
            const T = (window as unknown as { __THREE_REF: typeof import("three") }).__THREE_REF;
            const root = (window as unknown as { __WORLD_ROOT: import("three").Object3D }).__WORLD_ROOT;
            const v = (window as unknown as {
              vrPoker: { setCamera: (p: number[], a: number[], f: number) => void; still: (s: string, t: number) => void };
            }).vrPoker;

            const mount = root.getObjectByName("sal_head_mount");
            if (!mount) throw new Error("sal_head_mount not found");

            let headMesh: import("three").Mesh | null = null;
            const cigarMeshes: import("three").Mesh[] = [];
            const isUnderCigar = (obj: import("three").Object3D): boolean => {
              let cur: import("three").Object3D | null = obj;
              while (cur && cur !== mount) {
                if (cur.name.toLowerCase().includes("cigar")) return true;
                cur = cur.parent;
              }
              return false;
            };
            mount.traverse((o) => {
              const m = o as import("three").Mesh;
              if (m.isMesh && isUnderCigar(m)) cigarMeshes.push(m);
              if (m.isMesh && m.visible && m.morphTargetDictionary?.jawOpen !== undefined) {
                if (!headMesh || m.name.startsWith("head")) headMesh = m;
                const arr = new Array(m.morphTargetInfluences!.length).fill(0);
                for (const [k, val] of Object.entries(laugh)) {
                  const idx = m.morphTargetDictionary[k];
                  if (idx !== undefined) arr[idx] = val;
                }
                m.morphTargetInfluences = new Proxy(arr, { set: () => true });
              }
            });
            if (!headMesh || cigarMeshes.length === 0) throw new Error("head or cigar meshes not found");
            const hm = headMesh as import("three").Mesh;
            root.updateMatrixWorld(true);

            const mouthW = new T.Vector3(0, -0.078, 0.05).applyMatrix4(hm.matrixWorld);
            const camPos = [mouthW.x, mouthW.y, mouthW.z + 0.30];
            const lookAt = [mouthW.x, mouthW.y, mouthW.z];
            v.setCamera(camPos, lookAt, 26.3);

            const readCanvas = () => {
              const gl = document.querySelector("canvas")!;
              const c = document.createElement("canvas");
              c.width = gl.width;
              c.height = gl.height;
              const g = c.getContext("2d")!;
              g.drawImage(gl, 0, 0);
              return { data: g.getImageData(0, 0, c.width, c.height).data, pw: c.width, ph: c.height };
            };

            const setLayer = (meshes: import("three").Mesh[], layer: number) => {
              for (const m of meshes) m.layers.set(layer);
            };

            // Disable head castShadow during the 3-frame geometric occlusion read so
            // head-cast shadow on the cigar barrel is not miscounted as skin occlusion.
            const prevCastShadow = hm.castShadow;
            hm.castShadow = false;

            // 1) Normal render (head + cigar)
            hm.layers.set(0);
            setLayer(cigarMeshes, 0);
            v.still("room.v1", 0);
            const normal = readCanvas();

            // 2) Cigar without head
            hm.layers.set(31);
            setLayer(cigarMeshes, 0);
            v.still("room.v1", 0);
            const noHead = readCanvas();

            // 3) Neither head nor cigar (to know which pixels belong to cigar in noHead)
            hm.layers.set(31);
            setLayer(cigarMeshes, 31);
            v.still("room.v1", 0);
            const neither = readCanvas();

            hm.castShadow = prevCastShadow;
            hm.layers.set(0);
            setLayer(cigarMeshes, 0);

            // Project the laugh mouth-opening cigar-flap box (local x in [24..41]mm, y in [-77.5..-70.5]mm, z=44mm)
            const cam = new T.PerspectiveCamera(26.3, w / h, 0.05, 50);
            cam.position.set(camPos[0], camPos[1], camPos[2]);
            cam.lookAt(lookAt[0], lookAt[1], lookAt[2]);
            cam.updateMatrixWorld(true);
            cam.updateProjectionMatrix();

            const proj = (lx: number, ly: number, lz: number) => {
              const p = new T.Vector3(lx, ly, lz).applyMatrix4(hm.matrixWorld).project(cam);
              return { x: (p.x * 0.5 + 0.5) * normal.pw, y: (-p.y * 0.5 + 0.5) * normal.ph };
            };
            const pTL = proj(0.024, -0.0705, 0.044);
            const pBR = proj(0.041, -0.0775, 0.044);
            const x0 = Math.max(0, Math.round(Math.min(pTL.x, pBR.x)));
            const x1 = Math.min(normal.pw - 1, Math.round(Math.max(pTL.x, pBR.x)));
            const y0 = Math.max(0, Math.round(Math.min(pTL.y, pBR.y)));
            const y1 = Math.min(normal.ph - 1, Math.round(Math.max(pTL.y, pBR.y)));

            let flapPx = 0;
            let cigarPxInBox = 0;
            for (let y = y0; y <= y1; y++) {
              for (let x = x0; x <= x1; x++) {
                const i = (y * normal.pw + x) * 4;
                const isCigar =
                  Math.abs(noHead.data[i] - neither.data[i]) +
                    Math.abs(noHead.data[i + 1] - neither.data[i + 1]) +
                    Math.abs(noHead.data[i + 2] - neither.data[i + 2]) >
                  18;
                if (!isCigar) continue;
                cigarPxInBox++;
                const occludedByHead =
                  Math.abs(normal.data[i] - noHead.data[i]) +
                    Math.abs(normal.data[i + 1] - noHead.data[i + 1]) +
                    Math.abs(normal.data[i + 2] - noHead.data[i + 2]) >
                  24;
                if (occludedByHead) flapPx++;
              }
            }

            return { tier: tierName, flapPx, cigarPxInBox, box: { x0, x1, y0, y1 } };
          },
          { tierName: tier, laugh: SAL_LAUGH, w: W, h: H },
        );

        results.push(read);
      } finally {
        await ctx.close();
      }
    }

    return results;
  } finally {
    await browser.close();
    stopSrv();
  }
}

describe("scene.sal.laugh-flap (B2204)", () => {
  it(
    "shows 0 px of skin flap occluding the cigar barrel inside the mouth opening at Sal's laugh on both tiers",
    async () => {
      const reads = await measureLaughFlap();
      for (const r of reads) {
        console.log(
          `[laugh-flap] ${r.tier}: flapPx=${r.flapPx} (cigarPxInBox=${r.cigarPxInBox}, box=[${r.box.x0}..${r.box.x1}, ${r.box.y0}..${r.box.y1}])`,
        );
      }
      for (const r of reads) {
        expect(r.cigarPxInBox, `${r.tier} cigarPxInBox`).toBeGreaterThan(200);
        expect(r.flapPx, `${r.tier} flapPx`).toBe(0);
      }
    },
    240_000,
  );
});
