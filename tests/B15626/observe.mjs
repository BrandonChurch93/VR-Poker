// Standalone evidence only. Run from a separate, clean AS checkout with an
// existing build:play: node /path/to/observe.mjs AS_SITE_SHA256
// SHA is tools/lib/frozen.mjs siteHash(dist). No build fallback or retry.
import { execFileSync } from "node:child_process";
import { readFileSync, statfsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const commit = "3951dcf5c745f6f0b6b1adb306f50587f3d40ad5";
const tree = "05926c2dff0c5d802e1ed667d6e69dd44a8af192";
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const expected = "502c3ed4a46650452db43455cbb0b832e4811257d7407da7a9f4814c9d91b716";
if (process.argv.length !== 3 || process.argv[2] !== expected) throw Error("Supply verified AS player SHA256");
if (git("rev-parse", "HEAD") !== commit || git("rev-parse", "HEAD^{tree}") !== tree ||
    git("status", "--porcelain", "--untracked-files=all")) throw Error("Not clean AS");
const { bavail, bsize } = statfsSync(root);
if (bavail * bsize < 5 * 1024 ** 3) throw Error("Need 5 GiB");
const lib = name => import(pathToFileURL(resolve("tools/lib", name + ".mjs")).href);
const { distOfTree } = await lib("diststamp");
const { missingParts } = await lib("builtsite");
const { siteHash, serveDirs } = await lib("frozen");
const { launch } = await lib("browser");
const reportDir = resolve("out/work/play");
const dist = resolve(reportDir, "site");
const stampPath = resolve(reportDir, "dist.stamp.json");
const mark = distOfTree({ root, distDir: dist, stampPath, embedded: true });
if (!mark.ok || mark.tree.changes || mark.stamp.commit !== commit ||
    mark.stamp.lobbyStill !== true || missingParts(dist).length)
  throw Error(mark.why || "Incomplete or dirty player");
// Both embedded variants set stamp.embedded. Distinguish the smaller shared
// player via its successful build report, then check the actual site bytes.
const report = JSON.parse(readFileSync(resolve(reportDir, "build.json"), "utf8"));
// tools/lib/paths.mjs commit() records git --short; pin this release's exact seven characters.
if (report.play !== true || report.embedded !== true || report.commit !== commit.slice(0, 7) ||
    !Array.isArray(report.fails) || report.fails.length || report.files !== 128 ||
    report.totalBytes !== 143864091) throw Error("Not the AS player release");
const site = siteHash(dist);
if (site.sha256 !== expected || site.files !== report.files || site.bytes !== report.totalBytes)
  throw Error("AS player digest or inventory mismatch");

// Installed after ready, so the existing engine listener precedes our rAF.
// Snapshot scalar values, not references to mutable World. Neither wrapper
// initiates a call. This is not a presentation, audio or GPU elapsed-time meter.
function observe(limitMs) {
  const api = window.vrPoker;
  const sit = document.querySelector("#sit");
  const view = document.querySelector("#view");
  const note = document.querySelector("#note");
  if (location.search || location.hash || !note.hidden || api.state().mode !== "live" ||
      document.body.dataset.page !== "first" || document.hidden) throw Error("Unexpected lobby");
  const proto = WebGL2RenderingContext.prototype;
  const poll = proto.getSyncParameter;
  const drawn = api.drawn;
  const rows = [], visibility = [];
  let clicked = null, polls = [], draws = [], raf, deadline, finish;
  window.observation = new Promise(resolve => { finish = resolve; });
  proto.getSyncParameter = function (...args) {
    if (this.canvas !== view || args[1] !== this.SYNC_STATUS) return Reflect.apply(poll, this, args);
    const start = performance.now();
    const value = Reflect.apply(poll, this, args);
    const end = performance.now();
    polls.push({ start, ms: end - start, status: value === this.UNSIGNALED ? "held" :
      value === this.SIGNALED ? "ready" : "other" });
    return value;
  };
  // AS main.ts writeNote: hidden note + no keys => onDrawn only.
  api.drawn = function (...args) {
    draws.push(performance.now());
    return Reflect.apply(drawn, this, args);
  };
  function changed() { visibility.push({ at: performance.now(), hidden: document.hidden }); }
  document.addEventListener("visibilitychange", changed);
  function done(reason) {
    cancelAnimationFrame(raf);
    clearTimeout(deadline);
    proto.getSyncParameter = poll;
    api.drawn = drawn;
    document.removeEventListener("visibilitychange", changed);
    finish({ reason, clicked, end: performance.now(), rows, visibility, trailing: { polls, draws } });
  }
  function sample(stamp) {
    const at = performance.now();
    if (at - clicked >= limitMs) return done("censored");
    const w = api.state();
    const { pending, over, view: table } = w.game;
    const hold = api.contextHold.state();
    const seated = document.body.dataset.page === "seated" && w.ui.screen === "seated";
    const ante = Boolean(seated && w.mode === "live" && !w.hands.autoplay && !over &&
      table && !table.nightOver && table.stage !== "pot" && pending?.actor === "You" && pending.what === "ante");
    const captions = w.ui.captions.map(({ lineId, fromTick, toTick, place }) =>
      ({ lineId, fromTick, toTick, placed: Boolean(place) }));
    const submitted = draws.length === 1 && !polls.some(p => p.status === "held");
    rows.push({ stamp, at, page: document.body.dataset.page, seated, hidden: document.hidden,
      losses: hold.losses, lost: hold.lost, tick: w.tick, captions, ante, polls, draws });
    polls = [];
    draws = [];
    if (!note.hidden) return done("invalid-note");
    if (ante && submitted && !hold.lost && !document.hidden) return done("ante-submitted");
    raf = requestAnimationFrame(sample);
  }
  sit.addEventListener("click", () => {
    clicked = performance.now();
    polls = [];
    draws = [];
    deadline = setTimeout(() => done("censored"), limitMs);
    raf = requestAnimationFrame(sample);
  }, { capture: true, once: true, passive: true });
}

const server = await serveDirs([dist]);
let session, watchdog;
async function visit() {
  session = await launch({ frameLimit: true });
  const { page, browser, consoleLines } = session;
  const started = performance.now();
  await page.goto(server.address, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForSelector("#sit:enabled", { timeout: 90000 });
  await page.evaluate(async () => { await window.vrPoker.ready; });
  await page.evaluate(observe, 150000);
  const lobbyMs = performance.now() - started;
  await page.locator("#sit").click({ timeout: 15000 });
  const trace = await page.evaluate(() => window.observation);
  return { commit, tree, site, browser: browser.version(), lobbyMs, trace,
    errors: consoleLines.filter(x => x.startsWith("pageerror:")) };
}
try {
  const result = await Promise.race([visit(), new Promise((_, reject) => {
    watchdog = setTimeout(() => reject(Error("Wall deadline; no inference")), 270000);
  })]);
  console.log(JSON.stringify(result));
} finally {
  clearTimeout(watchdog);
  await session?.close();
  await server.close();
}
