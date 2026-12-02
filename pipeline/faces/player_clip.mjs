#!/usr/bin/env node
// A CLIP OF THE FACE PLAYER SAYING A ROW, STEPPED AND SMOOTH SIDE BY SIDE, WITH THE ROW'S OWN SOUND
// (kit/14-FACES.md, section 10: "the same clip stepped and smooth, side by side").
//
//   node pipeline/faces/player_clip.mjs --row D1.79 [--head /out/work/look/ict_facekit/sal-head]
//        [--to out/work/faces/clip] [--fps 30] [--port 5199] [--note "head of <commit>"]
//
// What it does. It opens the bench page of the face player (src/faces/viewer.html) in the workspace's
// own browser through the dev server, once stepped and once smooth, tells the page the second of every
// picture (0, 1/fps, 2/fps, ...) and keeps what the player drew. ffmpeg then lays the two rows of
// pictures side by side (stepped on the left, smooth on the right, each named in the picture, the word
// being said under it), puts the row's own sound file under them and writes one MP4.
//
// What it is NOT: the man at the table. This is the head alone on the bench page, on no body, in no
// room, with the bench's own light. The live layer plays (blinks, eyes) with seed 1 and no night.
// Nobody watched the clip and nobody heard it. It proves no mouth shape (addendum 009, section 4).
//
// Needs: the head file where the dev server can read it, the row's sound under public/audio/, ffmpeg,
// node_modules (npm ci). Do not save a file under src/ while it runs (the dev server loads the page again).
import fs from "node:fs";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { ROOT, loadAll } from "./faces.mjs";
import { launch } from "../../tools/lib/browser.mjs";

const args = {};
for (let i = 2; i < process.argv.length; i++) if (process.argv[i].startsWith("--")) args[process.argv[i].slice(2)] = process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[++i] : true;
if (!args.row) { console.error("player_clip: say the row: --row <id>"); process.exit(2); }
const headUrl = args.head || "/out/work/look/ict_facekit/sal-head";
if (!fs.existsSync(path.join(ROOT, `${headUrl}.film.glb`))) { console.error(`player_clip: no head at ${headUrl}.film.glb (the dev server reads it from this checkout)`); process.exit(2); }
const port = Number(args.port || 5199), fps = Number(args.fps || 30);
const all = loadAll({});
const row = all.rows.find((r) => r.id === args.row);
if (!row) { console.error(`player_clip: no row ${args.row}`); process.exit(2); }
const file = JSON.parse(fs.readFileSync(path.join(ROOT, "public/faces", `${row.id}.json`), "utf8"));
const item = all.manifest.items[row.id];
const sound = item ? ["opus/" + item.pieces[0].file + ".ogg", "mp3/" + item.pieces[0].file + ".mp3"].map((f) => path.join(ROOT, "public/audio", f)).find((f) => fs.existsSync(f)) : null;
const outDir = path.resolve(ROOT, args.to || "out/work/faces/clip", row.id);
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(path.join(outDir, "frames"), { recursive: true });

const vite = spawn("npx", ["vite", "--port", String(port), "--strictPort"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true });
const stop = () => { try { process.kill(-vite.pid); } catch { /* gone already */ } };
process.on("exit", stop);
const wait = async (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 120; i++) { try { const r = await fetch(`http://localhost:${port}/src/faces/viewer.html`); if (r.ok) break; } catch { /* not up yet */ } await wait(250); }

const count = Math.floor(file.seconds * fps) + 1;
const { browser, page, consoleLines } = await launch({ width: 1520, height: 1000 });
const seen = { stepped: [], smooth: [] };
try {
  for (const mode of ["stepped", "smooth"]) {
    const open = async () => {
      await page.goto(`http://localhost:${port}/src/faces/viewer.html?man=${row.speaker}&line=${row.id}&stepped=${mode === "stepped" ? 1 : 0}&renderer=page&still=1&head=${encodeURIComponent(headUrl)}`);
      await page.waitForFunction(() => window.faceViewer && window.faceBench, null, { timeout: 60000 });
      await page.evaluate(() => window.faceViewer.ready);
    };
    await open();
    for (let k = 0; k < count; k++) {
      const ask = async (what, input) => { for (let tries = 0; ; tries++) { try { return await page.evaluate(what, input); } catch (e) { if (tries >= 3) throw e; await open(); } } };
      const got = await ask((second) => {
        const v = window.faceViewer, b = window.faceBench;
        v.at(second);
        const picture = b.picture(), face = v.face();
        return { picture, frame: face ? face.line.frame : -1, closed: !!(face && face.line.closed) };
      }, k / fps);
      fs.writeFileSync(path.join(outDir, "frames", `${mode}.${String(k).padStart(4, "0")}.png`), Buffer.from(got.picture.split(",")[1], "base64"));
      seen[mode].push([got.frame, got.closed]);
    }
  }
} finally {
  await browser.close();
  stop();
}
// how many different faces each side shows: the stepped side changes faces.stepHz times a second at most
const changes = (list) => list.reduce((n, x, i) => n + (i > 0 && x[0] !== list[i - 1][0] ? 1 : 0), 0);
const font = ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/truetype/lato/Lato-Medium.ttf"].find((f) => fs.existsSync(f));
const esc = (s) => s.replace(/\\/g, "\\\\").replace(/:/g, "\\:").replace(/'/g, "\u2019").replace(/%/g, "\\%").replace(/,/g, "\\,");
const text = (t, x, y, size, when) => `drawtext=${font ? `fontfile=${font}:` : ""}text='${esc(t)}':x=${x}:y=${y}:fontsize=${size}:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=6${when ? `:enable='${when}'` : ""}`;
const words = file.words.map(([a, b, w]) => text(w, "(w-text_w)/2", "h-60", 30, `between(t\\,${(a / file.hz).toFixed(3)}\\,${((b + 1) / file.hz).toFixed(3)})`));
const side = (label) => `scale=760:-2,${text(label, 16, 16, 24)}`;
const out = path.join(outDir, `${row.id}.stepped-smooth.mp4`);
const ff = ["-v", "error", "-y", "-framerate", String(fps), "-i", path.join(outDir, "frames", "stepped.%04d.png"), "-framerate", String(fps), "-i", path.join(outDir, "frames", "smooth.%04d.png")];
if (sound) ff.push("-i", sound);
ff.push("-filter_complex", `[0:v]${side(`stepped: ${all.config.faces.stepHz} faces a second`)}[a];[1:v]${side("smooth")}[b];[a][b]hstack=inputs=2${words.length ? "," + words.join(",") : ""}[v]`, "-map", "[v]");
if (sound) ff.push("-map", "2:a", "-c:a", "aac", "-b:a", "128k");
ff.push("-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-r", String(fps), "-frames:v", String(count), out); // every picture taken is kept: a cut at the line's length lost the last one of D1.14
execFileSync("ffmpeg", ff, { stdio: "inherit" });
const record = { note: "MEASURED by pipeline/faces/player_clip.mjs. The head alone on the bench page: no body, no table, no room. Nobody watched it and nobody heard it.", row: row.id, text: row.spoken, seconds: file.seconds, fps, pictures: count, head: headUrl, headNote: args.note || "", timing: file.timing.from, timingChecked: file.timing.checked,
  sound: sound ? path.relative(ROOT, sound) : null, faceChanges: { stepped: changes(seen.stepped), smooth: changes(seen.smooth) }, closedPictures: { stepped: seen.stepped.filter((x) => x[1]).length, smooth: seen.smooth.filter((x) => x[1]).length },
  pageErrors: consoleLines.filter((l) => /^(error|pageerror)/.test(l)), file: path.relative(ROOT, out), bytes: fs.statSync(out).size };
fs.writeFileSync(path.join(outDir, `${row.id}.clip.json`), JSON.stringify(record, null, 1) + "\n");
console.log(`player_clip: ${record.file}, ${record.bytes} bytes, ${count} pictures a side at ${fps} a second, the file's frame changed ${record.faceChanges.stepped} times stepped and ${record.faceChanges.smooth} times smooth; sound ${record.sound ?? "none"}. Nobody watched it.`);
