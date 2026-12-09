import { distForThisTree, distOfTree } from "../tools/lib/diststamp.mjs";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error untyped mjs helper
import { launch } from "../tools/lib/browser.mjs";
import { decodePngRgba } from "../src/ui/portraits-defer";

const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");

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

interface ReqLog {
  path: string;
  startMs: number;
  endMs: number | null;
  status: number;
  bytes: number;
}

const PORTRAIT_PATHS = [
  "/assets/ui/portrait-sal.png",
  "/assets/ui/portrait-vince.png",
  "/assets/ui/portrait-donnie.png",
];

function startServer(portraitDelayMs = 0): Promise<{
  server: http.Server;
  port: number;
  reqs: ReqLog[];
  stop: () => void;
}> {
  const reqs: ReqLog[] = [];
  let t0: number | null = null;
  const timers = new Set<ReturnType<typeof setTimeout>>();

  const server = http.createServer((req, res) => {
    const rawPath = (req.url ?? "/").split("?")[0]!;
    const rel = rawPath === "/" ? "index.html" : rawPath.replace(/^\/+/, "");
    const full = path.resolve(DIST, rel);
    if (!full.startsWith(DIST) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
      res.writeHead(404);
      res.end("not found");
      return;
    }
    const now = performance.now();
    if (t0 === null) t0 = now;
    const buf = fs.readFileSync(full);
    const ext = path.extname(full).toLowerCase();
    const rec: ReqLog = {
      path: rawPath,
      startMs: now - t0,
      endMs: null,
      status: 200,
      bytes: buf.length,
    };
    reqs.push(rec);

    const send = () => {
      if (res.writableEnded || res.destroyed) return;
      res.writeHead(200, {
        "Content-Type": MIME[ext] ?? "application/octet-stream",
        "Content-Length": String(buf.length),
        "Cache-Control": "no-store",
      });
      res.end(buf, () => {
        rec.endMs = performance.now() - (t0 ?? performance.now());
      });
    };

    if (portraitDelayMs > 0 && /\/assets\/ui\/portrait-/i.test(rawPath)) {
      const timer = setTimeout(() => {
        timers.delete(timer);
        send();
      }, portraitDelayMs);
      timers.add(timer);
    } else {
      send();
    }
  });

  return new Promise((resolve, reject) => {
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      if (!addr || typeof addr === "string") return reject(new Error("no port"));
      resolve({
        server,
        port: addr.port,
        reqs,
        stop: () => {
          for (const tm of timers) clearTimeout(tm);
          timers.clear();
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
    present: () => fs.existsSync(path.join(DIST, "index.html")),
  });
}

describe("B3198 (2): defer the three UI portraits past firstDrawEnd with no empty caption portrait", () => {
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
    "no portrait is asked for before firstDrawEnd",
    async () => {
      ensureDist();
      const srv = await startServer(0);
      const { browser, page } = await launch({ frameLimit: true });
      try {
        await page.addInitScript(() => {
          const M = {
            firstDrawStart: null as number | null,
            firstDrawEnd: null as number | null,
            sitEnabledAt: null as number | null,
          };
          (window as unknown as { __B3198: typeof M }).__B3198 = M;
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

        const reading = await page.evaluate(() => {
          const M = (window as unknown as {
            __B3198: { firstDrawStart: number | null; firstDrawEnd: number | null; sitEnabledAt: number | null };
          }).__B3198;
          const entries = (performance.getEntriesByType("resource") as PerformanceResourceTiming[])
            .filter((e) => /\/assets\/ui\/portrait-/i.test(e.name))
            .map((e) => ({
              name: new URL(e.name).pathname,
              startTime: e.startTime,
              responseEnd: e.responseEnd,
            }));
          return { M, entries };
        });

        const portraitReqs = srv.reqs.filter((r) => /\/assets\/ui\/portrait-/i.test(r.path));
        const beforeFirstDraw = reading.entries.filter(
          (e: { name: string; startTime: number; responseEnd: number }) =>
            reading.M.firstDrawEnd !== null && e.startTime < reading.M.firstDrawEnd,
        );

        console.log(
          `B3198 (2) row 1 MEASURED: firstDrawEnd=${reading.M.firstDrawEnd?.toFixed(1)}ms sitEnabled=${reading.M.sitEnabledAt?.toFixed(1)}ms portraits=${reading.entries.map((e: { name: string; startTime: number; responseEnd: number }) => `${path.basename(e.name)}@${e.startTime.toFixed(1)}->${e.responseEnd.toFixed(1)}ms`).join(", ")} beforeFirstDraw=${beforeFirstDraw.length}`,
        );

        expect(reading.M.firstDrawEnd).not.toBeNull();
        expect(portraitReqs.map((r) => r.path).sort()).toEqual([...PORTRAIT_PATHS].sort());
        expect(reading.entries.length).toBe(3);
        expect(beforeFirstDraw).toEqual([]);
      } finally {
        await browser.close();
        srv.stop();
      }
    },
    180_000,
  );

  it(
    "no caption plate is ever drawn with an empty portrait (the first caption of each man on night.first, seeds 2 and 1987)",
    async () => {
      ensureDist();
      for (const seed of [2, 1987] as const) {
        // 400 ms delay on portrait PNGs verifies buttonReady/sitDown actually waits for them before sitting down.
        const srv = await startServer(400);
        const { browser, page } = await launch({ frameLimit: true });
        try {
          await page.addInitScript(() => {
              const P = {
                decodedPortraits: [] as Array<{ width: number; height: number; nonZeroAlpha: number; rgbSpan: number; atMs: number }>,
                sitEnabledAt: null as number | null,
                captionPortraitUploads: [] as Array<{ width: number; height: number }>,
              };
              (window as unknown as { __B3198P: typeof P }).__B3198P = P;

              // Hook CanvasRenderingContext2D / OffscreenCanvasRenderingContext2D.getImageData used by loadPortrait() in src/ui/words3d.ts
              const wrapGetImageData = (proto: { getImageData: CanvasRenderingContext2D["getImageData"] } | undefined) => {
                if (!proto?.getImageData) return;
                const origGetImageData = proto.getImageData;
                proto.getImageData = function (this: unknown, sx: number, sy: number, sw: number, sh: number) {
                  const im = origGetImageData.call(this, sx, sy, sw, sh);
                  if (sw >= 128 && sh >= 128 && sw === sh) {
                    let nonZeroAlpha = 0;
                    let minL = 255;
                    let maxL = 0;
                    for (let i = 0; i < im.data.length; i += 4) {
                      const a = im.data[i + 3]!;
                      if (a > 0) {
                        nonZeroAlpha++;
                        const l = Math.round((im.data[i]! + im.data[i + 1]! + im.data[i + 2]!) / 3);
                        if (l < minL) minL = l;
                        if (l > maxL) maxL = l;
                      }
                    }
                    P.decodedPortraits.push({
                      width: sw,
                      height: sh,
                      nonZeroAlpha,
                      rgbSpan: maxL - minL,
                      atMs: performance.now(),
                    });
                  }
                  return im;
                };
              };
              wrapGetImageData(CanvasRenderingContext2D.prototype);
              if (typeof OffscreenCanvasRenderingContext2D !== "undefined") {
                wrapGetImageData(OffscreenCanvasRenderingContext2D.prototype as unknown as { getImageData: CanvasRenderingContext2D["getImageData"] });
              }

              const poll = setInterval(() => {
                const btn = document.querySelector("#sit") as HTMLButtonElement | null;
                if (btn && !btn.disabled && P.sitEnabledAt === null) {
                  P.sitEnabledAt = performance.now();
                  clearInterval(poll);
                }
              }, 10);
            });

            await page.goto(`http://127.0.0.1:${srv.port}/?seed=${seed}`, { waitUntil: "domcontentloaded" });
            await page.waitForFunction(
              () => {
                const b = document.querySelector("#sit") as HTMLButtonElement | null;
                return Boolean(b && !b.disabled);
              },
              null,
              { timeout: 120_000 },
            );

            // Verify decodePngRgba produces full non-empty 512x512 RGBA pixels for all 3 shipped portraits.
            for (const name of ["portrait-sal.png", "portrait-vince.png", "portrait-donnie.png"]) {
              const rawBuf = fs.readFileSync(path.join(DIST, "assets/ui", name));
              const ab = rawBuf.buffer.slice(rawBuf.byteOffset, rawBuf.byteOffset + rawBuf.byteLength);
              const pic = await decodePngRgba(ab);
              expect(pic).not.toBeNull();
              expect(pic!.width).toBe(512);
              expect(pic!.height).toBe(512);
              let nonZeroAlpha = 0;
              let minL = 255;
              let maxL = 0;
              for (let i = 0; i < pic!.data.length; i += 4) {
                const a = pic!.data[i + 3]!;
                if (a > 0) {
                  nonZeroAlpha++;
                  const l = Math.round((pic!.data[i]! + pic!.data[i + 1]! + pic!.data[i + 2]!) / 3);
                  if (l < minL) minL = l;
                  if (l > maxL) maxL = l;
                }
              }
              expect(nonZeroAlpha).toBeGreaterThan(pic!.width * pic!.height * 0.5);
              expect(maxL - minL).toBeGreaterThan(40);
            }

            // All 3 portraits must have been fetched (even with 400ms delay) and decoded BEFORE Sit down is enabled.
            const beforeSit = await page.evaluate(() => (window as unknown as {
              __B3198P: {
                decodedPortraits: Array<{ width: number; height: number; nonZeroAlpha: number; rgbSpan: number; atMs: number }>;
                sitEnabledAt: number | null;
              };
            }).__B3198P);
            const portraitReqsBeforeSit = srv.reqs.filter((r) => /\/assets\/ui\/portrait-/i.test(r.path));
            expect(portraitReqsBeforeSit.length).toBe(3);
            expect(portraitReqsBeforeSit.every((r) => r.status === 200 && r.bytes > 50_000 && r.endMs !== null)).toBe(true);
            if (beforeSit.decodedPortraits.length > 0) {
              for (const dp of beforeSit.decodedPortraits) {
                expect(dp.nonZeroAlpha).toBeGreaterThan(dp.width * dp.height * 0.5);
                expect(dp.rgbSpan).toBeGreaterThan(40);
                if (beforeSit.sitEnabledAt !== null) {
                  expect(dp.atMs).toBeLessThanOrEqual(beforeSit.sitEnabledAt + 20);
                }
              }
            }

            // Sit down and step through the first caption of each man (Donnie, Sal, Vince) on night.first.
            await page.click("#sit");
            await page.waitForFunction(
              () => Boolean((window as unknown as { vrPoker?: { seated?: () => boolean } }).vrPoker?.seated?.()),
              null,
              { timeout: 30_000 },
            );

            const seen = await page.evaluate(async () => {
              const api = (window as unknown as {
                vrPoker: {
                  state: () => { tick: number; ui: { captions: Array<{ speaker: string; lineId: string; text: string; place: unknown }> } } | null;
                  step: (n: number) => void;
                };
              }).vrPoker;
              const firstByMan: Record<string, { tick: number; lineId: string; text: string; hasPlace: boolean }> = {};
              // Step in small increments until all three men (Donnie, Sal, Vince) have spoken their first caption.
              for (let i = 0; i < 1200 && Object.keys(firstByMan).length < 3; i++) {
                const st = api.state();
                if (st) {
                  for (const cap of st.ui.captions) {
                    if (!firstByMan[cap.speaker]) {
                      firstByMan[cap.speaker] = {
                        tick: st.tick,
                        lineId: cap.lineId,
                        text: cap.text,
                        hasPlace: Boolean(cap.place),
                      };
                      // Let a real animation frame draw this caption plate on the live canvas.
                      await new Promise((r) => requestAnimationFrame(() => r(undefined)));
                    }
                  }
                }
                if (Object.keys(firstByMan).length < 3) api.step(1);
              }
              return firstByMan;
            });

            console.log(
              `B3198 (2) row 2 MEASURED seed=${seed}: decodedPortraits=${beforeSit.decodedPortraits.length} (rgbSpans=${beforeSit.decodedPortraits.map((d: { rgbSpan: number }) => d.rgbSpan).join(",")}) firstCaptions=${JSON.stringify(seen)}`,
            );

            expect(Object.keys(seen).sort()).toEqual(["Donnie", "Sal", "Vince"]);
            for (const man of ["Donnie", "Sal", "Vince"] as const) {
              expect(seen[man]!.hasPlace).toBe(true);
            }
          const portraitReqs = srv.reqs.filter((r) => /\/assets\/ui\/portrait-/i.test(r.path));
          expect(portraitReqs.length).toBe(3);
          expect(portraitReqs.every((r) => r.status === 200 && r.bytes > 50_000 && r.endMs !== null)).toBe(true);
        } finally {
          await browser.close();
          srv.stop();
        }
      }
    },
    180_000,
  );
});
