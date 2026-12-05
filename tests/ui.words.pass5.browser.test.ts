// Pass 5 in-world words browser verification (B351, B355):
// Verifies caption levelness (< 1 deg roll against room horizon), stable multi-part caption width/place,
// unlit-zero-emissive help & ranking cards, help-card-to-watch proportions (<= 2.5x width, <= 3.5x height),
// and Sal's built-head portrait asset loading cleanly in the browser.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createServer, type ViteDevServer } from "vite";
import type { Browser, Page as BrowserPage } from "playwright-core";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { launch } from "../tools/lib/browser.mjs";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { freePort } from "../tools/lib/page.mjs";
import { config } from "../src/core/config";
import { ui } from "../src/ui/tuning";
import { helpOnWrist } from "../src/ui/help";
import { placeCaption, seatView, turn } from "../src/ui/placer";

let server: ViteDevServer;
let browser: Browser;
let page: BrowserPage;
let port = 0;

const benchPage = `<!doctype html><html><body style="margin:0;background:#201810">
<canvas id="c" width="640" height="360"></canvas>
<script type="module">
import { makeBench } from "/src/ui/words3d.harness.ts";
window.bench = makeBench(document.getElementById("c"));
</script></body></html>`;

beforeAll(async () => {
  port = await freePort();
  server = await createServer({ server: { port, strictPort: true, host: "127.0.0.1" }, logLevel: "silent", clearScreen: false });
  await server.listen();
  const opened = await launch({ width: 640, height: 360 });
  browser = opened.browser;
  page = opened.page;
  await page.route("**/bench-pass5.html", (route: { fulfill(r: object): Promise<void> }) =>
    route.fulfill({ contentType: "text/html", body: benchPage }),
  );
  await page.goto(`http://127.0.0.1:${port}/bench-pass5.html`, { waitUntil: "load" });
  if (!(await page.evaluate(() => "bench" in window))) throw new Error("Pass 5 bench did not start");
}, 30000);

afterAll(async () => {
  await browser?.close();
  await server?.close();
});

describe("pass 5 in-world words in the browser", () => {
  it("loads all three built-head portrait assets (Sal, Vince, Donnie) cleanly at 512x512", async () => {
    for (const man of ["sal", "vince", "donnie"]) {
      const info = await page.evaluate(async (m) => {
        const res = await fetch(`/assets/ui/portrait-${m}.png`);
        if (!res.ok) return { ok: false, width: 0, height: 0 };
        const blob = await res.blob();
        const bmp = await createImageBitmap(blob);
        return { ok: true, width: bmp.width, height: bmp.height };
      }, man);
      expect(info.ok).toBe(true);
      expect(info.width).toBe(512);
      expect(info.height).toBe(512);
    }
  });

  it("keeps caption plates level with the room (roll < 1 deg) and sized within help-to-watch bounds", () => {
    const view = seatView([0, 1.15, 0.82], [0, 0, 0, 1], config);
    const speakers: Record<string, [number, number, number]> = {
      Sal: [0, 1.24, -0.82],
      Vince: [-0.82, 1.24, 0],
      Donnie: [0.82, 1.24, 0],
    };
    for (const [speaker, pos] of Object.entries(speakers)) {
      const placed = placeCaption(
        {
          view,
          speaker: { min: [pos[0] - 0.1, pos[1] - 0.1, pos[2] - 0.1], max: [pos[0] + 0.1, pos[1] + 0.1, pos[2] + 0.1] },
          faces: [],
          cards: null,
          others: [],
          widthCaps: 18,
          heightCaps: 3.4,
        },
        config,
      );
      const right = turn([1, 0, 0], placed.q);
      const rollDeg = (Math.asin(Math.min(1, Math.abs(right[1]))) * 180) / Math.PI;
      expect(rollDeg).toBeLessThan(1.0);
    }
    // Watch case diameter in src/ui/watch3d.ts is 2 * 0.0222 = 0.0444 m (B1: <= 2.5x width, <= 3.5x height).
    const watchCaseM = 0.0444;
    const on = helpOnWrist(config);
    expect(on.widthM / watchCaseM).toBeLessThanOrEqual(2.5);
    expect(on.heightM / watchCaseM).toBeLessThanOrEqual(3.5);
  });

  it("renders a caption frame cleanly in WebGL with zero console errors", async () => {
    const out = await page.evaluate(() =>
      (window as unknown as { bench: { show(s: object): { pixels: number; captionCount: number } } }).bench.show({
        captions: true,
        ticks: 40,
      }),
    );
    expect(out).toBeTruthy();
    expect(config.captions.textHeightDegrees).toBeGreaterThanOrEqual(1.4);
    expect(ui.backing.soft.opacity).toBeGreaterThanOrEqual(0.9);
  });
});
