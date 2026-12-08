// B3550 (1): Row-first contract for Donnie's film eye whites at rest (night.first, room.v1 tick 0, 13.3 deg from seat, dart=0).
// F3 reference copy sclera p90 (lum 110..235, sat < 0.32, n=527, over235=0): [217, 202, 191] -> p90(R - B) = 26.
// Bar written before any mend: p90(R - B) <= 26 (within F3's own read) and over235 <= 1 (no more than current 33cfa1e5f).
import { spawn, type ChildProcess } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const ROOT = process.cwd();
const require = createRequire(path.join(ROOT, "package.json"));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const { chromium } = require("playwright") as any;

const W = 640;
const H = 360;
const F3_P90_R_MINUS_B = 26; // F3 rest sclera p90 = [217, 202, 191]
const CURRENT_OVER_235 = 1; // Donnie film rest on 33cfa1e5f

describe("B3550 (1): Donnie film eye whites at rest (night.first tick 0, 13.3 deg, dart=0)", () => {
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

  it("keeps film sclera p90 R less B within F3's own read (<= 26) and over235 no more than now (<= 1)", async () => {
    const ctx = await browser.newContext({ viewport: { width: W, height: H } });
    const page = await ctx.newPage();
    try {
      await page.route(
        "**/src/world/lights.ts*",
        async (route: {
          fetch: () => Promise<{ text: () => Promise<string> }>;
          fulfill: (r: Record<string, unknown>) => Promise<void>;
        }) => {
          const resp = await route.fetch();
          const body = (await resp.text()).replaceAll(
            "while (rootObj.parent) rootObj = rootObj.parent;",
            "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
          );
          return route.fulfill({ response: resp, body });
        },
      );

      await page.goto(
        `http://127.0.0.1:${port}/?mode=capture&tier=film&preset=night.first&seed=1987&w=${W}&h=${H}&dart=0&captions=0`,
        { waitUntil: "domcontentloaded", timeout: 120_000 },
      );
      await page.waitForFunction(() => Boolean((window as { vrPoker?: { ready?: unknown } }).vrPoker?.ready), undefined, {
        timeout: 120_000,
      });
      await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);

      const res = await page.evaluate(
        async ({ w, h }: { w: number; h: number }) => {
          /* eslint-disable @typescript-eslint/no-explicit-any */
          const win = window as any;
          const v = win.vrPoker;
          v.setFormat(64, 36);
          v.still("room.v1", 0);
          v.setFormat(w, h);

          const T = win.__THREE_REF;
          const root = win.__WORLD_ROOT;
          root.updateMatrixWorld(true);
          const mount = root.getObjectByName("donnie_head_mount");
          const ballL = mount.getObjectByName("eyeball_L");
          const ballR = mount.getObjectByName("eyeball_R");
          const pL = ballL.getWorldPosition(new T.Vector3());
          const pR = ballR.getWorldPosition(new T.Vector3());
          const mid = pL.clone().add(pR).multiplyScalar(0.5);
          v.setCamera([0, 1.25, 0.898], [mid.x, mid.y, mid.z], 13.3);

          const decode = (b64: string) =>
            new Promise<ImageData>((resolve) => {
              const img = new Image();
              img.onload = () => {
                const c = document.createElement("canvas");
                c.width = img.width;
                c.height = img.height;
                const g = c.getContext("2d")!;
                g.drawImage(img, 0, 0);
                resolve(g.getImageData(0, 0, img.width, img.height));
              };
              img.src = b64;
            });

          const lit = await decode(v.still("room.v1", 0));

          const eyeMeshes: any[] = [];
          mount.traverse((o: any) => {
            if (o.isMesh && (o.name.includes("eye") || (o.parent && o.parent.name.includes("eyeball")))) {
              eyeMeshes.push(o);
            }
          });
          const saved = new Map<any, any>();
          const temps: any[] = [];
          const allMeshes: any[] = [];
          root.traverse((o: any) => {
            if (o.isMesh) allMeshes.push(o);
          });
          for (const m of allMeshes) {
            saved.set(m, m.material);
            if (eyeMeshes.includes(m)) {
              const orig = Array.isArray(m.material) ? m.material : [m.material];
              const fl = orig.map((mt: any) => {
                const bm = new T.MeshBasicMaterial({
                  color: mt.color ? mt.color.clone() : new T.Color(1, 1, 1),
                  map: mt.map || null,
                  vertexColors: Boolean(mt.vertexColors),
                });
                temps.push(bm);
                return bm;
              });
              m.material = Array.isArray(m.material) ? fl : fl[0];
            } else {
              const bm = new T.MeshBasicMaterial({ color: 0x000000 });
              temps.push(bm);
              m.material = bm;
            }
          }
          const flatEye = await decode(v.still("room.v1", 0));
          for (const [m, mt] of saved.entries()) m.material = mt;
          for (const tm of temps) tm.dispose();

          let n = 0;
          let over235 = 0;
          const rs: number[] = [];
          const gs: number[] = [];
          const bs: number[] = [];
          for (let i = 0; i < lit.data.length; i += 4) {
            const fr = flatEye.data[i]!;
            const fg = flatEye.data[i + 1]!;
            const fb = flatEye.data[i + 2]!;
            if (0.2126 * fr + 0.7152 * fg + 0.0722 * fb > 110) {
              const r = lit.data[i]!;
              const g = lit.data[i + 1]!;
              const b = lit.data[i + 2]!;
              const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
              if (lum > 235) over235++;
              if (lum <= 235) {
                n++;
                rs.push(r);
                gs.push(g);
                bs.push(b);
              }
            }
          }
          rs.sort((a, b) => a - b);
          gs.sort((a, b) => a - b);
          bs.sort((a, b) => a - b);
          const pct = (a: number[], p: number) =>
            a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))]! : 0;
          const p90: [number, number, number] = [pct(rs, 0.9), pct(gs, 0.9), pct(bs, 0.9)];
          return {
            n,
            over235,
            p90,
            p90RmB: p90[0] - p90[2],
          };
          /* eslint-enable @typescript-eslint/no-explicit-any */
        },
        { w: W, h: H },
      );

      console.log(`MEASURED B3550 (1) Donnie film rest 13.3 deg eye whites: ${JSON.stringify(res)}`);
      expect(res.n).toBeGreaterThan(200);
      expect(res.p90RmB).toBeLessThanOrEqual(F3_P90_R_MINUS_B);
      expect(res.over235).toBeLessThanOrEqual(CURRENT_OVER_235);
    } finally {
      await ctx.close();
    }
  }, 180_000);
});
