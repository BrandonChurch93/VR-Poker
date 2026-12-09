// B3876 / m258: Near forearm denim sleeve stands no darker than its own wrist cuff
// (`nearSleeveLum / cuffLum >= 1.0`) on both sleeves and both tiers (`rough` and `film`)
// in `hand.whole` (seed 1987, tick 2065, `eyes` view, 1280x720).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

interface Page {
  goto: (url: string, o?: Record<string, unknown>) => Promise<unknown>;
  waitForFunction: (f: () => unknown, arg: unknown, o: { timeout: number }) => Promise<unknown>;
  evaluate: <T, A = undefined>(f: (arg: A) => Promise<T> | T, arg?: A) => Promise<T>;
  close: () => Promise<void>;
}

interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

// Pure-denim boxes in 1280x720 `hand.whole` tick 2065 `eyes` view (clear of brass cuff buttons & skin).
const SLEEVE_BOXES = {
  leftCuff: { x0: 495, y0: 515, x1: 535, y1: 545 },
  leftNear: { x0: 405, y0: 595, x1: 495, y1: 645 },
  rightCuff: { x0: 750, y0: 515, x1: 788, y1: 545 },
  rightNear: { x0: 785, y0: 595, x1: 875, y1: 645 },
} as const satisfies Record<string, Box>;

const MIN_NEAR_OVER_CUFF = 1.0;

describe("B3876 / m258: near forearm sleeve no darker than its cuff (both sleeves, both tiers)", () => {
  let served: { address: string; close: () => Promise<void> } | null = null;
  let browser: { close: () => Promise<void> } | null = null;
  let page: Page | null = null;

  beforeAll(async () => {
    const site = (await frozenSite()) as { dir: string; publicDir: string };
    served = (await serveDirs([site.dir, site.publicDir])) as { address: string; close: () => Promise<void> };
    const launched = (await launch({ width: 1280, height: 720 })) as {
      browser: { close: () => Promise<void> };
      page: Page;
    };
    browser = launched.browser;
    page = launched.page;
  }, 180_000);

  afterAll(async () => {
    if (browser) await browser.close();
    if (served) await served.close();
  }, 30_000);

  const measureTier = async (tier: "rough" | "film") => {
    if (!served || !page) throw new Error("browser harness not ready");
    await page.goto(
      `${served.address}?mode=capture&preset=hand.whole&seed=1987&tier=${tier}&w=1280&h=720`,
      { waitUntil: "domcontentloaded", timeout: 120_000 },
    );
    await page.waitForFunction(
      () => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready),
      undefined,
      { timeout: 180_000 },
    );
    const lumas = await page.evaluate(async (boxes) => {
      const api = (
        window as unknown as {
          vrPoker: { ready: Promise<unknown>; step: (ms: number) => void; still: (name: string) => string };
        }
      ).vrPoker;
      await api.ready;
      for (let t = 0; t < 2065; t += 100) {
        api.step(Math.min(100, 2065 - t));
      }
      const dataUrl = api.still("eyes");
      const img = new Image();
      img.src = dataUrl;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext("2d");
      if (!ctx) throw new Error("2d context unavailable");
      ctx.drawImage(img, 0, 0);
      const readBox = (b: { x0: number; y0: number; x1: number; y1: number }) => {
        const d = ctx.getImageData(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0).data;
        let sum = 0;
        const n = d.length / 4;
        for (let i = 0; i < d.length; i += 4) {
          sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
        }
        return n > 0 ? sum / n : 0;
      };
      return {
        leftCuff: readBox(boxes.leftCuff),
        leftNear: readBox(boxes.leftNear),
        rightCuff: readBox(boxes.rightCuff),
        rightNear: readBox(boxes.rightNear),
      };
    }, SLEEVE_BOXES);
    return {
      ...lumas,
      leftRatio: lumas.leftNear / lumas.leftCuff,
      rightRatio: lumas.rightNear / lumas.rightCuff,
    };
  };

  it("rough: near sleeve / cuff >= 1.0 on both sleeves", async () => {
    const m = await measureTier("rough");
    expect(m.leftRatio, `rough left near/cuff (${m.leftNear.toFixed(2)}/${m.leftCuff.toFixed(2)})`).toBeGreaterThanOrEqual(
      MIN_NEAR_OVER_CUFF,
    );
    expect(
      m.rightRatio,
      `rough right near/cuff (${m.rightNear.toFixed(2)}/${m.rightCuff.toFixed(2)})`,
    ).toBeGreaterThanOrEqual(MIN_NEAR_OVER_CUFF);
  }, 180_000);

  it("film: near sleeve / cuff >= 1.0 on both sleeves", async () => {
    const m = await measureTier("film");
    expect(m.leftRatio, `film left near/cuff (${m.leftNear.toFixed(2)}/${m.leftCuff.toFixed(2)})`).toBeGreaterThanOrEqual(
      MIN_NEAR_OVER_CUFF,
    );
    expect(
      m.rightRatio,
      `film right near/cuff (${m.rightNear.toFixed(2)}/${m.rightCuff.toFixed(2)})`,
    ).toBeGreaterThanOrEqual(MIN_NEAR_OVER_CUFF);
  }, 180_000);
});
