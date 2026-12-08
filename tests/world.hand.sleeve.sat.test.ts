// B3973 (1) / m267: Player denim sleeves' pixel-mean HSV saturation over the green table cloth's
// stands inside [0.60, 0.92] on both sleeves (cuff & near forearm) and both tiers (`rough` and `film`)
// in `hand.whole` (seed 1987, tick 2065, `eyes` view, 1280x720).
// Band [0.60, 0.92] holds m267 winner `desat = 0.50` (0.67..0.78) and H5 copy (0.79..0.92)
// and shuts out base `desat = 0.28` (0.96..1.12).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

interface Page {
  goto: (url: string, o?: Record<string, unknown>) => Promise<unknown>;
  waitForFunction: (f: () => unknown, arg: unknown, o: { timeout: number }) => Promise<unknown>;
  evaluate: <A, R>(f: (arg: A) => R | Promise<R>, arg: A) => Promise<R>;
}

interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

// Pure-denim sleeve boxes and green table cloth box in 1280x720 `hand.whole` tick 2065 `eyes` view.
const BOXES = {
  leftCuff: { x0: 495, y0: 515, x1: 535, y1: 545 },
  leftNear: { x0: 405, y0: 595, x1: 495, y1: 645 },
  rightCuff: { x0: 750, y0: 515, x1: 788, y1: 545 },
  rightNear: { x0: 785, y0: 595, x1: 875, y1: 645 },
  greenCloth: { x0: 575, y0: 500, x1: 705, y1: 560 },
} as const satisfies Record<string, Box>;

const SAT_RATIO_MIN = 0.60;
const SAT_RATIO_MAX = 0.92;

describe("B3973 (1) / m267: player denim sleeve saturation over green cloth (both tiers)", () => {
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
  }, 60_000);

  afterAll(async () => {
    await page?.goto("about:blank").catch(() => {});
    await browser?.close().catch(() => {});
    await served?.close().catch(() => {});
  }, 30_000);

  const measureTier = async (tier: "rough" | "film") => {
    if (!page || !served) throw new Error("browser or site not ready");
    await page.goto(
      `${served.address}?mode=capture&preset=hand.whole&seed=1987&tier=${tier}&w=1280&h=720`,
      { waitUntil: "domcontentloaded" },
    );
    await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60_000 });
    return page.evaluate(async (boxes) => {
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
      const readPxSat = (b: { x0: number; y0: number; x1: number; y1: number }) => {
        const d = ctx.getImageData(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0).data;
        let ss = 0;
        const n = d.length / 4;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i] / 255;
          const g = d[i + 1] / 255;
          const bl = d[i + 2] / 255;
          const mx = Math.max(r, g, bl);
          const mn = Math.min(r, g, bl);
          ss += mx > 1e-6 ? (mx - mn) / mx : 0;
        }
        return ss / n;
      };
      const cloth = readPxSat(boxes.greenCloth);
      const leftCuff = readPxSat(boxes.leftCuff);
      const leftNear = readPxSat(boxes.leftNear);
      const rightCuff = readPxSat(boxes.rightCuff);
      const rightNear = readPxSat(boxes.rightNear);
      return {
        cloth,
        leftCuff,
        leftNear,
        rightCuff,
        rightNear,
        ratios: {
          leftCuff: leftCuff / cloth,
          leftNear: leftNear / cloth,
          rightCuff: rightCuff / cloth,
          rightNear: rightNear / cloth,
        },
      };
    }, BOXES);
  };

  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: sleeve saturation / green cloth saturation inside [${SAT_RATIO_MIN}, ${SAT_RATIO_MAX}]`, async () => {
      const m = await measureTier(tier);
      for (const [k, r] of Object.entries(m.ratios)) {
        expect(
          r,
          `${tier} ${k} ratio=${r.toFixed(3)} (sat=${m[k as keyof typeof m.ratios].toFixed(3)} / cloth=${m.cloth.toFixed(3)})`,
        ).toBeGreaterThanOrEqual(SAT_RATIO_MIN);
        expect(
          r,
          `${tier} ${k} ratio=${r.toFixed(3)} (sat=${m[k as keyof typeof m.ratios].toFixed(3)} / cloth=${m.cloth.toFixed(3)})`,
        ).toBeLessThanOrEqual(SAT_RATIO_MAX);
      }
    }, 120_000);
  }
});
