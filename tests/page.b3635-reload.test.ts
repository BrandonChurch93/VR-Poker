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
// seat); rough 1.11 to 3.28 s (first frame 4.80 s after the seat).
//
// CORRECTION (Dec 8, 2026, 7:46 AM MT; its numbers set right 7:47 AM MT). This head said "the page's own script answered each ask from outside
// in 0.00 to 0.21 s, so the wait is not in the page's script". That was not shown by those asks: an ask from
// outside is answered while the page's own 100 ms stamps stand still (one gap of 69.09 s read 7:18 AM).
//
// THE SECONDS PLACED BY PART (MEASURED Dec 8, 2026, 7:18 to 7:46 AM MT, outside the repo, ?sw=0, the same
// machine: software drawing, no graphics card; one read each unless a range is given):
//   the fetches: the ask for the document reaches the server 0.02 to 0.07 s after the reload is asked and is
//     answered within 0.01 s of that, film and rough; no other ask before the commit.
//   the old page's own events: beforeunload at 0.01 to 0.02 s, pagehide and visibility hidden at 0.03 to
//     0.08 s, film and rough. The page's script does no work on them in the game.
//   the lost context: no webglcontextlost event comes during a reload. Lost by hand first (film, asked 2 s
//     after the seat): the event comes 62.21 s after the ask, and the reload asked after it commits in 0.06 s.
//   the worker: not read in this placing (every read here is ?sw=0); before the bar film read 60.85 to
//     76.14 s with the worker and with ?sw=0 alike.
//   the rest, film 58.56 to 63.03 s (three reads), rough 2.25 s: between the old page's pagehide and the
//     commit; the new document's first statement runs within 0.02 s of the commit. A seated page left
//     alone is given its pictures in threes, film 61.27 to 63.70 s apart, rough 3.51 to 3.90 s apart, its
//     own thread free between them (no gap over 1 s in its 100 ms stamps); in those seconds the browser's
//     drawing process uses 32 to 39 s of processor time in each 10 s and the page's process 0 to 2 s (film). A film
//     page reloaded 127.95 s after the seat, pictures given, waits 58.56 s all the same; a film page
//     reloaded before sitting commits in 0.23 s.
//   So the wait is the rest of one picture of the seated table being drawn by this machine's software
//   drawing; the reload is taken when that picture is done.
// ROUGH ON THIS MACHINE SITS AT THE BAR (MEASURED Dec 8, 2026, software drawing, the same built folder):
//   4.46 s at 8:53 AM (passes) and 5.17 s at 10:08 AM (RED against 5 s). No mend is made and the bar is
//   not moved; why the two reads differ is UNKNOWN.
// ON A GRAPHICS CARD (MEASURED Dec 8, 2026, 9:34 to 10:04 AM MT, outside the repo and NOT by this file run
// there: two jobs on one cloud machine, headless Chrome with --use-angle=vulkan, the same built folder,
// ?sw=0, 1280x720, this row's own steps; the page names its drawer "ANGLE (NVIDIA, Vulkan 1.4.357 (NVIDIA
// Tesla T4 (0x00001EB8)), NVIDIA)"):
//   film: the reload commits after 0.17, 0.22, 0.22 s (three reloads, median 0.22 s) and 0.17 s in the
//     first job; a seated film page is given 341 pictures in 12 s there (61 to 66 s a picture here).
//   rough: 0.11, 0.09, 0.18 s (three reloads, median 0.11 s). The first job's one rough reload read
//     5.34 s, over the bar; it did not come again in seven later rough reloads (0.08 to 0.18 s); its
//     cause is UNKNOWN.
//   Any other card, a headed browser, a headset: UNKNOWN (none was read).
//
// THE ROUGH CASE IS RED BY NAME HERE (B3881 (2), Dec 8, 2026, 11:17 AM MT). Its title used to carry no clause,
// and the head above gave rough 1.11 to 3.28 s before the bar. In this file on this machine (software
// drawing) it read 4.46 s (the file's read ended 8:56 AM), 5.17 s (ended 10:08 AM), and alone three times at 10:36 to 10:38 AM MT with
// the machine's load 0.93 to 0.99 before each: 4.60 s (passed), 5.05 s and 5.14 s (failed). The bar of 5 s
// is not moved and no time-out is lengthened; the title now says so.
//
// THIS FILE ITSELF ON THE CARD (B3976, B3997; MEASURED Dec 8, 2026, 12:33 to 12:38 PM MT). Until now the titles
// gave the card's reads as "outside this file" (the row's steps, written again in another language). Now
// they give this file's own runs, and each number in a title names its machine:
//   the builder's machine: the cloud machine these rows are built on, no graphics card, drawer "ANGLE
//     (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)". Film
//     64.56 to 66.66 s in this file (red every time); rough as said above.
//   a cloud machine with a Tesla T4 card: one job, this file run by vitest, unchanged, on a folder built
//     from this line merged with the upper line's 6189dcc7. tools/lib/browser.mjs was not changed either:
//     a launcher outside the repo, named by VRPOKER_BROWSER (tools/lib/paths.mjs), took
//     --use-angle=swiftshader and --enable-unsafe-swiftshader out of the flags and put the card's in.
//     2 passed (2) in all six runs:
//       --use-angle=vulkan --enable-gpu, the repo's browser build 1255, three runs: film 0.31, 0.40,
//         0.25 s; rough 0.10, 0.08, 0.14 s; drawer "ANGLE (NVIDIA, Vulkan 1.4.357 (NVIDIA Tesla T4
//         (0x00001EB8)), NVIDIA)"
//       the same flags, the headless shell of build 1255, one run: film 0.08 s; rough 0.03 s
//       the same flags, the headless shell of build 1148, one run: film 0.44 s; rough 0.37 s
//       --use-angle=gl-egl --enable-gpu, build 1255, one run: film 0.19 s; rough 0.09 s; drawer "ANGLE
//         (NVIDIA Corporation, Tesla T4/PCIe/SSE2, OpenGL ES 3.2)"
//   A run before those (12:00 PM MT) fell 2 failed (2) at "window.vrPoker.seated is not a function": the
//   launcher had also added --enable-features=Vulkan,DefaultANGLEVulkan,VulkanFromANGLE, with which that
//   browser gave no WebGL2 ("This browser cannot draw the game: WebGL2 is not available."). On that
//   failure the page leaves Sit down enabled, so this file's wait for Sit passes and seated() is not there.
//   Any other machine, any other card, a headed browser, a headset: UNKNOWN (none was read by me).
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

  it("film: the reload of a seated page is committed within 5 s (red by name on the builder's machine, software drawing: 64.56 to 66.66 s; on a cloud machine with a Tesla T4 card this file read 0.08 to 0.44 s in six runs; other cards UNKNOWN)", async () => {
    expect(await read("film")).toBeLessThanOrEqual(BAR_S);
  }, 600_000);

  it("rough: the reload of a seated page is committed within 5 s (red by name on the builder's machine, software drawing: 4.60, 5.05 and 5.14 s against 5 s in three reads alone; on a cloud machine with a Tesla T4 card this file read 0.03 to 0.37 s in six runs; other cards UNKNOWN)", async () => {
    expect(await read("rough")).toBeLessThanOrEqual(BAR_S);
  }, 600_000);
});
