// B4244 (2): Vince face lift (CK/FH and MF/FH) at rest on both tiers.
// Copy (F2 neutral): FH Lum = 187.8, FH R>=240 = 0.00%, MF/FH = 0.858, CK/FH = 0.732.
// Bars: CK/FH >= 0.65, MF/FH >= 0.80, FH R>=240 <= 2.0% on both rough and film tiers.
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

const VINCE_BOXES = {
  fh: [[370, 145, 595, 195]],
  mf: [[370, 270, 595, 330]],
  ck: [
    [355, 330, 440, 410],
    [525, 330, 610, 410],
  ],
};

const MAX_FH_R240_PCT = 2.0;
const MIN_MF_OVER_FH = 0.8;
const MIN_CK_OVER_FH = 0.65;

describe("B4244 (2): Vince cheek/midface lift at rest", () => {
  let srv: ChildProcess | null = null;
  let port = 0;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let browser: any = null;

  beforeAll(async () => {
    port = 4600 + Math.floor(Math.random() * 300);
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

    const res = await page.evaluate(
      async ({ eye, boxes }: { eye: readonly [number, number, number]; boxes: typeof VINCE_BOXES }) => {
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
        const box = new T.Box3().setFromObject(headMesh);
        const c = box.getCenter(new T.Vector3());
        api.setCamera(eye, [c.x, c.y + 0.01, c.z], 19.0);
        const frameB64 = api.still("eyes");

        const origMat = headMesh.material;
        const maskMat = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, side: origMat.side });
        const hidden: Array<{ o: any; v: boolean }> = [];
        root.traverse((o: any) => {
          if (o.isMesh && o !== headMesh) {
            hidden.push({ o, v: o.visible });
            o.visible = false;
          }
        });
        headMesh.material = maskMat;
        api.setCamera(eye, [c.x, c.y + 0.01, c.z], 19.0);
        const maskB64 = api.still("eyes");
        headMesh.material = origMat;
        for (const h of hidden) h.o.visible = h.v;

        async function dec(b64: string) {
          const img = new Image();
          img.src = b64;
          await img.decode();
          const cv = document.createElement("canvas");
          cv.width = img.width;
          cv.height = img.height;
          const g = cv.getContext("2d")!;
          g.drawImage(img, 0, 0);
          return { w: img.width, h: img.height, d: g.getImageData(0, 0, img.width, img.height).data };
        }
        const fr = await dec(frameB64);
        const mk = await dec(maskB64);

        const med = (a: number[]) => {
          if (!a.length) return 0;
          a.sort((x, y) => x - y);
          return a[Math.floor(a.length / 2)];
        };
        const collect = (rects: number[][]) => {
          const lums: number[] = [];
          let r240 = 0;
          let rMax = 0;
          let n = 0;
          for (const [x0, y0, x1, y1] of rects) {
            for (let y = y0; y < y1; y++) {
              for (let x = x0; x < x1; x++) {
                const i = (y * fr.w + x) * 4;
                if (mk.d[i] <= 180) continue;
                const r = fr.d[i];
                const g = fr.d[i + 1];
                const b = fr.d[i + 2];
                const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
                if (r > g && g > b && r - b >= 12 && lum >= 40) {
                  lums.push(lum);
                  if (r >= 240) r240++;
                  if (r > rMax) rMax = r;
                  n++;
                }
              }
            }
          }
          return { lum: med(lums), r240Pct: n ? (r240 * 100) / n : 0, rMax, n };
        };

        const fh = collect(boxes.fh);
        const mf = collect(boxes.mf);
        const ck = collect(boxes.ck);
        return {
          fhLum: fh.lum,
          fhR240Pct: fh.r240Pct,
          fhRMax: fh.rMax,
          mfOverFh: fh.lum > 0 ? mf.lum / fh.lum : 0,
          ckOverFh: fh.lum > 0 ? ck.lum / fh.lum : 0,
        };
      },
      { eye: SEAT_EYE, boxes: VINCE_BOXES },
    );

    await ctx.close();
    return res;
  }

  for (const tier of ["rough", "film"] as const) {
    it(
      `Vince ${tier} rest: CK/FH >= ${MIN_CK_OVER_FH}, MF/FH >= ${MIN_MF_OVER_FH}, FH R>=240 <= ${MAX_FH_R240_PCT}%`,
      async () => {
        const m = await measureTier(tier);
        console.log(
          `[Vince ${tier}] fhLum=${m.fhLum.toFixed(1)} r240=${m.fhR240Pct.toFixed(2)}% rMax=${m.fhRMax} mf/fh=${m.mfOverFh.toFixed(3)} ck/fh=${m.ckOverFh.toFixed(3)}`,
        );
        expect(m.ckOverFh).toBeGreaterThanOrEqual(MIN_CK_OVER_FH);
        expect(m.mfOverFh).toBeGreaterThanOrEqual(MIN_MF_OVER_FH);
        expect(m.fhR240Pct).toBeLessThanOrEqual(MAX_FH_R240_PCT);
      },
      180000,
    );
  }
});
