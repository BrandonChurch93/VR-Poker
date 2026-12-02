// Shared paths and small helpers for the helper commands in tools/.
import { readFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import os from "node:os";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const at = (...p) => join(root, ...p);
export const readJson = (...p) => JSON.parse(readFileSync(at(...p), "utf8"));
export const config = () => readJson("config", "showcase.json");
export const ensureDir = (dir) => {
  mkdirSync(dir, { recursive: true });
  return dir;
};
export const workDir = (...p) => ensureDir(at("out", "work", ...p));

export const mountainTime = (d = new Date()) =>
  new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Boise",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d) + " MT";

export const git = (...args) => {
  try {
    return execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
  } catch {
    return "";
  }
};
export const commit = () => git("rev-parse", "--short", "HEAD") || "no-commit";
export const dirty = () => git("status", "--porcelain").length > 0;

export const machine = () => ({
  host: os.hostname(),
  cpu: os.cpus()[0]?.model ?? "unknown",
  cores: os.cpus().length,
  memoryGb: Math.round((os.totalmem() / 2 ** 30) * 10) / 10,
  platform: `${os.platform()} ${os.release()}`,
  node: process.version,
});

// The agent's name, for logs: set VRPOKER_AGENT in an agent's shell; the lead is "lead".
export const agentName = () => process.env.VRPOKER_AGENT || "lead";

// Finds the browser the driver uses: one the build installed, else the workspace's own.
export const findBrowser = () => {
  const candidates = [];
  if (process.env.VRPOKER_BROWSER) candidates.push(process.env.VRPOKER_BROWSER);
  const scan = (base) => {
    if (!existsSync(base)) return;
    for (const d of readdirSync(base).sort().reverse()) {
      if (!/^chromium-\d+$/.test(d)) continue;
      for (const sub of ["chrome-linux64", "chrome-linux"]) candidates.push(join(base, d, sub, "chrome"));
    }
  };
  scan(at(".tools", "browsers"));
  scan(join(os.homedir(), ".cache", "ms-playwright"));
  for (const c of ["/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome"]) candidates.push(c);
  const found = candidates.find((c) => existsSync(c));
  if (!found) throw new Error("No browser found. Install one into .tools/browsers (tools/install-browser.sh) or set VRPOKER_BROWSER.");
  return found;
};
