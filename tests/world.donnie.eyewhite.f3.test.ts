// B2301 (4): Row-first test derived from F3's own rest-face measurements (no lum cut, tight boxes
// per B2018 (1)). In F3's rest face:
//   Left  eye: white lum 184.8, R-B 32.5 vs lower-lid rim lum 183.2, R-B 71.3 (diff +1.6 lum, rim-white R-B +38.8)
//   Right eye: white lum 166.7, R-B 36.2 vs lower-lid rim lum 170.2, R-B 70.8 (diff -3.5 lum, rim-white R-B +34.6)
// Bars from F3's own two numbers:
//   1. white_lum >= rim_lum - 5
//   2. rim_RB - white_RB >= 25 (and white_RB <= 45)
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

type Box = readonly [number, number, number, number];

// 1280x720 seat camera aimed at Donnie [0.827, 1.26, 0], tick 1260, idle, look held on player:
const BOXES_BY_DEG: Record<string, { L_white: Box; L_rim: Box; R_white: Box; R_rim: Box }> = {
  "13.3": {
    L_white: [497, 272, 514, 286],
    L_rim: [500, 298, 555, 310],
    R_white: [725, 270, 743, 284],
    R_rim: [725, 298, 795, 310],
  },
  "26.3": {
    L_white: [568, 316, 577, 323],
    L_rim: [570, 329, 598, 336],
    R_white: [682, 315, 691, 322],
    R_rim: [682, 329, 718, 336],
  },
};

const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };

interface BoxStat {
  r: number;
  g: number;
  b: number;
  lum: number;
  rb: number;
}

describe("B2301 (4) Donnie eye whites vs lower-lid rim from F3 numbers (13.3 & 26.3 deg, both tiers)", () => {
  for (const tier of ["rough", "film"] as const) {
    it(
      `matches F3 rest-face white vs lower-lid rim lum and R-B on ${tier} at 13.3 and 26.3 deg`,
      async () => {
        const site = await frozenSite();
        const served = await serveDirs([site.dir, site.publicDir]);
        const { browser, page } = await launch({ width: 1280, height: 720 });
        try {
          await page.route("**/audio/*/voice/*.json", async (route: { fulfill: (r: Record<string, unknown>) => Promise<void> }) => {
            await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) });
          });
          await page.goto(
            `${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=1280&h=720`,
            { waitUntil: "domcontentloaded" },
          );
          await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60_000 });

          for (const deg of [13.3, 26.3] as const) {
            const boxes = BOXES_BY_DEG[String(deg)]!;
            const stats = await page.evaluate(
              async ({ fovDeg, b }: { fovDeg: number; b: Record<string, Box> }) => {
                /* eslint-disable @typescript-eslint/no-explicit-any */
                const api = (window as any).vrPoker;
                await api.ready;
                const w = api.state();
                const SEAT_EYE = [0, 1.25, 0.898];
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
                api.setCamera(SEAT_EYE, [0.827, 1.26, 0], fovDeg);
                const dataUrl: string = api.still("eyes");
                const img = new Image();
                await new Promise<void>((res, rej) => {
                  img.onload = () => res();
                  img.onerror = () => rej(new Error("img load failed"));
                  img.src = dataUrl;
                });
                const c = document.createElement("canvas");
                c.width = img.width;
                c.height = img.height;
                const ctx = c.getContext("2d")!;
                ctx.drawImage(img, 0, 0);
                const out: Record<string, BoxStat> = {};
                for (const [key, [x0, y0, x1, y1]] of Object.entries(b)) {
                  const data = ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
                  let sr = 0;
                  let sg = 0;
                  let sb = 0;
                  const n = (x1 - x0) * (y1 - y0);
                  for (let i = 0; i < data.length; i += 4) {
                    sr += data[i]!;
                    sg += data[i + 1]!;
                    sb += data[i + 2]!;
                  }
                  const r = sr / n;
                  const g = sg / n;
                  const bl = sb / n;
                  out[key] = { r, g, b: bl, lum: 0.2126 * r + 0.7152 * g + 0.0722 * bl, rb: r - bl };
                }
                return out;
              },
              { fovDeg: deg, b: boxes },
            );

            for (const side of ["L", "R"] as const) {
              const white = stats[`${side}_white`]!;
              const rim = stats[`${side}_rim`]!;
              expect(
                white.lum,
                `${tier} ${deg} deg ${side}: white lum ${white.lum.toFixed(1)} vs rim lum ${rim.lum.toFixed(1)} (F3 bar: >= rim - 5)`,
              ).toBeGreaterThanOrEqual(rim.lum - 5);
              expect(
                rim.rb - white.rb,
                `${tier} ${deg} deg ${side}: rim R-B (${rim.rb.toFixed(1)}) - white R-B (${white.rb.toFixed(1)}) = ${(rim.rb - white.rb).toFixed(1)} (F3 bar: >= 25)`,
              ).toBeGreaterThanOrEqual(25);
              expect(
                white.rb,
                `${tier} ${deg} deg ${side}: white R-B ${white.rb.toFixed(1)} (F3 bar: <= 45)`,
              ).toBeLessThanOrEqual(45);
            }
          }
        } finally {
          await page.goto("about:blank").catch(() => {});
          await browser.close().catch(() => {});
          await served.close().catch(() => {});
        }
      },
      180_000,
    );
  }
});
