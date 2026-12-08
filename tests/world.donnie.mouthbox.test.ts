// B2338 (6): Row-first contract for Donnie's mouthBox on both tiers (26.3 deg from seat, rest & laugh).
// Bars from our centre-lip column (mustache centre x +/- 2 px):
//   - at rest: <= 6 dark rows (lum < 75) directly under the upper lip's lit band (as it stands 13, trial_a 3-4)
//   - at the laugh (F1.31 peak): lower lip lum >= 0.75 of the chin skin under it (as it stands 0.61-0.66, trial_a 0.80-0.83)
// B3074 (1): the laugh's reader finds the lip below the lower teeth where the mouth holds a lower row; the bar 0.75 is as it was.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

interface Page {
  route: (url: string, handler: (route: { fulfill: (o: Record<string, unknown>) => Promise<void> }) => Promise<void>) => Promise<void>;
  goto: (url: string, o?: Record<string, unknown>) => Promise<unknown>;
  waitForFunction: (f: () => unknown, arg: unknown, o: { timeout: number }) => Promise<unknown>;
  evaluate: <A, R>(f: (arg: A) => R | Promise<R>, arg: A) => Promise<R>;
}

interface ColRead {
  xc: number;
  mw: number;
  upLit: number;
  upDark: number;
  llRows: number;
  toothRows: number;
  llLum: number;
  skinLum: number;
  llRatio: number;
}

const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };

describe("B2338 (6) Donnie mouthBox keeps lips and mustache outside the mouth cavity (26.3 deg, both tiers)", () => {
  let served: { address: string; close: () => Promise<void> } | null = null;
  let browser: { close: () => Promise<void> } | null = null;
  let page: Page | null = null;

  beforeAll(async () => {
    const site = (await frozenSite()) as { dir: string; publicDir: string };
    served = await serveDirs([site.dir, site.publicDir]);
    const launched = (await launch({ width: 1280, height: 720 })) as {
      browser: { close: () => Promise<void> };
      page: Page;
    };
    browser = launched.browser;
    page = launched.page;
    await page.route("**/audio/*/voice/*.json", async (route) => {
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) });
    });
  }, 60_000);

  afterAll(async () => {
    await page?.goto("about:blank").catch(() => {});
    await browser?.close().catch(() => {});
    await served?.close().catch(() => {});
  }, 30_000);

  for (const tier of ["rough", "film"] as const) {
    it(
      `keeps Donnie's rest upper-lip dark rows <= 6 and laugh lower-lip lum >= 0.75 of skin on ${tier}`,
      async () => {
        if (!page || !served) throw new Error("browser or site not ready");
        await page.goto(
          `${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=1280&h=720`,
          { waitUntil: "domcontentloaded" },
        );
        await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60_000 });

        const measureExpr = async (expr: "rest" | "laugh"): Promise<ColRead> =>
          page!.evaluate(async (ex: "rest" | "laugh") => {
            /* eslint-disable @typescript-eslint/no-explicit-any */
            const api = (window as any).vrPoker;
            await api.ready;
            const w = api.state();
            const SEAT_EYE = [0, 1.25, 0.898];
            const baseTick = 1200;
            w.tick = baseTick + 60;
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
            if (ex === "laugh") {
              const endTick = baseTick + 240;
              w.talk.speaking.push({
                lineId: "F1.31",
                speaker: "Donnie",
                what: "cue",
                startTick: baseTick,
                endTick,
                cutTick: null,
                momentId: null,
              });
              m.lineId = "F1.31";
              m.lastLineId = "F1.31";
              m.lineSince = baseTick;
              m.lineUntil = endTick;
              m.action = "laugh";
              m.variant = 0;
              m.actionSince = baseTick;
              m.actionUntil = endTick;
            }
            m.lookPoint = SEAT_EYE;
            m.lookFromPoint = SEAT_EYE;
            m.lookFromEyes = SEAT_EYE;
            m.lookFromShoulders = SEAT_EYE;
            m.lookFromStand = SEAT_EYE;
            m.lookSince = baseTick - 120;
            api.setCamera(SEAT_EYE, [0.827, 1.26, 0], 26.3);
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
            const d = ctx.getImageData(0, 0, c.width, c.height).data;
            const W = c.width;
            const lumAt = (x: number, y: number) => {
              const idx = (y * W + x) * 4;
              return 0.2126 * d[idx]! + 0.7152 * d[idx + 1]! + 0.0722 * d[idx + 2]!;
            };

            let bestW = 0;
            let bestXc = 660;
            let bestMy = 415;
            for (let y = 385; y < 445; y++) {
              let xMin = -1;
              let xMax = -1;
              let count = 0;
              for (let x = 560; x < 770; x++) {
                if (lumAt(x, y) < 75) {
                  if (xMin < 0) xMin = x;
                  xMax = x;
                  count++;
                }
              }
              if (count > 20) {
                const span = xMax - xMin + 1;
                if (span > bestW) {
                  bestW = span;
                  bestXc = Math.floor((xMin + xMax) / 2);
                  bestMy = y;
                }
              }
            }

            const colR = (y: number) => {
              let s = 0;
              for (let dx = -2; dx <= 2; dx++) s += d[(y * W + bestXc + dx) * 4]!;
              return s / 5;
            };
            const colG = (y: number) => {
              let s = 0;
              for (let dx = -2; dx <= 2; dx++) s += d[(y * W + bestXc + dx) * 4 + 1]!;
              return s / 5;
            };
            const colLum = (y: number) => {
              let s = 0;
              for (let dx = -2; dx <= 2; dx++) s += lumAt(bestXc + dx, y);
              return s / 5;
            };

            let mBot = bestMy;
            while (mBot < 470 && colLum(mBot) < 85) mBot++;
            let y = mBot;
            let upLit = 0;
            while (y < mBot + 30 && colLum(y) >= 75) {
              upLit++;
              y++;
            }
            const darkStart = y;
            let upDark = 0;
            while (y < darkStart + 55 && colLum(y) < 75) {
              upDark++;
              y++;
            }

            let llStart = y;
            let llEnd = llStart;
            let toothRows = 0;
            if (ex === "rest") {
              while (llEnd < llStart + 35 && (colR(llEnd) - colG(llEnd) > 42 || colLum(llEnd) < 165)) llEnd++;
            } else {
              let lastBlack = -1;
              for (let yy = mBot + 10; yy < 520; yy++) {
                if (colLum(yy) < 35) lastBlack = yy;
              }
              llStart = lastBlack >= 0 ? lastBlack + 1 : y;
              // B3074 (1): since his mouth holds a tongue and a lower row (3022cca1), the red run right under the last black
              // row is the tongue and the pale rows under it are the lower teeth; the lower lip is the red run below those
              // teeth, and the skin rows are those under that run. A lower tooth's row is pale and not red (lum >= 150,
              // R-G < 36; the skin under the lip stands at R-G 41 and more): the first run of two or more such rows in the
              // 45 rows under the black. Where there is none, the reader is the one it was.
              for (let yy = llStart; yy < llStart + 45 && toothRows === 0; yy++) {
                let n = 0;
                while (n < 40 && colLum(yy + n) >= 150 && colR(yy + n) - colG(yy + n) < 36) n++;
                if (n >= 2) {
                  toothRows = n;
                  llStart = yy + n;
                  while (llStart < yy + n + 6 && colR(llStart) - colG(llStart) <= 42) llStart++;
                }
              }
              llEnd = llStart;
              while (llEnd < llStart + 35 && colR(llEnd) - colG(llEnd) > 42) llEnd++;
            }
            const llRows = Math.max(1, llEnd - llStart);
            let llSum = 0;
            for (let yy = llStart; yy < llStart + llRows; yy++) llSum += colLum(yy);
            const llLum = llSum / llRows;
            let skinSum = 0;
            for (let yy = llEnd + 2; yy < llEnd + 12; yy++) skinSum += colLum(yy);
            const skinLum = skinSum / 10;
            return {
              xc: bestXc,
              mw: bestW,
              upLit,
              upDark,
              llRows,
              toothRows,
              llLum: Number(llLum.toFixed(1)),
              skinLum: Number(skinLum.toFixed(1)),
              llRatio: Number((llLum / Math.max(1, skinLum)).toFixed(3)),
            };
          }, expr);

        const rest = await measureExpr("rest");
        const laugh = await measureExpr("laugh");
        console.log(
          `[B2338 ${tier}] rest: upLit=${rest.upLit} upDark=${rest.upDark} (bar<=6) | laugh: lower teeth rows above the lip=${laugh.toothRows} lip rows=${laugh.llRows} llLum=${laugh.llLum} skin=${laugh.skinLum} ratio=${laugh.llRatio} (bar>=0.75)`,
        );
        expect(rest.upDark, `${tier} rest upper-lip dark rows=${rest.upDark} (bar <= 6)`).toBeLessThanOrEqual(6);
        expect(laugh.llRatio, `${tier} laugh lower-lip/skin ratio=${laugh.llRatio} (bar >= 0.75)`).toBeGreaterThanOrEqual(0.75);
      },
      240_000,
    );
  }
});
