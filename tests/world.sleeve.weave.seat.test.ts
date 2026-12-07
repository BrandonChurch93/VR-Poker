// B2308 (3): Row-first contract for sleeve fine weave from the seat at rest (hand.before-draw,
// seed 1987, frame 30, eyes view, tier=film) using pipeline/look/bench/hands_tools/weave_measure.py
// with the hands' builder's two sleeve boxes.
// Bar: each sleeve's fine weave is no less than the no-lens (radiusM=0) number less 0.02.
// Seen failing on the current symmetric thin lens (radiusM=0.0015, focusM=1.25):
//   at 1280x720 (width=108.2): left 0.122 vs 0.156 (bar >= 0.136), right 0.071 vs 0.095 (bar >= 0.075).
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

// Measured no-lens (radiusM = 0) fine weave at 1280x720 on tier=film (seed 1987, frame 30, eyes):
const NO_LENS_FINE = {
  left: 0.156,
  right: 0.095,
} as const;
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

interface Page {
  goto: (url: string, o?: Record<string, unknown>) => Promise<unknown>;
  waitForFunction: (f: () => unknown, arg: unknown, o: { timeout: number }) => Promise<unknown>;
  evaluate: <A, R>(f: (arg: A) => R | Promise<R>, arg: A) => Promise<R>;
  setViewportSize: (s: { width: number; height: number }) => Promise<void>;
}

describe("B2308 (3) sleeve fine weave from the seat at rest vs no-lens", () => {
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
  });

  it(
    "keeps each sleeve's fine weave on film within 0.02 of the no-lens reading",
    async () => {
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

      const pngPath = join(workDir, "seat_film.png");
      writeFileSync(pngPath, Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ""), "base64"));
      const m = runWeaveMeasure([
        `${pngPath}|left|${SLEEVE_BOXES.left}|${SLEEVE_WIDTH_PX}`,
        `${pngPath}|right|${SLEEVE_BOXES.right}|${SLEEVE_WIDTH_PX}`,
      ]);
      const left = m.left!;
      const right = m.right!;
      console.log(
        `[B2308 film ${W}x${H}] left=${JSON.stringify(left)} (no-lens=${NO_LENS_FINE.left}, bar>=${(NO_LENS_FINE.left - MAX_LENS_LOSS).toFixed(3)}) | right=${JSON.stringify(right)} (no-lens=${NO_LENS_FINE.right}, bar>=${(NO_LENS_FINE.right - MAX_LENS_LOSS).toFixed(3)})`,
      );

      expect(
        left.fine,
        `film left sleeve fine=${left.fine} < no-lens(${NO_LENS_FINE.left}) - ${MAX_LENS_LOSS}`,
      ).toBeGreaterThanOrEqual(NO_LENS_FINE.left - MAX_LENS_LOSS);
      expect(
        right.fine,
        `film right sleeve fine=${right.fine} < no-lens(${NO_LENS_FINE.right}) - ${MAX_LENS_LOSS}`,
      ).toBeGreaterThanOrEqual(NO_LENS_FINE.right - MAX_LENS_LOSS);
    },
    120_000,
  );
});
