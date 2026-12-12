// B6822 (3) / B6854 scratch row file (not offered, not in any test of record):
//   Beforeunload Draw Hold (desktop only):
//   1. On a real reload of a seated desktop rough page (outside an XR session), 0 WebGL draws are entered
//      between beforeunload and pagehide.
//   2. After a called-off leave with the desktop page still visible, drawing resumes within 1.2 s with 0
//      catch-up ticks of the world's clock; active headset sessions are not held by beforeunload (Headset: UNKNOWN).
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { extname, normalize, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
// @ts-expect-error plain .mjs helper, no types
import { launch } from "../tools/lib/browser.mjs";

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

describe("B6822 (3) / B6854 scratch: Beforeunload Draw Hold (desktop only; active headset sessions not held; Headset: UNKNOWN)", () => {
  let server: Server;
  let browser: Browser;
  let baseUrl = "";

  beforeAll(async () => {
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
  }, 120_000);

  afterAll(async () => {
    await browser?.close();
    if (server) await new Promise<void>((r) => server.close(() => r()));
  });

  it("on a real reload of a seated desktop rough page (outside an XR session), 0 WebGL draws are entered between beforeunload and pagehide", async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    try {
      await context.addInitScript(() => {
        let inWindow = false;
        let drawsBetween = 0;
        let frameHasDraw = false;
        const save = () => {
          try {
            sessionStorage.setItem("b6822.row1", JSON.stringify({ drawsBetween }));
          } catch {
            // ignore
          }
        };
        window.addEventListener(
          "beforeunload",
          () => {
            inWindow = true;
            save();
          },
          true,
        );
        window.addEventListener(
          "pagehide",
          () => {
            inWindow = false;
            save();
          },
          true,
        );
        const origRaf = window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame = (cb) =>
          origRaf((t) => {
            frameHasDraw = false;
            cb(t);
          });
        const proto = WebGL2RenderingContext.prototype;
        for (const fn of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"] as const) {
          const orig = proto[fn] as (...args: unknown[]) => unknown;
          if (typeof orig === "function") {
            proto[fn] = function (this: WebGL2RenderingContext, ...args: unknown[]) {
              if (inWindow && !frameHasDraw) {
                frameHasDraw = true;
                drawsBetween++;
                save();
              }
              return orig.apply(this, args);
            } as never;
          }
        }
      });

      const page = await context.newPage();
      await page.goto(`${baseUrl}/?tier=rough&seed=7&sw=0`, { waitUntil: "commit", timeout: 120_000 });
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
      await page.evaluate(() => String((window as unknown as { vrPoker: { info(): { renderer?: unknown } } }).vrPoker.info().renderer ?? "unknown"));
      await page.reload({ waitUntil: "commit", timeout: 120_000 });
      const res = await page.evaluate(() => JSON.parse(sessionStorage.getItem("b6822.row1") || "null") as { drawsBetween: number } | null);
      console.info(`B6822 (3) Row 1: drawsBetweenBeforeunloadAndPagehide=${res?.drawsBetween}`);
      expect(res).not.toBeNull();
      expect(res!.drawsBetween).toBe(0);
    } finally {
      await context.close();
    }
  }, 120_000);

  it("after a called-off leave with the desktop page still visible, drawing resumes within 1.2 s with 0 catch-up ticks of the world's clock", async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    try {
      await context.addInitScript(() => {
        const w = window as unknown as { __b6822r2?: { drawEntries: number[]; lastDrawTick: number | null } };
        const state = { drawEntries: [] as number[], lastDrawTick: null as number | null };
        w.__b6822r2 = state;
        let frameCounted = false;
        const origRaf = window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame = (cb) =>
          origRaf((t) => {
            frameCounted = false;
            cb(t);
          });
        const proto = WebGL2RenderingContext.prototype;
        for (const fn of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"] as const) {
          const orig = proto[fn] as (...args: unknown[]) => unknown;
          if (typeof orig === "function") {
            proto[fn] = function (this: WebGL2RenderingContext, ...args: unknown[]) {
              if (!frameCounted) {
                frameCounted = true;
                state.drawEntries.push(Date.now());
                const vp = (window as unknown as { vrPoker?: { info(): { game?: { tick: number } | null } } }).vrPoker;
                state.lastDrawTick = vp?.info().game?.tick ?? null;
              }
              return orig.apply(this, args);
            } as never;
          }
        }
      });

      const page = await context.newPage();
      await page.goto(`${baseUrl}/?tier=rough&seed=7&sw=0`, { waitUntil: "commit", timeout: 120_000 });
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
      // Wait for at least one seated frame to finish so the loop is running and liveFence is clearable.
      await page.waitForFunction(
        () => ((window as unknown as { __b6822r2?: { drawEntries: number[] } }).__b6822r2?.drawEntries.length ?? 0) >= 2,
        null,
        { timeout: 60_000, polling: 100 },
      );
      // Wait for the current software swap to drain (~4.5 s) before dispatching the cancelled beforeunload,
      // so liveFence is signaled when the 1.0 s hold expires.
      await new Promise((r) => setTimeout(r, 4500));

      const result = await page.evaluate(async () => {
        const w = window as unknown as {
          __b6822r2: { drawEntries: number[]; lastDrawTick: number | null };
          vrPoker: { info(): { game: { tick: number } | null } };
        };
        const tickBefore = w.vrPoker.info().game?.tick ?? 0;
        const countBefore = w.__b6822r2.drawEntries.length;
        const tLeave = Date.now();
        window.dispatchEvent(new Event("beforeunload", { cancelable: true }));

        // Poll up to 1,200 ms for the first draw entry after the leave was called off.
        let resumedAt: number | null = null;
        let tickAtResume: number | null = null;
        let polledTick: number | null = null;
        while (Date.now() - tLeave <= 1250) {
          if (w.__b6822r2.drawEntries.length > countBefore) {
            resumedAt = w.__b6822r2.drawEntries[countBefore];
            tickAtResume = w.__b6822r2.lastDrawTick ?? 0;
            polledTick = w.vrPoker.info().game?.tick ?? 0;
            break;
          }
          await new Promise((r) => setTimeout(r, 20));
        }
        return {
          tickBefore,
          tickAtResume,
          polledTick,
          resumedMs: resumedAt !== null ? resumedAt - tLeave : null,
          deltaTicks: tickAtResume !== null ? tickAtResume - tickBefore : null,
          polledDelta: polledTick !== null ? polledTick - tickBefore : null,
        };
      });

      console.info(`B6822 (3) Row 2: resumedMs=${result.resumedMs} ms, tickBefore=${result.tickBefore}, tickAtResume=${result.tickAtResume}, deltaTicks=${result.deltaTicks}, polledTick=${result.polledTick}, polledDelta=${result.polledDelta}`);
      expect(result.resumedMs).not.toBeNull();
      expect(result.resumedMs!).toBeLessThanOrEqual(1200);
      // No catch-up jump of the world's clock: before = null resets follow() delta on the first resumed frame (0 ticks jumped).
      expect(result.deltaTicks).toBe(0);
    } finally {
      await context.close();
    }
  }, 120_000);
});
