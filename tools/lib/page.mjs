// Opens the page in capture mode for a helper command: a built copy of the site, frozen for the run, on
// a free port, and the workspace's pinned browser drawing WebGL2 in software (kit/05-ARCHITECTURE.md,
// Stack). Nothing here waits on wall time except the build and the load.
import { createServer as netServer } from "node:net";
import { statfsSync, writeFileSync } from "node:fs";
import { browserVersion } from "./browser.mjs";
import { frozenSite, openSite } from "./frozen.mjs";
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

/**
 * Opens the page in capture. The page is a built copy of the site, made once for the process when the
 * first page is opened and served by a server that watches nothing: a file changed under src/ while a
 * run is going neither loads the page again nor changes what the run draws (tools/lib/frozen.mjs).
 * `from` is the tree that is built, the repo unless a test gives its own.
 */
export const openPage = async ({ width = 1280, height = 720, tier = "rough", seed, query = {}, timeoutMs = 600000, from = root } = {}) => {
  const site = await frozenSite(from);
  const opened = await openSite(site.dir, { width, height, tier, seed, query, timeoutMs, beside: [site.publicDir] });
  return { ...opened, site };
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
