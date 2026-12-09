// B4439 (1): Vince left-side balance (hfFelt floor 0.55 alone, no chin damp) on both tiers.
// Copy (F2 neutral, ka7_m324): Lck/FH = 0.684, 95th/5th range = 2.09, ulip/ck = 0.727.
// Bars: Lck/FH >= 0.60, 95th/5th range <= 3.2, ulip/ck >= 0.65 on both rough and film tiers.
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

// 960x540 camera (FOV 19 deg) boxes aligned with ka7_m324 / B4326 (3) measurements:
// fh: forehead, lck: left cheek, rck: right cheek, ulip: under lower lip, face: full head-skin mask
const BOXES = {
  fh: [370, 145, 595, 195],
  lck: [355, 330, 440, 410],
  rck: [525, 330, 610, 410],
  ulip: [450, 445, 535, 468],
  face: [350, 145, 615, 495],
} as const;

const MIN_LCK_OVER_FH = 0.6;
const MAX_P95_OVER_P05 = 3.2;
const MIN_ULIP_OVER_CK = 0.65;

describe("B4439 (1): Vince left-side balance (floor 0.55 alone)", () => {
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
      async ({ eye, boxes }: { eye: readonly [number, number, number]; boxes: typeof BOXES }) => {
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

        const collectLums = (rect: readonly [number, number, number, number], minLum = 0) => {
          const [x0, y0, x1, y1] = rect;
          const lums: number[] = [];
          for (let y = y0; y < y1; y++) {
            for (let x = x0; x < x1; x++) {
              const i = (y * fr.w + x) * 4;
              if (mk.d[i] <= 180) continue;
              const r = fr.d[i];
              const g = fr.d[i + 1];
              const b = fr.d[i + 2];
              const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
              if (r > g && g > b && r - b >= 12 && lum >= minLum) {
                lums.push(lum);
              }
            }
          }
          lums.sort((a, b) => a - b);
          return lums;
        };
        const mean = (a: number[]) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0);
        const pct = (a: number[], p: number) => (a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : 0);

        const fhL = collectLums(boxes.fh, 40);
        const lckL = collectLums(boxes.lck, 0);
        const rckL = collectLums(boxes.rck, 0);
        const ulipL = collectLums(boxes.ulip, 0);
        const faceL = collectLums(boxes.face, 10);

        const fh = mean(fhL);
        const lck = mean(lckL);
        const rck = mean(rckL);
        const ulip = mean(ulipL);
        const p95 = pct(faceL, 0.95);
        const p05 = pct(faceL, 0.05);
        const ckMean = (lck + rck) / 2;

        return {
          lckOverFh: fh > 0 ? lck / fh : 0,
          rckOverFh: fh > 0 ? rck / fh : 0,
          p95OverP05: p05 > 0 ? p95 / p05 : 99,
          ulipOverCk: ckMean > 0 ? ulip / ckMean : 0,
          fh,
          lck,
          rck,
          ulip,
        };
      },
      { eye: SEAT_EYE, boxes: BOXES },
    );

    await ctx.close();
    return res;
  }

  for (const tier of ["rough", "film"] as const) {
    it(
      `Vince ${tier} rest: Lck/FH >= ${MIN_LCK_OVER_FH}, 95th/5th <= ${MAX_P95_OVER_P05}, ulip/ck >= ${MIN_ULIP_OVER_CK}`,
      async () => {
        const m = await measureTier(tier);
        console.log(
          `[Vince left-balance ${tier}] Lck/FH=${m.lckOverFh.toFixed(3)} Rck/FH=${m.rckOverFh.toFixed(3)} 95/5=${m.p95OverP05.toFixed(2)} ulip/ck=${m.ulipOverCk.toFixed(3)}`,
        );
        expect(m.lckOverFh).toBeGreaterThanOrEqual(MIN_LCK_OVER_FH);
        expect(m.p95OverP05).toBeLessThanOrEqual(MAX_P95_OVER_P05);
        expect(m.ulipOverCk).toBeGreaterThanOrEqual(MIN_ULIP_OVER_CK);
      },
      180000,
    );
  }
});
