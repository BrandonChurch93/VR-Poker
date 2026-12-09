// B3531 (3), B3557 (3), B3573 (1): the built page's worker (dist/sw.js) read from outside, behind the live
// host's own header (Cache-Control: no-store, no ETag, no Last-Modified: MEASURED on the live address
// Dec 8, 2026, 4:31 AM MT), so the browser's HTTP cache keeps nothing and only the worker's bucket can.
//
// THE BARS. Written Dec 8, 2026, 4:59 AM MT, before any mend to the worker; none moves afterwards.
//   (a) The same folder opened a second time: 0 failed requests, 0 answers of 400 or more, 0 console errors;
//       the server is asked for no path outside the five the worker always fetches (index.html, sw.js,
//       packs/manifest.json, lobby-still.json, lobby-still.png); every entry in the worker's bucket has
//       the folder's bytes. The count that came from the bucket is printed.
//   (b) A browser that last held a folder with no worker opens this folder: 0 failed, 0 answers of 400 or
//       more, 0 console errors; every path the page asks is answered by the server from this folder in that
//       same load; the worker is in charge before that load is over; every entry in the bucket has this
//       folder's bytes.
//   (c) A browser that holds a folder WITH this worker opens a later folder (another commit, another script
//       name, one same-path file with other bytes): in the FIRST load after the change every path the page
//       asks is answered by the server from the later folder (nothing out of the older bucket), the changed
//       same-path file reaches the page with its new bytes, 0 failed, 0 answers of 400 or more, 0 console
//       errors; and the load after that asks the server for no path outside the five.
//
// The later folder of (c) is dist/ with, in memory only: the commit's letters replaced in sw.js,
// packs/manifest.json, lobby-still.json and the script; the script under another name and index.html
// pointing at it (the older name answers 404, as on the host after a publish); audio/manifest.json with one
// byte more at its end (still the same JSON).
// Dec 8, 2026, 5:09 AM MT, with the mend of B3573 (2): sw.js now names its script, so the later folder's
// sw.js carries the later script's name too, as a build of a later commit would. No bar above is touched.
//
// A CORRECTION, kept here by the lead's B3579 (5). My mail of Dec 8, 4:47 AM MT gave the second opening as
// "5 answers, 1.64 MB, 50 of 54 from the store": a smudged read (the probe asked every path again from inside
// the page after the first load, which put the script into the bucket). Read without that, here and outside:
// the second opening asked the server for 6 paths, the sixth the script (3.96 MB); the third for 5. The same
// mail's megabytes for builds with a worker (31.84 and 31.85 MB rough, 75.75 MB film) were under-counted
// (answers the worker gave were left out); by the server's own count a first load is 55 answers and
// 76.6 MB on rough, 131.68 MB on film (the folder of 8559124d, 4:49-4:55 AM MT).
import { existsSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { createServer, type Server } from "node:http";
import { extname, normalize, resolve } from "node:path";
import { distForThisTree, distOfTree } from "../tools/lib/diststamp.mjs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, BrowserContext, Page } from "playwright-core";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { launch } from "../tools/lib/browser.mjs";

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
  ".ttf": "font/ttf",
  ".bin": "application/octet-stream",
};
const THE_FIVE = ["/index.html", "/sw.js", "/packs/manifest.json", "/lobby-still.json", "/lobby-still.png"];
const CHANGED_SAME_PATH = "/audio/manifest.json";
const sha = (b: Buffer | Uint8Array) => createHash("sha256").update(b).digest("hex");
const asFile = (p: string) => (p.endsWith("/") ? `${p}index.html` : p);

interface Hit {
  path: string;
  status: number;
  sha256: string;
}
interface Load {
  pagePaths: string[];
  pageGot: Map<string, string | null>;
  server: Hit[];
  failed: string[];
  status400up: string[];
  errors: string[];
  controller: string | null;
  buckets: Record<string, [string, string][]>;
  seconds: number;
}

describe("B3531 (3): the built page's worker behind Cache-Control: no-store (warm load; first worker; a later folder)", () => {
  const distDir = resolve(process.cwd(), "dist");
  let server: Server;
  let baseUrl = "";
  let browser: Browser;
  let hits: Hit[] = [];
  /** What the server answers in place of dist/: a path's other bytes, or null for "not in this folder" (404). */
  let folder = new Map<string, Buffer | null>();

  const bytesOf = (urlPath: string): Buffer | null => {
    const p = asFile(urlPath);
    if (folder.has(p)) return folder.get(p) ?? null;
    const full = resolve(distDir, normalize(p.replace(/^\/+/, "")));
    if (!full.startsWith(distDir) || !existsSync(full) || statSync(full).isDirectory()) return null;
    return readFileSync(full);
  };

  beforeAll(async () => {
    // B4837: built anew also when the stamp beside dist is not the tree this runs on (before: only when a part was missing).
    distForThisTree({
      root: process.cwd(),
      command: "npm run build",
      present: () => existsSync(resolve(distDir, "packs/manifest.json")) && existsSync(resolve(distDir, "sw.js")),
    });
    server = createServer((req, res) => {
      const urlPath = asFile(decodeURIComponent((req.url || "/").split("?")[0]));
      const body = bytesOf(urlPath);
      if (!body) {
        hits.push({ path: urlPath, status: 404, sha256: "" });
        res.writeHead(404, { "cache-control": "no-store" });
        res.end("not found");
        return;
      }
      hits.push({ path: urlPath, status: 200, sha256: sha(body) });
      res.writeHead(200, {
        "content-type": MIME[extname(urlPath).toLowerCase()] || "application/octet-stream",
        "content-length": body.length,
        "cache-control": "no-store",
      });
      res.end(body);
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", () => r()));
    baseUrl = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
    const launched = await launch({ width: 1280, height: 720, frameLimit: false });
    browser = launched.browser;
    await launched.page.close();
  }, 240_000);

  // B4241 (1), a TEST change, the same as tests/page.contextlost's (fc4f7f78) and tests/page.soundlist's
  // (d3731cbf): the browser and the server are closed inside the last case's own body and its own limit when the
  // file is read whole; this hook then has nothing left to close. No limit is changed. Why: files of this shape
  // fell on "Hook timed out in 10000ms" in whole reads of the page group (Dec 8, 2026, the third reader's,
  // STATED by the lead); this file has not been seen to fall that way. A read that leaves the last case out
  // still closes here, under the hook's own 10 s.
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

  /** One load in a tab of its own (the tab before it is closed by the caller): the address opened, the page's
   *  files in (Sit offered), the worker's writes at rest; then what was asked, by the page and of the server. */
  const load = async (context: BrowserContext, query: string): Promise<{ page: Page; read: Load }> => {
    hits = [];
    const page = await context.newPage();
    page.setDefaultTimeout(180_000);
    const mine = (u: string) => u.startsWith(baseUrl);
    const pagePaths: string[] = [];
    const pageGot = new Map<string, string | null>();
    const bodies: Promise<void>[] = [];
    const failed: string[] = [];
    const status400up: string[] = [];
    const errors: string[] = [];
    page.on("response", (r) => {
      if (!mine(r.url())) return;
      const p = asFile(new URL(r.url()).pathname);
      pagePaths.push(p);
      if (r.status() >= 400) status400up.push(`${p} ${r.status()}`);
      if (p === CHANGED_SAME_PATH) {
        bodies.push(
          r.body().then(
            (b) => void pageGot.set(p, sha(b)),
            () => void pageGot.set(p, null),
          ),
        );
      }
    });
    page.on("requestfailed", (r) => {
      if (mine(r.url())) failed.push(`${new URL(r.url()).pathname} ${r.failure()?.errorText ?? ""}`);
    });
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
    });
    const t0 = Date.now();
    await page.goto(`${baseUrl}/?tier=rough&seed=7${query}`, { waitUntil: "load" });
    await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: Promise<unknown> } }).vrPoker?.ready));
    await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
    await page.waitForFunction(() => {
      const btn = document.getElementById("sit") as HTMLButtonElement | null;
      return Boolean(btn && !btn.disabled && btn.getAttribute("aria-busy") !== "true");
    });
    const seconds = (Date.now() - t0) / 1000;
    // The worker's writes at rest: the number of entries in all buckets the same over three reads a second apart.
    let last = -1;
    let same = 0;
    while (same < 3) {
      const n = await page.evaluate(async () => {
        let k = 0;
        for (const b of await caches.keys()) k += (await (await caches.open(b)).keys()).length;
        return k;
      });
      if (n === last) same++;
      else {
        same = 0;
        last = n;
      }
      await page.waitForTimeout(1000);
    }
    await Promise.all(bodies);
    const serverCut = [...hits];
    const held = await page.evaluate(async () => {
      const hex = async (buf: ArrayBuffer) =>
        [...new Uint8Array(await crypto.subtle.digest("SHA-256", buf))].map((x) => x.toString(16).padStart(2, "0")).join("");
      const buckets: Record<string, [string, string][]> = {};
      for (const k of await caches.keys()) {
        const c = await caches.open(k);
        const list: [string, string][] = [];
        for (const r of await c.keys()) {
          const res = await c.match(r);
          if (res) list.push([new URL(r.url).pathname, await hex(await res.arrayBuffer())]);
        }
        buckets[k] = list;
      }
      return { controller: navigator.serviceWorker?.controller?.scriptURL?.split("/").pop() ?? null, buckets };
    });
    return {
      page,
      read: {
        pagePaths: [...new Set(pagePaths)],
        pageGot,
        server: serverCut,
        failed,
        status400up,
        errors,
        controller: held.controller,
        buckets: held.buckets,
        seconds,
      },
    };
  };

  /** Bucket entries whose bytes are not the served folder's, as "bucket path". */
  const notTheFoldersBytes = (read: Load): string[] => {
    const out: string[] = [];
    for (const [name, list] of Object.entries(read.buckets)) {
      for (const [p, h] of list) {
        const want = bytesOf(p);
        if (!want || sha(want) !== h) out.push(`${name} ${p}`);
      }
    }
    return out;
  };
  const entries = (read: Load) => Object.values(read.buckets).reduce((n, l) => n + l.length, 0);
  const serverPaths = (read: Load) => [...new Set(read.server.map((h) => h.path))];
  /** Paths the page asked for that the server did not answer in that load: they came out of the browser's own store. */
  const notFromTheServer = (read: Load) => {
    const s = new Set(serverPaths(read));
    return read.pagePaths.filter((p) => !s.has(p));
  };

  /** dist/ as a later commit's folder (see the head of this file). Returns the later commit's letters. */
  const laterFolder = (): string => {
    const manifest = JSON.parse(readFileSync(resolve(distDir, "packs/manifest.json"), "utf8")) as { commit: string };
    const commitA = manifest.commit;
    const commitB = "b3531nxt".slice(0, commitA.length).padEnd(commitA.length, "0");
    const html = readFileSync(resolve(distDir, "index.html"), "utf8");
    const m = html.match(/src="\.\/(assets\/index-[^"]+\.js)"/);
    if (!m) throw new Error("index.html names no assets/index-*.js");
    const oldJs = `/${m[1]}`;
    const newJs = "/assets/index-b3531nxt.js";
    const swap = (rel: string) => Buffer.from(readFileSync(resolve(distDir, rel), "utf8").split(commitA).join(commitB));
    const next = new Map<string, Buffer | null>();
    // sw.js names its script since B3573 (2); a later build's worker names the later script.
    next.set("/sw.js", Buffer.from(swap("sw.js").toString("utf8").split(m[1]).join(newJs.slice(1))));
    next.set("/packs/manifest.json", swap("packs/manifest.json"));
    next.set("/lobby-still.json", swap("lobby-still.json"));
    next.set(newJs, swap(m[1]));
    next.set(oldJs, null);
    next.set("/index.html", Buffer.from(html.split(m[1]).join(newJs.slice(1))));
    next.set(CHANGED_SAME_PATH, Buffer.concat([readFileSync(resolve(distDir, CHANGED_SAME_PATH.slice(1))), Buffer.from("\n")]));
    folder = next;
    return commitB;
  };

  // B4837: the folder these rows read is the tree's own. The stamp the build leaves beside dist names the commit
  // and the uncommitted changes it was built from; this row is red when that is not the tree it runs on.
  it("B4837: the dist these rows read was built from the tree they run on (its commit and its uncommitted changes, by the stamp beside dist)", () => {
    const read = distOfTree({ root: process.cwd() });
    expect(read.why).toBe("");
    expect(read.ok).toBe(true);
  });

  it("(a) the same folder a second time: 0 failed, the server asked for none but the five, the bucket holds the folder's bytes", async () => {
    folder = new Map();
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    try {
      const cold = await load(context, "");
      await cold.page.close();
      const warm = await load(context, "");
      const outsideTheFive = serverPaths(warm.read).filter((p) => !THE_FIVE.includes(p));
      console.log(
        `B3531 (a) cold: page asked ${cold.read.pagePaths.length} paths, server answered ${cold.read.server.length}, ` +
          `${cold.read.failed.length} failed, bucket ${entries(cold.read)} entries, worker in charge ${cold.read.controller}, ${cold.read.seconds.toFixed(1)} s to Sit offered. ` +
          `warm: page asked ${warm.read.pagePaths.length} paths, server answered ${warm.read.server.length} (${serverPaths(warm.read).join(" ")}), ` +
          `${notFromTheServer(warm.read).length} of ${warm.read.pagePaths.length} paths from the bucket, ${warm.read.failed.length} failed, ` +
          `bucket ${entries(warm.read)} entries (${notTheFoldersBytes(warm.read).length} not the folder's bytes), ${warm.read.seconds.toFixed(1)} s to Sit offered`,
      );
      await warm.page.close();
      expect(cold.read.failed, "cold: failed requests").toEqual([]);
      expect(cold.read.status400up, "cold: answers of 400 or more").toEqual([]);
      expect(cold.read.errors, "cold: console errors").toEqual([]);
      expect(warm.read.failed, "warm: failed requests").toEqual([]);
      expect(warm.read.status400up, "warm: answers of 400 or more").toEqual([]);
      expect(warm.read.errors, "warm: console errors").toEqual([]);
      expect(outsideTheFive, "warm: paths asked of the server outside the five").toEqual([]);
      expect(warm.read.controller, "warm: the worker in charge").toBe("sw.js");
      expect(entries(warm.read), "warm: entries in the bucket").toBeGreaterThan(0);
      expect(notTheFoldersBytes(warm.read), "warm: bucket entries that are not the folder's bytes").toEqual([]);
    } finally {
      await context.close();
    }
  }, 300_000);

  it("(b) from a folder with no worker to this one: every path from the server, this folder's bytes, the worker in charge within the load", async () => {
    // The older folder: no worker is registered (?sw=0), and its audio/manifest.json has other bytes.
    folder = new Map<string, Buffer | null>([
      [CHANGED_SAME_PATH, Buffer.concat([readFileSync(resolve(distDir, CHANGED_SAME_PATH.slice(1))), Buffer.from("\n\n")])],
    ]);
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    try {
      const before = await load(context, "&sw=0");
      await before.page.close();
      expect(before.read.controller, "the older folder: no worker in charge").toBeNull();
      expect(entries(before.read), "the older folder: nothing in any bucket").toBe(0);
      expect(before.read.pagePaths, "the older folder's page asked for the same-path file").toContain(CHANGED_SAME_PATH);
      folder = new Map();
      const now = await load(context, "");
      const want = sha(readFileSync(resolve(distDir, CHANGED_SAME_PATH.slice(1))));
      console.log(
        `B3531 (b) this folder after one with no worker: page asked ${now.read.pagePaths.length} paths, server answered ${now.read.server.length}, ` +
          `${notFromTheServer(now.read).length} paths not from the server, ${now.read.failed.length} failed, worker in charge at the end of the load ${now.read.controller}, ` +
          `bucket ${entries(now.read)} entries (${notTheFoldersBytes(now.read).length} not the folder's bytes), ${CHANGED_SAME_PATH} reached the page as ${now.read.pageGot.get(CHANGED_SAME_PATH)?.slice(0, 12)} (this folder's ${want.slice(0, 12)})`,
      );
      await now.page.close();
      expect(now.read.failed, "failed requests").toEqual([]);
      expect(now.read.status400up, "answers of 400 or more").toEqual([]);
      expect(now.read.errors, "console errors").toEqual([]);
      expect(notFromTheServer(now.read), "paths the page asked that the server did not answer in this load").toEqual([]);
      expect(now.read.pageGot.get(CHANGED_SAME_PATH), `${CHANGED_SAME_PATH} as it reached the page`).toBe(want);
      expect(now.read.controller, "the worker in charge before the load is over").toBe("sw.js");
      expect(notTheFoldersBytes(now.read), "bucket entries that are not this folder's bytes").toEqual([]);
    } finally {
      await context.close();
    }
  }, 300_000);

  it("(c) from a folder with this worker to a later folder: the first load takes every path from the server, the changed same-path file arrives new", async () => {
    folder = new Map();
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    try {
      const held = await load(context, "");
      await held.page.close();
      expect(held.read.controller, "the held folder: the worker in charge").toBe("sw.js");
      expect(entries(held.read), "the held folder: entries in the bucket").toBeGreaterThan(0);
      expect(held.read.pagePaths, "the held folder's page asked for the same-path file").toContain(CHANGED_SAME_PATH);

      const commitB = laterFolder();
      const want = sha(bytesOf(CHANGED_SAME_PATH) as Buffer);
      const first = await load(context, "");
      await first.page.close();
      const second = await load(context, "");
      await second.page.close();
      const stale = notFromTheServer(first.read);
      const outsideTheFive = serverPaths(second.read).filter((p) => !THE_FIVE.includes(p));
      console.log(
        `B3531 (c) a later folder (${commitB}), first load: page asked ${first.read.pagePaths.length} paths, server answered ${first.read.server.length}, ` +
          `${stale.length} paths not from the server (${stale.slice(0, 6).join(" ")}${stale.length > 6 ? " ..." : ""}), ${first.read.failed.length} failed, ` +
          `${CHANGED_SAME_PATH} reached the page as ${first.read.pageGot.get(CHANGED_SAME_PATH)?.slice(0, 12)} (the later folder's ${want.slice(0, 12)}), ` +
          `buckets ${Object.keys(first.read.buckets).join(" ") || "none"}. second load: server answered ${second.read.server.length} (${outsideTheFive.length} paths outside the five), ` +
          `${second.read.failed.length} failed, buckets ${Object.keys(second.read.buckets).join(" ") || "none"} (${notTheFoldersBytes(second.read).length} entries not the later folder's bytes)`,
      );
      expect(first.read.failed, "first load: failed requests").toEqual([]);
      expect(first.read.status400up, "first load: answers of 400 or more").toEqual([]);
      expect(first.read.errors, "first load: console errors").toEqual([]);
      expect(first.read.pageGot.get(CHANGED_SAME_PATH), `first load: ${CHANGED_SAME_PATH} as it reached the page`).toBe(want);
      expect(stale, "first load: paths the page asked that the server did not answer (out of the older bucket)").toEqual([]);
      expect(second.read.failed, "second load: failed requests").toEqual([]);
      expect(second.read.status400up, "second load: answers of 400 or more").toEqual([]);
      expect(second.read.errors, "second load: console errors").toEqual([]);
      expect(outsideTheFive, "second load: paths asked of the server outside the five").toEqual([]);
      expect(notTheFoldersBytes(second.read), "second load: bucket entries that are not the later folder's bytes").toEqual([]);
      expect(Object.keys(second.read.buckets), "second load: the buckets held").toEqual([`vr-poker-${commitB}`]);
    } finally {
      folder = new Map();
      await context.close();
      // The last case: the close is inside this body and this case's limit (B4241 (1)).
      await closeAll();
    }
  }, 420_000);
});
