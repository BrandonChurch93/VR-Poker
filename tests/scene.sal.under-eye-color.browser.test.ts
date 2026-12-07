// B1924 (3): At rest at 26.3 deg (3x, dart=0), rough tier, the skin's mean colour in a box
// under each eye must stand within 6 CIELAB (Delta E 76, D65) of the film tier's in the same box.
// Prints both eyes (eyeR = Sal's right / viewer-left, eyeL = Sal's left / viewer-right) on both tiers.
// Row first: fails on f429db07c (dark brown band from MEN_SKIN_GRADE brow-mask exclusion).
import { describe, expect, it } from "vitest";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

interface BoxColor {
  r: number;
  g: number;
  b: number;
  L: number;
  a: number;
  bLab: number;
  count: number;
  box: { x0: number; x1: number; y0: number; y1: number };
}

function srgbToLab(r8: number, g8: number, b8: number): { L: number; a: number; bLab: number } {
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const r = lin(r8);
  const g = lin(g8);
  const b = lin(b8);
  // sRGB -> XYZ (D65)
  const x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047;
  const y = (r * 0.2126729 + g * 0.7151522 + b * 0.072175) / 1.0;
  const z = (r * 0.0193339 + g * 0.119192 + b * 0.9503041) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);
  return {
    L: 116 * fy - 16,
    a: 500 * (fx - fy),
    bLab: 200 * (fy - fz),
  };
}

function deltaE76(c1: BoxColor, c2: BoxColor): number {
  return Math.hypot(c1.L - c2.L, c1.a - c2.a, c1.bLab - c2.bLab);
}

async function measureUnderEyeColors(roughOverridePath?: string): Promise<Record<"rough" | "film", { eyeR: BoxColor; eyeL: BoxColor }>> {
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
    const overrideBuf = roughOverridePath ? fs.readFileSync(roughOverridePath) : null;
    const result = {} as Record<"rough" | "film", { eyeR: BoxColor; eyeL: BoxColor }>;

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
        await page.waitForFunction(
          () => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready),
          undefined,
          { timeout: 120_000 },
        );
        await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
        await page.evaluate(([w, h]: [number, number]) => {
          const v = (window as unknown as { vrPoker: { setFormat: (a: number, b: number) => void; still: (a: string, b: number) => void } }).vrPoker;
          v.setFormat(64, 36);
          v.still("room.v1", 0);
          v.setFormat(w, h);
        }, [W, H]);

        const raw = await page.evaluate(({ w, h }: { w: number; h: number }) => {
          /* eslint-disable @typescript-eslint/no-explicit-any */
          const win = window as any;
          const T = win.__THREE_REF;
          const root = win.__WORLD_ROOT;
          const v = win.vrPoker;
          const mount = root.getObjectByName("sal_head_mount");
          root.updateMatrixWorld(true);

          const ballL = mount.getObjectByName("eyeball_L");
          const ballR = mount.getObjectByName("eyeball_R");
          const posL = new T.Box3().setFromObject(ballL).getCenter(new T.Vector3());
          const posR = new T.Box3().setFromObject(ballR).getCenter(new T.Vector3());
          const mid = posL.clone().add(posR).multiplyScalar(0.5);
          const place: [number, number, number] = [0, 1.25, 0.898];
          const aim: [number, number, number] = [mid.x, mid.y, mid.z];

          mount.traverse((o: any) => {
            if (o.isMesh && o.visible && o.morphTargetDictionary) {
              const arr = new Array(o.morphTargetInfluences.length).fill(0);
              o.morphTargetInfluences = new Proxy(arr, { set: () => true });
            }
          });

          const fov = 26.3;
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

          const canvas = document.querySelector("canvas") as HTMLCanvasElement;
          const c2 = document.createElement("canvas");
          c2.width = w;
          c2.height = h;
          const g2 = c2.getContext("2d")!;
          g2.drawImage(canvas, 0, 0, w, h);
          const px = g2.getImageData(0, 0, w, h).data;

          // Under-eye skin box: 21x11 px directly beneath each eyeball center (dy in [+7, +17])
          const meanBox = (c: { x: number; y: number }) => {
            const x0 = Math.max(0, c.x - 10);
            const x1 = Math.min(w - 1, c.x + 10);
            const y0 = Math.max(0, c.y + 7);
            const y1 = Math.min(h - 1, c.y + 17);
            let sr = 0;
            let sg = 0;
            let sb = 0;
            let n = 0;
            for (let y = y0; y <= y1; y++) {
              for (let x = x0; x <= x1; x++) {
                const idx = (y * w + x) * 4;
                sr += px[idx];
                sg += px[idx + 1];
                sb += px[idx + 2];
                n++;
              }
            }
            return { r: sr / n, g: sg / n, b: sb / n, count: n, box: { x0, x1, y0, y1 } };
          };
          return { eyeR: meanBox(pR), eyeL: meanBox(pL) };
          /* eslint-enable @typescript-eslint/no-explicit-any */
        }, { w: W, h: H });

        const finish = (m: { r: number; g: number; b: number; count: number; box: { x0: number; x1: number; y0: number; y1: number } }): BoxColor => ({
          ...m,
          ...srgbToLab(m.r, m.g, m.b),
        });
        result[tier] = { eyeR: finish(raw.eyeR), eyeL: finish(raw.eyeL) };
      } finally {
        await ctx.close();
      }
    }
    return result;
  } finally {
    await browser.close();
    stopSrv();
  }
}

describe("B1924 (3): Sal under-eye skin colour parity at rest (26.3 deg, dart=0)", () => {
  it("rough under-eye box mean colour stands within 6 CIELAB of film on both eyes", async () => {
    const override = process.env.SAL_ROUGH_OVERRIDE || undefined;
    const res = await measureUnderEyeColors(override);

    const dR = deltaE76(res.rough.eyeR, res.film.eyeR);
    const dL = deltaE76(res.rough.eyeL, res.film.eyeL);
    const fmt = (c: BoxColor) => `RGB(${c.r.toFixed(1)},${c.g.toFixed(1)},${c.b.toFixed(1)}) Lab(${c.L.toFixed(1)},${c.a.toFixed(1)},${c.bLab.toFixed(1)})`;

    console.log(`MEASURED B1924 (3) eyeR (viewer-left) : rough ${fmt(res.rough.eyeR)} | film ${fmt(res.film.eyeR)} | dE76=${dR.toFixed(2)}`);
    console.log(`MEASURED B1924 (3) eyeL (viewer-right): rough ${fmt(res.rough.eyeL)} | film ${fmt(res.film.eyeL)} | dE76=${dL.toFixed(2)}`);

    expect(dR, `eyeR dE76=${dR.toFixed(2)} > 6.0`).toBeLessThanOrEqual(6.0);
    expect(dL, `eyeL dE76=${dL.toFixed(2)} > 6.0`).toBeLessThanOrEqual(6.0);
  }, 180_000);
});
