// B4045: the page's own parts on the reload of a seated page, pinned beside tests/page.b3635-reload.test.ts.
//
// WHY THIS FILE. The row beside it (bar 5 s from the reload's ask to the commit) is red by name under software
// drawing: film over 60 s in every read, rough on both sides of 5 s. A print of the reload by parts (below)
// places those seconds in the browser's drawing process, not in the page. That row stays red by name and its
// bar does not move. This file holds what the page itself owes on a reload, so that a part of the page's own
// going over its share is seen on any machine, with or without a graphics card.
//
// THE BARS. Written Dec 8, 2026, in a mail to the lead sent between 2:19:54 and 2:23:10 PM MT (the mail gives
// itself 2:24 PM, a time written without a read of the clock), before this file existed or was read; they
// do not move afterwards. Film and rough, the neighbour's own steps (?tier=..&seed=7, Cache-Control: no-store,
// 1280x720, Sit, seated for 2 s, reload). Bars 1 to 5 with ?sw=0 (no worker), bar 6 with the worker in charge:
//   1. The reload's ask for the document reaches the server within 1 s, and nothing else is asked of the
//      server before the commit.
//   2. The reloaded page asks the server for no more requests and no more bytes than the first load did, none
//      failed. (Both counted from the address or the reload's ask to Sit being offered.)
//   3. No second decode: the reloaded page's picture decodes are no more than the first load's; in the 2 s
//      seated the page asks the server for nothing and decodes no picture.
//   4. The reloaded page makes no more programs (linked shader pairs) than the first load did.
//   5. An ask of the seated page from outside, made as the reload is about to be asked, is answered within 1 s.
//   6. With the worker in charge: the reload of the seated page takes at least 90% of the first load's bytes
//      from the worker's cache (the warm bar of tests/page.b2821.test.ts), none failed.
//      By the lead's B4073 (Dec 8, 2:35 PM MT) bar 6 is in the list on rough only; film with the worker was
//      read once (THE READS, below), printed and not barred.
//      SECOND PART, added Dec 8 by the lead's B4084 after the made-red read "e" below (2:44 PM MT) showed that
//      the 90% alone does not see one kept file asked again: the reloaded page asks the server for no file
//      the worker keeps (only the names the worker's own rule asks the network for first, and sw.js).
// How each is read: the server in this file keeps every ask with its time and bytes; the browser's own order
// of events says which asks came before the commit; a few lines put into each document before its script
// count the page's picture decodes (createImageBitmap, HTMLImageElement.decode) and programs (linkProgram).
// Nothing in src is changed and there is no new switch.
//
// THE PRINT THE BARS COME FROM (MEASURED Dec 8, 2026, 2:08 to 2:20 PM MT, a script outside the repo, the same
// steps with ?sw=0, the folder built from the upper line's dfd75a58; "page" and "drawer" are the processor
// seconds of the page's process and of the browser's drawing process).
//   Software drawing, the builder's machine, ONE run a tier ("ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device
//   (Subzero) (0x0000C0DE)), SwiftShader driver)"):
//     film: first byte 0.03 s; Sit offered 20.07 s (page 12.13 s, drawer 22.67 s): 54 asks, 126.37 MB, 138
//       picture decodes, 499 picture uploads (3.03 s inside the calls), 101 programs with the page's thread
//       waiting 9.19 s on the drawer's answers, 4,641 drawing calls (one whole picture of 16 samples).
//       In the 2 s seated: sound decodes only (516), no drawing call, no ask at the server, no frame given;
//       an ask of the page answered in 0.01 s. The reload: the document's ask at the server after 0.04 s,
//       first byte 0.04 s, commit after 66.86 s (page 6.77 s, drawer 239.83 s). The reloaded page: Sit
//       offered 17.77 s after the commit with the same 54 asks, 126.37 MB, 138 decodes, 499 uploads, 101
//       programs (waiting 8.93 s). Sit to the first frame with the seat taken 72.65 s; the first seated
//       picture's calls at 72.94 s (82 picture uploads, 4,620 drawing calls, no fetch, no picture decode, no
//       program); over 140 s after Sit page 13.31 s, drawer 485.24 s.
//     rough: first byte 0.03 s; Sit offered 9.66 s (page 6.29 s, drawer 15.22 s): 54 asks, 73.89 MB, 130
//       picture decodes, 368 uploads, 58 programs (waiting 5.39 s), 80 drawing calls. The reload: commit
//       after 5.69 s (page 0.80 s, drawer 16.11 s). The reloaded page: Sit offered 10.32 s after the commit,
//       the same counts. Sit to the first frame with the seat taken 6.73 s.
//   A Tesla T4 card, a cloud machine, two runs a tier, one job ("ANGLE (NVIDIA, Vulkan 1.4.357 (NVIDIA Tesla T4
//   (0x00001EB8)), NVIDIA)"; a launcher outside the repo named by VRPOKER_BROWSER put the card's flags in):
//     film: first byte 0.01 s; Sit offered 23.12 and 9.75 s; the reload's commit after 0.31 and 0.24 s (page
//       0.39 and 0.25 s, drawer 0.29 and 0.22 s); the reloaded page's Sit 8.00 and 7.88 s after the commit,
//       the same counts as on software, the programs' wait 0.60 s (13.58 and 1.67 s on the first load); Sit
//       to the first frame with the seat taken 0.00 and 0.01 s, the first seated picture's calls at 0.24 and
//       0.28 s.
//     rough: Sit offered 13.39 and 5.35 s; the reload's commit after 0.07 and 0.09 s; the reloaded page's Sit
//       3.97 and 3.95 s after the commit; Sit to the first frame 0.01 and 0.00 s.
//   The sound decodes at Sit, left out by the script, rough, software, three reloads each way: with them
//   6.15, 5.86, 5.28 s; without 5.94, 5.26, 5.69 s. No difference seen. (That script's own counting is in the
//   page; its rough seconds run higher than the neighbour's 4.46 to 5.22 s.)
//   So: before Sit is offered the page has handed one whole picture to the drawer; under software drawing the
//   drawer is still drawing it when the reload is asked, and the commit comes when it is done. The page's own
//   parts are the same on the first load and on the reload, and none is in the wait.
//   NOT TIMED: the drawer's own split of its seconds (compile, upload, first draw); from inside the page only
//   the page's calls and the drawer's processor seconds are seen. Any other card, a headed browser, a
//   headset: UNKNOWN.
//
// THE READS OF THIS FILE (every read, with its tree and time).
//   Dec 8, 2026, ended 2:33:10 PM MT, the builder's machine, software drawing (the name above), this file as
//   first written over agent/page-brand c4a4e053, the folder built from that same tree (3,879 files,
//   281,435,564 B): 4 passed (4), 543.44 s.
//     film, no worker: first load 54 asks, 125.58 MB, 138 picture decodes, 99 programs; seated 2 s 0 asks, 0
//       picture decodes, the page answered in 0.00 s; the document asked for after 0.04 s, 0 other asks
//       before the commit; reloaded page 54 asks, 125.58 MB, 138 decodes, 99 programs. (Commit 62.15 s.)
//     rough, no worker: first load 54 asks, 73.08 MB, 130 decodes, 58 programs; seated 0 asks, 0 decodes,
//       answered in 0.04 s; the document after 0.01 s, 0 other asks; reloaded page 54 asks, 73.08 MB, 130
//       decodes, 58 programs. (Commit 4.71 s.)
//     film, the worker: first load 55 asks, 125.58 MB; reloaded page 4 asks, 1.56 MB at the server, 98.76%
//       of the first load's bytes not asked of the server again; 138 decodes, 99 programs each. (63.41 s.)
//     rough, the worker: first load 55 asks, 73.09 MB; reloaded page 4 asks, 1.56 MB, 97.86%; 130 decodes,
//       58 programs each. (Commit 3.98 s.)
//   Bar 6 is read as the bytes the server was not asked for again; the server sends Cache-Control: no-store,
//   so the browser's own cache holds none of them. On a card: this file has not been read.
//   Dec 8, 2026, ended 2:59:59 PM MT, the same machine and drawing, this file with bar 6's second part and
//   without the film worker case (its code lines as committed; this head written after), the same folder:
//   3 passed (3), 311.29 s.
//     film, no worker: 54 asks, 125.58 MB, 138 decodes, 99 programs, first load and reloaded page alike;
//       seated 0 asks, 0 decodes, answered in 0.01 s; the document after 0.02 s, 0 other asks. (62.95 s.)
//     rough, no worker: 54 asks, 73.08 MB, 130 decodes, 58 programs, alike; seated 0 asks, 0 decodes,
//       answered in 0.01 s; the document after 0.02 s, 0 other asks. (Commit 4.86 s.)
//     rough, the worker: first load 55 asks, 73.09 MB; the reloaded page's asks at the server: / (5,969 B),
//       /lobby-still.png (1,629,353 B), /lobby-still.json (248 B), /packs/manifest.json (996 B); 97.86%.
//       (Commit 4.50 s.)
//
// THE MADE-RED READS (B4084 (2); Dec 8, 2026, 2:41 to 2:52 PM MT, the builder's machine, software drawing).
// One throwaway change a read, made in a copy of the built folder only (a few lines put at the top of its
// index.html, or one line in its sw.js), never in the repo; rough alone; each read once, but for d and e.
//   a. The page asks the server for a file 0.5 s after the seat is taken: RED by bar 3 (in the 2 s seated the
//      page asks the server for nothing: ['/packs/manifest.json']).
//   b. The reloaded page decodes one picture more: RED by bar 3 (131 against 130).
//   c. The reloaded page makes one program more: RED by bar 4 (59 against 58).
//   d. The page asks the server for a file as it is left: RED by bar 1 (nothing else is asked before the
//      commit: ['ask /packs/manifest.json']). d's first read ended after 4.8 s on the first load with "Target
//      page, context or browser has been closed", before any bar; cause UNKNOWN; this is its second read.
//   e. The worker lets the page's script (3,963,861 B) through to the server. With bar 6 as first written:
//      NOT RED (5 asks, 5.34 MB, 92.69%, passed). Bar 6 was mended with its second part; read again on the
//      same throwaway: RED by bar 6's second part (/assets/index-Db5AyPM-.js (3963861 B)).
//   f. The seated page's thread is busy for 4 s: RED by bar 5 (answered in 3.43 s).
//   g. The page holds its leaving for 1.5 s: RED by bar 1 (the document asked for after 1.67 s).
//   h. The reloaded page asks for one file more: RED by bar 2 (55 requests against 54).
//   i. The seated page decodes a picture: RED by bar 3 (1 against 0).
//   j. The worker lets every pack file through to the server: RED by bar 6 (57.56% against 90).
//   NEVER SEEN RED: bar 2's bytes alone (h went red on its requests first); "none failed" in bars 2 and 6.
//   One more read was made by the builder's mistake with the worker's case on d's folder (passed); it reads
//   no cause of bar 6 and is counted nowhere.
//
// TWO THINGS SEEN ON THE WAY (MEASURED Dec 8, 2026).
//   Film makes 99 programs on agent/page-brand's tree and 101 on a folder built from the upper line's
//   dfd75a58, both by this file's own count (film alone on that folder, ended 2:54:46 PM MT: 101 programs,
//   126.38 MB, first load and reloaded page alike). So the two more are that tree's, not the counting's.
//   WHAT THEY ARE (B4130, B4183 (1); MEASURED 3:47 to 3:49 PM MT by a script outside the repo that reads each
//   program's name and switches as the page links it, film, both folders): two shadow-depth programs
//   (MeshDepthMaterial) with 69 morph targets and morph normals, Sal's film head's. The file read directly:
//   public/assets/men/sal-head.film.glb on dfd75a58 has the mesh "head" (material clay_head) with 69 targets,
//   all 69 with normals (5,344,788 B); on agent/page-brand's tree 68 targets, none with normals
//   (5,268,096 B). So the cause is that one asset of the men's and mouth's head commits on the upper line
//   (latest 127892bc), not a source file. Three more programs differ in their text between the two trees
//   without changing the count (clay_head twice, clay_eye.001). Which commit first made the head 69: not
//   traced. This row compares a reload with its own first load, so the difference fails no bar.
//   That read of film alone ended with the file failed though its case passed: the hook that closes the
//   browser has the runner's own 10 s, and after a film case under software drawing the close ran over
//   ("Hook timed out in 10000ms"). In the list's order the last case is rough and the hook has passed in
//   both whole reads of this file. By the lead's B4130 no limit is lengthened; instead each case now opens its
//   own browser and closes it inside its own body and its own limit, and the file's closing hook closes only
//   the server. Read after that change (Dec 8, 2026, the builder's machine, software drawing, the same
//   folder): film alone, ended 3:53:16 PM MT: 1 passed, the file passed, 195.73 s (99 programs, commit
//   61.97 s); the file whole, ended 3:57:50 PM MT: 3 passed (3), 272.53 s (film 54 asks, 125.58 MB, 138
//   decodes, 99 programs both loads, commit 61.96 s; rough 54 asks, 73.08 MB, 130 decodes, 58 programs both
//   loads, commit 4.54 s; rough with the worker: the same four asks at the server, 97.86%, commit 5.03 s).
//   The film case's own time went from 167.78 s to 195.78 s: the close is inside it now.
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { extname, normalize, resolve } from "node:path";
import { distForThisTree, distOfTree } from "../tools/lib/diststamp.mjs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
// @ts-expect-error plain .mjs helper, no types
import { launch } from "../tools/lib/browser.mjs";

const SEATED_FOR_MS = 2000;
const DOCUMENT_ASK_BAR_S = 1;
const PAGE_ANSWER_BAR_S = 1;
const FROM_CACHE_BAR_PCT = 90;
// Bar 6, second part: the names the reloaded page may ask the server for with the worker in charge. They are the
// worker's own rule in sw.js (isNetworkFirst: asked of the network first, the kept copy only when that fails)
// and the worker's own file. Any other name on the reload is a file the worker keeps, asked for again.
const WORKER_ASKS_FIRST = (p: string) =>
  p.endsWith("/") || p.endsWith("/index.html") || p.endsWith("/packs/manifest.json") || p.endsWith("/lobby-still.json") || p.endsWith("/lobby-still.png") || p.endsWith("/sw.js");
// Not read by this file: the standing row's quantity (the reload's ask to the commit) as read outside it, for
// the reader of a run's print. See THE PRINT above.
const CONTEXT =
  "B4045 context, NOT read by this run (Dec 8, 2026, a script outside the repo, ?sw=0): the reload's ask to the commit read on a Tesla T4 card " +
  "(a cloud machine, two runs a tier): film 0.31 and 0.24 s, rough 0.07 and 0.09 s; under software drawing (SwiftShader, one run a tier): film 66.86 s, rough 5.69 s.";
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

type Hit = { at: number; path: string; status: number; bytes: number };
type Counts = { decodes: number; programs: number };
type PageWindow = {
  __b4045?: Counts;
  vrPoker: { seated(): boolean; info(): { renderer?: unknown } };
};

/** Put into every document before its own script: counts the page's picture decodes and the programs it makes. */
const countInPage = () => {
  const c = { decodes: 0, programs: 0 };
  (window as unknown as { __b4045: typeof c }).__b4045 = c;
  const bitmap = window.createImageBitmap;
  if (typeof bitmap === "function") {
    window.createImageBitmap = function (this: unknown, ...a: unknown[]) {
      c.decodes++;
      return (bitmap as (...x: unknown[]) => Promise<ImageBitmap>).apply(this, a);
    } as typeof window.createImageBitmap;
  }
  const decode = HTMLImageElement.prototype.decode;
  if (typeof decode === "function") {
    HTMLImageElement.prototype.decode = function (this: HTMLImageElement) {
      c.decodes++;
      return decode.call(this);
    };
  }
  for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) {
    if (!C) continue;
    const link = C.prototype.linkProgram;
    C.prototype.linkProgram = function (this: WebGLRenderingContext, p: WebGLProgram) {
      c.programs++;
      return link.call(this, p);
    };
  }
};

describe("B4045: the page's own parts on the reload of a seated page (beside the 5 s row; Cache-Control: no-store)", () => {
  let server: Server;
  let baseUrl = "";
  let hits: Hit[] = [];

  beforeAll(async () => {
    // B4837: built anew also when the stamp beside dist is not the tree this runs on (before: only when a part was missing).
    distForThisTree({ root: process.cwd(), command: "npm run build", present: () => existsSync(resolve(distDir, "packs/manifest.json")) });
    server = createServer((req, res) => {
      const p = decodeURIComponent((req.url || "/").split("?")[0]);
      const file = resolve(distDir, `.${normalize(p.endsWith("/") ? `${p}index.html` : p)}`);
      if (!file.startsWith(distDir) || !existsSync(file) || !statSync(file).isFile()) {
        hits.push({ at: Date.now(), path: p, status: 404, bytes: 0 });
        res.writeHead(404, { "cache-control": "no-store" });
        res.end("not found");
        return;
      }
      const body = readFileSync(file);
      hits.push({ at: Date.now(), path: p, status: 200, bytes: body.length });
      res.writeHead(200, { "content-type": MIME[extname(file).toLowerCase()] || "application/octet-stream", "content-length": body.length, "cache-control": "no-store" });
      res.end(body);
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", () => r()));
    baseUrl = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  }, 240_000);

  afterAll(async () => {
    console.info(CONTEXT);
    if (server) await new Promise<void>((r) => server.close(() => r()));
  });

  const sitOffered = (page: Page) =>
    page.waitForFunction(
      () => {
        const b = document.querySelector<HTMLButtonElement>("#sit");
        return !!b && !b.disabled && b.getAttribute("aria-busy") !== "true";
      },
      null,
      { timeout: 180_000, polling: 100 },
    );
  const counts = (page: Page) => page.evaluate(() => ({ ...((window as unknown as PageWindow).__b4045 ?? { decodes: -1, programs: -1 }) }));
  const mb = (n: number) => (n / 1048576).toFixed(2);
  const sum = (list: Hit[]) => list.reduce((n, h) => n + h.bytes, 0);

  /** The neighbour's own steps, with every ask at the server and the page's own counts kept at each step. */
  const read = async (tier: string, worker: boolean) => {
    // B4130: each case has its own browser and closes it inside its own body and its own limit. (Closed in the
    // file's closing hook, a browser that had just drawn film under software drawing ran over that hook's 10 s
    // when the film case was read alone; no limit is lengthened for it.)
    const launched = await launch({ width: 1280, height: 720, frameLimit: true });
    const browser: Browser = launched.browser;
    await launched.page.close();
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    try {
      await context.addInitScript(countInPage);
      const page = await context.newPage();
      // The browser's own order of events: every ask the page makes, and each time the page takes a new document.
      const order: string[] = [];
      page.on("request", (r) => order.push(`ask ${new URL(r.url()).pathname}`));
      page.on("framenavigated", (f) => {
        if (f === page.mainFrame()) order.push("commit");
      });

      // ---- THE FIRST LOAD ----
      hits = [];
      await page.goto(`${baseUrl}/?tier=${tier}&seed=7${worker ? "" : "&sw=0"}`, { waitUntil: "commit", timeout: 120_000 });
      await sitOffered(page);
      if (worker) {
        // The worker in charge and its keeping done: the kept files counted until three looks in a row agree.
        await page.evaluate(async () => {
          await navigator.serviceWorker.ready;
        });
        let last = -1;
        let same = 0;
        const from = Date.now();
        while (same < 3 && Date.now() - from < 120_000) {
          const n = await page.evaluate(async () => {
            let k = 0;
            for (const b of await caches.keys()) k += (await (await caches.open(b)).keys()).length;
            return k;
          });
          if (n === last) same++;
          else {
            same = 0;
            last = n;
          }
          await page.waitForTimeout(300);
        }
      }
      const firstHits = [...hits];
      const first = await counts(page);

      // ---- SIT, SEATED FOR 2 S ----
      hits = [];
      await page.evaluate(() => document.querySelector<HTMLButtonElement>("#sit")!.click());
      await page.waitForFunction(() => (window as unknown as PageWindow).vrPoker.seated(), null, { timeout: 60_000 });
      await new Promise((r) => setTimeout(r, SEATED_FOR_MS));
      const a0 = Date.now();
      const seated = await counts(page);
      const pageAnswerS = (Date.now() - a0) / 1000;
      const machine = await page.evaluate(() => String((window as unknown as PageWindow).vrPoker.info().renderer ?? "unknown"));
      const seatedHits = [...hits];

      // ---- THE RELOAD ----
      hits = [];
      order.length = 0;
      const t1 = Date.now();
      await page.reload({ waitUntil: "commit", timeout: 300_000 });
      const commitS = (Date.now() - t1) / 1000;
      await sitOffered(page);
      const reloadHits = [...hits];
      const reloaded = await counts(page);
      const doc = reloadHits.find((h) => h.path === "/");
      const documentAskS = doc ? (doc.at - t1) / 1000 : Number.POSITIVE_INFINITY;
      const cut = order.indexOf("commit");
      const beforeCommit = (cut < 0 ? order : order.slice(0, cut)).filter((x) => x !== "ask /");

      const firstBytes = sum(firstHits);
      const reloadBytes = sum(reloadHits);
      const fromCachePct = firstBytes > 0 ? (Math.max(0, firstBytes - reloadBytes) / firstBytes) * 100 : 0;
      const keptAskedAgain = worker ? reloadHits.filter((h) => !WORKER_ASKS_FIRST(h.path)).map((h) => `${h.path} (${h.bytes} B)`) : [];
      if (worker) console.info(`B4045 ${tier}, the worker in charge: the reloaded page's asks at the server: ${reloadHits.map((h) => `${h.path} (${h.bytes} B)`).join(", ")}`);
      console.info(
        `B4045 ${tier}${worker ? ", the worker in charge" : ""}: first load ${firstHits.length} asks, ${mb(firstBytes)} MB, ${first.decodes} picture decodes, ${first.programs} programs; ` +
          `seated 2 s: ${seatedHits.length} asks, ${seated.decodes - first.decodes} picture decodes, the page answered in ${pageAnswerS.toFixed(2)} s; ` +
          `reload: the document asked for after ${documentAskS.toFixed(2)} s, ${beforeCommit.length} other asks before the commit, commit after ${commitS.toFixed(2)} s (the neighbour's bar; not judged here); ` +
          `reloaded page ${reloadHits.length} asks, ${mb(reloadBytes)} MB (${fromCachePct.toFixed(2)}% of the first load's bytes not asked for again), ${reloaded.decodes} picture decodes, ${reloaded.programs} programs; drawn by: ${machine}`,
      );
      return { first, seated, reloaded, firstHits, seatedHits, reloadHits, firstBytes, reloadBytes, fromCachePct, keptAskedAgain, pageAnswerS, documentAskS, beforeCommit };
    } finally {
      await context.close();
      await browser.close();
    }
  };

  const noWorker = async (tier: string) => {
    const r = await read(tier, false);
    const failed = (list: Hit[]) => list.filter((h) => h.status >= 400).map((h) => `${h.status} ${h.path}`);
    // The counts are there at all (a page that did not count would pass every "no more than").
    expect(r.first.decodes, "the first load's picture decodes were counted").toBeGreaterThan(0);
    expect(r.first.programs, "the first load's programs were counted").toBeGreaterThan(0);
    // 1
    expect(r.documentAskS, "bar 1: the reload's ask for the document reaches the server within 1 s").toBeLessThanOrEqual(DOCUMENT_ASK_BAR_S);
    expect(r.beforeCommit, "bar 1: nothing else is asked of the server before the commit").toEqual([]);
    // 2
    expect(failed(r.firstHits), "bar 2: no ask of the first load failed").toEqual([]);
    expect(failed(r.reloadHits), "bar 2: no ask of the reloaded page failed").toEqual([]);
    expect(r.reloadHits.length, "bar 2: the reloaded page asks for no more requests than the first load").toBeLessThanOrEqual(r.firstHits.length);
    expect(r.reloadBytes, "bar 2: the reloaded page asks for no more bytes than the first load").toBeLessThanOrEqual(r.firstBytes);
    // 3
    expect(r.reloaded.decodes, "bar 3: the reloaded page decodes no more pictures than the first load").toBeLessThanOrEqual(r.first.decodes);
    expect(r.seatedHits.map((h) => h.path), "bar 3: in the 2 s seated the page asks the server for nothing").toEqual([]);
    expect(r.seated.decodes - r.first.decodes, "bar 3: in the 2 s seated the page decodes no picture").toBe(0);
    // 4
    expect(r.reloaded.programs, "bar 4: the reloaded page makes no more programs than the first load").toBeLessThanOrEqual(r.first.programs);
    // 5
    expect(r.pageAnswerS, "bar 5: an ask of the seated page from outside is answered within 1 s").toBeLessThanOrEqual(PAGE_ANSWER_BAR_S);
  };

  const withWorker = async (tier: string) => {
    const r = await read(tier, true);
    // 6
    expect(r.reloadHits.filter((h) => h.status >= 400).map((h) => `${h.status} ${h.path}`), "bar 6: no ask of the reloaded page failed").toEqual([]);
    expect(r.firstBytes, "the first load's bytes were counted").toBeGreaterThan(0);
    expect(r.fromCachePct, "bar 6: at least 90% of the first load's bytes come from the worker's cache on the reload").toBeGreaterThanOrEqual(FROM_CACHE_BAR_PCT);
    expect(r.keptAskedAgain, "bar 6, second part (B4084): the reloaded page asks the server for no file the worker keeps").toEqual([]);
  };

  // B4837: the folder these rows read is the tree's own. The stamp the build leaves beside dist names the commit
  // and the uncommitted changes it was built from; this row is red when that is not the tree it runs on.
  it("B4837: the dist these rows read was built from the tree they run on (its commit and its uncommitted changes, by the stamp beside dist)", () => {
    const read = distOfTree({ root: process.cwd() });
    expect(read.why).toBe("");
    expect(read.ok).toBe(true);
  });

  it("film, no worker: the document is asked for at once and alone, no more requests, bytes, picture decodes or programs than the first load, the page answers (bars 1 to 5)", async () => {
    await noWorker("film");
  }, 600_000);

  it("rough, no worker: the document is asked for at once and alone, no more requests, bytes, picture decodes or programs than the first load, the page answers (bars 1 to 5)", async () => {
    await noWorker("rough");
  }, 600_000);

  // B4073 (2): bar 6 is in the list on rough only. Film with the worker was read once, in this file's first read
  // (the head: 98.76%), printed and not barred; its case is not in the list.
  it("rough, the worker in charge: the reload takes at least 90% of the first load's bytes from the worker's cache and asks the server for no file the worker keeps, none failed (bar 6)", async () => {
    await withWorker("rough");
  }, 600_000);
});
