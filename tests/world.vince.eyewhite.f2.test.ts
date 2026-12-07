// B2300 (5): Row-first test for Vince's eye whites (same form as Donnie's e7faf4d94, no lum cut,
// tight boxes per B2018 (1), both tiers at 13.3 and 26.3 deg).
// Fails first on current warm/orange sclera ~(233, 153, 114) (R-B ~118, lum ~167) vs F2's
// neutral off-white (246, 227, 227) (R-B 19, lum 231).
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

type Box = readonly [number, number, number, number];

// 1280x720 seat camera aimed at Vince [-0.827, 1.32, 0], tick 1260, idle, look held on player:
const BOXES_BY_DEG: Record<string, { L_white: Box; R_white: Box }> = {
  "13.3": {
    L_white: [466, 318, 488, 335],
    R_white: [834, 318, 856, 335],
  },
  "26.3": {
    L_white: [553, 336, 564, 344],
    R_white: [736, 336, 747, 344],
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

describe("B2300 (5) Vince eye whites neutral off-white toward F2 (246, 227, 227) (13.3 & 26.3 deg, both tiers)", () => {
  for (const tier of ["rough", "film"] as const) {
    it(
      `keeps each Vince eye white neutral (R-B <= 35) and bright (lum >= 195) on ${tier} at 13.3 and 26.3 deg`,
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
                const m = w.men.Vince;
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
                api.setCamera(SEAT_EYE, [-0.827, 1.32, 0], fovDeg);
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
              expect(
                white.rb,
                `${tier} ${deg} deg ${side}: Vince white RGB=(${white.r.toFixed(1)},${white.g.toFixed(1)},${white.b.toFixed(1)}) R-B=${white.rb.toFixed(1)} (bar <= 35)`,
              ).toBeLessThanOrEqual(35);
              expect(
                white.lum,
                `${tier} ${deg} deg ${side}: Vince white lum=${white.lum.toFixed(1)} (bar >= 195)`,
              ).toBeGreaterThanOrEqual(195);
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
