#!/usr/bin/env node
// One sheet of 36 frames of a whole row, evenly spread, the frame numbers OUTSIDE the tiles (B1906 (3)): each tile has a
// strip under the picture with the row, the man, the frame's number, the jaw of the drawn mesh in that frame, and whether
// the tool counts the frame as sounding and the jaw at rest (pipeline/sound/mouthsound.mjs, the same rule and numbers).
// usage: node sheet36.mjs <tree> <clip.mp4> <record.json> <man> <row> <audio> <out.jpg>
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const [tree, clip, recordPath, man, row, audio, out] = process.argv.slice(2);
const { loudDbOf } = await import(pathToFileURL(`${tree}/pipeline/sound/mouthsound.mjs`).href);
const record = JSON.parse(readFileSync(recordPath, "utf8"));
const jaw = record.mouths.jaw[man], fps = record.fps, N = record.frames;
const got = spawnSync("ffmpeg", ["-v", "error", "-i", audio, "-vn", "-ac", "1", "-ar", "48000", "-f", "s16le", "-"], { maxBuffer: 1 << 29 });
const db = loudDbOf(got.stdout, Math.round(48000 / fps), 0, jaw.length);
const steps = Math.min(jaw.length, db.length), peak = Math.max(...db.slice(0, steps)), rest = Math.min(...jaw.slice(0, steps));
const flag = (n) => (n >= steps ? "past the file's last whole step" : `${db[n] > peak - 30 ? "sounds" : "no sound"}${jaw[n] <= rest + 5 / 255 + 1e-9 ? ", jaw at rest" : ""}`);
const picks = [...new Set(Array.from({ length: 36 }, (_, i) => Math.min(N - 1, Math.round((i * (N - 1)) / 35))))];
const font = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", strip = 150;
const esc = (s) => s.replace(/\\/g, "\\\\").replace(/:/g, "\\:").replace(/,/g, "\\,").replace(/'/g, "");
const texts = picks.flatMap((n) => {
  const shut = n < steps && db[n] > peak - 30 && jaw[n] <= rest + 5 / 255 + 1e-9;
  return [
    `drawtext=fontfile=${font}:text='${esc(`${row} ${man}  frame ${n}`)}':x=16:y=h-${strip}+12:fontsize=56:fontcolor=white:enable='eq(n\\,${n})'`,
    `drawtext=fontfile=${font}:text='${esc(`jaw ${jaw[n].toFixed(3)}  ${flag(n)}`)}':x=16:y=h-${strip}+80:fontsize=50:fontcolor=${shut ? "yellow" : "0xbbbbbb"}:enable='eq(n\\,${n})'`,
  ];
});
const cols = 6, rows = Math.ceil(picks.length / cols);
const vf = [`pad=iw:ih+${strip}:0:0:black`, ...texts, `select='${picks.map((n) => `eq(n\\,${n})`).join("+")}'`, "scale=640:-2", `tile=${cols}x${rows}`].join(",");
writeFileSync(`${out}.filter.txt`, vf);
const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", clip, "-filter_script:v", `${out}.filter.txt`, "-vsync", "0", "-frames:v", "1", "-q:v", "3", out], { encoding: "utf8" });
if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
console.log(JSON.stringify({ out, frames: picks, restJaw: rest, steps, sounding: picks.filter((n) => n < steps && db[n] > peak - 30).length, soundingAtRest: picks.filter((n) => n < steps && db[n] > peak - 30 && jaw[n] <= rest + 5 / 255 + 1e-9).length }));
