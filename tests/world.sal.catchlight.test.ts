// B1788 (5): Sal eye catchlight at rest on both tiers from the seat at 3x.
// Each eye carries a point of light whose max lum > 180 and lies >= 1 px clear below the upper lid's rim.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { blinkAt } from "../src/faces/live";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

type EyeGlint = {
  maxLum: number;
  maxDelta: number;
  peakX: number;
  peakY: number;
  topLidY: number;
  clearancePx: number;
  eyePx: number;
};

const pickNonBlinkTick = (seed: number, startTick: number): number => {
  const w = emptyWorld(config, seed);
  for (let t = startTick; t < startTick + 300; t++) {
    let clear = true;
    for (let k = t; k <= t + 4; k++) {
      if (blinkAt(w, "Sal", k, config) > 0) {
        clear = false;
        break;
      }
    }
    if (clear) return t;
  }
  throw new Error(`No non-blinking tick found for Sal after ${startTick}`);
};

const measureSalGlint = async (tier: "rough" | "film"): Promise<{ L: EyeGlint; R: EyeGlint }> => {
  const site = await frozenSite();
  const served = await serveDirs([site.dir, site.publicDir]);
  const { browser, page } = await launch({ width: 640, height: 640 });
  const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };
  await page.route("**/audio/*/voice/*.json", async (route: { fulfill: (r: Record<string, unknown>) => Promise<void> }) => {
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) });
  });
  const restTick = pickNonBlinkTick(1987, 1200);
  try {
    await page.setViewportSize({ width: 640, height: 640 });
    await page.goto(`${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=640&h=640`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
    return await page.evaluate(async (tick: number) => {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const api = (window as any).vrPoker;
      await api.ready;
      const w = api.state();
      const SEAT_EYE = [0, 1.32, 0.85];
      w.tick = tick;
      w.talk.speaking.length = 0;
      const m = w.men.Sal;
      m.lineId = null;
      m.lastLineId = null;
      m.lineSince = 0;
      m.lineUntil = 0;
      m.action = "idle";
      m.actionSince = 0;
      m.actionUntil = 0;
      m.temper = 0;
      m.tells = [];
      m.lookPoint = SEAT_EYE;
      m.lookFromPoint = SEAT_EYE;
      m.lookFromEyes = SEAT_EYE;
      m.lookFromShoulders = SEAT_EYE;
      m.lookFromStand = SEAT_EYE;
      m.lookSince = tick - 180;
      api.setCamera(SEAT_EYE, [0.0, 1.26, -0.62], 14.0);
      const litUrl: string = api.still("eyes");

      // Same frame with only the eyePoint catchlight zeroed (no shader recompile).
      const eyeBulb = (window as any).vrPokerWorld.lights.eyePoint.uEyeBulbColor.value;
      const savedBulb = eyeBulb.clone();
      const origSet = eyeBulb.set.bind(eyeBulb);
      eyeBulb.set(0, 0, 0);
      eyeBulb.set = () => eyeBulb;
      const noGlintUrl: string = api.still("eyes");
      eyeBulb.set = origSet;
      eyeBulb.copy(savedBulb);

      // Sal-only full-eyeball mark pass (eyeball_R viewer-L = pure green, eyeball_L viewer-R = pure blue, head/lids = black)
      let root = (window as any).vrPokerWorld.lights.group;
      while (root.parent) root = root.parent;
      const savedVis = new Map<any, boolean>();
      const savedCast = new Map<any, boolean>();
      const savedMat = new Map<any, any>();
      const savedLight = new Map<any, number>();
      const clones: any[] = [];
      const manOf = (obj: any): string | null => {
        let cur = obj;
        while (cur) {
          const n = String(cur.name || "").toLowerCase();
          if (n.includes("sal")) return "sal";
          cur = cur.parent;
        }
        return null;
      };
      root.traverse((o: any) => {
        if (o.isLight) {
          savedLight.set(o, o.intensity);
          o.intensity = 0;
          return;
        }
        if (!o.isMesh) return;
        savedCast.set(o, o.castShadow);
        o.castShadow = false;
        if (manOf(o) !== "sal") {
          savedVis.set(o, o.visible);
          o.visible = false;
          return;
        }
        if (!o.material) return;
        savedMat.set(o, o.material);
        const origMats = Array.isArray(o.material) ? o.material : [o.material];
        const sEye = o.name === "eyeball_L" || o.name === "eyeball_R";
        const nextMats = origMats.map((mat: any) => {
          const c = mat.clone();
          c.toneMapped = false;
          c.onBeforeCompile = () => {};
          c.customProgramCacheKey = () => (sEye ? `b1788_sal_eye_${o.name}` : "b1788_sal_black");
          if (c.color) c.color.setRGB(0, 0, 0);
          if (c.emissive) {
            c.emissiveMap = null;
            if (sEye) {
              c.emissive.setRGB(0, o.name === "eyeball_R" ? 1 : 0, o.name === "eyeball_L" ? 1 : 0);
              c.emissiveIntensity = 1;
            } else {
              c.emissive.setRGB(0, 0, 0);
            }
          }
          c.map = null;
          if ("roughness" in c) c.roughness = 1;
          if ("metalness" in c) c.metalness = 0;
          if ("envMapIntensity" in c) c.envMapIntensity = 0;
          c.needsUpdate = true;
          clones.push(c);
          return c;
        });
        o.material = Array.isArray(o.material) ? nextMats : nextMats[0];
      });

      eyeBulb.set(0, 0, 0);
      eyeBulb.set = () => eyeBulb;
      const maskUrl: string = api.still("eyes");
      eyeBulb.set = origSet;
      eyeBulb.copy(savedBulb);
      for (const [o, inten] of savedLight) o.intensity = inten;
      for (const [o, vis] of savedVis) o.visible = vis;
      for (const [o, cs] of savedCast) o.castShadow = cs;
      for (const [o, mat] of savedMat) o.material = mat;
      for (const c of clones) c.dispose();

      const decode = async (u: string) => {
        const im = new Image();
        im.src = u;
        await im.decode();
        const cv = document.createElement("canvas");
        cv.width = im.width;
        cv.height = im.height;
        const ctx = cv.getContext("2d")!;
        ctx.drawImage(im, 0, 0);
        return { w: im.width, h: im.height, data: ctx.getImageData(0, 0, im.width, im.height).data };
      };
      const [lit, noGlint, mask] = await Promise.all([decode(litUrl), decode(noGlintUrl), decode(maskUrl)]);
      const W = lit.w;
      const H = lit.h;

      const analyze = (side: "L" | "R"): EyeGlint => {
        let maxLum = -1;
        let maxDelta = -1;
        let peakX = -1;
        let peakY = -1;
        let eyePx = 0;
        const isEye = (idx: number) => {
          const mg = mask.data[idx + 1]!;
          const mb = mask.data[idx + 2]!;
          return side === "L" ? mg > 150 && mb < 100 : mb > 150 && mg < 100;
        };
        const lumOf = (data: Uint8ClampedArray, idx: number) =>
          0.2126 * data[idx]! + 0.7152 * data[idx + 1]! + 0.0722 * data[idx + 2]!;
        for (let y = 0; y < H; y++) {
          for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            if (!isEye(i)) continue;
            eyePx++;
            const lLit = lumOf(lit.data, i);
            const lNg = lumOf(noGlint.data, i);
            const d = lLit - lNg;
            if (d > maxDelta) {
              maxDelta = d;
              if (maxLum < 0) {
                peakX = x;
                peakY = y;
              }
            }
            if (d > 20 && lLit > maxLum) {
              maxLum = lLit;
              peakX = x;
              peakY = y;
            }
          }
        }
        let topLidY = peakY;
        if (peakX >= 0) {
          for (let y = 0; y <= peakY; y++) {
            if (isEye((y * W + peakX) * 4)) {
              topLidY = y;
              break;
            }
          }
        }
        return { maxLum, maxDelta, peakX, peakY, topLidY, clearancePx: peakX >= 0 ? peakY - topLidY : -1, eyePx };
      };
      return { L: analyze("L"), R: analyze("R") };
    }, restTick);
  } finally {
    await page.goto("about:blank").catch(() => {});
    await browser.close();
    await served.close();
  }
};

describe("B1788 (5) Sal eye catchlight at rest (both tiers, seat 3x)", () => {
  for (const tier of ["rough", "film"] as const) {
    it(
      `places a catchlight with max lum > 180 and >= 1 px below the upper lid rim in both of Sal's eyes on ${tier}`,
      async () => {
        const res = await measureSalGlint(tier);
        if (process.env.SAL_GLINT_LOG) {
          console.log(
            `[sal-glint] ${tier} L: lum=${res.L.maxLum.toFixed(1)} d=${res.L.maxDelta.toFixed(1)} px=${res.L.eyePx} at (${res.L.peakX},${res.L.peakY}) topLid=${res.L.topLidY} clear=${res.L.clearancePx}px | R: lum=${res.R.maxLum.toFixed(1)} d=${res.R.maxDelta.toFixed(1)} px=${res.R.eyePx} at (${res.R.peakX},${res.R.peakY}) topLid=${res.R.topLidY} clear=${res.R.clearancePx}px`,
          );
        }
        expect(res.L.maxLum, `${tier} L maxLum=${res.L.maxLum.toFixed(1)}`).toBeGreaterThan(180);
        expect(res.R.maxLum, `${tier} R maxLum=${res.R.maxLum.toFixed(1)}`).toBeGreaterThan(180);
        expect(res.L.clearancePx, `${tier} L clearance=${res.L.clearancePx}px`).toBeGreaterThanOrEqual(1);
        expect(res.R.clearancePx, `${tier} R clearance=${res.R.clearancePx}px`).toBeGreaterThanOrEqual(1);
      },
      180_000,
    );
  }
});
