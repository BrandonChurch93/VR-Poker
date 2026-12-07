// B2308 (3) & B2321 (3): Row-first contract for sleeve fine weave from the seat at rest
// (hand.before-draw, seed 1987, frame 30, eyes view, tier=film) using
// pipeline/look/bench/hands_tools/weave_measure.py with the hands' builder's two sleeve boxes.
// Bar: each sleeve's fine weave is no less than the live no-lens (lens.radiusM = 0) reading on
// this same tree less 0.02 (no hardcoded constant).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

interface WeaveRow {
  sigma: number;
  median: [number, number, number];
  lumaMedian: number;
  fine: number;
  coarse: number;
}

const WEAVE_TOOL = resolve(process.cwd(), "pipeline/look/bench/hands_tools/weave_measure.py");

// Normalized sleeve boxes from pipeline/look/bench/hands_tools/weave_measure.py (eyes at rest):
const SLEEVE_BOXES = {
  left: "0.331,0.941,0.382,0.997",
  right: "0.625,0.948,0.676,0.997",
} as const;

// Sleeve width scales with frame width: 230 px at 2720x1530 -> 108.2 px at 1280x720.
const W = 1280;
const H = 720;
const SLEEVE_WIDTH_PX = Number(((230 * W) / 2720).toFixed(1));
const MAX_LENS_LOSS = 0.02;

const runWeaveMeasure = (specs: readonly string[]): Record<string, WeaveRow> => {
  const stdout = execFileSync("python3", [WEAVE_TOOL, ...specs], { encoding: "utf8" });
  const out: Record<string, WeaveRow> = {};
  for (const line of stdout.trim().split(/\r?\n/)) {
    if (!line.trim()) continue;
    const sp = line.indexOf(" ");
    const name = line.slice(0, sp);
    out[name] = JSON.parse(line.slice(sp + 1)) as WeaveRow;
  }
  return out;
};

interface Route {
  fetch: () => Promise<{ status: () => number; headers: () => Record<string, string>; text: () => Promise<string> }>;
  fulfill: (o: Record<string, unknown>) => Promise<void>;
}

interface Page {
  route: (url: string, handler: (route: Route) => Promise<void>) => Promise<void>;
  unroute: (url: string) => Promise<void>;
  goto: (url: string, o?: Record<string, unknown>) => Promise<unknown>;
  waitForFunction: (f: () => unknown, arg: unknown, o: { timeout: number }) => Promise<unknown>;
  evaluate: <A, R>(f: (arg: A) => R | Promise<R>, arg: A) => Promise<R>;
  setViewportSize: (s: { width: number; height: number }) => Promise<void>;
}

describe("B2308 (3) & B2321 (3) sleeve fine weave from the seat at rest vs live no-lens", () => {
  let workDir = "";
  let served: { address: string; close: () => Promise<void> } | null = null;
  let browser: { close: () => Promise<void> } | null = null;
  let page: Page | null = null;

  beforeAll(async () => {
    workDir = mkdtempSync(join(tmpdir(), "b2308-sleeve-weave-"));
    const site = (await frozenSite()) as { dir: string; publicDir: string };
    served = await serveDirs([site.dir, site.publicDir]);
    const launched = (await launch({ width: W, height: H })) as {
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
    if (workDir) rmSync(workDir, { recursive: true, force: true });
  }, 30_000);

  const captureSeatFilm = async (outName: string): Promise<string> => {
    if (!page || !served) throw new Error("browser or site not ready");
    await page.setViewportSize({ width: W, height: H });
    await page.goto(
      `${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=film&w=${W}&h=${H}`,
      { waitUntil: "domcontentloaded" },
    );
    await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60_000 });
    const dataUrl = await page.evaluate(async () => {
      const api = (
        window as unknown as {
          vrPoker: { ready: Promise<void>; step: (n: number) => void; still: (cam: string) => string };
        }
      ).vrPoker;
      await api.ready;
      api.step(30);
      return api.still("eyes");
    }, null);
    const pngPath = join(workDir, outName);
    writeFileSync(pngPath, Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ""), "base64"));
    return pngPath;
  };

  it(
    "keeps each sleeve's fine weave on film within 0.02 of the live no-lens (radiusM=0) reading on this tree",
    async () => {
      if (!page) throw new Error("page not ready");

      // 1. Live reading with this tree's active lens
      const withLensPath = await captureSeatFilm("seat_film_lens.png");

      // 2. Live no-lens reading on this same tree (lens.radiusM forced to 0)
      let patched = false;
      const routePattern = "**/assets/index-*.js";
      await page.route(routePattern, async (route) => {
        const res = await route.fetch();
        const body = await res.text();
        const next = body.replace(/lens:\{radiusM:[^,]+,/, () => {
          patched = true;
          return "lens:{radiusM:0,";
        });
        await route.fulfill({ status: res.status(), headers: res.headers(), body: next });
      });
      const noLensPath = await captureSeatFilm("seat_film_nolens.png");
      await page.unroute(routePattern);
      expect(patched, "failed to override lens.radiusM to 0 in live bundle").toBe(true);

      const m = runWeaveMeasure([
        `${withLensPath}|left_lens|${SLEEVE_BOXES.left}|${SLEEVE_WIDTH_PX}`,
        `${withLensPath}|right_lens|${SLEEVE_BOXES.right}|${SLEEVE_WIDTH_PX}`,
        `${noLensPath}|left_nolens|${SLEEVE_BOXES.left}|${SLEEVE_WIDTH_PX}`,
        `${noLensPath}|right_nolens|${SLEEVE_BOXES.right}|${SLEEVE_WIDTH_PX}`,
      ]);
      const leftLens = m.left_lens!;
      const rightLens = m.right_lens!;
      const leftNoLens = m.left_nolens!;
      const rightNoLens = m.right_nolens!;
      console.log(
        `[B2308/B2321 film ${W}x${H}] left: lens=${leftLens.fine} vs live_nolens=${leftNoLens.fine} (bar>=${(leftNoLens.fine - MAX_LENS_LOSS).toFixed(3)}) | right: lens=${rightLens.fine} vs live_nolens=${rightNoLens.fine} (bar>=${(rightNoLens.fine - MAX_LENS_LOSS).toFixed(3)})`,
      );

      expect(
        leftLens.fine,
        `film left sleeve fine=${leftLens.fine} < live no-lens(${leftNoLens.fine}) - ${MAX_LENS_LOSS}`,
      ).toBeGreaterThanOrEqual(leftNoLens.fine - MAX_LENS_LOSS);
      expect(
        rightLens.fine,
        `film right sleeve fine=${rightLens.fine} < live no-lens(${rightNoLens.fine}) - ${MAX_LENS_LOSS}`,
      ).toBeGreaterThanOrEqual(rightNoLens.fine - MAX_LENS_LOSS);
    },
    240_000,
  );
});
