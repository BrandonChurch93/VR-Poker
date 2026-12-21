// Run only from the project root. Output is written outside the clean checkout.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, statfsSync, writeFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import { build } from "esbuild";
import { launch } from "../../tools/lib/browser.mjs";

const parent = "b35812455096452a26e38f4b16f55222e0c9b11b";
const base = "c69f231d063abafb53430f3dfd9cfc36d78a1c8b";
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
if (git("rev-parse", "HEAD^") !== base || git("rev-parse", base + "^") !== parent ||
    git("rev-parse", base + "^{tree}") !== "1dc776994318f1ee258b73f1d68cafb4cfc4a8cf" ||
    git("diff", "--name-only", parent, base) !== "src/sound/player.ts\nsrc/sound/visibility.ts")
  throw Error("not the approved candidate on its exact parent");
const pinned = {
  [player]: "058c8beaec2cdc2e511491fca09a7de8ce0a4b5c",
  "src/sound/visibility.ts": "d2742c35f6254f98c75876d622b50735be949d08",
  "audio/FORMAT.json": "32db6a0b515180eb46200ead3eaf40f857f2bd29",
  "tests/B15760/PROTOCOL.md": "a5796e0b32b3661d1678c9880e6b71096197fbcc",
  "tests/B15760/run.mjs": "315c9abe533bd054bffbc5234d7ded371fb81c97",
  "tests/B15760/wake.mjs": "4a9e21b92f60a51f1d75fbc04b5e4e976abe419b",
};
for (const [file, expected] of Object.entries(pinned))
  if (git("rev-parse", "HEAD:" + file) !== expected || git("hash-object", file) !== expected) throw Error("blob drift: " + file);
const record = { parent, pinned, head: git("rev-parse", "HEAD"), tree: git("rev-parse", "HEAD^{tree}"),
  base, player: git("rev-parse", base + ":" + player),
  freeAtStart: freeBytes(), node: process.version, sha256: {}, listening: "UNKNOWN", liveTab: "UNKNOWN" };
if (git("diff", "--name-only", base, record.head).split("\n").some(p => !/^(tests|out)\/B15760\//.test(p))) throw Error("base drift");
const code = await build({
  entryPoints: ["tests/B15760/wake.mjs"], write: false, bundle: true, platform: "browser", format: "esm", target: "es2022",
  plugins: [{ name: "keep-dynamic", setup(b) {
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
