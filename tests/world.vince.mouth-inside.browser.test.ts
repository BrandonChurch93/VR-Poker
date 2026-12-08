// B3284 (2): Vince's inside-mouth mean Lum (_part in {3, 4, 5}) at the laugh peak against the copy's (~28..36),
// on both rough and film tiers, for the game's own mouth (head.userData.mouthInside absent).
// Red on dee41950f (124.1 rough, 102.1 film); green with the _part-gated Vince mouth switch (<= 45, 0 skin px > 8).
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

describe("B3284 (2): Vince inside-mouth mean Lum at laugh peak (game's own mouth)", () => {
  let srv: ChildProcess | null = null;
  let port = 0;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let browser: any = null;

  beforeAll(async () => {
    port = 4500 + Math.floor(Math.random() * 400);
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
      } catch {
        // waiting for dev server
      }
      await new Promise((r) => setTimeout(r, 300));
    }
    if (!ready) throw new Error(`Vite server did not start on port ${port}`);
    browser = await chromium.launch({
      headless: true,
      args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
    });
  }, 120_000);

  afterAll(async () => {
    if (srv?.pid) {
      try {
        process.kill(-srv.pid);
      } catch {
        // already exited
      }
    }
    if (browser) {
      await Promise.race([browser.close().catch(() => {}), new Promise((r) => setTimeout(r, 5_000))]);
    }
  }, 30_000);

  async function measureTier(tier: "rough" | "film") {
    const ctx = await browser.newContext({ viewport: { width: W, height: H } });
    const page = await ctx.newPage();

    await page.route("**/src/world/lights.ts*", async (route: { fetch: () => Promise<{ text: () => Promise<string> }>; fulfill: (o: unknown) => Promise<void> }) => {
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
      { waitUntil: "domcontentloaded", timeout: 120_000 },
    );
    await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready), undefined, {
      timeout: 120_000,
    });

    const res = await page.evaluate(async (eye: readonly [number, number, number]) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const win = window as any;
      const api = win.vrPoker;
      await api.ready;
      const w = api.state();
      const m = w.men.Vince;
      m.lineId = null;
      m.lastLineId = null;
      m.lineSince = 0;
      m.lineUntil = 0;
      m.action = "laugh";
      m.actionSince = 1200;
      m.actionUntil = 1440;
      m.temper = 0;
      m.tells = [];
      m.lookPoint = eye;
      m.lookFromPoint = eye;
      m.lookFromEyes = eye;
      m.lookFromShoulders = eye;
      m.lookFromStand = eye;
      m.lookSince = 1080;

      w.talk.speaking.length = 0;
      w.talk.speaking.push({
        id: 999,
        speaker: "Vince",
        lineId: "F1.21",
        startTick: 1200,
        endTick: 1440,
        cutTick: null,
      });
      w.tick = 1260;

      api.setCamera(eye, [-0.827, 1.24, 0], 13.3);
      api.still("eyes");

      const root = win.__WORLD_ROOT;
      const T = win.__THREE_REF;
      root.updateMatrixWorld(true);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let headMesh: any = null;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
      const headBox = new T.Box3().setFromObject(headMesh);
      const center = headBox.getCenter(new T.Vector3());
      const aim = [center.x, center.y - 0.04, center.z - 0.025];
      api.setCamera(eye, aim, 13.3);

      const frameB64 = api.still("eyes");

      // Exact GPU _part mask pass on Vince's head at the same pose
      const origMat = headMesh.material;
      const origColor = headMesh.geometry.getAttribute("color");
      const partAttr = headMesh.geometry.getAttribute("_part");
      const colArr = new Float32Array(partAttr.count * 3);
      for (let i = 0; i < partAttr.count; i++) {
        const p = Math.round(partAttr.getX(i));
        if (p === 0) colArr[i * 3] = 1;
        else if (p === 1 || p === 2) colArr[i * 3 + 1] = 1;
        else if (p >= 3 && p <= 5) colArr[i * 3 + 2] = 1;
      }
      headMesh.geometry.setAttribute("color", new T.BufferAttribute(colArr, 3));
      const maskMat = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: origMat.side });
      const hidden: Array<{ o: { visible: boolean }; v: boolean }> = [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      root.traverse((o: any) => {
        if (o.isMesh && o !== headMesh) {
          hidden.push({ o, v: o.visible });
          o.visible = false;
        }
      });
      headMesh.material = maskMat;
      const maskB64 = api.still("eyes");
      headMesh.material = origMat;
      if (origColor) headMesh.geometry.setAttribute("color", origColor);
      for (const h of hidden) h.o.visible = h.v;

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

      const [fD, mD] = await Promise.all([decode(frameB64), decode(maskB64)]);
      let insidePx = 0;
      let insideLumSum = 0;
      let teethPx = 0;
      let teethLumSum = 0;
      for (let i = 0; i < mD.data.length; i += 4) {
        const mR = mD.data[i]!;
        const mG = mD.data[i + 1]!;
        const mB = mD.data[i + 2]!;
        const lum = 0.2126 * fD.data[i]! + 0.7152 * fD.data[i + 1]! + 0.0722 * fD.data[i + 2]!;
        if (mB > 180 && mR < 80 && mG < 80) {
          insidePx++;
          insideLumSum += lum;
        } else if (mG > 180) {
          teethPx++;
          teethLumSum += lum;
        }
      }
      return {
        hasOwnMouthShade: Boolean(headMesh.userData?.mouthInside),
        insidePx,
        insideMeanLum: insidePx ? Number((insideLumSum / insidePx).toFixed(1)) : 0,
        teethPx,
        teethMeanLum: teethPx ? Number((teethLumSum / teethPx).toFixed(1)) : 0,
      };
    }, SEAT_EYE);

    await ctx.close();
    return res;
  }

  for (const tier of ["rough", "film"] as const) {
    it(`keeps Vince's inside-mouth mean Lum <= 45 at laugh peak (${tier})`, async () => {
      const m = await measureTier(tier);
      console.log(`MEASURED ${tier}:`, JSON.stringify(m));
      expect(m.hasOwnMouthShade).toBe(false);
      expect(m.insidePx).toBeGreaterThan(1000);
      expect(m.insideMeanLum).toBeLessThanOrEqual(45);
    }, 180_000);
  }
});
