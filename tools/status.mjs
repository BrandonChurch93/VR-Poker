#!/usr/bin/env node
// npm run status -- [--pick "file=What it is|file=What it is"] [--count n]
// Gathers what a status carries (kit/05-ARCHITECTURE.md, Status pictures; kit/shared/status.md): the
// newest screenshots, at most work.statusScreenshots.count, no longer than longestEdgePx on the long
// side, copied into deliver/ under the project's file names; the live address; the newest finished
// preview; and the status lines read from kit/PROGRESS.md and the ledger. It never waits for a capture
// and never ticks the clock. Only copies are handed on: a file inside references/approved/ is copied
// to out/work/copies/ first and only the copy is read (the manager's call M1).
import { copyFileSync, existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { basename, extname, join, relative } from "node:path";
import { checkDestination, readPlan, safeInput } from "./sheet.mjs";
import { args } from "./lib/page.mjs";
import { root, at, config, workDir, ensureDir, mountainTime } from "./lib/paths.mjs";

const a = args();
const cfg = config();
const want = Number(a.flag("count", cfg.work.statusScreenshots.count));
const edge = cfg.work.statusScreenshots.longestEdgePx;
const deliver = ensureDir(at("deliver"));
const project = cfg.name;
const isPicture = (f) => /\.(png|jpe?g)$/i.test(f);
const sizeOf = (file) => {
  const out = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0:s=x", file], { encoding: "utf8" }).trim();
  const [w, h] = out.split("x").map(Number);
  return { w, h };
};

// Which pictures: the ones named, or the newest stills, looks and sheets.
let picks = [];
if (a.flag("pick")) {
  picks = a.flag("pick").split("|").map((p) => {
    const i = p.indexOf("=");
    return i < 0 ? { file: p.trim(), what: "" } : { file: p.slice(0, i).trim(), what: p.slice(i + 1).trim() };
  });
} else {
  const found = [];
  for (const dir of ["stills", "looks", "sheets"]) {
    const d = at("out", "work", dir);
    if (!existsSync(d)) continue;
    for (const f of readdirSync(d)) if (isPicture(f)) found.push({ file: join(d, f), time: statSync(join(d, f)).mtimeMs });
  }
  found.sort((x, y) => y.time - x.time);
  picks = found.slice(0, want).map((f) => ({ file: f.file, what: "" }));
}
picks = picks.slice(0, want);

const made = [];
let n = 0;
for (const p of picks) {
  n++;
  if (!readPlan(p.file).approved && !existsSync(p.file)) {
    console.log(`Not found, left out: ${p.file}`);
    continue;
  }
  const source = safeInput(p.file).readFrom;
  const { w, h } = sizeOf(source);
  const scale = Math.min(1, edge / Math.max(w, h));
  const tw = Math.max(2, Math.round((w * scale) / 2) * 2);
  const th = Math.max(2, Math.round((h * scale) / 2) * 2);
  const ext = extname(source).toLowerCase() === ".png" ? ".png" : ".jpg";
  const tmp = checkDestination(join(workDir("status"), `picture-${n}${ext}`));
  if (scale < 1) execFileSync("ffmpeg", ["-v", "error", "-y", "-i", source, "-vf", `scale=${tw}:${th}:flags=lanczos`, ...(ext === ".jpg" ? ["-q:v", "2"] : []), tmp]);
  else copyFileSync(source, tmp);
  const size = scale < 1 ? `${tw}x${th}` : `${w}x${h}`;
  const bytes = readFileSync(tmp);
  // No two exported files ever share a name (house rule 11): the same bytes keep their name, new bytes get the next number.
  const what = p.what || `Status Picture ${basename(source).replace(/\.[^.]+$/, "").replace(/^still\./, "").slice(0, 60)}`;
  let name = `${project} - ${what} - ${size}${ext}`;
  for (let k = 2; existsSync(join(deliver, name)) && !readFileSync(join(deliver, name)).equals(bytes); k++) name = `${project} - ${what} ${String(k).padStart(2, "0")} - ${size}${ext}`;
  writeFileSync(checkDestination(join(deliver, name)), bytes);
  made.push({ name, file: join(deliver, name), bytes: bytes.length, from: relative(root, p.file) });
}

// The newest finished preview video, if one exists.
const previews = readdirSync(deliver).filter((f) => /^VR Poker - Preview \d+ .*\.mp4$/.test(f)).map((f) => ({ f, t: statSync(join(deliver, f)).mtimeMs })).sort((x, y) => y.t - x.t);

// The status lines.
const progress = readFileSync(at("kit", "PROGRESS.md"), "utf8");
const section = (name) => (new RegExp(`^## ${name}\\n([\\s\\S]*?)(?=^## )`, "m").exec(progress + "\n## ") || ["", ""])[1];
const statusLine = (label) => (new RegExp(`^- ${label}: (.*)$`, "m").exec(section("Status")) || ["", "not recorded"])[1];
const phaseLine = statusLine("Phase");
const rows = section("Phases").split("\n").filter((l) => /^\| \d/.test(l)).map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));
const remaining = rows.filter((r) => r[3] !== "done");
const clockLines = section("Clock").split("\n").filter((l) => /^- (Quality clock|Project score|Held back|Quality check)/.test(l)).map((l) => l.slice(2));
let spent = 0;
const ledger = at("audio", "LEDGER.csv");
if (existsSync(ledger)) {
  const body = readFileSync(ledger, "utf8").trim().split("\n");
  const head = body[0].split(",");
  const col = head.findIndex((h) => /running total/i.test(h));
  if (col >= 0 && body.length > 1) spent = Number(body[body.length - 1].split(",")[col]) || 0;
}
const live = statusLine("Live address");
const text = [
  "Decision needed: None",
  "",
  `Status (${mountainTime().replace(/^.*?, \d{4}, /, "")}): Phase ${phaseLine}`,
  "What landed: ",
  `Attached: ${made.map((m) => m.name).join("; ") || "nothing new"}${previews[0] ? `; ${previews[0].f}` : ""}`,
  "",
  "Phases remaining:",
  ...remaining.map((r) => `- Phase ${r[0]} (${r[1].split(":")[0]}): ${r[1].split(":").slice(1).join(":").trim()} | You receive: ${r[2]}`),
  "",
  "Open items: ",
  ...clockLines,
  `Live address: ${live}`,
  `ElevenLabs credits spent: ${spent.toLocaleString("en-US")} of ${cfg.elevenlabs.authorizedCredits.toLocaleString("en-US")} explicitly authorized; ${Math.max(0, spent - cfg.elevenlabs.authorizedCredits)} over.`,
].join("\n");
writeFileSync(checkDestination(join(workDir("status"), "status.txt")), text + "\n");
console.log(made.length ? `Pictures for the status, in deliver/ (${made.length}):` : "No pictures gathered.");
for (const m of made) console.log(`  ${m.name}  (${m.bytes.toLocaleString("en-US")} bytes, from ${m.from})`);
console.log(previews[0] ? `Newest finished preview: deliver/${previews[0].f}` : "Newest finished preview: none yet.");
console.log(`\n${text}`);
