// B3579 (4), B3635 (4): a seated page asked to load again (reload). No worker in it: the page is opened
// with ?sw=0, behind the live host's header (Cache-Control: no-store).
//
// THE BAR. Written Dec 8, 2026, 6:37 AM MT, before any mend; it does not move afterwards.
//   On each tier named below, a page that has been seated for 2 s is reloaded: the browser takes the new
//   document (the navigation is committed) within 5 s of the reload being asked for. The seconds are printed.
//
// What was read before the bar, one machine, software drawing, no graphics card (MEASURED Dec 8, 2026,
// 5:56 to 6:24 AM MT, outside the repo): film 60.85 to 76.14 s to the commit, with the worker and with
// ?sw=0 alike, and again after the seated page's first frames were drawn (first frame 68.73 s after the
// seat); rough 1.11 to 3.28 s (first frame 4.80 s after the seat). During the film wait the page's own
// script answered each ask from outside in 0.00 to 0.21 s, so the wait is not in the page's script; it is
// about as long as the seated page takes to finish one drawn picture. Which process holds it: UNKNOWN.
// Whether a machine with a graphics card shows it: UNKNOWN (none was read).
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { extname, normalize, resolve } from "node:path";
import { execSync } from "node:child_process";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
// @ts-expect-error plain .mjs helper, no types
import { launch } from "../tools/lib/browser.mjs";

const BAR_S = 5;
const SEATED_FOR_MS = 2000;
const distDir = resolve(process.cwd(), "dist");
const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".glb": "model/gltf-binary",
  ".ogg": "audio/ogg",
  ".bin": "application/octet-stream",
};

describe("B3635 (4): a seated page reloaded takes the new document within 5 s (no worker, Cache-Control: no-store)", () => {
  let server: Server;
  let browser: Browser;
  let baseUrl = "";

  beforeAll(async () => {
    if (!existsSync(resolve(distDir, "packs/manifest.json"))) execSync("npm run build", { stdio: "inherit", cwd: process.cwd() });
    server = createServer((req, res) => {
      const p = decodeURIComponent((req.url || "/").split("?")[0]);
      const file = resolve(distDir, `.${normalize(p.endsWith("/") ? `${p}index.html` : p)}`);
      if (!file.startsWith(distDir) || !existsSync(file) || !statSync(file).isFile()) {
        res.writeHead(404, { "cache-control": "no-store" });
        res.end("not found");
        return;
      }
      const body = readFileSync(file);
      res.writeHead(200, { "content-type": MIME[extname(file).toLowerCase()] || "application/octet-stream", "content-length": body.length, "cache-control": "no-store" });
      res.end(body);
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", () => r()));
    baseUrl = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
    const launched = await launch({ width: 1280, height: 720, frameLimit: true });
    browser = launched.browser;
    await launched.page.close();
  }, 240_000);

  afterAll(async () => {
    await browser?.close();
    if (server) await new Promise<void>((r) => server.close(() => r()));
  });

  const read = async (tier: string) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    try {
      const page = await context.newPage();
      const t0 = Date.now();
      await page.goto(`${baseUrl}/?tier=${tier}&seed=7&sw=0`, { waitUntil: "commit", timeout: 120_000 });
      await page.waitForFunction(
        () => {
          const b = document.querySelector<HTMLButtonElement>("#sit");
          return !!b && !b.disabled && b.getAttribute("aria-busy") !== "true";
        },
        null,
        { timeout: 180_000, polling: 100 },
      );
      const sitOffered = (Date.now() - t0) / 1000;
      await page.evaluate(() => document.querySelector<HTMLButtonElement>("#sit")!.click());
      await page.waitForFunction(() => (window as unknown as { vrPoker: { seated(): boolean } }).vrPoker.seated(), null, { timeout: 60_000 });
      await new Promise((r) => setTimeout(r, SEATED_FOR_MS));
      // The machine, in the page's own words (the graphics driver's name: "SwiftShader" is software drawing, no graphics card).
      const machine = await page.evaluate(() => String((window as unknown as { vrPoker: { info(): { renderer?: unknown } } }).vrPoker.info().renderer ?? "unknown"));
      const t1 = Date.now();
      await page.reload({ waitUntil: "commit", timeout: 300_000 });
      const commit = (Date.now() - t1) / 1000;
      console.info(`B3635 (4) ${tier}: Sit offered ${sitOffered.toFixed(2)} s after the address; reload of the seated page committed after ${commit.toFixed(2)} s (bar ${BAR_S} s); drawn by: ${machine}`);
      return commit;
    } finally {
      await context.close();
    }
  };

  it("film: the reload of a seated page is committed within 5 s", async () => {
    expect(await read("film")).toBeLessThanOrEqual(BAR_S);
  }, 600_000);

  it("rough: the reload of a seated page is committed within 5 s", async () => {
    expect(await read("rough")).toBeLessThanOrEqual(BAR_S);
  }, 600_000);
});
