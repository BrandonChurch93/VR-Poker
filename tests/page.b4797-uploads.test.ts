// B4797 (3): ONE TRIAL, not landed, named to no one: each load sent once a frame.
//
// THE BAR. Mailed to the lead Dec 9, 2026, before any change in src; it does not move afterwards.
//   A seated page, opened as tests/page.b3635-reload opens it (1280x720, seed 7, ?sw=0), is given no frame of
//   its own after 2 s at the seat; then three frames are given to it one at a time, the drawer waited for
//   between them. In each of the three frames no load is sent to the drawer more than once: the calls that
//   send data (bufferData, bufferSubData, texImage2D, texSubImage2D, texImage3D, texSubImage3D,
//   compressedTexImage2D, compressedTexSubImage2D) are counted by the buffer or texture they write to, the
//   call's kind and its offset, and no such count is over 1. Film and rough alike.
//
// What a load is here: one buffer or one texture of the drawer's, written by one kind of call at one offset.
// What the row does not say: nothing of what is seen, nothing of the seconds a frame or a reload takes. Both
// reload rows of tests/page.b3635-reload stay NOT MET by name whatever this reads; their bar of 5 s is theirs.
//
// What was read before the bar (MEASURED Dec 9, 2026, 12:23 to 12:28 AM MT, outside the repo, the folder
// built from f78e5764, one machine, software drawing, no graphics card): a seated film frame sends 641 calls
// and 1,003,296 B for 41 loads (three frames: 641, 652, 641 calls for 41, 52, 41 loads); every one of a
// load's 16 calls in a frame carries the same bytes (the film tier draws a frame in 16 samples, the scene
// drawn once for each). Rough: 46, 53, 49 calls for 46, 53, 49 loads (one sample a frame).
//
// READS OF THIS ROW (MEASURED; each with its tree and its time; one machine, software drawing, no graphics card).
//   RED FIRST, Dec 9, 2026, 3:15:51 to 3:21:58 AM MT, this file on dc69bcd9 with no change in src, the folder
//     built from f78e5764 (dc69bcd9 changes comments only): film RED, three frames of 650, 641, 641 calls for
//     50, 41, 41 loads, the most for one load 16 in each; rough passed, 51, 49, 49 calls for 51, 49, 49 loads.
//   A fault of this file's own before that, said: its first read (3:11:33 to 3:15:27 AM MT, the same folder)
//     waited for the first drawer the page made, not the game's, so the frames were given with no wait and two
//     of three drew nothing (film 0, 650, 0 calls; rough 51, 0, 49); both rows fell on "no load in a frame".
//     Mended in this file only (the drawer waited for was then the one that last drew), before the read above.
//   AFTER, first read, Dec 9, 2026, 3:23:05 to 3:28:08 AM MT, 9cf40934 (the change in src), its own folder:
//     the film row FAILED, on a check of this file's own and not on the count: 14 calls for 14 loads, 5 for 5,
//     then 0 for 0 in the third frame (this file asked for a load in every frame, and waited on one drawer
//     only: 0.01 s there). Rough passed, 15, 13, 13 calls for 15, 13, 13 loads.
//   This file's check changed after that read, the bar's two lines (the most for one load is 1; the calls are
//     as many as the loads) left as they were: every drawer that has drawn is waited for; each frame must hold
//     draw calls (counted while the frame is given); a frame with no load has a most of 0.
//   AFTER, second read, the changed file, 3:33:03 to 3:39:07 AM MT, 9cf40934 and its own folder: 2 of 2
//     passed. Film 14, 5, 5 calls for 14, 5, 5 loads, the most for one load 1; 5,637,636 B, then 14,624 B a
//     frame; 4,654 to 4,656 draw calls a frame. Rough 15, 13, 13 calls for 15, 13, 13 loads; 81 draw calls.
//   RED AGAIN with the changed file, 3:46:05 to 3:50:55 AM MT, the same tree, the folder built from f78e5764
//     (no change in src in it), the film row alone: RED, 650, 641, 641 calls for 50, 41, 41 loads, the most
//     for one load 16; 6,626,308 B, then 1,003,296 B a frame; 4,654 to 4,656 draw calls a frame.
//   B5022 (1), Dec 9, 2026: this file built only when dist/packs/manifest.json was missing and so read
//     whatever folder lay in dist (the joiner's read of 5:40 to 5:46 AM MT fell on a folder built at 3:25 AM
//     from 7cdb389b, before the change in src, and is void: STATED by the joiner). It now asks
//     tools/lib/diststamp.mjs (distForThisTree) as the other eight page files that build do. No assertion
//     of the row is changed.
//     BEFORE, 6:40:05 to 6:46:32 AM MT, c9b42fb5 with the file as it was, dist built from 3608ae26: no
//       build, nothing printed of the folder; it read the other tree's folder: 2 of 2 passed, 385.81 s
//       (film 14, 5, 5 calls for 14, 5, 5 loads, the most for one load 1; rough 15, 13, 13 for 15, 13, 13).
//     AFTER, 6:47:30 to 6:54:01 AM MT, c9b42fb5 with this change not yet committed, the same folder in
//       dist: it built anew ("Stamp: dist.stamp.json, commit c9b42fb5e851, uncommitted changes
//       956e5784e60d.") and read that: 2 of 2 passed, 390.02 s (film 14, 5, 5 for 14, 5, 5, the most 1,
//       4,654 to 4,656 draw calls a frame; rough 15, 13, 13 for 15, 13, 13, 81 draw calls a frame).
//   READS ON 3608ae26 (the line with d36681a3 laid), each on a folder built from it. Mine, 6:29:13 to
//     6:35:34 AM MT: 2 of 2 passed, 380.49 s. The joiner's (STATED): 1 passed, 1 failed, 315.09 s: film RED
//     on this file's own check (each frame must hold draw calls): the third frame given held 0 calls and 0
//     draw calls and the drawer waited 0.01 s; the bar's two lines held on every frame that drew. That is
//     the picture of the first read after the change (3:23 AM above), put down there to waiting on one
//     drawer only; it has come again with every drawer waited for, so that was not the whole of it.
//     The cause: UNKNOWN.
//   B5050 (1), Dec 9, 2026: A PRINT, judged by no line. For each frame given, one line: the page's
//     callbacks run in it (this reader's own left out), seated, the drawers that have drawn whose context
//     is lost, how often the page asked a fence's state in it and the last answer, the frame's draw calls.
//     The page's own getSyncParameter is passed through and noted; nothing is asked of the drawer for it.
//     No assertion and neither of the bar's two lines is changed.
//     READ, 7:00:08 to 7:05:48 AM MT, 4378008b with this change not yet committed, its own folder (built
//       anew by the stamp): 1 passed, 1 failed, 338.52 s. Film RED on this file's own check, in the SECOND
//       frame given: "film frame 2 given: the page's callbacks run 2; seated true; context lost in 0 of 1
//       drawers that have drawn; the fence asked 1 times, last answer unsignalled; 0 draw calls". Frames 1
//       and 3: the fence asked once, signalled, 4,654 and 4,656 draw calls. 14, 0, 5 calls for 14, 0, 5
//       loads, the most for one load 1 where a frame drew. The waits: 64.93 s before the first frame, then
//       0.00, 62.29, 64.63 s: the wait after the first frame did not wait, the second frame was given
//       while the first was still being drawn, and the page held it back as src/capture/api.ts lines 547
//       to 551 are written to. Rough passed: 15, 13, 13 for 15, 13, 13; the fence not asked in its first
//       frame, asked once and signalled in the other two.
//     So on this machine a frame with 0 draws is the page's fence unsignalled, after a wait of this
//       reader's that returned at once. The joiner's red read fits it (a wait of 0.01 s, then the frame
//       with no draw: STATED) and is not shown to be it until his own read prints the line.
//     NOT mended here: the reader's check stands as it was and can fall again.
//   B5071 (1), Dec 9, 2026: THE READER'S CHANGE, the bar's two lines untouched. Frames are given until three
//     have drawn, at most nine. Every frame given is printed as before; each with the wait before it, a held
//     one (0 draw calls) with its fence's answer. The row is RED if a frame with 0 draws prints anything
//     but the fence unsignalled (or holds calls that are not its loads), or if nine frames do not give
//     three drawn. The bar is read on the three frames that drew. No time-out is changed.
//     Why: the print above names the case; a frame the page itself holds back is no frame of the trial's.
//     What this does not do: it does not make this reader's wait wait (the wait that returns at once
//     stands, printed), and it mends nothing in src.
//     READS BY HAND, the film row alone, each alone, software drawing, tree 0c02a8d7 with the change not yet
//       committed, its folder built anew by the stamp each time. The hand's lines were in the file for these
//       reads only and are NOT in this commit: with B5071_HAND=fence:2 the reader answered the page's ask of
//       its fence (getSyncParameter, SYNC_STATUS) with UNSIGNALED in the second frame given (fence:all: in
//       every frame); with queue:2 the reader kept the page's callbacks out of the second frame given.
//       (a) 7:28:43 to 7:33:44 AM MT, the OLD check with fence:2: RED as its bar said, 299.64 s, "expected
//           0 to be greater than 0"; frame 2: the fence asked 1 times, last answer unsignalled, 0 draw calls.
//       (b) 7:33:56 to 7:40:01 AM MT, the change with fence:2: GREEN as its bar said, 363.65 s. "4 frames
//           given, 3 drew, 1 held (frame 2: the fence unsignalled)"; draw calls 4,654, 0, 4,654, 4,656; the
//           waits before the frames 64.82, 65.49, 0.00, 61.63 s.
//       (c) 7:40:08 to 7:44:51 AM MT, the change with queue:2: RED as its bar said, 281.07 s. Frame 2: the
//           page's callbacks run 0, the fence asked 0 times, 0 draw calls. "Expected: film frame 2, no draw:
//           the fence unsignalled. Received: film frame 2, no draw: the fence not asked".
//       (d) 7:45:04 to 7:47:34 AM MT, the change with fence:all: RED as its bar said, 149.51 s. Nine frames
//           given, each held with the fence unsignalled. "Expected: film: 3 frames drew of 9 given. Received:
//           film: 0 frames drew of 9 given".
//     Reads of the whole file on this commit, with no hand in it, are not in this head: they are made after
//       it and go by mail (ONE commit, B5071 (1)).
//
// THE TRIAL'S OTHER TWO BARS (B4797 (3); MEASURED Dec 9, 2026, one machine, software drawing, each read alone).
//   The seat stills, 2720x1530, the same px before and after on both tiers: film sha256 2faf2d241d2b...
//     (folder of f78e5764, 12:41 to 12:46 AM MT) and 2faf2d241d2b... (folder of 9cf40934, 3:41:05 to
//     3:45:23 AM MT); rough 46a14f539921... and 46a14f539921...; the px compared one by one, none differs.
//   The film reload's seconds (tests/page.b3635-reload, its film row alone): before, folder of f78e5764,
//     3:50:55 to 3:53:26 AM MT: 61.65 s; after, folder of 9cf40934, 3:53:26 to 3:55:56 AM MT: 61.82 s.
//   WHAT THE TRIAL SHOWS AND DOES NOT: a seated film frame sends 5 calls where it sent 641, and 14,624 B
//     where it sent 1,003,296 B; the frame's wait on the drawer is NOT shorter by it (59.50 to 61.47 s after,
//     60.43 to 62.46 s before), and the film reload is NOT shorter (61.82 s against 61.65 s). The sending of
//     loads is not where the seconds go under software drawing. Both reload rows stay NOT MET by name.
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { extname, normalize, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
// @ts-expect-error plain .mjs helper, no types
import { launch } from "../tools/lib/browser.mjs";
import { distForThisTree } from "../tools/lib/diststamp.mjs";

const SEATED_FOR_MS = 2000;
const FRAMES = 3;
/** B5071 (1): frames are given until FRAMES of them have drawn, and never more than this many. */
const MOST_GIVEN = 9;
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

interface FrameRead {
  /** The draw calls of the frame: the reader's own check that the page drew in it (no part of the bar). */
  draws: number;
  calls: number;
  loads: number;
  bytes: number;
  most: number;
  worst: string[];
  /** B5050 (1), a print only (no part of the bar, judged by no line): what the page did with the frame it was given. */
  ran: number;
  seated: boolean;
  lost: number;
  drawers: number;
  fenceAsks: number;
  fenceLast: string;
  /** B5071 (1): which frame given this is (from 1), and the seconds this reader waited on the drawer before it. */
  nth: number;
  waitBefore: number;
}

/** B5071 (1): the frames that drew (the bar is read on these) and the frames given that held no draw. */
interface Read {
  frames: FrameRead[];
  held: FrameRead[];
  given: number;
}

/** In the page before any script of its own: counts the sends, holds the frames, gives them one at a time. */
const watchSends = (): void => {
  type Call = { key: string; kind: string; bytes: number };
  const S = {
    hold: false,
    rec: false,
    queue: [] as FrameRequestCallback[],
    calls: [] as Call[],
    drew: new Set<WebGL2RenderingContext>(),
    draws: 0,
    ids: new WeakMap<object, number>(),
    next: 1,
    buf: new Map<number, object | null>(),
    tex: new Map<string, object | null>(),
    unit: 0,
    given: 0,
    fenceAsks: 0,
    fenceLast: "not asked",
  };
  (window as unknown as { __b4797: typeof S }).__b4797 = S;
  const idOf = (o: object | null | undefined): number => {
    if (!o) return 0;
    let id = S.ids.get(o);
    if (!id) S.ids.set(o, (id = S.next++));
    return id;
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const P = WebGL2RenderingContext.prototype as any;
  const bindBuffer = P.bindBuffer;
  P.bindBuffer = function (target: number, b: object | null) {
    S.buf.set(target, b);
    return bindBuffer.call(this, target, b);
  };
  const activeTexture = P.activeTexture;
  P.activeTexture = function (unit: number) {
    S.unit = unit;
    return activeTexture.call(this, unit);
  };
  const bindTexture = P.bindTexture;
  P.bindTexture = function (target: number, t: object | null) {
    S.tex.set(`${S.unit}/${target}`, t);
    return bindTexture.call(this, target, t);
  };
  const sizeOf = (d: unknown): number => {
    if (typeof d === "number") return d;
    if (d instanceof ArrayBuffer) return d.byteLength;
    if (ArrayBuffer.isView(d)) return d.byteLength;
    const pic = d as { width?: number; height?: number } | null;
    return pic && typeof pic === "object" ? (pic.width ?? 0) * (pic.height ?? 0) * 4 : 0;
  };
  const sends: Record<string, (a: unknown[]) => { o: object | null | undefined; off: string; bytes: number }> = {
    bufferData: (a) => ({ o: S.buf.get(a[0] as number), off: "0", bytes: sizeOf(a[1]) }),
    bufferSubData: (a) => ({ o: S.buf.get(a[0] as number), off: String(a[1]), bytes: sizeOf(a[2]) }),
    texImage2D: (a) => ({ o: S.tex.get(`${S.unit}/${a[0]}`), off: `level ${a[1]}`, bytes: sizeOf(a[a.length >= 9 ? 8 : 5]) }),
    texSubImage2D: (a) => ({ o: S.tex.get(`${S.unit}/${a[0]}`), off: `level ${a[1]} at ${a[2]},${a[3]}`, bytes: sizeOf(a[a.length >= 9 ? 8 : 6]) }),
    texImage3D: (a) => ({ o: S.tex.get(`${S.unit}/${a[0]}`), off: `level ${a[1]}`, bytes: sizeOf(a[9]) }),
    texSubImage3D: (a) => ({ o: S.tex.get(`${S.unit}/${a[0]}`), off: `level ${a[1]} at ${a[2]},${a[3]},${a[4]}`, bytes: sizeOf(a[10]) }),
    compressedTexImage2D: (a) => ({ o: S.tex.get(`${S.unit}/${a[0]}`), off: `level ${a[1]}`, bytes: sizeOf(a[6]) }),
    compressedTexSubImage2D: (a) => ({ o: S.tex.get(`${S.unit}/${a[0]}`), off: `level ${a[1]} at ${a[2]},${a[3]}`, bytes: sizeOf(a[7]) }),
  };
  for (const [kind, read] of Object.entries(sends)) {
    const f = P[kind];
    if (typeof f !== "function") continue;
    P[kind] = function (...a: unknown[]) {
      if (S.rec) {
        const r = read(a);
        S.calls.push({ key: `${kind} #${idOf(r.o)} ${r.off}`, kind, bytes: r.bytes });
      }
      return f.apply(this, a);
    };
  }
  for (const kind of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) {
    const f = P[kind];
    P[kind] = function (...a: unknown[]) {
      // Every context that has drawn is waited for (the page makes others beside the game's own).
      S.drew.add(this as WebGL2RenderingContext);
      if (S.rec) S.draws++;
      return f.apply(this, a);
    };
  }
  // B5050 (1), a print only: the page's own asks of a fence's state are noted as they pass (nothing is asked for it).
  const getSyncParameter = P.getSyncParameter;
  P.getSyncParameter = function (sync: WebGLSync, pname: number) {
    const r = getSyncParameter.call(this, sync, pname);
    if (S.rec && pname === 0x9114) {
      S.fenceAsks++;
      S.fenceLast = r === 0x9119 ? "signalled" : r === 0x9118 ? "unsignalled" : String(r);
    }
    return r;
  };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb: FrameRequestCallback): number =>
    raf((t) => {
      if (S.hold) {
        S.queue.push(cb);
        return;
      }
      S.given++;
      cb(t);
    });
};

describe("B4797 (3), a trial: in a seated frame no load is sent to the drawer more than once", () => {
  let server: Server;
  let browser: Browser;
  let baseUrl = "";

  beforeAll(async () => {
    distForThisTree({ root: process.cwd(), command: "npm run build", present: () => existsSync(resolve(distDir, "packs/manifest.json")) });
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

  let closed = false;
  const closeAll = async () => {
    if (closed) return;
    closed = true;
    await Promise.race([browser?.close(), new Promise((r) => setTimeout(r, 8000))]);
    if (server) await new Promise<void>((r) => server.close(() => r()));
  };
  afterAll(async () => {
    await closeAll();
  });

  /** Waits until the drawer has done all it was sent (an ask that it answers only then). */
  const waitForDrawer = (page: Page) =>
    page.evaluate(() => {
      const S = (window as unknown as { __b4797: { hold: boolean; drew: Set<WebGL2RenderingContext> } }).__b4797;
      S.hold = true;
      const a = performance.now();
      for (const gl of S.drew) gl.getError();
      return (performance.now() - a) / 1000;
    });

  const read = async (tier: string): Promise<Read> => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    try {
      await context.addInitScript(watchSends);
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
      await page.evaluate(() => document.querySelector<HTMLButtonElement>("#sit")!.click());
      await page.waitForFunction(() => (window as unknown as { vrPoker: { seated(): boolean } }).vrPoker.seated(), null, { timeout: 60_000 });
      await new Promise((r) => setTimeout(r, SEATED_FOR_MS));
      const machine = await page.evaluate(() => String((window as unknown as { vrPoker: { info(): { renderer?: unknown } } }).vrPoker.info().renderer ?? "unknown"));
      const waits = [await waitForDrawer(page)];
      // B5071 (1): the page holds back a frame of its own while its fence on the frame before is unsignalled
      // (src/capture/api.ts, the live frame), so a frame given can hold no draw. Frames are given until
      // FRAMES of them have drawn, at most MOST_GIVEN; a held one is printed and read below, not passed over.
      const frames: FrameRead[] = [];
      const held: FrameRead[] = [];
      let given = 0;
      while (frames.length < FRAMES && given < MOST_GIVEN) {
        const frame = await page.evaluate(
          () =>
            new Promise<FrameRead>((done) => {
              type Call = { key: string; kind: string; bytes: number };
              const S = (
                window as unknown as {
                  __b4797: { hold: boolean; rec: boolean; queue: FrameRequestCallback[]; calls: Call[]; given: number; draws: number; drew: Set<WebGL2RenderingContext>; fenceAsks: number; fenceLast: string };
                }
              ).__b4797;
              S.calls = [];
              S.draws = 0;
              S.fenceAsks = 0;
              S.fenceLast = "not asked";
              const givenBefore = S.given;
              S.rec = true;
              S.hold = false;
              for (const cb of S.queue.splice(0)) window.requestAnimationFrame(cb);
              // The page's own callbacks of this one frame have all run when a callback asked for after them runs.
              window.requestAnimationFrame(() => {
                S.hold = true;
                S.rec = false;
                const by = new Map<string, { n: number; bytes: number }>();
                for (const c of S.calls) {
                  const one = by.get(c.key) ?? { n: 0, bytes: 0 };
                  one.n++;
                  one.bytes += c.bytes;
                  by.set(c.key, one);
                }
                const sorted = [...by.entries()].sort((a, b) => b[1].n - a[1].n || b[1].bytes - a[1].bytes);
                done({
                  draws: S.draws,
                  calls: S.calls.length,
                  loads: by.size,
                  bytes: S.calls.reduce((a, c) => a + c.bytes, 0),
                  most: sorted.length ? sorted[0]![1].n : 0,
                  worst: sorted.filter((e) => e[1].n > 1).slice(0, 4).map((e) => `${e[0]}: ${e[1].n} calls, ${e[1].bytes} B`),
                  // The callbacks given in this frame, this reader's own (the one running now) left out.
                  ran: S.given - givenBefore - 1,
                  seated: (window as unknown as { vrPoker: { seated(): boolean } }).vrPoker.seated(),
                  lost: [...S.drew].filter((gl) => gl.isContextLost()).length,
                  drawers: S.drew.size,
                  fenceAsks: S.fenceAsks,
                  fenceLast: S.fenceLast,
                  nth: 0,
                  waitBefore: 0,
                });
              });
            }),
        );
        given++;
        frame.nth = given;
        frame.waitBefore = waits[waits.length - 1]!;
        (frame.draws > 0 ? frames : held).push(frame);
        // B5050 (1): one line a frame given, to tell why a frame holds no draw where one does. B5071 (1): the wait
        // before it, and a frame with no draw is said HELD. The line is a print; what is judged is in the rows below.
        console.info(
          `B5050 (1) ${tier} frame ${given} given: the page's callbacks run ${frame.ran}; seated ${frame.seated}; context lost in ${frame.lost} of ${frame.drawers} drawers that have drawn; ` +
            `the fence asked ${frame.fenceAsks} times, last answer ${frame.fenceLast}; ${frame.draws} draw calls; the wait before it ${frame.waitBefore.toFixed(2)} s` +
            (frame.draws > 0 ? "" : `; HELD (no draw), ${frame.calls} calls for ${frame.loads} loads`),
        );
        waits.push(await waitForDrawer(page));
      }
      console.info(
        `B4797 (3) ${tier}: three seated frames given one at a time: ${frames.map((f) => `${f.calls} calls for ${f.loads} loads, ${f.bytes} B, most for one load ${f.most}, ${f.draws} draw calls`).join("; ")}; ` +
          `the drawer waited for ${waits.map((w) => w.toFixed(2)).join(", ")} s; drawn by: ${machine}${frames[0]?.worst.length ? `; first frame's most sent: ${frames[0]!.worst.join(" | ")}` : ""}; ` +
          `B5071 (1): ${given} frames given, ${frames.length} drew, ${held.length} held${held.length ? ` (${held.map((h) => `frame ${h.nth}: the fence ${h.fenceLast}`).join("; ")})` : ""}`,
      );
      return { frames, held, given };
    } finally {
      await Promise.race([context.close(), new Promise((r) => setTimeout(r, 120_000))]);
    }
  };

  // The reader's own check (B5071 (1)), no part of the bar. A frame given that holds no draw is the page's own
  // fence unsignalled and nothing else: RED when such a frame prints any other answer. A held frame is not let
  // out of the bar's sum either: what it sent, it sent once. And FRAMES frames must have drawn within MOST_GIVEN.
  const heldAreTheFence = (tier: string, held: FrameRead[]): void => {
    for (const h of held) {
      expect(`${tier} frame ${h.nth}, no draw: the fence ${h.fenceLast}`).toBe(`${tier} frame ${h.nth}, no draw: the fence unsignalled`);
      expect(`${tier} frame ${h.nth}, no draw: ${h.calls} calls for ${h.loads} loads`).toBe(`${tier} frame ${h.nth}, no draw: ${h.loads} calls for ${h.loads} loads`);
    }
  };

  it("film: in each of three seated frames no load is sent more than once (the calls that send data are as many as the loads)", { timeout: 900_000 }, async () => {
    const { frames, held, given } = await read("film");
    heldAreTheFence("film", held);
    expect(`film: ${frames.length} frames drew of ${given} given`).toBe(`film: ${FRAMES} frames drew of ${given} given`);
    expect(frames.map((f) => f.most)).toEqual(frames.map((f) => (f.loads > 0 ? 1 : 0)));
    expect(frames.map((f) => f.calls)).toEqual(frames.map((f) => f.loads));
  });

  it("rough: in each of three seated frames no load is sent more than once (the calls that send data are as many as the loads)", { timeout: 300_000 }, async () => {
    try {
      const { frames, held, given } = await read("rough");
      heldAreTheFence("rough", held);
      expect(`rough: ${frames.length} frames drew of ${given} given`).toBe(`rough: ${FRAMES} frames drew of ${given} given`);
      expect(frames.map((f) => f.most)).toEqual(frames.map((f) => (f.loads > 0 ? 1 : 0)));
      expect(frames.map((f) => f.calls)).toEqual(frames.map((f) => f.loads));
    } finally {
      await closeAll();
    }
  });
});
