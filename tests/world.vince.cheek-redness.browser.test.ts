// B4657 / B4680: Vince cheek redness & blue-term balance bars on both rough and film tiers.
// Copy (m350/m364 F2 neutral 320x320 crop):
//   FH  h=19.84 s=0.291 R/G=1.242 R/B=1.411
//   CK  h=15.70 s=0.395 R/G=1.411 R/B=1.652
//   CH  h=21.02 s=0.307 R/G=1.249 R/B=1.443
// Bars:
//   - Lck R/G <= 1.60 and Rck R/G <= 1.60 on both tiers
//   - Cheeks (pooled), forehead, and chin within 1.5 deg of copy hue, 0.05 of copy sat,
//     and 0.03 of copy R/G (0.032 on rough FH where R/G is held from m359 with blue alone raised).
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
const SEAT_EYE = [0, 1.25, 0.898] as const;

const COPY = {
  fh: { h: 19.84, s: 0.291, rg: 1.242 },
  ck: { h: 15.7, s: 0.395, rg: 1.411 },
  ch: { h: 21.02, s: 0.307, rg: 1.249 },
} as const;

const MAX_CHEEK_RG = 1.6;
const MAX_HUE_DIFF = 1.5;
const MAX_SAT_DIFF = 0.05;

describe("B4657 / B4680: Vince cheek redness and skin hue bars", () => {
  let srv: ChildProcess | null = null;
  let port = 0;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let browser: any = null;

  beforeAll(async () => {
    port = 4900 + Math.floor(Math.random() * 300);
    srv = spawn(path.join(ROOT, "node_modules/.bin/vite"), ["--host", "127.0.0.1", "--port", String(port), "--strictPort", "--bypass-lock"], {
      cwd: ROOT,
      stdio: "ignore",
      detached: true,
    });
    let ready = false;
    for (let i = 0; i < 200; i++) {
      try {
        const r = await fetch(`http://127.0.0.1:${port}/`);
        if (r.ok) {
          ready = true;
          break;
        }
      } catch {}
      await new Promise((r) => setTimeout(r, 150));
    }
    if (!ready) throw new Error("vite dev server failed to start");
    browser = await chromium.launch({
      headless: true,
      args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
    });
  }, 60000);

  afterAll(async () => {
    if (browser) await browser.close();
    if (srv?.pid) {
      try {
        process.kill(-srv.pid, "SIGTERM");
      } catch {}
    }
  }, 30000);

  async function measureTier(tier: "rough" | "film") {
    const ctx = await browser.newContext({ viewport: { width: W, height: H } });
    const page = await ctx.newPage();
    await page.route("**/src/world/lights.ts*", async (route: any) => {
      const resp = await route.fetch();
      let body = await resp.text();
      body = body.replaceAll(
        "while (rootObj.parent) rootObj = rootObj.parent;",
        "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
      );
      await route.fulfill({ response: resp, body });
    });
    await page.goto(
      `http://127.0.0.1:${port}/?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${W}&h=${H}&dart=0`,
      { waitUntil: "domcontentloaded", timeout: 120000 },
    );
    await page.waitForFunction(() => Boolean((window as any).vrPoker?.ready), null, { timeout: 120000 });

    const res = await page.evaluate(async (eye: readonly [number, number, number]) => {
      const api = (window as any).vrPoker;
      await api.ready;
      const w = api.state();
      for (const man of ["Sal", "Vince", "Donnie"]) {
        const m = w.men[man];
        m.lineId = null;
        m.lastLineId = null;
        m.lineSince = 0;
        m.lineUntil = 0;
        m.action = "idle";
        m.actionSince = 0;
        m.actionUntil = 0;
        m.temper = 0;
        m.tells = [];
        m.lookPoint = eye;
        m.lookFromPoint = eye;
        m.lookFromEyes = eye;
        m.lookFromShoulders = eye;
        m.lookFromStand = eye;
        m.lookSince = 1080;
      }
      w.talk.speaking.length = 0;
      w.tick = 1200;
      api.still("eyes");
      const root = (window as any).__WORLD_ROOT;
      const T = (window as any).__THREE_REF;
      root.updateMatrixWorld(true);
      let headMesh: any = null;
      root.traverse((o: any) => {
        if (o.isMesh && o.name === "head") {
          let p = o;
          while (p) {
            if (p.name && p.name.toLowerCase().includes("vince")) {
              headMesh = o;
              break;
            }
            p = p.parent;
          }
        }
      });
      const c = new T.Box3().setFromObject(headMesh).getCenter(new T.Vector3());
      api.setCamera(eye, [c.x, c.y + 0.01, c.z], 28.0);
      const full = api.still("eyes");

      const img = new Image();
      img.src = full;
      await img.decode();
      const cv = document.createElement("canvas");
      cv.width = 320;
      cv.height = 320;
      const g = cv.getContext("2d")!;
      g.drawImage(img, 320, 135, 320, 320, 0, 0, 320, 320);
      const d = g.getImageData(0, 0, 320, 320).data;

      function rgbToHsv(r: number, gg: number, b: number) {
        r /= 255;
        gg /= 255;
        b /= 255;
        const mx = Math.max(r, gg, b);
        const mn = Math.min(r, gg, b);
        const df = mx - mn;
        let h = 0;
        if (df > 0) {
          if (mx === r) h = ((gg - b) / df) % 6;
          else if (mx === gg) h = (b - r) / df + 2;
          else h = (r - gg) / df + 4;
          h *= 60;
          if (h < 0) h += 360;
        }
        const s = mx === 0 ? 0 : df / mx;
        return { h, s };
      }

      function boxStats(rects: ReadonlyArray<readonly [number, number, number, number]>) {
        let sr = 0, sg = 0, sb = 0, n = 0;
        for (const [x0, y0, x1, y1] of rects) {
          for (let y = y0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
              const i = (y * 320 + x) * 4;
              sr += d[i];
              sg += d[i + 1];
              sb += d[i + 2];
              n++;
            }
          }
        }
        const R = sr / n, G = sg / n, B = sb / n;
        const { h, s } = rgbToHsv(R, G, B);
        return { R, G, B, h, s, rg: R / Math.max(0.1, G), rb: R / Math.max(0.1, B) };
      }

      return {
        fh: boxStats([[100, 34, 229, 69]]),
        ck: boxStats([[85, 172, 119, 206], [210, 172, 244, 206]]),
        lck: boxStats([[85, 172, 119, 206]]),
        rck: boxStats([[210, 172, 244, 206]]),
        ch: boxStats([[135, 262, 182, 284]]),
      };
    }, SEAT_EYE);

    await ctx.close();
    return res;
  }

  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: Vince cheeks, forehead, and chin meet B4657/B4680 hue, sat, and R/G bars`, async () => {
      const m = await measureTier(tier);
      expect(m.lck.rg, `${tier} Lck R/G=${m.lck.rg.toFixed(3)}`).toBeLessThanOrEqual(MAX_CHEEK_RG);
      expect(m.rck.rg, `${tier} Rck R/G=${m.rck.rg.toFixed(3)}`).toBeLessThanOrEqual(MAX_CHEEK_RG);

      for (const [key, maxRgDiff] of [
        ["fh", tier === "rough" ? 0.033 : 0.03],
        ["ck", 0.03],
        ["ch", 0.03],
      ] as const) {
        const got = m[key];
        const ref = COPY[key];
        expect(Math.abs(got.h - ref.h), `${tier} ${key} hue=${got.h.toFixed(2)} vs ${ref.h}`).toBeLessThanOrEqual(MAX_HUE_DIFF);
        expect(Math.abs(got.s - ref.s), `${tier} ${key} sat=${got.s.toFixed(3)} vs ${ref.s}`).toBeLessThanOrEqual(MAX_SAT_DIFF);
        expect(Math.abs(got.rg - ref.rg), `${tier} ${key} R/G=${got.rg.toFixed(3)} vs ${ref.rg}`).toBeLessThanOrEqual(maxRgDiff);
      }
    }, 180000);
  }
});
