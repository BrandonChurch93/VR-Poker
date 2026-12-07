// B2442 (3) (o39 new_sal): Row-first test for Sal's localized under-nose shadow relief.
// On o39 both blind readers found new_sal nearer F1's copy under the nose tip (while leaving
// cheeks and forehead untouched, unlike box_cut which lightened the whole muzzle).
// Fails first on b8784816a where under-nose p5 luminance reads ~9.2 (rough) / ~12.3 (film).
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };

describe("B2442 (3) Sal localized under-nose shadow relief (o39 new_sal, 13.3 deg, both tiers)", () => {
  for (const tier of ["rough", "film"] as const) {
    it(
      `lifts Sal's under-nose shadow p5 luminance to >= 18 on ${tier} at 13.3 deg rest`,
      async () => {
        const site = await frozenSite();
        const served = await serveDirs([site.dir, site.publicDir]);
        const { browser, page } = await launch({ width: 1280, height: 720 });
        try {
          await page.route(
            "**/audio/*/voice/*.json",
            async (route: { fulfill: (r: Record<string, unknown>) => Promise<void> }) => {
              await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify(PEAK_SOUND),
              });
            },
          );
          await page.goto(
            `${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=1280&h=720`,
            { waitUntil: "domcontentloaded" },
          );
          await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60_000 });
          const stat = await page.evaluate(async () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const api = (window as any).vrPoker;
            await api.ready;
            const w = api.state();
            const SEAT_EYE = [0, 1.25, 0.898];
            const baseTick = 1200;
            w.tick = baseTick + 60;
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
            m.lookSince = baseTick - 120;
            api.setCamera(SEAT_EYE, [0.0, 1.29, -0.88], 13.3);
            const dataUrl: string = await api.still("eyes");
            const img = new Image();
            await new Promise<void>((resolve, reject) => {
              img.onload = () => resolve();
              img.onerror = (e) => reject(e);
              img.src = dataUrl;
            });
            const c = document.createElement("canvas");
            c.width = img.width;
            c.height = img.height;
            const ctx = c.getContext("2d")!;
            ctx.drawImage(img, 0, 0);
            const data = ctx.getImageData(605, 535, 80, 50).data;
            const lums: number[] = [];
            for (let i = 0; i < data.length; i += 4) {
              lums.push(0.2126 * data[i]! + 0.7152 * data[i + 1]! + 0.0722 * data[i + 2]!);
            }
            lums.sort((a, b) => a - b);
            const p5 = lums[Math.floor(0.05 * lums.length)]!;
            const mean = lums.reduce((a, b) => a + b, 0) / lums.length;
            return { p5, mean };
          });
          console.log(`MEASURED Sal under-nose (${tier}, 13.3 deg rest): p5=${stat.p5.toFixed(1)}, mean=${stat.mean.toFixed(1)}`);
          expect(stat.p5).toBeGreaterThanOrEqual(18);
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
