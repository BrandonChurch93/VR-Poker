// Opens the page in capture mode for a helper command: a Vite server on a free port and the workspace's
// pinned browser drawing WebGL2 in software (kit/05-ARCHITECTURE.md, Stack). Nothing here waits on wall
// time except the load itself.
import { createServer as netServer } from "node:net";
import { statfsSync, writeFileSync } from "node:fs";
import { createServer } from "vite";
import { launch, browserVersion } from "./browser.mjs";
import { root, config, commit, dirty, machine, mountainTime, agentName } from "./paths.mjs";
import { sha256File } from "./facts.mjs";
import { at } from "./paths.mjs";

export const freePort = () =>
  new Promise((resolve, reject) => {
    const s = netServer();
    s.once("error", reject);
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });

export const args = (argv = process.argv.slice(2)) => ({
  flag: (name, fallback) => {
    const i = argv.indexOf(`--${name}`);
    return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith("--") ? argv[i + 1] : fallback;
  },
  has: (name) => argv.includes(`--${name}`),
});

/** A size named in formats, or WIDTHxHEIGHT. */
export const formatOf = (text, cfg = config()) => {
  const named = cfg.formats[text];
  if (named && named.width) return { width: named.width, height: named.height, name: text };
  const m = /^(\d+)x(\d+)$/.exec(String(text));
  if (!m) throw new Error(`Format ${text} is neither a name in formats nor WIDTHxHEIGHT.`);
  return { width: Number(m[1]), height: Number(m[2]), name: text };
};

export const openPage = async ({ width = 1280, height = 720, tier = "rough", seed, query = {}, dist = false, timeoutMs = 600000 } = {}) => {
  const port = await freePort();
  const server = await createServer({ root, logLevel: "error", clearScreen: false, server: { host: "127.0.0.1", port, strictPort: true } });
  await server.listen();
  const { browser, page, consoleLines } = await launch({ width: Math.min(width, 1920), height: Math.min(height, 1080) });
  const q = new URLSearchParams({ mode: "capture", tier, w: String(width), h: String(height), ...query });
  if (seed !== undefined) q.set("seed", String(seed));
  const close = async () => {
    await browser.close().catch(() => {});
    await server.close().catch(() => {});
  };
  try {
    await page.goto(`http://127.0.0.1:${port}/?${q}`, { waitUntil: "load" });
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: timeoutMs });
    await page.evaluate(() => window.vrPoker.ready);
  } catch (e) {
    const tail = consoleLines.slice(-12).join("\n  ");
    await close();
    throw new Error(`The page did not get ready: ${e.message}\n  ${tail}`);
  }
  return { page, browser, server, port, consoleLines, close };
};

export const pngOf = (dataUrl) => Buffer.from(dataUrl.split(",")[1], "base64");
export const seconds = (since) => Number(process.hrtime.bigint() - since) / 1e9;
export const now = () => process.hrtime.bigint();

/** Free disk in GB where the repo is; every capture checks it against work.freeDiskGb. */
export const freeDiskGb = () => {
  const s = statfsSync(root);
  return (s.bavail * s.bsize) / 2 ** 30;
};

/** The record every output carries: code hashes, format, tier, machine. An output is reused only while it matches. */
export const record = (extra = {}) => ({
  made: mountainTime(),
  agent: agentName(),
  commit: commit() + (dirty() ? "+changes" : ""),
  configSha256: sha256File(at("config", "showcase.json")),
  lookSha256: sha256File(at("config", "look.json")),
  browser: browserVersion().version,
  machine: machine(),
  ...extra,
});
export const writeRecord = (file, extra) => writeFileSync(file + ".record.json", JSON.stringify(record(extra), null, 2) + "\n");
