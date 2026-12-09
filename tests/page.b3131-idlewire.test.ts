import { distForThisTree, distOfTree } from "../tools/lib/diststamp.mjs";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error untyped mjs helper
import { launch } from "../tools/lib/browser.mjs";

const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const RATE_BYTES_PER_SEC = (25 * 1000 * 1000) / 8; // 25 Mbps
const RTT_MS = 40;
const CHUNK_BYTES = 16384;

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".glb": "model/gltf-binary",
  ".bin": "application/octet-stream",
  ".ogg": "audio/ogg",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".wasm": "application/wasm",
  ".ico": "image/x-icon",
};

interface ReqRec {
  path: string;
  startMs: number;
  endMs: number | null;
  bytes: number;
}

const isDeferredPack = (urlPath: string): boolean =>
  /\/packs\/faces(?:-later)?\./i.test(urlPath) ||
  /\/packs\/audio-[1-9]\d*\./i.test(urlPath) ||
  /\/assets\/ui\/portrait-/i.test(urlPath);

const isButtonDeferredPack = (urlPath: string): boolean =>
  /\/packs\/faces\./i.test(urlPath) || /\/packs\/audio-[123]\./i.test(urlPath);

function maxIdleGapInWindow(intervals: Array<[number, number]>, winStart: number, winEnd: number): number {
  if (winEnd <= winStart) return 0;
  const clipped: Array<[number, number]> = [];
  for (const [s, e] of intervals) {
    const cs = Math.max(winStart, s);
    const ce = Math.min(winEnd, e);
    if (ce > cs) clipped.push([cs, ce]);
  }
  if (!clipped.length) return winEnd - winStart;
  clipped.sort((a, b) => a[0] - b[0]);
  let maxGap = clipped[0]![0] - winStart;
  let curEnd = clipped[0]![1];
  for (let i = 1; i < clipped.length; i++) {
    const [s, e] = clipped[i]!;
    if (s > curEnd) {
      maxGap = Math.max(maxGap, s - curEnd);
      curEnd = e;
    } else if (e > curEnd) {
      curEnd = e;
    }
  }
  maxGap = Math.max(maxGap, winEnd - curEnd);
  return maxGap;
}

function startThrottledServer(): Promise<{ server: http.Server; port: number; reqs: ReqRec[]; getT0: () => number | null; stop: () => void }> {
  let serverT0: number | null = null;
  const reqs: ReqRec[] = [];
  const active: Array<{ buf: Buffer; offset: number; res: http.ServerResponse; rec: ReqRec; done: boolean }> = [];
  let tokens = CHUNK_BYTES * 2;
  let lastRefill = performance.now();

  const timer = setInterval(() => {
    const now = performance.now();
    const dtSec = (now - lastRefill) / 1000;
    lastRefill = now;
    tokens = Math.min(CHUNK_BYTES * 4, tokens + dtSec * RATE_BYTES_PER_SEC);
    while (active.length > 0 && tokens >= 1024) {
      const s = active.shift()!;
      if (s.done) continue;
      const toSend = Math.min(CHUNK_BYTES, s.buf.length - s.offset, Math.floor(tokens));
      if (toSend <= 0) {
        active.unshift(s);
        break;
      }
      tokens -= toSend;
      const slice = s.buf.subarray(s.offset, s.offset + toSend);
      s.offset += toSend;
      s.res.write(slice);
      if (s.offset >= s.buf.length) {
        s.done = true;
        s.res.end();
        s.rec.endMs = performance.now() - (serverT0 ?? now);
      } else {
        active.push(s);
      }
    }
  }, 5);

  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || "/").split("?")[0]!;
      if (urlPath === "/sw.js") {
        res.writeHead(404);
        res.end();
        return;
      }
      const now = performance.now();
      if (serverT0 === null) serverT0 = now;
      const filePath = path.join(DIST, urlPath === "/" ? "index.html" : urlPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(filePath);
      const buf = fs.readFileSync(filePath);
      const rec: ReqRec = { path: urlPath, startMs: now - serverT0, endMs: null, bytes: buf.length };
      reqs.push(rec);
      setTimeout(() => {
        res.writeHead(200, {
          "Content-Type": MIME[ext] || "application/octet-stream",
          "Content-Length": buf.length,
          "Cache-Control": "no-store",
        });
        if (buf.length === 0) {
          res.end();
          rec.endMs = performance.now() - (serverT0 ?? now);
          return;
        }
        const sender = { buf, offset: 0, res, rec, done: false };
        res.on("close", () => {
          sender.done = true;
        });
        active.push(sender);
      }, RTT_MS);
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      const port = typeof addr === "object" && addr ? addr.port : 0;
      resolve({
        server,
        port,
        reqs,
        getT0: () => serverT0,
        stop: () => {
          clearInterval(timer);
          server.close();
        },
      });
    });
  });
}

// B4837: built anew also when the stamp beside dist is not the tree this runs on (before: only when a part was missing).
function ensureDist(): void {
  distForThisTree({
    root: ROOT,
    command: "VRP_SKIP_LOBBY_STILL=1 npm run build",
    present: () => fs.existsSync(path.join(DIST, "packs", "manifest.json")),
  });
}

describe("B3131 (1): no >500 ms idle wire gap while deferred packs remain after first-frame requests end", () => {
  // B4837: the gate stands in a hook too, so that a build anew is not counted against a case's limit (240 s, the
  // limit the building hooks of b2821, b3531, b3635 and b4045 have). The case below keeps its own gate line.
  beforeAll(() => {
    ensureDist();
  }, 240_000);

  // B4837: the folder these rows read is the tree's own. The stamp the build leaves beside dist names the commit
  // and the uncommitted changes it was built from; this row is red when that is not the tree it runs on.
  it("B4837: the dist these rows read was built from the tree they run on (its commit and its uncommitted changes, by the stamp beside dist)", () => {
    const read = distOfTree({ root: ROOT });
    expect(read.why).toBe("");
    expect(read.ok).toBe(true);
  });

  it(
    "starts fetching faces and audio-1..3 without >500 ms wire idle after first-frame requests end, while deferred decode still waits for firstDrawEnd",
    async () => {
      ensureDist();
      const srv = await startThrottledServer();
      const { browser, page } = await launch({ frameLimit: true });
      try {
        await page.addInitScript(() => {
          const M = ((window as unknown as { __B3131?: unknown }).__B3131 = {
            firstDrawStart: null as number | null,
            firstDrawEnd: null as number | null,
            sitEnabledAt: null as number | null,
            decodeStarts: [] as number[],
          });
          const proto = typeof WebGL2RenderingContext !== "undefined" ? WebGL2RenderingContext.prototype : null;
          if (proto) {
            for (const fn of ["drawElements", "drawArrays"] as const) {
              const orig = proto[fn];
              if (!orig) continue;
              proto[fn] = function (...args: unknown[]) {
                const t0 = performance.now();
                const res = (orig as (...a: unknown[]) => unknown).apply(this, args);
                const t1 = performance.now();
                if (M.sitEnabledAt === null) {
                  if (M.firstDrawStart === null) M.firstDrawStart = t0;
                  M.firstDrawEnd = t1;
                }
                return res;
              };
            }
          }
          const acProto = typeof BaseAudioContext !== "undefined" ? BaseAudioContext.prototype : null;
          if (acProto?.decodeAudioData) {
            const origDecode = acProto.decodeAudioData;
            acProto.decodeAudioData = function (buf: ArrayBuffer, onOk?: DecodeSuccessCallback, onErr?: DecodeErrorCallback) {
              if (M.sitEnabledAt === null) M.decodeStarts.push(performance.now());
              return origDecode.call(this, buf, onOk, onErr);
            };
          }
          const poll = setInterval(() => {
            const btn = document.querySelector("#sit") as HTMLButtonElement | null;
            if (btn && !btn.disabled && M.sitEnabledAt === null) {
              M.sitEnabledAt = performance.now();
              clearInterval(poll);
            }
          }, 10);
        });

        await page.goto(`http://127.0.0.1:${srv.port}/`, { waitUntil: "domcontentloaded" });
        await page.waitForFunction(
          () => {
            const b = document.querySelector("#sit") as HTMLButtonElement | null;
            return Boolean(b && !b.disabled);
          },
          null,
          { timeout: 120_000 },
        );
        const sitServerMs = performance.now() - (srv.getT0() ?? performance.now());

        const M = await page.evaluate(() => (window as unknown as { __B3131: { firstDrawStart: number | null; firstDrawEnd: number | null; sitEnabledAt: number | null; decodeStarts: number[] } }).__B3131);

        const firstFrameReqs = srv.reqs.filter((r) => !isDeferredPack(r.path));
        const deferredBtnReqs = srv.reqs.filter((r) => isButtonDeferredPack(r.path));
        expect(deferredBtnReqs.length).toBeGreaterThanOrEqual(4); // faces + audio-1..3

        const lastFirstFrameEnd = Math.max(...firstFrameReqs.map((r) => r.endMs ?? sitServerMs));
        const lastDeferredEnd = Math.max(...deferredBtnReqs.map((r) => Math.min(r.endMs ?? sitServerMs, sitServerMs)));
        const allIntervals: Array<[number, number]> = srv.reqs.map((r) => [r.startMs, Math.min(r.endMs ?? sitServerMs, sitServerMs)]);
        const maxIdleWireMs = maxIdleGapInWindow(allIntervals, lastFirstFrameEnd, lastDeferredEnd);

        // audio-0 has 1 decode-test + 5 beds = 6 clips decoded before firstDraw; all deferred voice/sfx decodes must wait for firstDrawEnd
        const decodesBeforeFirstDraw = M.firstDrawEnd !== null ? M.decodeStarts.filter((t: number) => t < M.firstDrawEnd!).length : 0;

        console.log(
          `B3131 (1) MEASURED: sitEnabled=${(M.sitEnabledAt ?? sitServerMs).toFixed(1)}ms firstDrawEnd=${(M.firstDrawEnd ?? 0).toFixed(1)}ms lastFirstFrameEnd=${lastFirstFrameEnd.toFixed(1)}ms lastDeferredEnd=${lastDeferredEnd.toFixed(1)}ms maxIdleWireMs=${maxIdleWireMs.toFixed(1)}ms decodesBeforeFirstDraw=${decodesBeforeFirstDraw}`,
        );

        expect(maxIdleWireMs).toBeLessThanOrEqual(500);
        expect(decodesBeforeFirstDraw).toBeLessThanOrEqual(6);
      } finally {
        await browser.close();
        srv.stop();
      }
    },
    180_000,
  );
});
