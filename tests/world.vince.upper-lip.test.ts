// B2591 (1): Row-first contract for Vince's upper lip over the skin above it at 13.3 deg close rest (rough & film).
// Copy (F2) reads upper lip / skin above = 0.56..0.66 and upper-to-lower lip 3-px step ~48 lum.
// On 2ed3193b5 (v6b Kind 3), Vince's steeply downward-facing upper lip (Ny = -0.678) has zero direct top light
// and downCap = 0.42 on felt bounce, leaving a dark bar over a bright lower lip.
import { describe, expect, it } from "vitest";
import { emptyWorld } from "../src/core/world";
import { config } from "../src/core/config";
import { blinkAt } from "../src/faces/live";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

const pickNonBlinkTick = (seed: number, startTick: number): number => {
  const w = emptyWorld(config, seed);
  for (let t = startTick; t < startTick + 300; t++) {
    let clear = true;
    for (let k = t; k <= t + 4; k++) {
      if (blinkAt(w, "Vince", k, config) > 0) {
        clear = false;
        break;
      }
    }
    if (clear) return t;
  }
  throw new Error(`No non-blinking tick found for Vince after ${startTick}`);
};

describe("B2591 (1) Vince upper-lip luminance over skin above it (both tiers, 13.3 deg rest)", () => {
  for (const tier of ["rough", "film"] as const) {
    it(
      `keeps Vince's upper lip >= 0.54 of the skin above it (F2 0.56..0.66) on ${tier}`,
      async () => {
        const tick = pickNonBlinkTick(1987, 1200);
        const site = await frozenSite();
        const served = await serveDirs([site.dir, site.publicDir]);
        const { browser, page } = await launch({ width: 1280, height: 720 });
        try {
          await page.goto(
            `${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=1280&h=720`,
            { waitUntil: "domcontentloaded" },
          );
          await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60_000 });

          const m = await page.evaluate(async (nonBlinkTick: number) => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const api = (window as any).vrPoker;
            await api.ready;
            const w = api.state();
            const SEAT_EYE = [0, 1.25, 0.898];
            w.tick = nonBlinkTick;
            w.talk.speaking.length = 0;
            const vince = w.men.Vince;
            vince.action = "idle";
            vince.temper = 0;
            vince.tells = [];
            vince.lookPoint = SEAT_EYE;
            vince.lookFromPoint = SEAT_EYE;
            vince.lookFromEyes = SEAT_EYE;
            vince.lookFromShoulders = SEAT_EYE;
            vince.lookFromStand = SEAT_EYE;
            vince.lookSince = nonBlinkTick - 120;
            api.setCamera(SEAT_EYE, [-0.827, 1.32, 0.0], 13.3);

            const dataUrl: string = await api.still("eyes");
            const img = new Image();
            await new Promise<void>((res, rej) => {
              img.onload = () => res();
              img.onerror = (e) => rej(e);
              img.src = dataUrl;
            });
            const c = document.createElement("canvas");
            c.width = img.width;
            c.height = img.height;
            const ctx = c.getContext("2d")!;
            ctx.drawImage(img, 0, 0);

            const meanLum = (x0: number, y0: number, x1: number, y1: number) => {
              const d = ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
              let s = 0;
              const n = (x1 - x0) * (y1 - y0);
              for (let i = 0; i < d.length; i += 4) {
                s += 0.2126 * d[i]! + 0.7152 * d[i + 1]! + 0.0722 * d[i + 2]!;
              }
              return s / n;
            };

            const skinAbove = meanLum(580, 572, 680, 590);
            const upperLip = meanLum(580, 602, 680, 614);
            const lowerLip = meanLum(580, 626, 680, 634);
            const cheekL = meanLum(410, 415, 510, 465);
            const socketL = meanLum(450, 355, 550, 385);

            // Row-wise lum profile across lip seam y=600..636 to measure max 3-px jump
            const rows: number[] = [];
            for (let y = 600; y <= 636; y++) rows.push(meanLum(580, y, 680, y + 1));
            let maxStep3 = 0;
            for (let i = 0; i + 3 < rows.length; i++) {
              const step = rows[i + 3]! - rows[i]!;
              if (step > maxStep3) maxStep3 = step;
            }

            return {
              skinAbove,
              upperLip,
              lowerLip,
              ratio: upperLip / Math.max(skinAbove, 1),
              maxStep3,
              cheekL,
              socketL,
            };
          }, tick);

          console.log(
            `MEASURED Vince upper lip (${tier}, 13.3 deg rest): ` +
              `skinAbove=${m.skinAbove.toFixed(1)} upperLip=${m.upperLip.toFixed(1)} lowerLip=${m.lowerLip.toFixed(1)} ` +
              `ratio=${m.ratio.toFixed(3)} maxStep3=${m.maxStep3.toFixed(1)} cheekL=${m.cheekL.toFixed(1)} socketL=${m.socketL.toFixed(1)}`,
          );

          expect(m.ratio, `${tier} Vince upperLip/skinAbove`).toBeGreaterThanOrEqual(0.54);
          expect(m.ratio, `${tier} Vince upperLip/skinAbove`).toBeLessThanOrEqual(0.85);
        } finally {
          await browser.close();
          await served.close();
        }
      },
      120_000,
    );
  }
});
