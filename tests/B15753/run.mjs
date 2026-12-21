// Run only from the project root. Output is written outside the clean checkout.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, statfsSync, writeFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import { build } from "esbuild";
import { launch } from "../../tools/lib/browser.mjs";

const base = "8033ffb77129cea58923c46891f30b8a0ec42382";
const earlier = "06b8e579de9aa29a9217eb6d246003b9b6d757f2";
const player = "src/sound/player.ts";
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const blob = ref => execFileSync("git", ["cat-file", "blob", ref], { maxBuffer: 8 * 2 ** 20 });
const freeBytes = () => {
  const { bsize, bavail } = statfsSync(".");
  if (bsize * bavail <= 5 * 2 ** 30) throw Error("not over 5 GiB free");
  return bsize * bavail;
};
const clean = () => {
  if (git("status", "--porcelain")) throw Error("uncommitted changes");
};
const path = resolve(process.argv[2] || ".");
if (existsSync(path) || path.startsWith(process.cwd() + sep)) throw Error("need a new path outside checkout");
clean();
const record = { head: git("rev-parse", "HEAD"), tree: git("rev-parse", "HEAD^{tree}"),
  base, earlier, player: git("rev-parse", base + ":" + player), earlierPlayer: git("rev-parse", earlier + ":" + player),
  freeAtStart: freeBytes(), node: process.version, sha256: {}, listening: "UNKNOWN", liveTab: "UNKNOWN" };
if (git("diff", "--name-only", base, record.head).split("\n").some(p => !/^(tests|out)\/B15753\//.test(p))) throw Error("base drift");
if (git("diff", "--name-only", earlier, base, "--", "src", "tools", "config", "script", "sound", "public/audio") !== player)
  throw Error("BE control must differ only in the player");

const code = await build({
  entryPoints: ["tests/B15753/wake.mjs"], write: false, bundle: true, platform: "browser", format: "esm", target: "es2022",
  plugins: [{ name: "comparison", setup(b) {
    // Load the unmodified previous source in memory alongside the candidate.
    b.onResolve({ filter: /^be-control$/ }, () => ({ path: player, namespace: "BE" }));
    b.onLoad({ filter: /.*/, namespace: "BE" }, () => ({
      contents: blob(earlier + ":" + player), loader: "ts", resolveDir: resolve("src/sound"),
    }));
    b.onResolve({ filter: /.*/ }, a => a.kind === "dynamic-import" ? { path: a.path, external: true } : undefined);
  } }],
});

// Only a blank intercepted origin for native AudioWorklet. No server or game page.
const files = new Map();
for (const key of ["manifest.json", ...["opus", "mp3"].flatMap(set =>
  ["decode-test", "sfx/bed.room_tone", "sfx/street.siren_pass", "voice/A5.31", "voice/B7.02"]
    .map(name => set + "/" + name + (set === "opus" ? ".ogg" : ".mp3")))]) {
  const filename = "public/audio/" + key, body = blob(base + ":" + filename);
  record.sha256[filename] = createHash("sha256").update(body).digest("hex");
  files.set("/audio/" + key, body);
}
const browserJob = await launch();
try {
  const { page, browser, consoleLines } = browserJob;
  record.browser = browser.version();
  const host = "http://localhost";
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin !== host) return route.abort();
    if (url.pathname === "/") return route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Offline wake measurements</title>" });
    const body = files.get(url.pathname);
    return body ? route.fulfill({ body }) : route.abort();
  });
  await page.exposeFunction("freeBytes", freeBytes);
  await page.goto(host);
  record.sets = await page.evaluate(async source => {
    const probe = await import(URL.createObjectURL(new Blob([source], { type: "text/javascript" })));
    return probe.run();
  }, code.outputFiles[0].text);
  record.console = consoleLines;
  record.passed = record.sets.every(set => !set.faults.length) && !consoleLines.some(s => s.startsWith("pageerror:"));
} finally {
  await browserJob.close();
}
clean();
writeFileSync(path, JSON.stringify(record, null, 2) + "\n", { flag: "wx" });
console.log(record.head, record.browser, record.sets.map(s => [s.route.set, s.arms.length, s.faults]));
if (!record.passed) process.exitCode = 1;
