// B2556 + B2534 (3): Row-first contract for Sal's eye glint (small upper-right glint with black pupil center)
// and shaded grey-white sclera (not flat pink) on both rough and film tiers at 13.3 deg close camera.
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };

describe("B2556 Sal eye glint (small, upper-right, black pupil) and shaded eye white (both tiers, 13.3 deg)", () => {
  for (const tier of ["rough", "film"] as const) {
    it(
      `keeps Sal's pupil glint small & upper-right with black center and sclera neutral & shaded on ${tier}`,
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

          const m = await page.evaluate(async () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const api = (window as any).vrPoker;
            await api.ready;
            const w = api.state();
            const SEAT_EYE = [0, 1.25, 0.898];
            const baseTick = 1200;
            w.tick = baseTick + 60;
            w.talk.speaking.length = 0;
            const sal = w.men.Sal;
            const endTick = baseTick + 240;
            w.talk.speaking.push({
              lineId: "F1.03",
              speaker: "Sal",
              what: "cue",
              startTick: baseTick,
              endTick,
              cutTick: null,
              momentId: null,
            });
            sal.lineId = "F1.03";
            sal.lastLineId = "F1.03";
            sal.lineSince = baseTick;
            sal.lineUntil = endTick;
            sal.action = "laugh";
            sal.variant = 0;
            sal.actionSince = baseTick;
            sal.actionUntil = endTick;
            sal.temper = 0;
            sal.tells = [];
            sal.lookPoint = SEAT_EYE;
            sal.lookFromPoint = SEAT_EYE;
            sal.lookFromEyes = SEAT_EYE;
            sal.lookFromShoulders = SEAT_EYE;
            sal.lookFromStand = SEAT_EYE;
            sal.lookSince = baseTick - 120;
            api.setCamera(SEAT_EYE, [0.0, 1.29, -0.88], 13.3);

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

            const readDisc = (x0: number, y0: number, x1: number, y1: number) => {
              const W = x1 - x0;
              const H = y1 - y0;
              const d = ctx.getImageData(x0, y0, W, H).data;
              let gt180 = 0;
              let lt35 = 0;
              let maxLum = 0;
              let sx = 0;
              let sy = 0;
              for (let y = 0; y < H; y++) {
                for (let x = 0; x < W; x++) {
                  const i = (y * W + x) * 4;
                  const L = 0.2126 * d[i]! + 0.7152 * d[i + 1]! + 0.0722 * d[i + 2]!;
                  if (L > maxLum) maxLum = L;
                  if (L > 180) {
                    gt180++;
                    sx += x;
                    sy += y;
                  }
                  if (L < 35) lt35++;
                }
              }
              return {
                gt180,
                lt35,
                maxLum,
                cxFrac: gt180 > 0 ? sx / gt180 / W : 0.5,
                cyFrac: gt180 > 0 ? sy / gt180 / H : 0.5,
              };
            };

            const readSclera = (x0: number, y0: number, x1: number, y1: number) => {
              const W = x1 - x0;
              const H = y1 - y0;
              const d = ctx.getImageData(x0, y0, W, H).data;
              const ls: number[] = [];
              let sr = 0;
              let sg = 0;
              let sb = 0;
              for (let i = 0; i < d.length; i += 4) {
                const r = d[i]!;
                const g = d[i + 1]!;
                const b = d[i + 2]!;
                sr += r;
                sg += g;
                sb += b;
                ls.push(0.2126 * r + 0.7152 * g + 0.0722 * b);
              }
              const n = ls.length;
              const meanL = ls.reduce((a, v) => a + v, 0) / n;
              const sd = Math.sqrt(ls.reduce((a, v) => a + (v - meanL) * (v - meanL), 0) / n);
              return { r: sr / n, g: sg / n, b: sb / n, rb: (sr - sb) / n, lum: meanL, sd };
            };

            return {
              discL: readDisc(503, 300, 535, 326),
              discR: readDisc(752, 300, 780, 326),
              sclL: readSclera(479, 311, 500, 322),
              sclR: readSclera(789, 311, 799, 322),
            };
          });

          console.log(
            `MEASURED Sal eyes (${tier}, 13.3 deg laugh): discL(>180=${m.discL.gt180}, <35=${m.discL.lt35}, max=${m.discL.maxLum.toFixed(1)}, c=(${m.discL.cxFrac.toFixed(2)},${m.discL.cyFrac.toFixed(2)})) | discR(>180=${m.discR.gt180}, <35=${m.discR.lt35}, max=${m.discR.maxLum.toFixed(1)}, c=(${m.discR.cxFrac.toFixed(2)},${m.discR.cyFrac.toFixed(2)}))`,
          );
          console.log(
            `MEASURED Sal sclera (${tier}, 13.3 deg laugh): L rgb=(${m.sclL.r.toFixed(1)},${m.sclL.g.toFixed(1)},${m.sclL.b.toFixed(1)}) R-B=${m.sclL.rb.toFixed(1)} lum=${m.sclL.lum.toFixed(1)} sd=${m.sclL.sd.toFixed(1)} | R rgb=(${m.sclR.r.toFixed(1)},${m.sclR.g.toFixed(1)},${m.sclR.b.toFixed(1)}) R-B=${m.sclR.rb.toFixed(1)} lum=${m.sclR.lum.toFixed(1)} sd=${m.sclR.sd.toFixed(1)}`,
          );

          // Glint small (<= 22 px >180) and visible (max >= 200), pupil black center (>= 100 px <35), upper-right (cx >= 0.50)
          expect(m.discL.gt180, `${tier} discL bright px`).toBeLessThanOrEqual(22);
          expect(m.discR.gt180, `${tier} discR bright px`).toBeLessThanOrEqual(22);
          expect(m.discL.maxLum, `${tier} discL glint peak`).toBeGreaterThanOrEqual(200);
          expect(m.discR.maxLum, `${tier} discR glint peak`).toBeGreaterThanOrEqual(200);
          expect(m.discL.lt35, `${tier} discL dark pupil px`).toBeGreaterThanOrEqual(100);
          expect(m.discR.lt35, `${tier} discR dark pupil px`).toBeGreaterThanOrEqual(100);
          expect(m.discL.cxFrac, `${tier} discL glint right-of-center`).toBeGreaterThanOrEqual(0.5);
          expect(m.discR.cxFrac, `${tier} discR glint right-of-center`).toBeGreaterThanOrEqual(0.5);

          // Sclera neutral warm grey-white (not flat pink 245,178,146 R-B ~99..130) and shaded (sd >= 5)
          expect(m.sclL.rb, `${tier} sclL R-B`).toBeLessThanOrEqual(60);
          expect(m.sclR.rb, `${tier} sclR R-B`).toBeLessThanOrEqual(60);
          expect(m.sclL.sd, `${tier} sclL lum sd`).toBeGreaterThanOrEqual(5);
          expect(m.sclR.sd, `${tier} sclR lum sd`).toBeGreaterThanOrEqual(5);
        } finally {
          await page.goto("about:blank").catch(() => {});
          await browser.close().catch(() => {});
          await served.close().catch(() => {});
        }
      },
      240_000,
    );
  }
});
