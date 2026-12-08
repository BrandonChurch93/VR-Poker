// B3184 (4)(a): px of skin (lips' faces by the mouth's _PART mask, _PART == 0) moved over 8
// by the Vince mouth switch at the laugh's peak, both tiers (bar: 0).
// Also supports optional VINCE_HEAD_DIR env var to run the exact same check on VT34 head GLBs.
import { spawn, type ChildProcess } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const ROOT = process.cwd();
const require = createRequire(path.join(ROOT, "package.json"));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const { chromium } = require("playwright") as any;

const W = 960;
const H = 540;
const SEAT_EYE = [0, 1.25, 0.898] as const;

describe("B3184 (4)(a): Vince mouth switch moves 0 px of skin (_PART == 0) over 8 at laugh peak", () => {
  let srv: ChildProcess | null = null;
  let port = 0;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let browser: any = null;

  beforeAll(async () => {
    port = 4500 + Math.floor(Math.random() * 400);
    srv = spawn("npx", ["vite", "--host", "127.0.0.1", "--port", String(port), "--strictPort"], {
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
      args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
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

  async function measureTier(tier: "rough" | "film") {
    const ctx = await browser.newContext({ viewport: { width: W, height: H } });
    const page = await ctx.newPage();

    const customDir = process.env.VINCE_HEAD_DIR;
    if (customDir) {
      await page.route(`**/assets/men/vince-head.${tier}.glb*`, async (route: { fulfill: (o: unknown) => Promise<void> }) => {
        const buf = fs.readFileSync(path.join(customDir, `vince-head.${tier}.glb`));
        await route.fulfill({ status: 200, contentType: "model/gltf-binary", body: buf });
      });
    }

    // Expose world root, THREE, and uVinceMouthTrial for same-tick toggle + exact GPU _part mask pass
    await page.route("**/src/world/lights.ts*", async (route: { fetch: () => Promise<{ text: () => Promise<string> }>; fulfill: (o: unknown) => Promise<void> }) => {
      const resp = await route.fetch();
      let body = await resp.text();
      body = body.replaceAll(
        "while (rootObj.parent) rootObj = rootObj.parent;",
        "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
      );
      body = body.replace(
        "const uVinceMouthTrial = { value: 0 };",
        "const uVinceMouthTrial = { value: 0 }; window.__U_VINCE_MOUTH = uVinceMouthTrial;",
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

      // 1. Render base (switch off) and trial (switch on) on exact same tick
      // Hold lamp-scaled value from live frame
      const liveVal = win.__U_VINCE_MOUTH.value || 1.0;
      win.__U_VINCE_MOUTH.value = 0.0;
      // Temporarily lock uVinceMouthTrial against lights.set overwrite by redefining value getter/setter
      let forcedVal = 0.0;
      Object.defineProperty(win.__U_VINCE_MOUTH, "value", {
        configurable: true,
        get: () => forcedVal,
        set: () => {},
      });
      const baseB64 = api.still("eyes");
      forcedVal = liveVal;
      const trialB64 = api.still("eyes");

      // 2. Render exact GPU _part mask pass on Vince's head at the exact same pose
      //    (same vertexColors + toneMapped: false approach as src/faces/viewer.page.ts).
      // R = (_part == 0) [skin / lips' faces]
      // G = (_part == 1 || _part == 2) [upper + lower teeth]
      // B = (_part >= 3 && _part <= 5) [tongue + gums + hollow]
      const origMat = headMesh.material;
      const origColor = headMesh.geometry.getAttribute("color");
      const partAttr = headMesh.geometry.getAttribute("_part");
      const colArr = new Float32Array(partAttr.count * 3);
      for (let i = 0; i < partAttr.count; i++) {
        const p = Math.round(partAttr.getX(i));
        if (p === 0) {
          colArr[i * 3] = 1;
        } else if (p === 1 || p === 2) {
          colArr[i * 3 + 1] = 1;
        } else if (p >= 3 && p <= 5) {
          colArr[i * 3 + 2] = 1;
        }
      }
      headMesh.geometry.setAttribute("color", new T.BufferAttribute(colArr, 3));
      const maskMat = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: origMat.side });
      // Hide other meshes so background is pure black (0,0,0)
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

      const [baseD, trialD, maskD] = await Promise.all([decode(baseB64), decode(trialB64), decode(maskB64)]);
      let skinPx = 0;
      let skinMovedOver8 = 0;
      let skinMaxDiff = 0;
      let insidePx = 0;
      let insideBaseLumSum = 0;
      let insideTrialLumSum = 0;
      let insideTrialUnder40 = 0;
      let teethPx = 0;
      let teethBaseLumSum = 0;
      let teethTrialLumSum = 0;

      for (let i = 0; i < maskD.data.length; i += 4) {
        const mR = maskD.data[i]!;
        const mG = maskD.data[i + 1]!;
        const mB = maskD.data[i + 2]!;
        const bR = baseD.data[i]!;
        const bG = baseD.data[i + 1]!;
        const bB = baseD.data[i + 2]!;
        const tR = trialD.data[i]!;
        const tG = trialD.data[i + 1]!;
        const tB = trialD.data[i + 2]!;
        const d = Math.max(Math.abs(tR - bR), Math.abs(tG - bG), Math.abs(tB - bB));
        const bLum = 0.2126 * bR + 0.7152 * bG + 0.0722 * bB;
        const tLum = 0.2126 * tR + 0.7152 * tG + 0.0722 * tB;

        if (mR > 180 && mG < 80 && mB < 80) {
          skinPx++;
          if (d > skinMaxDiff) skinMaxDiff = d;
          if (d > 8) skinMovedOver8++;
        } else if (mB > 180 && mR < 80 && mG < 80) {
          insidePx++;
          insideBaseLumSum += bLum;
          insideTrialLumSum += tLum;
          if (tLum < 40) insideTrialUnder40++;
        } else if (mG > 180) {
          teethPx++;
          teethBaseLumSum += bLum;
          teethTrialLumSum += tLum;
        }
      }
      return {
        skinPx,
        skinMovedOver8,
        skinMaxDiff,
        insidePx,
        insideBaseLum: insidePx ? Number((insideBaseLumSum / insidePx).toFixed(1)) : 0,
        insideTrialLum: insidePx ? Number((insideTrialLumSum / insidePx).toFixed(1)) : 0,
        insideTrialUnder40Pct: insidePx ? Number(((100 * insideTrialUnder40) / insidePx).toFixed(1)) : 0,
        teethPx,
        teethBaseLum: teethPx ? Number((teethBaseLumSum / teethPx).toFixed(1)) : 0,
        teethTrialLum: teethPx ? Number((teethTrialLumSum / teethPx).toFixed(1)) : 0,
      };
    }, SEAT_EYE);

    await ctx.close();
    return res;
  }

  it("moves 0 px of skin (_PART == 0) over 8 on both rough and film tiers", async () => {
    const rough = await measureTier("rough");
    const film = await measureTier("film");
    console.log("MEASURED rough:", JSON.stringify(rough));
    console.log("MEASURED film :", JSON.stringify(film));
    expect(rough.skinPx).toBeGreaterThan(1000);
    expect(film.skinPx).toBeGreaterThan(1000);
    expect(rough.skinMovedOver8).toBe(0);
    expect(film.skinMovedOver8).toBe(0);
  }, 180_000);
});
