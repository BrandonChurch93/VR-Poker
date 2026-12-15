#!/usr/bin/env node
// node tools/lib/filming-check.mjs [--out FILE.json] [--no-4k]
// The measures FILMING.md writes down, taken on the built page in `capture` at the film tier
// (kit/01-BRIEF.md, What Brandon receives, 4; kit/09-QA-GAUNTLET.md: "The cost of a film frame at 1920x1080 and
// 3840x2160 is measured for FILMING.md"):
//   1. the free camera, at 1280x720, tier rough (a film frame costs minutes here, so the camera is proved small):
//      an address with a preset and a line is opened; the page makes its take and loads it; one frame is drawn
//      from the player's eyes, and the line is in the sound events up to that frame; the same frame is drawn again from a free
//      camera set by window.vrPoker.setCamera(place, aim, fieldOfView); the two pictures must differ, and with the
//      camera let go the first picture must come back byte for byte;
//   2. the cost of a film frame: the same frame drawn once at 1920x1080, tier film, and timed;
//   3. the same at 3840x2160, tier film (--no-4k leaves it out and says so).
// One browser page at a time. Seconds are measures of this machine (software WebGL), not a pass or a fail.
// The record is written after every step, so a run that is stopped keeps what it measured.
// It writes its record and two small pictures under out/work/gate/ (never committed) unless --out names a file.
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { args, openPage, pngOf, now, seconds, record } from "./page.mjs";
import { root, workDir } from "./paths.mjs";

const a = args();
const preset = a.flag("preset", "hand.deal");
const line = a.flag("line", "E2.02");
const frame = Number(a.flag("frame", "30"));
const place = [0.9, 1.35, 1.6];
const aim = [0, 0.95, -0.6];
const fieldOfView = 35;
const dir = workDir("gate");
const out = a.flag("out") ? resolve(a.flag("out")) : join(dir, "filming-check.json");
const sha = (buf) => createHash("sha256").update(buf).digest("hex");

const one = async (width, height, tier, camera) => {
  const opened = now();
  const { page, close, consoleLines } = await openPage({ width, height, tier, query: { preset, line, captions: "0" }, timeoutMs: 3600000 });
  const row = { format: `${width}x${height}`, tier, camera };
  try {
    row.loadSeconds = seconds(opened);
    const info = await page.evaluate(() => window.vrPoker.info());
    row.samples = info.samples;
    row.renderer = info.renderer;
    const t0 = now();
    row.take = await page.evaluate(async (wanted) => {
      const t = await window.vrPoker.makeTake();
      const loaded = await window.vrPoker.loadTake(t.text);
      return { sha256: t.sha256, ticks: t.ticks, bytes: t.bytes, frames: loaded.frames, preset: loaded.preset, seed: loaded.seed, lineInEvents: false };
    });
    row.takeSeconds = seconds(t0);
    const draw = async () => {
      const s = now();
      const url = await page.evaluate(async (i) => { await window.vrPoker.frame(i); return window.vrPoker.png(); }, frame);
      const png = pngOf(url);
      return { seconds: seconds(s), png, sha256: sha(png), stats: await page.evaluate(() => window.vrPoker.stats()) };
    };
    const eyes = await draw();
    // events() gives the sound events up to the frame the page stands at: read once a frame has been drawn.
    row.take.lineInEvents = await page.evaluate((wanted) => window.vrPoker.events().some((e) => e.kind === "line" && e.id === wanted), line);
    row.frame = frame;
    row.eyes = { drawSeconds: eyes.seconds, sha256: eyes.sha256, bytes: eyes.png.length, stats: eyes.stats };
    row.eyesFile = relative(root, join(dir, `filming-check.${width}x${height}.eyes.png`));
    writeFileSync(join(root, row.eyesFile), eyes.png);
    if (camera) {
      await page.evaluate(({ place, aim, fieldOfView }) => window.vrPoker.setCamera(place, aim, fieldOfView), { place, aim, fieldOfView });
      const free = await draw();
      await page.evaluate(() => window.vrPoker.setCamera(null));
      const back = await draw();
      row.freeCamera = { place, aim, fieldOfView, drawSeconds: free.seconds, sha256: free.sha256 };
      row.freeDiffers = free.sha256 !== eyes.sha256;
      row.eyesComeBack = back.sha256 === eyes.sha256;
      row.freeFile = relative(root, join(dir, `filming-check.${width}x${height}.free.png`));
      writeFileSync(join(root, row.freeFile), free.png);
    }
    row.pageWarnings = consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-6);
  } catch (e) {
    row.failed = e instanceof Error ? e.message : String(e);
    row.pageLines = consoleLines.slice(-8);
  } finally {
    await close();
  }
  return row;
};

const started = now();
const steps = [[1280, 720, "rough", true], [1920, 1080, "film", false]];
if (!a.has("no-4k")) steps.push([3840, 2160, "film", false]);
const rows = [];
const good = (r) => !r.failed && r.take?.lineInEvents === true && (!r.camera || (r.freeDiffers && r.eyesComeBack));
mkdirSync(dirname(out), { recursive: true });
for (const [w, h, tier, camera] of steps) {
  const r = await one(w, h, tier, camera);
  rows.push(r);
  const pass = rows.length === steps.length && rows.every(good);
  writeFileSync(out, JSON.stringify(record({ what: "filming-check", preset, line, frame, seconds: seconds(started), fourK: !a.has("no-4k"), stepsDone: rows.length, stepsAsked: steps.length, pass, rows }), null, 2) + "\n");
  if (r.failed) console.log(`FAIL  ${r.format}, tier ${r.tier}: ${r.failed}`);
  else
    console.log(
      `${good(r) ? "PASS" : "FAIL"}  ${r.format}, tier ${r.tier} (${r.samples} samples): frame ${r.frame} of ?preset=${preset}&line=${line} drawn from the eyes in ${r.eyes.drawSeconds.toFixed(1)} s` +
        `${r.camera ? `; from the free camera in ${r.freeCamera.drawSeconds.toFixed(1)} s, ${r.freeDiffers ? "a different picture" : "THE SAME PICTURE"}; camera let go, ${r.eyesComeBack ? "the first picture back byte for byte" : "THE FIRST PICTURE DID NOT COME BACK"}` : ""}` +
        `; the line ${line} is ${r.take.lineInEvents ? "" : "NOT "}in the take's sound events; take ${r.take.ticks} ticks made and loaded in ${r.takeSeconds.toFixed(1)} s; page loaded in ${r.loadSeconds.toFixed(1)} s`,
    );
}
const pass = rows.every(good);
console.log(`Filming check: ${pass ? "every measure taken" : "FAILED"} in ${seconds(started).toFixed(0)} s. Record: ${relative(root, out)}`);
process.exit(pass ? 0 : 1);
