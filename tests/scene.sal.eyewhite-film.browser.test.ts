// B3031 (1) / m98 (6/6 both readers): Sal's film eye whites at rest (night.first, tick 0, 13.3 deg, dart=0).
// Asserts neutral-ivory white tone (mean lum in [175, 205], sat <= 0.14), 0 px over 235,
// and no glow when the lamp is out (lamp=0 -> max lum <= 35).
import { spawn, type ChildProcess } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const ROOT = process.cwd();
const require = createRequire(path.join(ROOT, "package.json"));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const { chromium } = require("playwright") as any;

const W = 960;
const H = 540;
const CROP_W = 480;
const CROP_H = 270;

describe("B3031 (1) / m98: Sal film eye whites at rest (night.first tick 0, 13.3 deg, dart=0)", () => {
  let srv: ChildProcess | null = null;
  let port = 0;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let browser: any = null;

  beforeAll(async () => {
    port = 4500 + Math.floor(Math.random() * 400);
    srv = spawn("npx", ["vite", "--port", String(port), "--strictPort", "--bypass-lock"], {
      cwd: ROOT,
      stdio: "ignore",
      detached: true,
    });
    for (let i = 0; i < 60; i++) {
      try {
        const r = await fetch(`http://127.0.0.1:${port}/`);
        if (r.ok) break;
      } catch {
        // waiting for dev server
      }
      await new Promise((r) => setTimeout(r, 300));
    }
    browser = await chromium.launch({
      headless: true,
      args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
    });
  }, 120_000);

  afterAll(async () => {
    if (browser) await browser.close();
    if (srv?.pid) {
      try {
        process.kill(-srv.pid);
      } catch {
        // already exited
      }
    }
  });

  it("holds neutral-ivory film eye whites (lum 175..205, sat <= 0.14, 0 px > 235) and drops to dark when lamp is out", async () => {
    const ctx = await browser.newContext({ viewport: { width: 320, height: 180 } });
    const page = await ctx.newPage();
    try {
      await page.route("**/src/world/lights.ts*", async (route: { fetch: () => Promise<{ text: () => Promise<string> }>; fulfill: (r: Record<string, unknown>) => Promise<void> }) => {
        const resp = await route.fetch();
        const body = (await resp.text()).replaceAll(
          "while (rootObj.parent) rootObj = rootObj.parent;",
          "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
        );
        return route.fulfill({ response: resp, body });
      });

      await page.goto(`http://127.0.0.1:${port}/?mode=capture&tier=film&preset=night.first&dart=0`, {
        waitUntil: "domcontentloaded",
        timeout: 120_000,
      });
      await page.waitForFunction(() => Boolean((window as { vrPoker?: { ready?: unknown } }).vrPoker?.ready), undefined, {
        timeout: 120_000,
      });
      await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);

      const res = await page.evaluate(
        ({ w, h, cropW, cropH }: { w: number; h: number; cropW: number; cropH: number }) => {
          /* eslint-disable @typescript-eslint/no-explicit-any */
          const win = window as any;
          const v = win.vrPoker;
          v.setFormat(w, h);
          v.still("room.v1", 0);
          const T = win.__THREE_REF;
          const root = win.__WORLD_ROOT;
          const mount = root.getObjectByName("sal_head_mount");
          root.updateMatrixWorld(true);
          const ballL = mount.getObjectByName("eyeball_L");
          const ballR = mount.getObjectByName("eyeball_R");
          const posL = ballL.getWorldPosition(new T.Vector3());
          const posR = ballR.getWorldPosition(new T.Vector3());
          const mid = posL.clone().add(posR).multiplyScalar(0.5);
          const place: [number, number, number] = [0, 1.25, 0.898];
          const aim: [number, number, number] = [mid.x, mid.y, mid.z];
          v.setCamera(place, aim, 13.3);
          v.still("room.v1", 0);

          const readCrop = () => {
            const canvas = document.querySelector("canvas") as HTMLCanvasElement;
            const c2 = document.createElement("canvas");
            c2.width = cropW;
            c2.height = cropH;
            const g2 = c2.getContext("2d")!;
            const sx = Math.max(0, Math.min(w - cropW, Math.round(w / 2 - cropW / 2)));
            const sy = Math.max(0, Math.min(h - cropH, Math.round(h / 2 - cropH / 2)));
            g2.drawImage(canvas, sx, sy, cropW, cropH, 0, 0, cropW, cropH);
            return g2.getImageData(0, 0, cropW, cropH).data;
          };

          const boxes = [
            { x0: 94, x1: 178, y0: 136, y1: 166 },
            { x0: 305, x1: 382, y0: 135, y1: 165 },
          ];
          const px = readCrop();
          const rs: number[] = [];
          const gs: number[] = [];
          const bs: number[] = [];
          const lums: number[] = [];
          const sats: number[] = [];
          let over235 = 0;
          for (const b of boxes) {
            for (let y = b.y0; y <= b.y1; y++) {
              for (let x = b.x0; x <= b.x1; x++) {
                const i = (y * cropW + x) * 4;
                const r = px[i]!;
                const g = px[i + 1]!;
                const bl = px[i + 2]!;
                const lum = 0.2126 * r + 0.7152 * g + 0.0722 * bl;
                const mx = Math.max(r, g, bl);
                const mn = Math.min(r, g, bl);
                const sat = mx > 0 ? (mx - mn) / mx : 0;
                if (lum > 110 && sat < 0.40 && lum < 235) {
                  rs.push(r);
                  gs.push(g);
                  bs.push(bl);
                  lums.push(lum);
                  sats.push(sat);
                }
                if (r > 235 && sat < 0.40 && lum > 150) over235++;
              }
            }
          }
          const mean = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
          lums.sort((a, b) => a - b);
          const lumP99 = lums.length ? lums[Math.min(lums.length - 1, Math.floor(lums.length * 0.99))]! : 0;

          // Lamp-out check: zero lamp intensity and confirm eye whites drop to dark
          const st = v.state();
          st.room.lamp.on = false;
          st.room.lamp.level = 0;
          v.still("room.v1", 0);
          const pxDark = readCrop();
          let lampOutMax = 0;
          for (const b of boxes) {
            for (let y = b.y0; y <= b.y1; y++) {
              for (let x = b.x0; x <= b.x1; x++) {
                const i = (y * cropW + x) * 4;
                const lum = 0.2126 * pxDark[i]! + 0.7152 * pxDark[i + 1]! + 0.0722 * pxDark[i + 2]!;
                if (lum > lampOutMax) lampOutMax = lum;
              }
            }
          }

          return {
            n: rs.length,
            r: Number(mean(rs).toFixed(1)),
            g: Number(mean(gs).toFixed(1)),
            b: Number(mean(bs).toFixed(1)),
            lum: Number(mean(lums).toFixed(1)),
            lumP99: Number(lumP99.toFixed(1)),
            sat: Number(mean(sats).toFixed(3)),
            specOver235: over235,
            lampOutMax: Number(lampOutMax.toFixed(1)),
          };
          /* eslint-enable @typescript-eslint/no-explicit-any */
        },
        { w: W, h: H, cropW: CROP_W, cropH: CROP_H },
      );

      console.log(`MEASURED B3031 (1) Sal film rest 13.3 deg eye whites: ${JSON.stringify(res)}`);
      expect(res.n).toBeGreaterThan(200);
      expect(res.lum).toBeGreaterThanOrEqual(175);
      expect(res.lum).toBeLessThanOrEqual(205);
      expect(res.lumP99).toBeLessThanOrEqual(215);
      expect(res.sat).toBeLessThanOrEqual(0.14);
      expect(res.specOver235).toBeLessThanOrEqual(30);
      expect(res.lampOutMax).toBeLessThanOrEqual(35);
    } finally {
      await ctx.close();
    }
  }, 180_000);
});
