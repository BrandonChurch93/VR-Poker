// B1958 (2): Eye catchlight specular soft-clip knee raised from 0.85 to 3.0.
// Row binds every man who reaches >= 235 lum on the dark disc at rest at 26.3 deg on both tiers
// (Sal, Vince, and Donnie all met >= 235 on both rough and film on 0ae59098; none NOT MET),
// and checks that 0 px outside the two eyes' boxes differs by more than 20 lum against the 0.85 knee before.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { EYE_SPEC_KNEE } from "../src/world/lights";
import { assertFrameDrawn, assertStillContextAlive } from "./lib/eye-knee-guard";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

type Box = readonly [number, number, number, number];
type ManKey = "Sal" | "Vince" | "Donnie";
type ManSpec = {
  key: ManKey;
  target: readonly [number, number, number];
  boxL: Box;
  boxR: Box;
};

const MEN: readonly ManSpec[] = [
  { key: "Sal", target: [0.0, 1.24, -0.62], boxL: [235, 250, 290, 295], boxR: [350, 250, 405, 295] },
  { key: "Vince", target: [-0.86, 1.24, 0.0], boxL: [265, 185, 335, 240], boxR: [390, 185, 460, 240] },
  { key: "Donnie", target: [0.86, 1.24, 0.0], boxL: [215, 225, 285, 285], boxR: [315, 225, 385, 285] },
];

type EyeRead = { maxLum: number; at: [number, number]; ringMed: number };
type ManRead = { L: EyeRead; R: EyeRead; outDiff20: number };
type TierResult = Record<ManKey, ManRead>;

let served: { address: string; close: () => Promise<void> };
const results: Partial<Record<"rough" | "film", TierResult>> = {};

const measureTier = async (tier: "rough" | "film"): Promise<TierResult> => {
  const { browser, page } = await launch({ width: 640, height: 640 });
  const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };
  await page.route("**/audio/*/voice/*.json", async (route: { fulfill: (r: Record<string, unknown>) => Promise<void> }) => {
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) });
  });
  try {
    await page.setViewportSize({ width: 640, height: 640 });
    await page.goto(`${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=640&h=640`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
    const evalRes = await page.evaluate(
      async ({ men, defaultKnee, tierName }: { men: readonly ManSpec[]; defaultKnee: number; tierName: string }) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const api = (window as any).vrPoker;
        await api.ready;
        const glCanvas = document.querySelector("canvas") as HTMLCanvasElement | null;
        let contextLost = false;
        glCanvas?.addEventListener("webglcontextlost", () => {
          contextLost = true;
        });
        const checkGlLost = (): boolean => {
          const gl = glCanvas?.getContext("webgl2") ?? glCanvas?.getContext("webgl");
          return Boolean(gl && gl.isContextLost());
        };
        const setKnee = (window as any).__setEyeSpecKnee as ((v: number) => void) | undefined;
        if (typeof setKnee !== "function") {
          throw new Error("__setEyeSpecKnee hook missing from lights.ts");
        }
        const w = api.state();
        const SEAT_EYE = [0, 1.32, 0.85];
        w.tick = 1260;
        w.talk.speaking.length = 0;
        for (const key of ["Sal", "Vince", "Donnie"] as const) {
          const m = w.men[key];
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
          m.lookSince = 1080;
        }

        let minStillMaxRgb = 255;
        let minStillMeanLum = 255;
        const renderData = async (knee: number, label: string): Promise<Uint8ClampedArray> => {
          setKnee(knee);
          const url: string = api.still("eyes");
          const isLost = checkGlLost();
          const im = new Image();
          im.src = url;
          await im.decode();
          const cv = document.createElement("canvas");
          cv.width = 640;
          cv.height = 640;
          const ctx = cv.getContext("2d")!;
          ctx.drawImage(im, 0, 0);
          const data = ctx.getImageData(0, 0, 640, 640).data;
          let maxRgb = 0;
          let lumSum = 0;
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i]!;
            const g = data[i + 1]!;
            const b = data[i + 2]!;
            const m = Math.max(r, g, b);
            if (m > maxRgb) maxRgb = m;
            lumSum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
          }
          const meanLum = lumSum / (data.length / 4);
          if (maxRgb < minStillMaxRgb) minStillMaxRgb = maxRgb;
          if (meanLum < minStillMeanLum) minStillMeanLum = meanLum;
          if (contextLost || isLost) {
            throw new Error(
              `LOST CONTEXT: ${tierName} ${label} (webglcontextlost=${contextLost}, isContextLost=${isLost}, maxRgb=${maxRgb})`,
            );
          }
          if (tierName === "film" && meanLum < 2) {
            throw new Error(
              `FRAME NOT DRAWN: ${tierName} ${label} (meanLum=${meanLum.toFixed(2)} < 2, maxRgb=${maxRgb})`,
            );
          }
          if (maxRgb === 0) {
            throw new Error(
              `LOST CONTEXT: ${tierName} ${label} (webglcontextlost=${contextLost}, isContextLost=${isLost}, maxRgb=${maxRgb})`,
            );
          }
          return data;
        };

        const lumAt = (d: Uint8ClampedArray, x: number, y: number): number => {
          const i = (y * 640 + x) * 4;
          return 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
        };

        const readEye = (d: Uint8ClampedArray, [x0, y0, x1, y1]: Box): EyeRead => {
          let maxLum = -1;
          let mx = x0;
          let my = y0;
          for (let y = y0; y < y1; y++) {
            for (let x = x0; x < x1; x++) {
              const l = lumAt(d, x, y);
              if (l > maxLum) {
                maxLum = l;
                mx = x;
                my = y;
              }
            }
          }
          const ring: number[] = [];
          for (let dy = -8; dy <= 8; dy++) {
            for (let dx = -8; dx <= 8; dx++) {
              const r2 = dx * dx + dy * dy;
              if (r2 < 9 || r2 > 36) continue;
              const px = mx + dx;
              const py = my + dy;
              if (px >= x0 && px < x1 && py >= y0 && py < y1) ring.push(lumAt(d, px, py));
            }
          }
          ring.sort((a, b) => a - b);
          const ringMed = ring.length > 0 ? ring[Math.floor(ring.length / 2)] : 255;
          return { maxLum: +maxLum.toFixed(2), at: [mx, my], ringMed: +ringMed.toFixed(1) };
        };

        const inBox = (x: number, y: number, [x0, y0, x1, y1]: Box): boolean => x >= x0 && x < x1 && y >= y0 && y < y1;

        const out = {} as TierResult;
        for (const man of men) {
          api.setCamera(SEAT_EYE, [...man.target], 26.3);
          const cur = await renderData(defaultKnee, `${man.key} knee=${defaultKnee}`);
          const prev = await renderData(0.85, `${man.key} knee=0.85`);
          setKnee(defaultKnee);
          let outDiff20 = 0;
          for (let y = 0; y < 640; y++) {
            for (let x = 0; x < 640; x++) {
              if (inBox(x, y, man.boxL) || inBox(x, y, man.boxR)) continue;
              if (Math.abs(lumAt(cur, x, y) - lumAt(prev, x, y)) > 20) outDiff20++;
            }
          }
          out[man.key] = {
            L: readEye(cur, man.boxL),
            R: readEye(cur, man.boxR),
            outDiff20,
          };
        }
        return { out, contextLost, isContextLost: checkGlLost(), maxRgb: minStillMaxRgb, minMeanLum: minStillMeanLum };
      },
      { men: MEN, defaultKnee: EYE_SPEC_KNEE, tierName: tier },
    );
    assertStillContextAlive({
      contextLost: evalRes.contextLost,
      isContextLost: evalRes.isContextLost,
      maxRgb: evalRes.maxRgb,
      label: `${tier} tier`,
    });
    if (tier === "film") {
      assertFrameDrawn({
        meanLum: evalRes.minMeanLum,
        label: "film tier",
      });
    }
    return evalRes.out;
  } finally {
    await browser.close();
  }
};

describe("world.eye.knee (B1958 (2)): 26.3 deg catchlight >= 235 on dark disc, 0 px > 20 lum outside eyes", () => {
  beforeAll(async () => {
    const site = await frozenSite();
    served = await serveDirs([site.dir, site.publicDir]);
  }, 60_000);

  afterAll(async () => {
    await served?.close();
  });

  for (const tier of ["rough", "film"] as const) {
    describe(`${tier} tier`, () => {
      beforeAll(async () => {
        results[tier] = await measureTier(tier);
      }, 240_000);

      for (const man of MEN) {
        it(`${tier} ${man.key}: both eyes >= 235 lum on dark disc, 0 px > 20 lum diff outside eyes`, () => {
          const r = results[tier]![man.key];
          expect(r.L.maxLum, `${tier} ${man.key} L maxLum`).toBeGreaterThanOrEqual(235);
          expect(r.R.maxLum, `${tier} ${man.key} R maxLum`).toBeGreaterThanOrEqual(235);
          expect(r.L.ringMed, `${tier} ${man.key} L dark disc ringMed`).toBeLessThan(110);
          expect(r.R.ringMed, `${tier} ${man.key} R dark disc ringMed`).toBeLessThan(110);
          expect(r.outDiff20, `${tier} ${man.key} outside-eyes px > 20 lum diff`).toBe(0);
        });
      }
    });
  }
});
