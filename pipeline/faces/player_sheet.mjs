#!/usr/bin/env node
// A SHEET OF THE FACE PLAYER SAYING A ROW, STEP BY STEP (kit/14-FACES.md, sections 7 and 9).
//
//   node pipeline/faces/player_sheet.mjs --row D1.79 [--head /out/work/look/ict_facekit/sal-head]
//        [--to out/work/faces/player] [--note "head of <commit>"] [--port 5199]
//
// What it does. It opens the bench page of the face player (src/faces/viewer.html) in the
// workspace's own browser through the dev server, and for the row, stepped and then smooth, shows
// the row at every step of faces.stepHz (second 0, 1/15, 2/15, ...) and keeps the picture the player
// drew. On each picture it MEASURES the gap between the lips in pixels: the page draws the same pose
// again through the same camera with every part of the head in one flat colour (the head file's own
// part number on each point), and player_sheet.py counts, in the seven columns of pixels at the middle
// of the mouth, the pixels between the lips that are not skin. Then it lays the pictures out: every
// step one small frame, under it the step, the time, the word and the sound, and the gap; a step where
// the player says the lips are closed has a red edge.
//
// What it writes, under --to/<row>/: <row>.stepped.png and <row>.smooth.png (full size),
// <row>.stepped.jpg and <row>.smooth.jpg (at most 1568 pixels wide), and <row>.json (every number).
//
// These are stills. Nobody watched the row move and nobody heard it. A gap in pixels says how far
// apart the lips are drawn; it does not say a mouth shape is the right one for a sound.
//
// Needs: the head file where the dev server can read it (a folder of this checkout; out/work/ is
// git-ignored), Python 3 with Pillow for the counting and the layout, node_modules (npm ci).
import fs from "node:fs";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { ROOT, loadAll, makeRow } from "./faces.mjs";
import { loadHead, findMouth } from "./lib/mouth.mjs";
import { launch } from "../../tools/lib/browser.mjs";

const args = {};
for (let i = 2; i < process.argv.length; i++) if (process.argv[i].startsWith("--")) args[process.argv[i].slice(2)] = process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[++i] : true;
if (!args.row) { console.error("player_sheet: say the row: --row <id>"); process.exit(2); }
const headUrl = args.head || "/out/work/look/ict_facekit/sal-head";
const headFile = path.join(ROOT, `${headUrl}.film.glb`);
if (!fs.existsSync(headFile)) { console.error(`player_sheet: no head at ${headFile} (the dev server reads it from this checkout)`); process.exit(2); }
const port = Number(args.port || 5199);
const all = loadAll({});
const row = all.rows.find((r) => r.id === args.row);
if (!row) { console.error(`player_sheet: no row ${args.row}`); process.exit(2); }
const made = makeRow(all, row, { route: "letters" });
const file = JSON.parse(fs.readFileSync(path.join(ROOT, "public/faces", `${row.id}.json`), "utf8"));
const stepHz = all.config.faces.stepHz;
const outDir = path.resolve(ROOT, args.to || "out/work/faces/player", row.id);
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(path.join(outDir, "frames"), { recursive: true });

// the middle of the mouth on the head at rest, found by the pipeline's own search (no point number kept)
const head = loadHead(headFile), mouth = findMouth(head);
let upLow = Infinity, lowHigh = -Infinity, front = -Infinity;
for (const i of mouth.upper) if (Math.abs(head.positions[i * 3] - mouth.mid) <= 0.004) { upLow = Math.min(upLow, head.positions[i * 3 + 1]); front = Math.max(front, head.positions[i * 3 + 2]); }
for (const i of mouth.lower) if (Math.abs(head.positions[i * 3] - mouth.mid) <= 0.004) { lowHigh = Math.max(lowHigh, head.positions[i * 3 + 1]); front = Math.max(front, head.positions[i * 3 + 2]); }
const lipsMeet = [mouth.mid, (upLow + lowHigh) / 2, front];

const vite = spawn("npx", ["vite", "--port", String(port), "--strictPort"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true });
const stop = () => { try { process.kill(-vite.pid); } catch { /* gone already */ } };
process.on("exit", stop);
const wait = async (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 120; i++) { try { const r = await fetch(`http://localhost:${port}/src/faces/viewer.html`); if (r.ok) break; } catch { /* not up yet */ } await wait(250); }

const steps = Math.floor(file.seconds * stepHz) + 1;
const { browser, page, consoleLines } = await launch({ width: 1520, height: 1000 });
const job = { row: row.id, text: row.text ?? row.line ?? "", man: row.speaker, seconds: file.seconds, hz: file.hz, stepHz, per: file.steps.per, head: headUrl, headSha: made.record.presets?.sha ?? null, note: args.note || "", timing: file.timing.from,
  words: made.record.words, sounds: made.record.sounds, marks: file.marks, modes: {} };
try {
  for (const mode of ["stepped", "smooth"]) {
    const open = async () => {
      await page.goto(`http://localhost:${port}/src/faces/viewer.html?man=${row.speaker}&line=${row.id}&stepped=${mode === "stepped" ? 1 : 0}&renderer=page&still=1&head=${encodeURIComponent(headUrl)}`);
      await page.waitForFunction(() => window.faceViewer && window.faceBench, null, { timeout: 60000 });
      await page.evaluate(() => window.faceViewer.ready);
    };
    await open();
    const list = [];
    for (let k = 0; k < steps; k++) {
      // The dev server loads the page again when a file under src/ is saved while this runs. A step
      // stands alone (the page is told the second each time), so the step is asked again.
      const ask = async (what, input) => { for (let tries = 0; ; tries++) { try { return await page.evaluate(what, input); } catch (e) { if (tries >= 3) throw e; await open(); } } };
      const got = await ask(({ second, point }) => {
        const v = window.faceViewer, b = window.faceBench;
        v.at(second);
        const picture = b.picture(), face = v.face(), parts = b.parts();
        const at = b.mouthAt(point), below = b.mouthAt([point[0], point[1] - 0.01, point[2]]);
        return { picture, parts, at, below, frame: face ? face.line.frame : -1, state: face ? face.line.state : "", closed: !!(face && face.line.closed), step: face ? face.step : -1, mouth: face ? face.layers.mouth : "", blink: face ? face.blink : 0,
          jawOpen: face ? face.shapes.jawOpen ?? 0 : 0 };
      }, { second: k / stepHz, point: lipsMeet });
      const name = `${mode}.${String(k).padStart(3, "0")}`;
      fs.writeFileSync(path.join(outDir, "frames", `${name}.png`), Buffer.from(got.picture.split(",")[1], "base64"));
      fs.writeFileSync(path.join(outDir, "frames", `${name}.parts.png`), Buffer.from(got.parts.split(",")[1], "base64"));
      list.push({ k, second: Math.round((k / stepHz) * 1000) / 1000, picture: `frames/${name}.png`, parts: `frames/${name}.parts.png`, at: got.at, pxPerMm: Math.hypot(got.below[0] - got.at[0], got.below[1] - got.at[1]) / 10, frame: got.frame, state: got.state, closed: got.closed, step: got.step, mouth: got.mouth, blink: got.blink, jawOpen: got.jawOpen });
    }
    job.modes[mode] = list;
    const status = await page.evaluate(() => document.querySelector("pre")?.textContent ?? "");
    job[`status_${mode}`] = status;
  }
} finally {
  await browser.close();
  stop();
}
const bad = consoleLines.filter((l) => /^(error|pageerror)/.test(l));
job.pageErrors = bad;
fs.writeFileSync(path.join(outDir, "job.json"), JSON.stringify(job));
execFileSync("python3", [path.join(ROOT, "pipeline/faces/player_sheet.py"), outDir], { stdio: "inherit" });
if (bad.length) console.log(`player_sheet: the page wrote ${bad.length} error line(s): ${bad.slice(0, 3).join(" | ")}`);
