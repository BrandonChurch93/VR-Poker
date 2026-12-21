// Run from repository root. The output must be new and outside this checkout.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statfsSync, writeFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import { build } from "esbuild";
import { launch } from "../../tools/lib/browser.mjs";

const base = "bfe51591be151904b6526eb98017260fc525c88d";
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const clean = () => {
  if (git("status", "--porcelain")) throw Error("dirty checkout");
};
function disk() {
  const { bavail, bsize } = statfsSync(".");
  if (bavail * bsize < 5 * 2 ** 30) throw Error("under 5 GiB");
  return bavail * bsize;
}
const file = resolve(process.argv[2] || ".");
if (existsSync(file) || file.startsWith(process.cwd() + sep)) throw Error("give a new result path outside the checkout");
clean();
const head = git("rev-parse", "HEAD");
const changed = git("diff", "--name-only", base, head).split("\n");
if (changed.some(path => !/^(tests|out)\/B15740\//.test(path))) throw Error("unexpected build delta");
const record = { base, baseTree: git("rev-parse", base + "^{tree}"), head, tree: git("rev-parse", "HEAD^{tree}"),
  node: process.version, freeAtStart: disk(), files: {}, listening: "UNKNOWN", headset: "UNKNOWN" };
const built = await build({ entryPoints: ["tests/B15740/measure.mjs"], bundle: true, write: false,
  platform: "browser", format: "esm", target: "es2022", define: { "import.meta.env.BASE_URL": '"/"' },
  // The room's drawing modules are lazy. No graphics entry point runs in this audio-only test.
  plugins: [{ name: "leave-lazy", setup(b) {
    b.onResolve({ filter: /.*/ }, a => a.kind === "dynamic-import" ? { path: a.path, external: true } : undefined);
  } }] });
const job = await launch();
try {
  record.browser = job.browser.version();
  const { page } = job;
  // Intercept the blank secure origin and an exact file allowlist. No server or live game.
  const origin = "http://localhost";
  await page.route("**/*", route => {
    const u = new URL(route.request().url());
    if (u.origin !== origin) return route.abort();
    if (u.pathname === "/") return route.fulfill({ contentType: "text/html", body: "<!doctype html><title>Offline PCM</title>" });
    if (!/^\/audio\/(manifest\.json|(opus|mp3)\/(decode-test|sfx\/(money\.handle\.[123]|bed\.room_tone))\.(ogg|mp3))$/.test(u.pathname)) return route.abort();
    const path = "public" + u.pathname;
    const body = readFileSync(path);
    record.files[path] = createHash("sha256").update(body).digest("hex");
    return route.fulfill({ body });
  });
  await page.exposeFunction("freeBytes", disk);
  await page.goto(origin);
  record.results = await page.evaluate(async code => {
    const probe = await import(URL.createObjectURL(new Blob([code], { type: "text/javascript" })));
    return probe.measure();
  }, built.outputFiles[0].text);
  record.console = job.consoleLines;
  record.passed = record.results.every(set => !set.faults.length) && !record.console.some(x => x.startsWith("pageerror:"));
} finally {
  await job.close();
}
clean();
writeFileSync(file, JSON.stringify(record, null, 2) + "\n", { flag: "wx" });
console.log(record.head, record.browser, record.results.map(x => [x.start.set, x.cases.length, x.faults]));
if (!record.passed) process.exitCode = 1;
