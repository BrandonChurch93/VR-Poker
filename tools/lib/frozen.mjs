// A built copy of the site that stays as it is while a long capture draws from it.
// The page of tools/lib/page.mjs is served from the working tree by a server that watches the files: a
// change under src while a clip is being drawn loads the page again and the capture fails (MEASURED,
// Dec 2, 2026: a merge into the working tree ended a clip 22 frames in). A capture that can run past one
// step builds the site once into its own working folder and draws from that copy; the copy's hash is its
// record of what code drew the frames.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { root } from "./paths.mjs";

/** Every file of a folder, sorted, as paths with forward slashes. */
export const filesOf = (dir) => {
  const out = [];
  const walk = (d) => {
    for (const name of readdirSync(d).sort()) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else out.push(relative(dir, p).split(sep).join("/"));
    }
  };
  walk(dir);
  return out.sort();
};

/** The hash of a built site: each file's path, a newline and its bytes, in the order of the paths. */
export const siteHash = (dir) => {
  const h = createHash("sha256");
  const files = filesOf(dir);
  let bytes = 0;
  for (const f of files) {
    const body = readFileSync(join(dir, f));
    bytes += body.length;
    h.update(f + "\n");
    h.update(body);
  }
  return { sha256: h.digest("hex"), files: files.length, bytes };
};

/** Builds the site as `npm run build` does, into another folder. dist/ is not touched. */
export const buildSite = async (outDir) => {
  const { build } = await import("vite");
  await build({ root, logLevel: "error", build: { outDir, emptyOutDir: true } });
  return siteHash(outDir);
};

/** Opens a built site in capture, as openPage of tools/lib/page.mjs opens the working tree. */
export const openSite = async (dir, { width = 1280, height = 720, tier = "rough", seed, query = {}, timeoutMs = 600000 } = {}) => {
  const { serve } = await import("../hostcheck.mjs");
  const { launch } = await import("./browser.mjs");
  const served = await serve(resolve(dir));
  const { browser, page, consoleLines } = await launch({ width: Math.min(width, 1920), height: Math.min(height, 1080) });
  const q = new URLSearchParams({ mode: "capture", tier, w: String(width), h: String(height), ...query });
  if (seed !== undefined && seed !== null) q.set("seed", String(seed));
  const close = async () => {
    await browser.close().catch(() => {});
    await served.close().catch(() => {});
  };
  try {
    await page.goto(`${served.address}?${q}`, { waitUntil: "load" });
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: timeoutMs });
    await page.evaluate(() => window.vrPoker.ready);
  } catch (e) {
    const tail = consoleLines.slice(-12).join("\n  ");
    await close();
    throw new Error(`The built page did not get ready: ${e.message}\n  ${tail}`);
  }
  return { page, browser, consoleLines, close, missing: served.missing };
};
