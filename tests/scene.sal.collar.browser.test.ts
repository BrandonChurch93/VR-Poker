// B1626 (3): from the seat at rest on both tiers, Sal's tie knot stays visible over a pixel floor
// taken from trial (f)'s stills, and the under-chin gap box has 0 px of the rough salmon wedge
// and 0 px of the film dark-red strip at rest and at tick 124.
//
// Opens headless Chromium via openPage: listed in BROWSER_TESTS in vite.config.ts.
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { openPage } from "../tools/lib/page.mjs";

const EYE = [0, 1.25, 0.90];
const AIM = [0.04, 1.01, -0.58];
const FOV = 18;

// Floors taken from trial (f) seated 512x384 stills (rough rest 4597 px, film rest 1612 px)
const KNOT_FLOOR_PX: Record<"rough" | "film", number> = {
  rough: 2200,
  film: 800,
};

interface CollarMetrics {
  knotPx: number;
  wedgePx: number;
  stripPx: number;
}

async function measureFrame(page: { evaluate: <T>(fn: (...args: unknown[]) => T, ...args: unknown[]) => Promise<T> }, dataUrl: string): Promise<CollarMetrics> {
  return page.evaluate(async (url: unknown) => {
    const img = new Image();
    img.src = url as string;
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej(new Error("still decode failed"));
    });
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const { data, width, height } = ctx.getImageData(0, 0, c.width, c.height);

    // Tie knot box below collar meeting point: x=[0.38..0.60], y=[0.54..0.82]
    let knotPx = 0;
    for (let y = Math.floor(height * 0.54); y < Math.floor(height * 0.82); y++) {
      for (let x = Math.floor(width * 0.38); x < Math.floor(width * 0.60); x++) {
        const i = (y * width + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (r >= 75 && r > g * 1.45 && b >= 30) knotPx++;
      }
    }

    // Under-chin center gap box (strictly below chin curve, over the former wedge/strip):
    // x=[0.465..0.525], y=[0.540..0.562]
    let wedgePx = 0;
    let stripPx = 0;
    for (let y = Math.floor(height * 0.540); y < Math.floor(height * 0.562); y++) {
      for (let x = Math.floor(width * 0.465); x < Math.floor(width * 0.525); x++) {
        const i = (y * width + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        // Rough salmon wedge (skin-toned neck/throat wedge in the center gap, e.g. [211, 105, 81])
        if (r >= 150 && r <= 235 && g >= 70 && g <= 135 && b >= 50 && b <= 105 && r - g > 60 && g > b) {
          wedgePx++;
        }
        // Film dark-red strip under the chin (e.g. [48, 9, 10])
        if (r >= 35 && r <= 115 && g <= 28 && b <= 32 && r > g * 2.8) {
          stripPx++;
        }
      }
    }
    return { knotPx, wedgePx, stripPx };
  }, dataUrl);
}

describe("B1626 (3): Sal collar rendered pixels at rest and tick 124 on both tiers", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: tie knot stays over floor at rest and under-chin box has 0 wedge / 0 strip px at rest and tick 124`, async () => {
      const { page, close } = await openPage({
        width: 512,
        height: 384,
        tier,
        seed: 1987,
        query: { preset: "night.later", line: "D2.10", captions: "0" },
      });
      try {
        const restUrl = await page.evaluate(([eye, aim, fov]: [number[], number[], number]) => {
          const w = window as unknown as { vrPoker: { setCamera: (e: number[], a: number[], f: number) => void; still: (s: string) => string } };
          w.vrPoker.setCamera(eye, aim, fov);
          return w.vrPoker.still("eyes");
        }, [EYE, AIM, FOV]);
        const rest = await measureFrame(page, restUrl);

        const t124Url = await page.evaluate(() => {
          const w = window as unknown as { vrPoker: { step: (n: number) => void; still: (s: string) => string } };
          w.vrPoker.step(124);
          return w.vrPoker.still("eyes");
        });
        const t124 = await measureFrame(page, t124Url);

        console.log(
          `MEASURED B1626 ${tier} pixels: rest(knot=${rest.knotPx}, wedge=${rest.wedgePx}, strip=${rest.stripPx}) t124(knot=${t124.knotPx}, wedge=${t124.wedgePx}, strip=${t124.stripPx})`,
        );

        expect(rest.knotPx).toBeGreaterThanOrEqual(KNOT_FLOOR_PX[tier]);
        expect(rest.wedgePx).toBe(0);
        expect(rest.stripPx).toBe(0);
        expect(t124.wedgePx).toBe(0);
        expect(t124.stripPx).toBe(0);
      } finally {
        await close();
      }
    }, 120_000);
  }
});
