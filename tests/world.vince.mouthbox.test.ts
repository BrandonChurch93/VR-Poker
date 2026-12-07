// B2388 (1): Row-first contract for Vince's mouthBox on both tiers (13.3 deg from seat, rest & laugh).
// Bar on Vince's mouth patch (x=440..840, y=340..660 at 1280x720):
//   - px under lum 25 <= 3500 on both rest and laugh (C6.21) on both rough and film.
// Seen failing as it stands: rough rest 9966 / laugh 6722; film rest 9880 / laugh 7239.
// Passes with mouthBox cut to the opening [0.0, -0.102, 0.010, 0.036, 0.012, 0.018]:
//   rough rest 2580 / laugh 2753; film rest 2456 / laugh 2909.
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

const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };

describe("B2388 (1) Vince mouthBox cut clears dark shadow band under nose & lips (13.3 deg, both tiers)", () => {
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
      `keeps Vince's mouth-patch px under lum 25 <= 3500 at rest and laugh (C6.21) on ${tier}`,
      async () => {
        if (!page || !served) throw new Error("browser or site not ready");
        await page.goto(
          `${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=1280&h=720`,
          { waitUntil: "domcontentloaded" },
        );
        await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60_000 });

        const measureExpr = async (expr: "rest" | "laugh"): Promise<number> =>
          page!.evaluate(async (ex: "rest" | "laugh") => {
            /* eslint-disable @typescript-eslint/no-explicit-any */
            const api = (window as any).vrPoker;
            await api.ready;
            const w = api.state();
            const SEAT_EYE = [0, 1.25, 0.898];
            const baseTick = 1200;
            w.tick = baseTick + 60;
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
            if (ex === "laugh") {
              const endTick = baseTick + 240;
              w.talk.speaking.push({
                lineId: "C6.21",
                speaker: "Vince",
                what: "cue",
                startTick: baseTick,
                endTick,
                cutTick: null,
                momentId: null,
              });
              m.lineId = "C6.21";
              m.lastLineId = "C6.21";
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
            api.setCamera(SEAT_EYE, [-0.827, 1.26, 0.0], 13.3);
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
            let darkPx = 0;
            for (let y = 340; y < 660; y++) {
              for (let x = 440; x < 840; x++) {
                const idx = (y * W + x) * 4;
                const lum = 0.2126 * d[idx]! + 0.7152 * d[idx + 1]! + 0.0722 * d[idx + 2]!;
                if (lum < 25) darkPx++;
              }
            }
            return darkPx;
          }, expr);

        const restDark = await measureExpr("rest");
        const laughDark = await measureExpr("laugh");
        console.log(`[B2388(1) Vince ${tier}] darkPx(<25): rest=${restDark}, laugh=${laughDark} (bar <= 3500)`);
        expect(restDark, `${tier} rest darkPx=${restDark} (bar <= 3500)`).toBeLessThanOrEqual(3500);
        expect(laughDark, `${tier} laugh darkPx=${laughDark} (bar <= 3500)`).toBeLessThanOrEqual(3500);
      },
      240_000,
    );
  }
});
