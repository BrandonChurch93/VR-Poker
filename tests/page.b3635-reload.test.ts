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
//
// THE TITLES CARRY NO READ'S NUMBER FROM HERE (B4014 (1), Dec 8, 2026, 1:14 PM MT). CORRECTION: the film title
// said "64.56 to 66.66 s" and the block above "Film 64.56 to 66.66 s in this file (red every time)". This file
// had read 67.55 s before that (6:39 AM) and read 63.31 s after it (12:56 PM); a number in a title is out of
// date with the next read. The titles now give the class of each machine's reads only, and every read of this
// file is listed here with its tree and the time it ended (MT, Dec 8, 2026). No bar moves, no time-out is
// lengthened, no mark is added.
// EVERY READ OF THIS FILE ON THE BUILDER'S MACHINE (software drawing, no graphics card; MEASURED; "tree" is the
// commit the row file and the built folder are from; where the hash was not written down at the read it says so):
//   6:39 AM   film 67.55 s  rough 4.61 s   agent/page-brand, the row's first read; hash not written down
//   6:53 AM   film 65.40 s  rough 3.57 s   on the upper line (the read's file is named for it); hash not written down
//   6:57 AM   film 65.61 s  rough 4.56 s   agent/page-brand; hash not written down
//   8:56 AM   film 66.66 s  rough 4.46 s   agent/page-brand at or beside 1c8484f2; hash not written down
//   10:08 AM  film 64.56 s  rough 5.17 s   agent/page-brand, before b2ffd380; hash not written down
//   10:36 AM  rough alone 4.60 s; 10:37 AM rough alone 5.05 s; 10:38 AM rough alone 5.14 s   agent/page-brand;
//             hash not written down
//   11:19 AM  film 66.30 s  rough 4.71 s   agent/page-brand 34209cd1
//   11:27 AM  film 66.15 s  rough 4.82 s   34209cd1 merged with the upper line's c833bf2b (not pushed)
//   11:38 AM  rough 5.95 s, through a launcher that passes the flags on unchanged; the film number of that
//             read was not kept; the same tree, hash not written down
//   12:56 PM  film 63.31 s  rough 4.86 s   row file from 95a79816 merged with the upper line's 51255446 (not
//             pushed), built folder from the upper line's 0d14b368
//   1:14 PM   film 68.92 s  rough 5.17 s   row file and built folder from the upper line's dfd75a58
//   3:45 PM   film 62.94 s  rough 4.49 s   row file from e0043d8a, in the browser page group read whole (that
//             read ended 3:45:01 PM); built folder of 2:24:04 PM from agent/page-brand (only tests differ in the
//             commits after it)
//   4:56 PM   film 60.94 s  rough 4.79 s   row file from 45a9c125 with B4225's lines below already in the head
//             and these two lines not yet (comments only), the same built folder; the file alone, 1 failed |
//             1 passed (2), 169.39 s, ended 4:56:58 PM
//   5:39 PM   film 62.94 s  rough 4.45 s   row file as in the B4241 (1) commit over d19649db (the close moved
//             into the rough case's finally) with these two lines not yet in the head (comments only), the
//             same built folder; the file alone, 1 failed | 1 passed (2), 170.19 s, ended 5:39:28 PM
//   So film reads 60.94 to 68.92 s in twelve reads, over 60 s in every one; rough reads 3.57 to 5.95 s in
//   sixteen, on both sides of 5 s. (Before 3:45 PM this line said 63.31 to 68.92 s in nine and thirteen.)
// EVERY READ OF THIS FILE ON A CLOUD MACHINE WITH A TESLA T4 CARD (MEASURED; one job each; the launcher outside
// the repo as said above; drawer "ANGLE (NVIDIA, Vulkan 1.4.357 (NVIDIA Tesla T4 (0x00001EB8)), NVIDIA)" unless said):
//   12:00 PM  three runs, 2 failed (2) each: the launcher's own --enable-features line, no WebGL2, not drawn
//             by the card (said above). Folder from 34209cd1 merged with the upper line's 6189dcc7.
//   12:33 to 12:38 PM  six runs, 2 passed (2) each, the same folder: film 0.31, 0.40, 0.25, 0.08, 0.44,
//             0.19 s; rough 0.10, 0.08, 0.14, 0.03, 0.37, 0.09 s (by flag set above)
//   12:48 to 12:50 PM  three runs, 2 passed (2) each, row file and folder from the upper line's 0d14b368:
//             film 0.26, 0.29, 0.33 s; rough 0.05, 0.06, 0.06 s
//   1:06 to 1:08 PM    three runs, 2 passed (2) each, row file and folder from the upper line's dfd75a58:
//             film 0.28, 0.45, 0.35 s; rough 0.09, 0.07, 0.20 s
//   So, drawn by the card, film reads 0.08 to 0.45 s and rough 0.03 to 0.37 s in twelve runs of this file.
//   NOT this file: the row's steps outside it (above) read rough 5.34 s once on the card in the first job;
//   that one stays UNKNOWN by name and has not come again.
//   Any other machine, any other card, a headed browser, a headset: UNKNOWN.
//
// B4225 (2): THE FILM RELOAD PHASE BY PHASE ON SOFTWARE DRAWING. One read, MEASURED Dec 8, 2026, 4:46:00 to
// 4:52:21 PM MT, alone on the builder's machine (load 0.23 before), the folder built from agent/page-brand at
// 2:24:04 PM (only tests differ between that build and 45a9c125), Chrome for Testing at 1280x720,
// ?tier=film&seed=7&sw=0 behind a no-store server, seated 2 s, then reloaded. NOT this file: the row's steps
// in a script outside the repo that also times the page's own calls. Drawer "ANGLE (Google, Vulkan 1.3.0
// (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)". Seconds from the reload being asked:
//   before the new document is taken   0 to 64.17 s: the document's ask is at the server at 0.10 s and the
//             document is whole at 0.10 s; the commit is at 64.17 s; meanwhile the drawer process used 227.56 s
//             of processor and the page's process 3.33 s. No page file is asked for in this part.
//   fetch     64.35 to 80.75 s, 53 files, 125.57 MB; the script, shapes and pictures (32 files, 87.86 MB of
//             js, glb, webp) are in by 65.15 s; the six sound packs (26.40 MB) run on to 80.75 s
//   parse     pictures decoded 65.08 to 68.07 s (138 decodes); sound decoded 65.88 to 80.85 s (499 decodes);
//             10.68 s of script on the page thread between the commit and Sit offered
//   upload    pictures 65.28 to 79.73 s (499 calls, 1.16 s on the page thread); shapes 69.20 to 79.73 s
//             (1,177 calls, 0.02 s); 99 programs made 69.31 to 79.73 s, the page waiting 8.83 s in all on the
//             drawer for their results (longest single wait 1.29 s)
//   first frame   the page's first frame tick 64.35 s; its first draw call 69.41 s (5.24 s after the commit);
//             Sit offered 80.82 s (16.65 s after the commit). When the first picture reached the screen:
//             UNKNOWN (the page thread cannot see it; no picture was taken).
//   So the bar of this file (ask to commit) is on the first part only; fetch, parse, upload and first frame
//   together are the 16.65 s after it. The first load of the same run offered Sit at 35.71 s; an earlier run
//   on an older folder read 20.07 s; that difference is not looked into.
// WHOSE BAR THE 5 s IS. It was written on the builder's machine before any mend (above). A search for
// "reload" in kit/ and config/ at 45a9c125 finds no budget for it (two unrelated lines in kit/PROGRESS.md), so
// it is taken from no headset budget and from no reading on a headset; and software drawing does not meet it
// on film in any read above. A headset: UNKNOWN. The bar does not move.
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

  // B4241 (1), a TEST change, the same as tests/page.contextlost's (fc4f7f78) and tests/page.soundlist's
  // (d3731cbf): the browser and the server are closed inside the last case's own body and its own limit when the
  // file is read whole; this hook then has nothing left to close. No limit is changed. Why: files of this shape
  // fell on "Hook timed out in 10000ms" in whole reads of the page group (Dec 8, 2026, the third reader's,
  // STATED by the lead); this file has not been seen to fall that way. A read that leaves the last case out
  // still closes here, under the hook's own limit.
  let closed = false;
  const closeAll = async () => {
    if (closed) return;
    closed = true;
    await browser?.close();
    if (server) await new Promise<void>((r) => server.close(() => r()));
  };
  afterAll(async () => {
    await closeAll();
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

  it("film: the reload of a seated page is committed within 5 s (red by name on the builder's machine under software drawing, over 60 s in every read; passes on a Tesla T4 card in every read drawn by the card; other cards UNKNOWN; the reads are in the head)", async () => {
    expect(await read("film")).toBeLessThanOrEqual(BAR_S);
  }, 600_000);

  // B4478 (2), a TEST row of its own (Dec 8, 2026). The two rows around it ask the page for its drawer's name
  // between the seat and the reload (the line "const machine" above, which stays where it is); on film under
  // software drawing that one ask waits until the frame in work is drawn. This row asks nothing of the drawer
  // between the press and the reload, so on software drawing the reload is asked with a frame in work, and it
  // reads the old page's own part of the leave: how long after the reload is asked the page's beforeunload and
  // pagehide have ended. It does not read the commit; the two rows around it do.
  // THE BAR, written before this row was read in this file: each of the two has ended within 0.25 s of the ask,
  // on film and on rough (B4478 (2), the lead's). What was read before the bar, outside the repo, the builder's
  // machine, software drawing, film only, the folder built from the upper line's bacbade6 (MEASURED Dec 8, 2026,
  // 7:47 to 7:50 PM MT, one read each): seated, asked 2.08 s after the press, beforeunload 0.01 s and pagehide
  // 0.03 s after the ask (commit 65.36 s); not seated, asked 2.15 s after Sit was offered, 0.01 s and 0.03 s
  // (commit 64.75 s). Rough: not read before the bar.
  // HOW: a first listener (capturing) and a last listener (added once Sit is offered, after the page's own) on
  // window for each event write the clock to sessionStorage under "b4478.leave"; the new document is asked for
  // it after the commit. "Ended" is the last listener's time. The clocks are this machine's on both sides.
  // The page is also asked how many frames it was given before the press and between the press and the
  // reload; both are printed, not judged (a count before the press shows the counter counts; 0 after it means
  // no frame callback was begun between the press and the reload).
  const LEAVE_BAR_S = 0.25;
  const leave = async (tier: string) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    try {
      await context.addInitScript(() => {
        const w = window as unknown as { __b4478?: { frames: number; last(): void } };
        const note = (k: string) => {
          try {
            const o = JSON.parse(sessionStorage.getItem("b4478.leave") || "{}") as Record<string, number>;
            if (!(k in o)) o[k] = Date.now();
            sessionStorage.setItem("b4478.leave", JSON.stringify(o));
          } catch {
            // no storage: the row then finds no times and fails on that
          }
        };
        const state = {
          frames: 0,
          last: () => {
            for (const ev of ["beforeunload", "pagehide"]) window.addEventListener(ev, () => note(`${ev}.last`));
          },
        };
        w.__b4478 = state;
        for (const ev of ["beforeunload", "pagehide"]) window.addEventListener(ev, () => note(`${ev}.first`), true);
        const raf = window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame = (cb: FrameRequestCallback) =>
          raf((t) => {
            state.frames++;
            cb(t);
          });
      });
      const page = await context.newPage();
      await page.goto(`${baseUrl}/?tier=${tier}&seed=7&sw=0`, { waitUntil: "commit", timeout: 120_000 });
      await page.waitForFunction(
        () => {
          const b = document.querySelector<HTMLButtonElement>("#sit");
          return !!b && !b.disabled && b.getAttribute("aria-busy") !== "true";
        },
        null,
        { timeout: 180_000, polling: 100 },
      );
      const framesAtPress = await page.evaluate(() => {
        const s = (window as unknown as { __b4478: { frames: number; last(): void } }).__b4478;
        s.last();
        sessionStorage.removeItem("b4478.leave");
        document.querySelector<HTMLButtonElement>("#sit")!.click();
        return s.frames;
      });
      await page.waitForFunction(() => (window as unknown as { vrPoker: { seated(): boolean } }).vrPoker.seated(), null, { timeout: 60_000 });
      await new Promise((r) => setTimeout(r, SEATED_FOR_MS));
      // No ask of the drawer here. This ask is answered by the page's script alone.
      const framesSince = (await page.evaluate(() => (window as unknown as { __b4478: { frames: number } }).__b4478.frames)) - framesAtPress;
      const t1 = Date.now();
      await page.reload({ waitUntil: "commit", timeout: 300_000 });
      const commit = (Date.now() - t1) / 1000;
      await page.waitForFunction(() => !!(window as unknown as { __b4478?: unknown }).__b4478, null, { timeout: 60_000 });
      const times = JSON.parse(await page.evaluate(() => sessionStorage.getItem("b4478.leave") || "{}")) as Record<string, number>;
      const after = (k: string) => (typeof times[k] === "number" ? (times[k] - t1) / 1000 : Number.NaN);
      const out = { beforeunload: after("beforeunload.last"), pagehide: after("pagehide.last"), beforeunloadFirst: after("beforeunload.first"), pagehideFirst: after("pagehide.first"), commit, framesSince };
      console.info(
        `B4478 (2) ${tier}: frames given before the press ${framesAtPress}, between the press and the reload ${framesSince}; after the reload was asked: beforeunload began ${out.beforeunloadFirst.toFixed(3)} s, ended ${out.beforeunload.toFixed(3)} s; pagehide began ${out.pagehideFirst.toFixed(3)} s, ended ${out.pagehide.toFixed(3)} s (bar ${LEAVE_BAR_S} s each); committed after ${commit.toFixed(2)} s (not judged here)`,
      );
      return out;
    } finally {
      await context.close();
    }
  };

  it("film and rough, no ask of the drawer between the press and the reload: the old page's own beforeunload and pagehide have each ended within 0.25 s of the reload being asked (B4478 (2); the commit is not judged here; the reads are in the head)", async () => {
    const film = await leave("film");
    const rough = await leave("rough");
    expect.soft(film.beforeunload, "film: beforeunload ended, s after the ask").toBeLessThanOrEqual(LEAVE_BAR_S);
    expect.soft(film.pagehide, "film: pagehide ended, s after the ask").toBeLessThanOrEqual(LEAVE_BAR_S);
    expect.soft(rough.beforeunload, "rough: beforeunload ended, s after the ask").toBeLessThanOrEqual(LEAVE_BAR_S);
    expect.soft(rough.pagehide, "rough: pagehide ended, s after the ask").toBeLessThanOrEqual(LEAVE_BAR_S);
  }, 900_000);

  it("rough: the reload of a seated page is committed within 5 s (at the bar on the builder's machine under software drawing, reads on both sides of 5 s; passes on a Tesla T4 card in every read drawn by the card; other cards UNKNOWN; the reads are in the head)", async () => {
    try {
      expect(await read("rough")).toBeLessThanOrEqual(BAR_S);
    } finally {
      // The last case: the close is inside this body and this case's limit (B4241 (1)); the
      // seconds read are taken before it.
      await closeAll();
    }
  }, 600_000);
});
