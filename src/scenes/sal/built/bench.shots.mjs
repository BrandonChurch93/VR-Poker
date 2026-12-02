#!/usr/bin/env node
// STILLS OF THE BUILT SAL FROM THE BENCH PAGE (bench.html), for the lead. Not for Brandon.
//
//   node src/scenes/sal/built/bench.shots.mjs [--files out/work] [--to out/work/sal_bench] [--port 5197]
//        [--only d179,d179rest,rest,hands,look] [--cloth file] [--grade aces] [--note "head of <commit>"]
//
// It starts the dev server, opens the bench page in the workspace's own browser (launch, with the
// frame limit left on: tools/lib/browser.mjs) and asks it for pictures:
//   d179   the row D1.79 at ten frames of its baked face file, smooth (the frame itself, not its step),
//          from the player's eye, the head large
//   rest   his rest pose (no line, the home pose) from the player's eye, the whole of him
//   hands  three performances that use his hands, each at its first, middle and last step
// Every picture goes to --to/<set>/ as a PNG, with shots.json: every number the page gave.
// bench.sheets.py then lays them out and counts changed pixels. Nothing here says how a picture looks.
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { launch } from "../../../../tools/lib/browser.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const args = {};
for (let i = 2; i < process.argv.length; i++) if (process.argv[i].startsWith("--")) args[process.argv[i].slice(2)] = process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[++i] : true;
const files = args.files || "out/work";
const out = path.resolve(ROOT, args.to || "out/work/sal_bench");
const port = Number(args.port || 5197);
const only = String(args.only || "d179,rest,hands").split(",");
export const D179_FRAMES = [49, 52, 63, 68, 87, 131, 167, 170, 174, 178];
export const HANDS = ["sal.action.shuffle.1", "sal.action.deal.1", "sal.action.idle-at-the-table.2"];

const vite = spawn("npx", ["vite", "--port", String(port), "--strictPort"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true });
const stop = () => { try { process.kill(-vite.pid); } catch { /* gone already */ } };
process.on("exit", stop);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const url = `http://localhost:${port}/src/scenes/sal/built/bench.html?files=${encodeURIComponent(files)}&still=1${args.cloth ? `&cloth=${args.cloth}` : ""}${args.grade ? `&grade=${args.grade}` : ""}`;
let up = false;
for (let i = 0; i < 120 && !up; i++) { try { up = (await fetch(url)).ok; } catch { /* not up yet */ } if (!up) await wait(250); }
if (!up) { console.error("bench.shots: the dev server did not come up"); process.exit(1); }

const started = Date.now();
const job = { files, note: args.note || "", url, sets: {}, seconds: {} };
// the browser is this script's own: it is closed by its handle, below
const { browser, page, consoleLines } = await launch({ width: 780, height: 780, frameLimit: true });
const notFound = [];
page.on("response", (r) => { if (r.status() >= 400) notFound.push(`${r.status()} ${r.url()}`); });
page.on("console", (m) => { if (m.type() === "error") notFound.push(`console error at ${m.location().url}: ${m.text()}`); });
page.on("requestfailed", (r) => notFound.push(`failed ${r.url()}`));
try {
  await page.goto(url);
  await page.waitForFunction(() => window.bench && window.bench.ready, null, { timeout: 120000 });
  job.ready = await page.evaluate(() => window.bench.ready);
  job.eye = await page.evaluate(() => window.bench.eye);
  const shot = async (set, name, ask, input) => {
    const t0 = Date.now();
    const got = await page.evaluate(ask, input);
    if (!got.ok) throw new Error(`bench.shots: the page could not show ${set} ${name}`);
    fs.mkdirSync(path.join(out, set), { recursive: true });
    fs.writeFileSync(path.join(out, set, `${name}.png`), Buffer.from(got.picture.split(",")[1], "base64"));
    (job.sets[set] ??= []).push({ name, picture: `${set}/${name}.png`, asked: input, numbers: got.numbers, ms: Date.now() - t0 });
  };
  if (only.includes("d179")) {
    const t0 = Date.now();
    await page.setViewportSize({ width: 780, height: 780 });
    for (const frame of D179_FRAMES) {
      await shot("d179", `D1.79.frame${String(frame).padStart(3, "0")}`, ({ frame }) => {
        const b = window.bench;
        b.view("head", 11);
        const ok = b.line("D1.79", frame, false);
        return { ok, picture: ok ? b.picture() : "", numbers: b.numbers() };
      }, { row: "D1.79", frame, stepped: false, view: "head", degrees: 11 });
    }
    // his rest face through the same camera: the pictures above are counted against it
    await shot("d179rest", "rest.head", () => {
      const b = window.bench;
      b.view("head", 11);
      b.rest();
      return { ok: true, picture: b.picture(), numbers: b.numbers() };
    }, { view: "head", degrees: 11 });
    job.seconds.d179 = (Date.now() - t0) / 1000;
  }
  if (only.includes("rest")) {
    const t0 = Date.now();
    await page.setViewportSize({ width: 780, height: 1045 });
    await shot("rest", "rest", () => {
      const b = window.bench;
      b.view("body", 38);
      b.rest();
      return { ok: true, picture: b.picture(), numbers: b.numbers() };
    }, { view: "body", degrees: 38 });
    job.seconds.rest = (Date.now() - t0) / 1000;
  }
  // The look held still round the cigar's take: one performance, he looks far to his side the whole time.
  if (only.includes("look")) {
    const t0 = Date.now();
    await page.setViewportSize({ width: 390, height: 390 });
    const name = "sal.action.idle-at-the-table.2";
    for (const step of [0, 2, 3, 4, 5, 6, 8, 12, 42, 44, 46, 47, 48, 49, 50, 56]) {
      await shot("look", `look.step${String(step).padStart(2, "0")}`, ({ name, step, point }) => {
        const b = window.bench;
        b.view("body", 40);
        const ok = b.performance(name, step);
        b.lookAt(point[0], point[1], point[2]);
        return { ok, picture: ok ? b.picture() : "", numbers: b.numbers() };
      }, { name, step, point: [1.4, 1.2, -0.3], view: "body", degrees: 40 });
    }
    job.seconds.look = (Date.now() - t0) / 1000;
  }
  // The whole man from the front, level, as the approved picture P1 stands him (he sits here): not the player's eye.
  if (only.includes("front")) {
    const t0 = Date.now();
    await page.setViewportSize({ width: 780, height: 1045 });
    await shot("front", "front", () => {
      const b = window.bench;
      b.viewFrom([0, 0.72, 2.9], [0, 0.72, -0.67], 26);
      b.rest();
      return { ok: true, picture: b.picture(), numbers: b.numbers() };
    }, { from: [0, 0.72, 2.9], at: [0, 0.72, -0.67], degrees: 26 });
    job.seconds.front = (Date.now() - t0) / 1000;
    job.wear = await page.evaluate(() => window.bench.wear());
  }
  if (only.includes("hands")) {
    const t0 = Date.now();
    await page.setViewportSize({ width: 520, height: 520 });
    for (const name of HANDS) {
      const steps = await page.evaluate((n) => window.bench.steps(n), name);
      for (const [word, step] of [["first", 0], ["middle", Math.floor((steps - 1) / 2)], ["last", steps - 1]]) {
        await shot("hands", `${name}.${word}`, ({ name, step }) => {
          const b = window.bench;
          b.view("body", 38);
          const ok = b.performance(name, step);
          return { ok, picture: ok ? b.picture() : "", numbers: b.numbers() };
        }, { name, step, word, steps, view: "body", degrees: 38 });
      }
    }
    job.seconds.hands = (Date.now() - t0) / 1000;
  }
} finally {
  await browser.close();
  stop();
}
job.pageErrors = consoleLines.filter((l) => /^(error|pageerror)/.test(l));
job.notFound = notFound;
job.secondsAll = (Date.now() - started) / 1000;
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "shots.json"), JSON.stringify(job, null, 1));
console.log(`bench.shots: ${Object.values(job.sets).flat().length} pictures in ${out} (${job.secondsAll.toFixed(1)} s); the page wrote ${job.pageErrors.length} error line(s)${job.pageErrors.length ? `: ${job.pageErrors.slice(0, 3).join(" | ")} (${notFound.join(", ")})` : ""}`);
