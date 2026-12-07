// B1905 (3): Sal rough eye point of light at rest from the seat at 26.3 deg (3x) and 70 deg (1x), dart=0.
// Measures px over lum 200 and top lum on both eyes (eyeR = Sal's right / viewer-left,
// eyeL = Sal's left / viewer-right) on rough beside film.
// Row first: fails on f429db07c (clay_eye_atlas has no clearcoat -> 0 px > 200).
import { describe, expect, it } from "vitest";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

interface EyeGlintRead {
  pxOver200: number;
  topLum: number;
  atX: number;
  atY: number;
  cx: number;
  cy: number;
  boxR: number;
}

interface LensRead {
  fov: number;
  eyeR: EyeGlintRead;
  eyeL: EyeGlintRead;
}

interface TierRead {
  tier: "rough" | "film";
  reads: LensRead[];
}

async function measureEyeGlint(roughOverridePath?: string): Promise<TierRead[]> {
  const port = 4500 + Math.floor(Math.random() * 400);
  const srv = spawn("npx", ["vite", "--port", String(port), "--strictPort", "--bypass-lock"], {
    cwd: ROOT,
    stdio: "ignore",
    detached: true,
  });
  const stopSrv = () => {
    try {
      if (srv.pid) process.kill(-srv.pid);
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

    const W = 800;
    const H = 450;
    const out: TierRead[] = [];
    const overrideBuf = roughOverridePath ? fs.readFileSync(roughOverridePath) : null;

    for (const tier of ["rough", "film"] as const) {
      const ctx = await browser.newContext({ viewport: { width: W, height: H } });
      const page = await ctx.newPage();
      try {
        await page.route("**/src/world/lights.ts*", async (route: { fetch: () => Promise<{ text: () => Promise<string> }>; fulfill: (opts: unknown) => Promise<void> }) => {
          const resp = await route.fetch();
          const body = (await resp.text()).replaceAll(
            "while (rootObj.parent) rootObj = rootObj.parent;",
            "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
          );
          return route.fulfill({ response: resp, body });
        });
        if (tier === "rough" && overrideBuf) {
          await page.route("**/assets/men/sal-head.rough.glb*", (route: { fulfill: (opts: unknown) => Promise<void> }) =>
            route.fulfill({ status: 200, contentType: "model/gltf-binary", body: overrideBuf }),
          );
        }

        await page.goto(`http://127.0.0.1:${port}/?mode=capture&tier=${tier}&preset=hand.before-draw&dart=0`, {
          waitUntil: "domcontentloaded",
          timeout: 120_000,
        });
        await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready), { timeout: 120_000 });
        await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
        await page.evaluate(([w, h]: [number, number]) => {
          const v = (window as unknown as { vrPoker: { setFormat: (a: number, b: number) => void; still: (a: string, b: number) => void } }).vrPoker;
          v.setFormat(64, 36);
          v.still("room.v1", 0);
          v.setFormat(w, h);
        }, [W, H]);

        const reads = await page.evaluate(({ w, h }: { w: number; h: number }): LensRead[] => {
          /* eslint-disable @typescript-eslint/no-explicit-any */
          const win = window as any;
          const T = win.__THREE_REF;
          const root = win.__WORLD_ROOT;
          const v = win.vrPoker;
          const mount = root.getObjectByName("sal_head_mount");
          root.updateMatrixWorld(true);

          const ballL = mount.getObjectByName("eyeball_L");
          const ballR = mount.getObjectByName("eyeball_R");
          const posL = ballL.getWorldPosition(new T.Vector3());
          const posR = ballR.getWorldPosition(new T.Vector3());
          const mid = posL.clone().add(posR).multiplyScalar(0.5);
          const place: [number, number, number] = [0, 1.25, 0.898];
          const aim: [number, number, number] = [mid.x, mid.y, mid.z];

          // Force clean rest pose (all morphs 0)
          mount.traverse((o: any) => {
            if (o.isMesh && o.visible && o.morphTargetDictionary) {
              const arr = new Array(o.morphTargetInfluences.length).fill(0);
              o.morphTargetInfluences = new Proxy(arr, { set: () => true });
            }
          });

          const lensReads: LensRead[] = [];
          for (const fov of [26.3, 70]) {
            v.setCamera(place, aim, fov);
            v.still("room.v1", 0);

            const cam = new T.PerspectiveCamera(fov, w / h, 0.05, 50);
            cam.position.set(place[0], place[1], place[2]);
            cam.lookAt(aim[0], aim[1], aim[2]);
            cam.updateMatrixWorld(true);
            cam.updateProjectionMatrix();

            const proj = (p: any) => {
              const q = p.clone().project(cam);
              return { x: Math.round(((q.x + 1) * 0.5) * w), y: Math.round(((1 - q.y) * 0.5) * h) };
            };
            const pR = proj(posR);
            const pL = proj(posL);

            // Project eyeball radius (~12 mm) into screen pixels so box fits the eye opening cleanly
            const dist = cam.position.distanceTo(mid);
            const pxPerM = (h * 0.5) / (dist * Math.tan((fov * Math.PI) / 360));
            const boxR = Math.max(3, Math.round(0.011 * pxPerM));

            const canvas = document.querySelector("canvas") as HTMLCanvasElement;
            const c2 = document.createElement("canvas");
            c2.width = w;
            c2.height = h;
            const g2 = c2.getContext("2d")!;
            g2.drawImage(canvas, 0, 0, w, h);
            const px = g2.getImageData(0, 0, w, h).data;

            const readEye = (center: { x: number; y: number }): EyeGlintRead => {
              let pxOver200 = 0;
              let topLum = -1;
              let atX = center.x;
              let atY = center.y;
              const y0 = Math.max(0, center.y - boxR);
              const y1 = Math.min(h - 1, center.y + boxR);
              const x0 = Math.max(0, center.x - boxR);
              const x1 = Math.min(w - 1, center.x + boxR);
              for (let y = y0; y <= y1; y++) {
                for (let x = x0; x <= x1; x++) {
                  const idx = (y * w + x) * 4;
                  const lum = 0.2126 * px[idx] + 0.7152 * px[idx + 1] + 0.0722 * px[idx + 2];
                  if (lum > 200) pxOver200++;
                  if (lum > topLum) {
                    topLum = lum;
                    atX = x;
                    atY = y;
                  }
                }
              }
              return { pxOver200, topLum: Number(topLum.toFixed(1)), atX, atY, cx: center.x, cy: center.y, boxR };
            };

            lensReads.push({ fov, eyeR: readEye(pR), eyeL: readEye(pL) });
          }
          return lensReads;
          /* eslint-enable @typescript-eslint/no-explicit-any */
        }, { w: W, h: H });

        out.push({ tier, reads });
      } finally {
        await ctx.close();
      }
    }
    return out;
  } finally {
    await browser.close();
    stopSrv();
  }
}

describe("B1905 (3): Sal rough eye point of light at rest (26.3 deg and 70 deg, dart=0)", () => {
  it("rough has a bright point of light (px > lum 200 and top lum >= 200) on both eyes at 26.3 deg beside film", async () => {
    const override = process.env.SAL_ROUGH_OVERRIDE || undefined;
    const all = await measureEyeGlint(override);
    const rough = all.find((x) => x.tier === "rough")!;
    const film = all.find((x) => x.tier === "film")!;

    for (const fov of [26.3, 70]) {
      const r = rough.reads.find((x) => x.fov === fov)!;
      const f = film.reads.find((x) => x.fov === fov)!;
      console.log(
        `MEASURED B1905 (3) rest fov=${fov}: ` +
          `rough eyeR(px>200=${r.eyeR.pxOver200}, top=${r.eyeR.topLum}) eyeL(px>200=${r.eyeL.pxOver200}, top=${r.eyeL.topLum}) | ` +
          `film eyeR(px>200=${f.eyeR.pxOver200}, top=${f.eyeR.topLum}) eyeL(px>200=${f.eyeL.pxOver200}, top=${f.eyeL.topLum})`,
      );
    }

    const r26 = rough.reads.find((x) => x.fov === 26.3)!;
    expect(r26.eyeR.pxOver200, `rough 26.3 eyeR px>200=${r26.eyeR.pxOver200}, top=${r26.eyeR.topLum}`).toBeGreaterThanOrEqual(1);
    expect(r26.eyeL.pxOver200, `rough 26.3 eyeL px>200=${r26.eyeL.pxOver200}, top=${r26.eyeL.topLum}`).toBeGreaterThanOrEqual(1);
  }, 180_000);
});
