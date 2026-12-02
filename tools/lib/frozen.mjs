// A built copy of the site that stays as it is while a long capture draws from it.
// The page of tools/lib/page.mjs is served from the working tree by a server that watches the files: a
// change under src while a clip is being drawn loads the page again and the capture fails (MEASURED,
// Dec 2, 2026: a merge into the working tree ended a clip 22 frames in). A capture that can run past one
// step builds the site once into its own working folder and draws from that copy; the copy's hash is its
// record of what code drew the frames. Every helper command's page (openPage of tools/lib/page.mjs) is
// drawn from such a copy too: one for the process, built at the first open (frozenSite below).
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { extname, join, normalize, relative, resolve, sep } from "node:path";
import { root, workDir } from "./paths.mjs";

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

/**
 * Builds the site as `npm run build` does, into another folder. dist/ is not touched.
 * `from` is the tree that is built (the repo unless a test gives its own); `publicToo: false` leaves
 * public/ out of the copy, for a page that is served with public/ beside it.
 */
export const buildSite = async (outDir, { from = root, publicToo = true } = {}) => {
  const { build } = await import("vite");
  const own = resolve(from) === resolve(root);
  await build({ root: from, logLevel: "error", ...(own ? {} : { configFile: false, base: "./" }), build: { outDir, emptyOutDir: true, copyPublicDir: publicToo, ...(own ? {} : { target: "es2022" }) } });
  return siteHash(outDir);
};

const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".glb": "model/gltf-binary", ".wasm": "application/wasm", ".wav": "audio/wav", ".mp3": "audio/mpeg", ".opus": "audio/ogg", ".ogg": "audio/ogg", ".woff2": "font/woff2", ".ktx2": "image/ktx2", ".bin": "application/octet-stream" };

/** Serves files from the first of `dirs` that has them, on a free port of this machine. Nothing is watched. */
export const serveDirs = (dirs) =>
  new Promise((done, fail) => {
    const roots = dirs.map((d) => resolve(d));
    const missing = [];
    const server = createServer((req, res) => {
      let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (path.endsWith("/")) path += "index.html";
      const file = roots.map((d) => ({ d, f: normalize(join(d, path)) })).find(({ d, f }) => f.startsWith(d + sep) && existsSync(f) && statSync(f).isFile());
      if (!file) {
        missing.push(path);
        res.writeHead(404).end("not found");
        return;
      }
      const body = readFileSync(file.f);
      res.writeHead(200, { "content-type": types[extname(file.f).toLowerCase()] ?? "application/octet-stream", "content-length": body.length, "cache-control": "no-store" }).end(body);
    });
    server.once("error", fail);
    server.listen(0, "127.0.0.1", () => done({ server, missing, port: server.address().port, address: `http://127.0.0.1:${server.address().port}/`, close: () => new Promise((r) => (server.closeAllConnections?.(), server.close(r))) }));
  });

// One frozen copy for each tree a process draws from: built at the first open, used by every later open
// of the same process, deleted when the process ends. public/ is not copied (it can be hundreds of MB);
// it is served from where it is, beside the copy.
const copies = new Map();
const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === "EPERM";
  }
};
/** Copies left by a process that was killed before it could delete its own. */
const sweep = (dir) => {
  for (const name of readdirSync(dir)) {
    const m = /^p(\d+)\./.exec(name);
    if (m && !alive(Number(m[1]))) rmSync(join(dir, name), { recursive: true, force: true });
  }
};
process.on("exit", () => {
  for (const made of copies.values()) if (made.dir) rmSync(made.dir, { recursive: true, force: true });
});

/** The process's frozen copy of a tree: { dir, publicDir, sha256, files, bytes, seconds }. Built once. */
export const frozenSite = (from = root) => {
  const key = resolve(from);
  if (!copies.has(key)) {
    const made = { dir: null };
    made.ready = (async () => {
      const t0 = process.hrtime.bigint();
      const home = workDir("site");
      sweep(home);
      made.dir = mkdtempSync(join(home, `p${process.pid}.`));
      const hash = await buildSite(made.dir, { from: key, publicToo: false });
      return { dir: made.dir, publicDir: join(key, "public"), ...hash, seconds: Number(process.hrtime.bigint() - t0) / 1e9 };
    })();
    copies.set(key, made);
  }
  return copies.get(key).ready;
};
/** Lets go of a tree's frozen copy, so the next open builds the tree as it is then. */
export const dropSite = async (from = root) => {
  const key = resolve(from);
  const made = copies.get(key);
  if (!made) return;
  copies.delete(key);
  await made.ready.catch(() => {});
  if (made.dir) rmSync(made.dir, { recursive: true, force: true });
};

/** Opens a built site in capture, as openPage of tools/lib/page.mjs opens the working tree. */
export const openSite = async (dir, { width = 1280, height = 720, tier = "rough", seed, query = {}, timeoutMs = 600000, beside = [] } = {}) => {
  const { launch } = await import("./browser.mjs");
  const served = await serveDirs([dir, ...beside.filter((d) => existsSync(d))]);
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
  return { page, browser, consoleLines, close, missing: served.missing, port: served.port, server: served.server };
};
