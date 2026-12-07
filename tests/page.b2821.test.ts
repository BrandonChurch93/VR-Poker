// B2821 (1), (2), (3): End-to-end browser verification of the built site (dist/) behind a
// Cache-Control: no-store static server (matching the live host's header behavior):
//   (1) Lobby shows the built game frame (never the stand-in SVG), and its commit matches the page's.
//   (2) Seated player page hides builder's text and fills window width at 16:9 down to 1,280 px wide.
//   (3) Cold load makes < 60 HTTP requests (0 failed, 0 console errors); second load serves >= 90% of
//       bytes from Cache Storage via the Service Worker even with Cache-Control: no-store.
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { extname, normalize, resolve } from "node:path";
import { execSync } from "node:child_process";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { launch } from "../tools/lib/browser.mjs";
import { checkLobbyStillCommit, type LobbyStillMeta } from "../src/ui/page/still";

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".glb": "model/gltf-binary",
  ".ogg": "audio/ogg",
  ".bin": "application/octet-stream",
};

interface Hit {
  path: string;
  status: number;
  bytes: number;
}

describe("B2821 (1)-(3): built site lobby still, full-width player layout, packed cold load & SW cache", () => {
  const distDir = resolve(process.cwd(), "dist");
  let server: Server;
  let baseUrl = "";
  let browser: Browser;
  let serverHits: Hit[] = [];

  beforeAll(async () => {
    if (!existsSync(resolve(distDir, "packs/manifest.json")) || !existsSync(resolve(distDir, "lobby-still.json"))) {
      execSync("npm run build", { stdio: "inherit", cwd: process.cwd() });
    }
    server = createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
      const full = resolve(distDir, normalize(rel));
      if (!full.startsWith(distDir) || !existsSync(full) || statSync(full).isDirectory()) {
        serverHits.push({ path: urlPath, status: 404, bytes: 0 });
        res.writeHead(404, { "cache-control": "no-store" });
        res.end("not found");
        return;
      }
      const body = readFileSync(full);
      const ext = extname(full).toLowerCase();
      serverHits.push({ path: urlPath, status: 200, bytes: body.length });
      res.writeHead(200, {
        "content-type": MIME[ext] || "application/octet-stream",
        "cache-control": "no-store",
      });
      res.end(body);
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", () => r()));
    const addr = server.address() as { port: number };
    baseUrl = `http://127.0.0.1:${addr.port}`;
    const launched = await launch({ width: 1280, height: 720, frameLimit: false });
    browser = launched.browser;
    await launched.page.close();
  }, 240_000);

  afterAll(async () => {
    await browser?.close();
    if (server) await new Promise<void>((r) => server.close(() => r()));
  });

  it("cold load < 60 requests, lobby still commit matches, seated fills 16:9 width with no builder text, warm load >= 90% cached bytes", async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await context.newPage();
    page.setDefaultTimeout(120_000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
    });

    // ---- COLD LOAD ----
    serverHits = [];
    await page.goto(`${baseUrl}/?seed=2`, { waitUntil: "load" });
    await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: Promise<unknown> } }).vrPoker?.ready));
    await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
    await page.waitForFunction(() => {
      const btn = document.getElementById("sit") as HTMLButtonElement | null;
      return Boolean(btn && !btn.disabled);
    });
    // Wait for service worker activation + initial cache writes to settle.
    await page.evaluate(async () => {
      if ("serviceWorker" in navigator) await navigator.serviceWorker.ready;
    });
    await page.waitForTimeout(1500);

    const coldHits = [...serverHits];
    const coldFailed = coldHits.filter((h) => h.status >= 400);
    const coldTotalBytes = coldHits.reduce((n, h) => n + h.bytes, 0);

    // (1) Lobby still image + commit match check
    const lobby = await page.evaluate(async () => {
      const img = document.querySelector("#still img") as HTMLImageElement | null;
      const svgCount = document.querySelectorAll("#still svg").length;
      const metaRes = await fetch("./lobby-still.json");
      const meta = metaRes.ok ? ((await metaRes.json()) as Partial<LobbyStillMeta>) : null;
      const info = (window as unknown as { vrPoker: { info(): { hashes?: { commit?: string } } } }).vrPoker.info();
      return {
        hasImg: Boolean(img),
        naturalWidth: img?.naturalWidth ?? 0,
        naturalHeight: img?.naturalHeight ?? 0,
        svgCount,
        meta,
        pageCommit: info?.hashes?.commit ?? "",
      };
    });
    expect(lobby.hasImg).toBe(true);
    expect(lobby.naturalWidth).toBe(1280);
    expect(lobby.naturalHeight).toBe(720);
    expect(lobby.svgCount).toBe(0);
    expect(checkLobbyStillCommit(lobby.pageCommit, lobby.meta).ok).toBe(true);
    // Negative check: mismatched commit must fail.
    expect(checkLobbyStillCommit(lobby.pageCommit, { ...lobby.meta, commit: "0000000000000000000000000000000000000000" }).ok).toBe(false);

    // (2) Seated player layout: full width at 16:9 down to 1,280 px, no builder's text visible
    await page.click("#sit");
    await page.waitForFunction(() => (window as unknown as { vrPoker: { seated(): boolean } }).vrPoker.seated());
    for (const [width, height] of [
      [1280, 720],
      [1670, 940],
      [1920, 1080],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(100);
      const box = await page.evaluate(() => {
        const v = document.getElementById("view")!.getBoundingClientRect();
        const n = document.getElementById("note")!;
        return { w: v.width, h: v.height, noteHidden: n.hidden, noteH: n.getBoundingClientRect().height };
      });
      expect(box.noteHidden, `builder text hidden at ${width}x${height}`).toBe(true);
      expect(box.noteH, `note height 0 at ${width}x${height}`).toBe(0);
      expect(box.w, `picture fills width at ${width}x${height}`).toBeGreaterThanOrEqual(width - 2);
      expect(box.w / box.h, `16:9 aspect at ${width}x${height}`).toBeCloseTo(16 / 9, 2);
    }

    // (3a) Cold load request bar: < 60 requests, 0 failed, 0 console errors
    console.log(
      `B2821 cold load: ${coldHits.length} requests (${coldFailed.length} failed), ${(coldTotalBytes / 1e6).toFixed(2)} MB`,
    );
    expect(coldFailed).toEqual([]);
    expect(coldHits.length).toBeLessThan(60);

    // ---- SECOND (WARM) LOAD ----
    await page.setViewportSize({ width: 1280, height: 720 });
    serverHits = [];
    await page.goto(`${baseUrl}/?seed=2`, { waitUntil: "load" });
    await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: Promise<unknown> } }).vrPoker?.ready));
    await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
    await page.waitForFunction(() => {
      const btn = document.getElementById("sit") as HTMLButtonElement | null;
      return Boolean(btn && !btn.disabled);
    });
    await page.waitForTimeout(1000);

    const warmHits = [...serverHits];
    const warmNetworkBytes = warmHits.reduce((n, h) => n + h.bytes, 0);
    const cachedBytes = Math.max(0, coldTotalBytes - warmNetworkBytes);
    const cachedPct = coldTotalBytes > 0 ? (cachedBytes / coldTotalBytes) * 100 : 0;
    console.log(
      `B2821 warm load: ${warmHits.length} network requests (${(warmNetworkBytes / 1024).toFixed(1)} KB network vs ${(coldTotalBytes / 1e6).toFixed(2)} MB cold -> ${cachedPct.toFixed(2)}% from cache)`,
    );

    expect(warmHits.filter((h) => h.status >= 400)).toEqual([]);
    expect(cachedPct).toBeGreaterThanOrEqual(90);
    expect(errors).toEqual([]);
    await context.close();
  }, 240_000);
});
