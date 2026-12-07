// B2821 (1), (2), (3): End-to-end browser verification of the built site (dist/) behind a
// Cache-Control: no-store static server (matching the live host's header behavior):
//   (1) Lobby shows the built game frame (never the stand-in SVG), and its commit matches the page's.
//   (2) Seated player page hides builder's text and fills window width at 16:9 down to 1,280 px wide.
//   (3) Cold load makes < 60 HTTP requests (0 failed, 0 console errors); second load serves >= 90% of
//       bytes from Cache Storage via the Service Worker even with Cache-Control: no-store.
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";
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
  let activeDir = distDir;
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
      const root = activeDir;
      const full = resolve(root, normalize(rel));
      if (!full.startsWith(root) || !existsSync(full) || statSync(full).isDirectory()) {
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

    // ---- B2868 (3a): UPGRADE TO NEWER BUILD (NEW PACK HASH + NEW COMMIT + NEW SW CACHE) ----
    // Simulate a newer deploy on the same origin: one pack's hash changes, old pack is removed,
    // page commit + lobby-still.json commit + sw.js CACHE_NAME all advance to commitB.
    const tmpRoot = mkdtempSync(join(tmpdir(), "vrp-upgrade-"));
    try {
      const manifestA = JSON.parse(readFileSync(join(distDir, "packs/manifest.json"), "utf8")) as {
        commit: string;
        faces: string;
        audioIndex: string;
        audioPacks: string[];
      };
      const commitA = manifestA.commit;
      const commitB = "b286800000000000000000000000000000000001";
      const oldFacesRel = manifestA.faces;
      const newFacesRel = "packs/faces.b2868new.json";

      // Copy minimal top-level + packs + assets needed for Build B, symlinking unchanged heavy dirs if needed.
      // Instead of copying 240 MB, copy only the changed files into tmpRoot and serve with fallback to distDir
      // EXCEPT the removed oldFacesRel (which must 404 if requested!).
      cpSync(join(distDir, "index.html"), join(tmpRoot, "index.html"));
      cpSync(join(distDir, "lobby-still.png"), join(tmpRoot, "lobby-still.png"));
      cpSync(join(distDir, "sw.js"), join(tmpRoot, "sw.js"));
      cpSync(join(distDir, "packs"), join(tmpRoot, "packs"), { recursive: true });
      cpSync(join(distDir, "assets"), join(tmpRoot, "assets"), { recursive: true });

      // Replace old faces pack with new hashed faces pack and remove old one.
      cpSync(join(tmpRoot, oldFacesRel), join(tmpRoot, newFacesRel));
      rmSync(join(tmpRoot, oldFacesRel));

      // Update packs/manifest.json
      const manifestB = { ...manifestA, commit: commitB, faces: newFacesRel };
      writeFileSync(join(tmpRoot, "packs/manifest.json"), JSON.stringify(manifestB, null, 2) + "\n");

      // Update lobby-still.json with commitB
      const stillMetaA = JSON.parse(readFileSync(join(distDir, "lobby-still.json"), "utf8")) as Record<string, unknown>;
      writeFileSync(join(tmpRoot, "lobby-still.json"), JSON.stringify({ ...stillMetaA, commit: commitB }, null, 2) + "\n");

      // Update main JS bundle hash + embedded commit string from commitA -> commitB
      const htmlA = readFileSync(join(tmpRoot, "index.html"), "utf8");
      const jsMatch = htmlA.match(/src="(\.\/assets\/index-[^"]+\.js)"/);
      expect(jsMatch).not.toBeNull();
      const oldJsRel = jsMatch![1].replace(/^\.\//, "");
      const newJsRel = "assets/index-b2868new.js";
      const jsText = readFileSync(join(tmpRoot, oldJsRel), "utf8").split(commitA).join(commitB);
      writeFileSync(join(tmpRoot, newJsRel), jsText);
      rmSync(join(tmpRoot, oldJsRel));
      writeFileSync(join(tmpRoot, "index.html"), htmlA.split(oldJsRel).join(newJsRel));

      // Update sw.js CACHE_NAME to commitB
      const swText = readFileSync(join(tmpRoot, "sw.js"), "utf8").replace(
        /const CACHE_NAME = "[^"]+";/,
        `const CACHE_NAME = "vr-poker-${commitB.slice(0, 12)}";`,
      );
      writeFileSync(join(tmpRoot, "sw.js"), swText);

      // Symlink unchanged heavy asset directories (models, baked, audio) into tmpRoot so Build B is complete
      // while oldFacesRel and oldJsRel are truly absent (404 if requested).
      const { symlinkSync } = await import("node:fs");
      for (const dir of ["models", "baked", "audio"]) {
        if (existsSync(join(distDir, dir))) symlinkSync(join(distDir, dir), join(tmpRoot, dir));
      }

      activeDir = tmpRoot;
      serverHits = [];
      await page.goto(`${baseUrl}/?seed=2`, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: Promise<unknown> } }).vrPoker?.ready));
      await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
      await page.waitForFunction(() => {
        const btn = document.getElementById("sit") as HTMLButtonElement | null;
        return Boolean(btn && !btn.disabled);
      });
      await page.waitForTimeout(1500);

      const upgradeHits = [...serverHits];
      const upgradeFailed = upgradeHits.filter((h) => h.status >= 400);
      const hitPaths = upgradeHits.map((h) => h.path);
      const after = await page.evaluate(async () => {
        const metaRes = await fetch("./lobby-still.json");
        const meta = metaRes.ok ? ((await metaRes.json()) as Partial<LobbyStillMeta>) : null;
        const info = (window as unknown as { vrPoker: { info(): { hashes?: { commit?: string } } } }).vrPoker.info();
        const cacheKeys = "caches" in window ? await caches.keys() : [];
        return { meta, pageCommit: info?.hashes?.commit ?? "", cacheKeys };
      });
      console.log(
        `B2868 (3a) upgrade: ${upgradeHits.length} requests (${upgradeFailed.length} failed), pageCommit=${after.pageCommit.slice(0, 12)}, stillCommit=${(after.meta?.commit ?? "").slice(0, 12)}, caches=${JSON.stringify(after.cacheKeys)}`,
      );
      expect(upgradeFailed).toEqual([]);
      expect(hitPaths).toContain(`/${newFacesRel}`);
      expect(hitPaths).toContain(`/${newJsRel}`);
      expect(hitPaths).toContain("/lobby-still.png");
      expect(hitPaths).not.toContain(`/${oldFacesRel}`);
      expect(hitPaths).not.toContain(`/${oldJsRel}`);
      expect(after.pageCommit).toBe(commitB);
      expect(checkLobbyStillCommit(after.pageCommit, after.meta).ok).toBe(true);
      expect(after.cacheKeys).toContain(`vr-poker-${commitB.slice(0, 12)}`);
      expect(after.cacheKeys).not.toContain(`vr-poker-${commitA.slice(0, 12)}`);
    } finally {
      activeDir = distDir;
      rmSync(tmpRoot, { recursive: true, force: true });
    }

    expect(errors).toEqual([]);
    await context.close();
  }, 240_000);
});
