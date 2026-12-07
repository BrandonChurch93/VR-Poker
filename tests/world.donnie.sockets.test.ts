// B1761 (2): Donnie 0.12 brow-to-lid socket fill on both tiers (rough & film).
// Verifies socket band mean L rises by 8..14 above untouched baseline and hue stays within 2 deg of Donnie's cheek.
import { describe, expect, it } from "vitest";
import * as lights from "../src/world/lights";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

// Untouched Donnie socket baselines (MEASURED on ebb446c71 at seat [0,1.32,0.85] -> [0.999,1.255,-0.205], fov=14, 640x640, tick=1260):
const UNTOUCHED_L = {
  rough: { sockL: 47.94, sockR: 41.88 },
  film: { sockL: 47.26, sockR: 40.75 },
} as const;

// Named boxes in the 640x640 seat-to-Donnie closeup (fov=14):
const BOXES = {
  sockL: [205, 206, 285, 236] as const,
  sockR: [400, 206, 480, 236] as const,
  cheek: [340, 320, 440, 385] as const,
};

type PatchLab = { L: number; sdL: number; a: number; b: number; hue: number };

const measureDonnie = async (tier: "rough" | "film"): Promise<{ sockL: PatchLab; sockR: PatchLab; cheek: PatchLab }> => {
  const site = await frozenSite();
  const served = await serveDirs([site.dir, site.publicDir]);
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
    return await page.evaluate(async (boxes: typeof BOXES) => {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const api = (window as any).vrPoker;
      await api.ready;
      const w = api.state();
      const SEAT_EYE = [0, 1.32, 0.85];
      w.tick = 1260;
      w.talk.speaking.length = 0;
      const m = w.men.Donnie;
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
      api.setCamera(SEAT_EYE, [0.999, 1.255, -0.205], 14.0);
      const url: string = api.still("eyes");
      const im = new Image();
      im.src = url;
      await im.decode();
      const cv = document.createElement("canvas");
      cv.width = im.width;
      cv.height = im.height;
      const ctx = cv.getContext("2d")!;
      ctx.drawImage(im, 0, 0);

      const srgbToLin = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
      const fLab = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
      const sample = ([x0, y0, x1, y1]: readonly [number, number, number, number]): PatchLab => {
        const d = ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
        const n = d.length / 4;
        const Ls = new Float64Array(n);
        let sumL = 0;
        let sumA = 0;
        let sumB = 0;
        for (let i = 0; i < n; i++) {
          const r = srgbToLin(d[i * 4]! / 255);
          const g = srgbToLin(d[i * 4 + 1]! / 255);
          const b = srgbToLin(d[i * 4 + 2]! / 255);
          const X = r * 0.4124564 + g * 0.3575761 + b * 0.1804375;
          const Y = r * 0.2126729 + g * 0.7151522 + b * 0.072175;
          const Z = r * 0.0193339 + g * 0.119192 + b * 0.9503041;
          const fx = fLab(X / 0.95047);
          const fy = fLab(Y / 1.0);
          const fz = fLab(Z / 1.08883);
          const L = 116 * fy - 16;
          Ls[i] = L;
          sumL += L;
          sumA += 500 * (fx - fy);
          sumB += 200 * (fy - fz);
        }
        const meanL = sumL / n;
        let varL = 0;
        for (let i = 0; i < n; i++) {
          const dl = Ls[i]! - meanL;
          varL += dl * dl;
        }
        const meanA = sumA / n;
        const meanB = sumB / n;
        const hue = ((Math.atan2(meanB, meanA) * 180) / Math.PI + 360) % 360;
        return { L: meanL, sdL: Math.sqrt(varL / n), a: meanA, b: meanB, hue };
      };
      return { sockL: sample(boxes.sockL), sockR: sample(boxes.sockR), cheek: sample(boxes.cheek) };
    }, BOXES);
  } finally {
    await page.goto("about:blank").catch(() => {});
    await browser.close();
    await served.close();
  }
};

describe("B1761 (2) Donnie 0.12 brow-to-lid socket fill (both tiers)", () => {
  it("exports DONNIE_BROW_BAND_STRENGTH = 0.12", () => {
    const strength = (lights as Record<string, unknown>).DONNIE_BROW_BAND_STRENGTH;
    expect(strength).toBe(0.12);
  });

  for (const tier of ["rough", "film"] as const) {
    it(
      `lifts Donnie socket bands by 8..14 L above untouched and keeps hue within 2 deg of cheek on ${tier}`,
      async () => {
        const res = await measureDonnie(tier);
        const base = UNTOUCHED_L[tier];
        const dL = res.sockL.L - base.sockL;
        const dR = res.sockR.L - base.sockR;
        const dhL = Math.abs(res.sockL.hue - res.cheek.hue);
        const dhR = Math.abs(res.sockR.hue - res.cheek.hue);
        if (process.env.DONNIE_SOCKETS_LOG) {
          console.log(
            `[donnie-sockets] ${tier} sockL L=${res.sockL.L.toFixed(2)} (+${dL.toFixed(2)}) sd=${res.sockL.sdL.toFixed(2)} hue=${res.sockL.hue.toFixed(2)} (dh=${dhL.toFixed(2)}) | sockR L=${res.sockR.L.toFixed(2)} (+${dR.toFixed(2)}) sd=${res.sockR.sdL.toFixed(2)} hue=${res.sockR.hue.toFixed(2)} (dh=${dhR.toFixed(2)}) | cheek hue=${res.cheek.hue.toFixed(2)}`,
          );
        }
        expect(dL, `${tier} sockL dL=${dL.toFixed(2)}`).toBeGreaterThanOrEqual(8);
        expect(dL, `${tier} sockL dL=${dL.toFixed(2)}`).toBeLessThanOrEqual(14);
        expect(dR, `${tier} sockR dL=${dR.toFixed(2)}`).toBeGreaterThanOrEqual(8);
        expect(dR, `${tier} sockR dL=${dR.toFixed(2)}`).toBeLessThanOrEqual(14);
        expect(dhL, `${tier} sockL |dh|=${dhL.toFixed(2)}`).toBeLessThanOrEqual(2);
        expect(dhR, `${tier} sockR |dh|=${dhR.toFixed(2)}`).toBeLessThanOrEqual(2);
        expect(res.sockL.sdL, `${tier} sockL sdL=${res.sockL.sdL.toFixed(2)}`).toBeGreaterThanOrEqual(5.5);
        expect(res.sockR.sdL, `${tier} sockR sdL=${res.sockR.sdL.toFixed(2)}`).toBeGreaterThanOrEqual(5.5);
      },
      180_000,
    );
  }
});
