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
import { distForThisTree, distOfTree } from "../tools/lib/diststamp.mjs";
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
  // B3850 (2): how often the main script was asked for at the server, kept by the first row for the row after it.
  let mainScriptAsks: { cold: number; upgrade: number } | null = null;

  beforeAll(async () => {
    // B4837: built anew also when the stamp beside dist is not the tree this runs on (before: only when a part was missing).
    distForThisTree({
      root: process.cwd(),
      command: "npm run build",
      present: () => existsSync(resolve(distDir, "packs/manifest.json")) && existsSync(resolve(distDir, "lobby-still.json")),
    });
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

  // B4837: the folder these rows read is the tree's own. The stamp the build leaves beside dist names the commit
  // and the uncommitted changes it was built from; this row is red when that is not the tree it runs on.
  it("B4837: the dist these rows read was built from the tree they run on (its commit and its uncommitted changes, by the stamp beside dist)", () => {
    const read = distOfTree({ root: process.cwd() });
    expect(read.why).toBe("");
    expect(read.ok).toBe(true);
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
    const coldScriptAsks = coldHits.filter((h) => /^\/assets\/index-[^/]+\.js$/.test(h.path)).length;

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

      // Update sw.js CACHE_NAME to commitB, and the script it names to the later folder's script.
      // B3839 (2): since f0750ca1 the build writes the folder's own script name into sw.js (const ENTRY) and
      // the worker asks for that script once when it is first in charge. This hand-made later folder kept
      // the older name in its sw.js while the older script is taken out of it, so its worker asked for a
      // file no built folder's worker names: 404, "57 requests (1 failed)" on the upper line from 479f95d0
      // on. A built folder's sw.js names the script its index.html names; the hand-made one now does too.
      // The bars below are as they were: no failed request, and the older script is never asked for.
      const swText = readFileSync(join(tmpRoot, "sw.js"), "utf8")
        .replace(/const CACHE_NAME = "[^"]+";/, `const CACHE_NAME = "vr-poker-${commitB.slice(0, 12)}";`)
        .split(oldJsRel)
        .join(newJsRel);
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
      mainScriptAsks = { cold: coldScriptAsks, upgrade: upgradeHits.filter((h) => h.path === `/${newJsRel}`).length };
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

  // B3850 (2), the bar written before any mend: the host answers every file with Cache-Control: no-store, so each
  // ask for the main script brings all of its bytes over the wire (MEASURED on the live host, Dec 8, 2026, 10:35 AM
  // MT, a cold load without a worker and two plain asks after it: 679,540, 679,657 and 680,239 bytes, gzip, for a
  // script of 2,722,874 bytes; no ask answered from the browser's cache). So the main script is asked for at the
  // server ONCE in a cold load and ONCE in an upgrade. The counts are the first row's own (this row reads nothing
  // itself and is red by "not read" when the first row did not reach its upgrade).
  it("B3850 (2): the main script's bytes cross the wire once on a cold load and once on an upgrade", () => {
    expect(mainScriptAsks, "the first row's cold load and upgrade were not read").not.toBeNull();
    console.log(`B3850 (2) asks for the main script at the server: cold load ${mainScriptAsks!.cold}, upgrade ${mainScriptAsks!.upgrade} (bar 1 and 1)`);
    expect.soft(mainScriptAsks!.cold, "asks for the main script in a cold load").toBe(1);
    expect.soft(mainScriptAsks!.upgrade, "asks for the later folder's main script in an upgrade").toBe(1);
  });

  // B4502 (2), the bar written before any mend (Dec 8, 2026): `npm run build` makes the page the players get, so
  // every env table in the built main script (what `import.meta.env` is turned into where the code reads it
  // whole) says a production page: DEV false and PROD true; and there is at least one table to read, so the row
  // cannot pass on nothing. The row reads the built folder's files only (index.html, then the script it names).
  // WHAT WAS READ BEFORE THE BAR (MEASURED, three folders built by tools/build.mjs on the builder's machine,
  // the last 7:53:49 to 7:54:10 PM MT from the upper line's e2d1b74e): two tables, each DEV true, MODE
  // "production", PROD false; a plain `npx vite build` of the same tree differs from it in those 4 bytes only.
  // No line of src/ reads DEV or PROD from the table at e2d1b74e (searched), so no change in what the page does
  // is claimed for this; what the tables say is what is judged. It speaks for the folder in dist/ as it stands
  // when the row is read: a folder left from an older tools/build.mjs reads as that tool made it.
  it("B4502 (2): every env table in the built main script says a production page (DEV false, PROD true), and there is at least one", () => {
    const html = readFileSync(resolve(distDir, "index.html"), "utf8");
    const src = /<script[^>]*\bsrc="([^"]+\.js)"/.exec(html)?.[1];
    expect(src, "index.html names no script").toBeTruthy();
    const code = readFileSync(resolve(distDir, src!), "utf8");
    const truth = (v: string) => v === "!0" || v === "true";
    const tables = [...code.matchAll(/\bDEV:(!0|!1|true|false),MODE:[`"']([^`"']*)[`"'],PROD:(!0|!1|true|false)/g)].map((m) => ({ DEV: truth(m[1]), MODE: m[2], PROD: truth(m[3]) }));
    console.log(`B4502 (2) env tables in ${src}: ${tables.length} (bar: at least 1, each DEV false and PROD true): ${JSON.stringify(tables)}`);
    expect.soft(tables.length, "env tables found in the built main script").toBeGreaterThanOrEqual(1);
    expect.soft(tables.filter((t) => t.DEV).length, "env tables that say DEV true").toBe(0);
    expect.soft(tables.filter((t) => !t.PROD).length, "env tables that say PROD false").toBe(0);
  });

  it("B2881 (2) + B2907 (2a-c): loading label & brass bar cover whole wait without >1s stall, show on >0.5s warm loads, dim disabled Sit down, hide when ready, honour reduced-motion", async () => {
    try {
    const installObserver = async (page: import("playwright").Page) => {
      await page.addInitScript(() => {
        const state = {
          samples: [] as Array<{
            t: number;
            busy: boolean;
            disabled: boolean;
            sitOpacity: number;
            labelShown: boolean;
            labelText: string;
            barShown: boolean;
            barWidth: string;
            barBg: string;
            barTransition: string;
            barHeight: number;
            barTop: number;
            panelTop: number;
            labelTop: number;
            stageBottom: number;
          }>,
          pcts: [] as number[],
          pctChanges: [] as Array<{ t: number; pct: number }>,
          firstBusyAt: null as number | null,
          readyAt: null as number | null,
          reached100WhileBusy: false,
          firstLabelShownAt: null as number | null,
          lastLabelShownAt: null as number | null,
          rafGaps: [] as Array<{ from: number; to: number; dt: number }>,
          lastRafAt: null as number | null,
        };
        (window as unknown as { __loadObs: typeof state }).__loadObs = state;
        const sample = () => {
          const sit = document.getElementById("sit") as HTMLButtonElement | null;
          const label = document.getElementById("load-label");
          const bar = document.getElementById("load-bar");
          const panel = document.getElementById("panel");
          const stage = document.getElementById("stage");
          if (!sit) return;
          const isShown = (el: Element | null) => {
            if (!el) return false;
            const cs = getComputedStyle(el);
            return !(el as HTMLElement).hidden && cs.display !== "none" && cs.visibility !== "hidden";
          };
          const busy = sit.getAttribute("aria-busy") === "true";
          const disabled = sit.disabled;
          const sitOpacity = parseFloat(getComputedStyle(sit).opacity);
          const labelShown = isShown(label);
          const labelText = (label?.textContent ?? "").trim();
          const barShown = isShown(bar);
          const now = performance.now();
          if (disabled && state.firstBusyAt === null) state.firstBusyAt = now;
          if (!disabled && state.firstBusyAt !== null && state.readyAt === null) state.readyAt = now;
          if (labelShown) {
            if (state.firstLabelShownAt === null) state.firstLabelShownAt = now;
            state.lastLabelShownAt = now;
            const m = /^Loading the room (\d+)%$/.exec(labelText);
            if (m) {
              const p = Number(m[1]);
              state.pcts.push(p);
              const prev = state.pctChanges[state.pctChanges.length - 1];
              if (!prev || prev.pct !== p) state.pctChanges.push({ t: now, pct: p });
              if (p === 100 && disabled) state.reached100WhileBusy = true;
            }
          }
          const barCs = bar ? getComputedStyle(bar) : null;
          const barRect = bar ? bar.getBoundingClientRect() : null;
          const panelRect = panel ? panel.getBoundingClientRect() : null;
          const labelRect = label ? label.getBoundingClientRect() : null;
          const stageRect = stage ? stage.getBoundingClientRect() : null;
          if (state.samples.length < 400) {
            state.samples.push({
              t: now,
              busy,
              disabled,
              sitOpacity,
              labelShown,
              labelText,
              barShown,
              barWidth: bar ? (bar as HTMLElement).style.width : "",
              barBg: barCs?.backgroundColor ?? "",
              barTransition: barCs?.transitionDuration ?? "",
              barHeight: barRect?.height ?? 0,
              barTop: barRect?.top ?? 0,
              panelTop: panelRect?.top ?? 0,
              labelTop: labelRect?.top ?? 0,
              stageBottom: stageRect?.bottom ?? 0,
            });
          }
        };
        const mo = new MutationObserver(sample);
        const start = () => {
          if (document.body) mo.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
          const tick = () => {
            const now = performance.now();
            if (state.lastRafAt !== null && now - state.lastRafAt > 500) {
              state.rafGaps.push({ from: state.lastRafAt, to: now, dt: now - state.lastRafAt });
            }
            state.lastRafAt = now;
            sample();
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        };
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
        else start();
      });
    };

    // 1. Cold load
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(120_000);
    await installObserver(page);
    await page.goto(`${baseUrl}/?seed=2`, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => {
      const btn = document.getElementById("sit") as HTMLButtonElement | null;
      return Boolean(btn && !btn.disabled);
    });
    await page.waitForTimeout(200);
    const cold = await page.evaluate(() => {
      const obs = (window as unknown as {
        __loadObs: {
          samples: Array<{
            busy: boolean;
            disabled: boolean;
            sitOpacity: number;
            labelShown: boolean;
            labelText: string;
            barShown: boolean;
            barBg: string;
            barHeight: number;
            barTop: number;
            panelTop: number;
            labelTop: number;
            stageBottom: number;
          }>;
          pcts: number[];
          pctChanges: Array<{ t: number; pct: number }>;
          rafGaps: Array<{ from: number; to: number; dt: number }>;
          firstBusyAt: number | null;
          readyAt: number | null;
          reached100WhileBusy: boolean;
        };
      }).__loadObs;
      const label = document.getElementById("load-label");
      const bar = document.getElementById("load-bar");
      const sit = document.getElementById("sit") as HTMLButtonElement | null;
      const shownNow = (el: Element | null) =>
        Boolean(el && !(el as HTMLElement).hidden && getComputedStyle(el).display !== "none");
      const activeSpan = (a: number, b: number): number => {
        let frozen = 0;
        for (const g of obs.rafGaps) {
          const lo = Math.max(a, g.from);
          const hi = Math.min(b, g.to);
          if (hi > lo) frozen += hi - lo;
        }
        return Math.max(0, b - a - frozen);
      };
      let maxStallMs = 0;
      let maxActiveStallMs = 0;
      let maxStallInfo = "";
      for (let i = 1; i < obs.pctChanges.length; i++) {
        const a = obs.pctChanges[i - 1].t;
        const b = obs.pctChanges[i].t;
        const dt = b - a;
        const activeDt = activeSpan(a, b);
        if (dt > maxStallMs) maxStallMs = dt;
        if (activeDt > maxActiveStallMs) {
          maxActiveStallMs = activeDt;
          maxStallInfo = `${obs.pctChanges[i - 1].pct}%@${a.toFixed(0)}ms->${obs.pctChanges[i].pct}%@${b.toFixed(0)}ms (wall=${dt.toFixed(0)}ms, active=${activeDt.toFixed(0)}ms)`;
        }
      }
      if (obs.pctChanges.length && obs.readyAt !== null) {
        const last = obs.pctChanges[obs.pctChanges.length - 1];
        const dt = obs.readyAt - last.t;
        const activeDt = activeSpan(last.t, obs.readyAt);
        if (dt > maxStallMs) maxStallMs = dt;
        if (activeDt > maxActiveStallMs) {
          maxActiveStallMs = activeDt;
          maxStallInfo = `${last.pct}%@${last.t.toFixed(0)}ms->ready@${obs.readyAt.toFixed(0)}ms (wall=${dt.toFixed(0)}ms, active=${activeDt.toFixed(0)}ms)`;
        }
      }
      return {
        ...obs,
        maxStallMs,
        maxActiveStallMs,
        maxStallInfo,
        afterLabelShown: shownNow(label),
        afterBarShown: shownNow(bar),
        afterSitOpacity: sit ? parseFloat(getComputedStyle(sit).opacity) : 0,
      };
    });
    const busySamples = cold.samples.filter((s) => s.busy && s.disabled && s.labelShown);
    expect(busySamples.length).toBeGreaterThan(0);
    expect(cold.pcts.length).toBeGreaterThan(0);
    for (let i = 1; i < cold.pcts.length; i++) {
      expect(cold.pcts[i]).toBeGreaterThanOrEqual(cold.pcts[i - 1]);
    }
    expect(cold.reached100WhileBusy).toBe(true);
    expect(cold.afterLabelShown).toBe(false);
    expect(cold.afterBarShown).toBe(false);
    // B2907 (2a): never stands still for more than 1 s while loading (excluding SwiftShader's synchronous shader-compile freeze)
    console.log(`B2907 (2a) cold pctChanges=${cold.pctChanges.length}, maxActiveStallMs=${cold.maxActiveStallMs.toFixed(1)}, maxWallStallMs=${cold.maxStallMs.toFixed(1)} (${cold.maxStallInfo})`);
    expect(cold.maxActiveStallMs).toBeLessThanOrEqual(1000);
    // B2907 (2c): Sit down is dimmed while off, full opacity when enabled
    const firstBusy = busySamples[0];
    expect(firstBusy.sitOpacity).toBeLessThanOrEqual(0.6);
    expect(cold.afterSitOpacity).toBe(1);
    expect(firstBusy.barShown).toBe(true);
    expect(firstBusy.barBg).toBe("rgb(224, 173, 79)"); // var(--brass)
    expect(firstBusy.barHeight).toBeGreaterThan(0);
    expect(firstBusy.barHeight).toBeLessThanOrEqual(4);
    expect(Math.abs(firstBusy.barTop - firstBusy.panelTop)).toBeLessThanOrEqual(2);
    expect(firstBusy.labelTop).toBeGreaterThanOrEqual(firstBusy.stageBottom - 0.5);

    // Wait for SW ready so second load is genuinely warm
    await page.evaluate(async () => {
      if ("serviceWorker" in navigator) await navigator.serviceWorker.ready;
    });
    await page.waitForTimeout(800);

    // 2. Warm load (B2907 (2b): label & bar show whenever Sit down has been off > 0.5 s)
    const warmPage = await ctx.newPage();
    warmPage.setDefaultTimeout(120_000);
    await installObserver(warmPage);
    await warmPage.goto(`${baseUrl}/?seed=2`, { waitUntil: "domcontentloaded" });
    await warmPage.waitForFunction(() => {
      const btn = document.getElementById("sit") as HTMLButtonElement | null;
      return Boolean(btn && !btn.disabled);
    });
    const warm = await warmPage.evaluate(() => {
      const obs = (window as unknown as {
        __loadObs: { firstBusyAt: number | null; readyAt: number | null; firstLabelShownAt: number | null; lastLabelShownAt: number | null };
      }).__loadObs;
      const disabledMs = obs.firstBusyAt !== null && obs.readyAt !== null ? obs.readyAt - obs.firstBusyAt : 0;
      const shownMs =
        obs.firstLabelShownAt !== null && obs.lastLabelShownAt !== null
          ? obs.lastLabelShownAt - obs.firstLabelShownAt
          : 0;
      return { shown: obs.firstLabelShownAt !== null, shownMs, disabledMs };
    });
    console.log(`B2907 (2b) warm load: disabledMs=${warm.disabledMs.toFixed(1)}, shown=${warm.shown}, shownMs=${warm.shownMs.toFixed(1)}`);
    if (warm.disabledMs > 500) {
      expect(warm.shown).toBe(true);
    }
    await ctx.close();

    // 3. Reduced motion (cold load)
    const rmCtx = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: "reduce" });
    const rmPage = await rmCtx.newPage();
    rmPage.setDefaultTimeout(120_000);
    await installObserver(rmPage);
    await rmPage.goto(`${baseUrl}/?seed=2`, { waitUntil: "domcontentloaded" });
    await rmPage.waitForFunction(() => {
      const btn = document.getElementById("sit") as HTMLButtonElement | null;
      return Boolean(btn && !btn.disabled);
    });
    const rm = await rmPage.evaluate(() => {
      const obs = (window as unknown as {
        __loadObs: { samples: Array<{ busy: boolean; labelShown: boolean; barTransition: string }> };
      }).__loadObs;
      const busy = obs.samples.filter((s) => s.busy && s.labelShown);
      return { busyCount: busy.length, barTransition: busy[0]?.barTransition ?? "" };
    });
    expect(rm.busyCount).toBeGreaterThan(0);
    expect(rm.barTransition).toBe("0s");
    await rmCtx.close();
    } finally {
      // The last case: the close is inside this body and this case's limit (B4241 (1)); the
      // lines above are left at their own indent so that the change reads as these few lines.
      await closeAll();
    }
  }, 240_000);
});
