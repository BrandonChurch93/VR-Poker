// B2457 (2): Pre-baked lossless WebP pictures for the 14 material layers, the dartboard, and the
// fixed-size backings.
// (a) Each stored picture, read back in the browser the way the page loads it (no colour conversion,
//     no premultiplied alpha), equals value for value what its maker draws at that size on that tier.
// (b) On a load of the built page no maker runs for a stored recipe.
// (c) A missing stored file falls back to the maker and says so once in the console.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
// @ts-expect-error plain JavaScript browser launcher
import { launch } from "../tools/lib/browser.mjs";
// @ts-expect-error plain JavaScript frozen site builder
import { frozenSite } from "../tools/lib/frozen.mjs";
import { config } from "../src/core/config";
import { KINDS } from "../src/scenes/table/kinds";
import { makeLayer } from "../src/world/textures";
import { materialNumbers, type MaterialName } from "../src/world/look";
import { dartboardTexture } from "../src/scenes/room/dartboard";
import { drawBacking, makePixels } from "../src/ui/lettering/lettering";
import { capPxFor, captionCard, helpCard, rankingCard, rankingCardInsideLeft, rankingCardOutside } from "../src/ui/cards";

const ROOT = path.resolve(import.meta.dirname, "..");
const BAKED_DIR = path.join(ROOT, "public", "baked");

/** Builds the current tree once per process via frozenSite() so tests never depend on a stale dist/ on disk (B2569 (4)). */
const resolvePrebakeSiteDirs = async (_diskDistDir?: string): Promise<string[]> => {
  const site = await frozenSite(ROOT);
  return [site.dir, site.publicDir];
};

const MIME: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".glb": "model/gltf-binary",
  ".ogg": "audio/ogg",
  ".wasm": "application/wasm",
  ".ttf": "font/ttf",
};

const serveDir = async (
  dir: string | readonly string[],
  opts?: { missingUrls?: ReadonlySet<string> },
): Promise<{ url: string; close: () => Promise<void> }> => {
  const roots = (Array.isArray(dir) ? dir : [dir]).map((d) => path.resolve(d));
  const server = http.createServer((req, res) => {
    const urlPath = (req.url || "/").split("?")[0];
    if (opts?.missingUrls?.has(urlPath)) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    const rel = urlPath === "/" ? "index.html" : decodeURIComponent(urlPath);
    const filePath = roots
      .map((r) => ({ r, f: path.join(r, rel) }))
      .find(({ r, f }) => f.startsWith(r) && fs.existsSync(f) && !fs.statSync(f).isDirectory())?.f;
    if (!filePath) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address() as { port: number };
  return {
    url: `http://127.0.0.1:${addr.port}`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
};

describe("B2457 (2): pre-baked lossless WebP pictures", () => {
  it("(a) each stored picture read back in the browser equals its maker value for value on both tiers", async () => {
    const manifestPath = path.join(BAKED_DIR, "manifest.json");
    expect(fs.existsSync(manifestPath)).toBe(true);
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
      layers: Record<string, { file: string; px: number; slope: number }>;
      dartboard: Record<string, { file: string; size: number }>;
      backings: Record<string, { file: string; width: number; height: number; kind: "soft" | "card"; capPx: number; ground?: [number, number, number] }>;
    };

    expect(Object.keys(manifest.layers).length).toBe(28); // 14 recipes x 2 tiers
    expect(Object.keys(manifest.dartboard).length).toBe(2); // rough 256, film 512
    expect(Object.keys(manifest.backings).length).toBeGreaterThanOrEqual(8);

    const srv = await serveDir(BAKED_DIR);
    const b = await launch({ width: 320, height: 240 });
    try {
      await b.page.goto(`${srv.url}/manifest.json`);

      // Decode helper inside browser: exact same path as page loader (no colour conversion, no premultiplied alpha).
      const decodeInBrowser = async (file: string, width: number, height: number): Promise<Uint8Array> => {
        const b64 = await b.page.evaluate(async ({ url, w, h }: { url: string; w: number; h: number }) => {
          const resp = await fetch(url);
          if (!resp.ok) throw new Error(`HTTP ${resp.status} for ${url}`);
          const blob = await resp.blob();
          const bmp = await createImageBitmap(blob, { premultiplyAlpha: "none", colorSpaceConversion: "none" });
          const cv = document.createElement("canvas");
          cv.width = w;
          cv.height = h;
          const gl = cv.getContext("webgl2", { premultipliedAlpha: false })!;
          const tex = gl.createTexture()!;
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp);
          bmp.close();
          const fbo = gl.createFramebuffer()!;
          gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
          const out = new Uint8Array(w * h * 4);
          gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, out);
          gl.deleteFramebuffer(fbo);
          gl.deleteTexture(tex);
          // Return base64 in chunks to avoid call-stack overflow
          let s = "";
          const chunk = 0x8000;
          for (let i = 0; i < out.length; i += chunk) {
            s += String.fromCharCode(...out.subarray(i, i + chunk));
          }
          return btoa(s);
        }, { url: `${srv.url}/${file}`, w: width, h: height });
        return Uint8Array.from(Buffer.from(b64, "base64"));
      };

      // 1. All 14 material layers x 2 tiers
      for (const [key, entry] of Object.entries(manifest.layers)) {
        const name = key.slice(0, key.lastIndexOf(".")) as MaterialName;
        const expected = makeLayer(materialNumbers(name).layer, entry.px);
        expect(entry.slope).toBe(expected.slope);
        const actual = await decodeInBrowser(entry.file, entry.px, entry.px);
        expect(Buffer.compare(actual, expected.data), `layer ${key} byte mismatch`).toBe(0);
      }

      // 2. Dartboard x 2 tiers
      for (const tier of ["rough", "film"] as const) {
        const size = tier === "rough" ? 256 : 512;
        const entry = manifest.dartboard[String(size)];
        expect(entry).toBeDefined();
        const expected = dartboardTexture(tier).image.data as Uint8Array;
        const actual = await decodeInBrowser(entry.file, size, size);
        expect(Buffer.compare(actual, expected), `dartboard ${tier} byte mismatch`).toBe(0);
      }

      // 3. All fixed-size backings
      for (const [key, entry] of Object.entries(manifest.backings)) {
        const expected = makePixels(entry.width, entry.height);
        drawBacking(expected, entry.kind, entry.capPx, false, entry.ground);
        const actual = await decodeInBrowser(entry.file, entry.width, entry.height);
        expect(
          Buffer.compare(actual, Buffer.from(expected.data.buffer, expected.data.byteOffset, expected.data.byteLength)),
          `backing ${key} byte mismatch`,
        ).toBe(0);
      }

      // Sanity: confirm every fixed-size card on both tiers maps to a manifest entry
      for (const tier of ["rough", "film"] as const) {
        const baseCap = capPxFor(tier, config);
        const [panelW, , panelH] = KINDS.ranking_card.size;
        const aspect = panelW / panelH;
        const rcCap = tier === "rough" ? Math.max(24, Math.round(baseCap * (46 / 70))) : baseCap;
        const cards = [
          rankingCard(rcCap, false, aspect),
          rankingCardInsideLeft(baseCap, aspect),
          rankingCardOutside(baseCap, aspect),
          helpCard({ capPx: baseCap, hold: null }),
          captionCard({ rows: ["There he is!"], face: null, speaker: "donnie", capPx: baseCap, config }),
        ];
        for (const c of cards) {
          const match = Object.values(manifest.backings).some((e) => e.width === c.pixels.width && e.height === c.pixels.height);
          expect(match, `missing backing for ${tier} ${c.pixels.width}x${c.pixels.height}`).toBe(true);
        }
      }
    } finally {
      await b.browser.close();
      await srv.close();
    }
  }, 120000);

  it("(b) on a load of the built page no maker runs for a stored recipe", async () => {
    const siteDirs = await resolvePrebakeSiteDirs();
    expect(fs.existsSync(path.join(siteDirs[0], "index.html"))).toBe(true);
    const srv = await serveDir(siteDirs);
    const b = await launch({ width: 1280, height: 720, frameLimit: true });
    try {
      await b.page.goto(`${srv.url}/?seed=1987`, { waitUntil: "domcontentloaded" });
      await b.page.waitForFunction(
        () => !!(window as unknown as { vrPoker?: { ready?: Promise<unknown> } }).vrPoker?.ready,
        undefined,
        { polling: 50, timeout: 60000 },
      );
      await b.page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
      const stats = await b.page.evaluate(() => (window as unknown as { __vrPokerBaked?: {
        loadedLayers: string[];
        loadedDartboards: number[];
        loadedBackings: string[];
        makerLayers: string[];
        makerDartboards: number[];
        makerBackings: string[];
        fallbacks: string[];
      } }).__vrPokerBaked);
      expect(stats).toBeDefined();
      expect(stats!.loadedLayers.length).toBe(14);
      expect(stats!.loadedDartboards).toContain(256);
      expect(stats!.loadedBackings.length).toBeGreaterThanOrEqual(4);
      expect(stats!.makerLayers).toEqual([]);
      expect(stats!.makerDartboards).toEqual([]);
      expect(stats!.makerBackings).toEqual([]);
      expect(stats!.fallbacks).toEqual([]);
    } finally {
      await b.browser.close();
      await srv.close();
    }
  }, 90000);

  it("(c) a missing stored file falls back to the maker and says so once in the console", async () => {
    const siteDirs = await resolvePrebakeSiteDirs();
    expect(fs.existsSync(path.join(siteDirs[0], "index.html"))).toBe(true);
    const missing = new Set(["/baked/layer.wood.512.webp", "/baked/dartboard.256.webp"]);
    const srv = await serveDir(siteDirs, { missingUrls: missing });
    const b = await launch({ width: 1280, height: 720, frameLimit: true });
    const warnings: string[] = [];
    b.page.on("console", (msg: { type: () => string; text: () => string }) => {
      if (msg.type() === "warning") warnings.push(msg.text());
    });
    try {
      await b.page.goto(`${srv.url}/?seed=1987`, { waitUntil: "domcontentloaded" });
      await b.page.waitForFunction(
        () => !!(window as unknown as { vrPoker?: { ready?: Promise<unknown> } }).vrPoker?.ready,
        undefined,
        { polling: 50, timeout: 60000 },
      );
      await b.page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
      const stats = await b.page.evaluate(() => (window as unknown as { __vrPokerBaked?: {
        makerLayers: string[];
        makerDartboards: number[];
        fallbacks: string[];
      } }).__vrPokerBaked);
      expect(stats).toBeDefined();
      expect(stats!.makerLayers).toContain("wood.512");
      expect(stats!.makerDartboards).toContain(256);
      const woodWarns = warnings.filter((w) => w.includes("wood.512"));
      const dartWarns = warnings.filter((w) => w.includes("dartboard.256"));
      expect(woodWarns.length).toBe(1);
      expect(dartWarns.length).toBe(1);
    } finally {
      await b.browser.close();
      await srv.close();
    }
  }, 90000);

  it("(d) built-page resolution does not depend on whatever stale folder lies at dist/ on disk", async () => {
    const staleDir = fs.mkdtempSync(path.join(ROOT, ".tmp-prebake-stale-"));
    try {
      fs.writeFileSync(path.join(staleDir, "index.html"), "<!doctype html><!-- stale-dist-folder -->");
      const dirs = await resolvePrebakeSiteDirs(staleDir);
      const htmlPath = dirs.map((d) => path.join(d, "index.html")).find((p) => fs.existsSync(p));
      expect(htmlPath, "must resolve a built index.html").toBeDefined();
      const html = fs.readFileSync(htmlPath!, "utf8");
      expect(html, "must not serve a stale dist/ folder from disk").not.toContain("<!-- stale-dist-folder -->");
      expect(dirs[0], "must not point at the stale disk dist/ directory").not.toBe(staleDir);
    } finally {
      fs.rmSync(staleDir, { recursive: true, force: true });
    }
  }, 60000);
});
