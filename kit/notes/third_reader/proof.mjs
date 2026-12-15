// proof.mjs ROOT: is the product of a sound row or a face-and-mouth row real (the lead's B8029, 2). Reads only.
// A row passes when every file it would name: is tracked at the tip, is not empty, decodes (ffmpeg, audio) or
// parses (JSON, faces), is not silent (peak under -60 dBFS) or one flat value, and, where the same path was in
// the commit that first added parts/PARTS.json (f29afa43), its blob differs from that one.
// Writes proof.sound.tsv, proof.faces.tsv, proof.pass.json (id -> files) and proof.fail.tsv beside itself.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = process.argv[2];
const here = dirname(fileURLToPath(import.meta.url));
const FIRST = "f29afa433c39ef2815b1d2139378bb60f8116da4";
const tree = (rev) => new Map(execFileSync("git", ["-C", root, "ls-tree", "-r", rev, "--", "public/audio", "public/faces"], { encoding: "utf8", maxBuffer: 1 << 26 }).trim().split("\n").map((l) => { const [meta, path] = l.split("\t"); return [path, meta.split(" ")[2]]; }));
const tip = tree("HEAD"), first = tree(FIRST);
const head = execFileSync("git", ["-C", root, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const reg = JSON.parse(readFileSync(join(root, "parts/PARTS.json"), "utf8"));
const man = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8"));
const sets = Object.values(man.sets);
const base = (f) => { const why = []; if (!tip.has(f)) why.push("not tracked at the tip"); if (!existsSync(join(root, f)) || statSync(join(root, f)).size === 0) why.push("empty or not there"); if (first.has(f) && first.get(f) === tip.get(f)) why.push("same blob as at f29afa43"); return why; };
const decode = (f) => new Promise((done) => {
  const p = spawn("ffmpeg", ["-v", "error", "-xerror", "-i", join(root, f), "-f", "s16le", "-ar", "48000", "-ac", "2", "-"], { stdio: ["ignore", "pipe", "pipe"] });
  let n = 0, peak = 0, lo = 32767, hi = -32768, err = "", odd = null;
  p.stdout.on("data", (b) => { if (odd) { b = Buffer.concat([odd, b]); odd = null; } const m = b.length & ~1; if (m < b.length) odd = b.subarray(m); for (let i = 0; i < m; i += 2) { const v = b.readInt16LE(i); if (v < lo) lo = v; if (v > hi) hi = v; } n += m / 2; });
  p.stderr.on("data", (b) => (err += b));
  p.on("close", (code) => { peak = Math.max(Math.abs(lo), Math.abs(hi)); done({ code, err: err.trim().split("\n")[0].slice(0, 80), frames: n / 2, seconds: n / 2 / 48000, peakDb: peak ? 20 * Math.log10(peak / 32768) : -Infinity, flat: lo === hi }); });
});
const jobs = [];
for (const r of reg.rows) {
  if (r.state !== "stand-in") continue;
  if (r.unit === "sound") { const item = man.items[r.id.replace(/^sound\.(voice\.)?/, "")]; if (item) jobs.push({ r, kind: "sound", files: item.pieces.flatMap((p) => sets.map((s) => `public/audio/${s.dir}/${p.file}.${s.ext}`)), seconds: Object.fromEntries(item.pieces.flatMap((p) => sets.map((s) => [`public/audio/${s.dir}/${p.file}.${s.ext}`, p.seconds]))) }); }
  else if (r.group === "performance") jobs.push({ r, kind: "faces", files: [`public/faces/${r.id.split(".performance.")[1]}.json`] });
}
const lines = { sound: ["id\tfile\tseconds decoded\tseconds in manifest\tpeak dBFS\tverdict"], faces: ["id\tfile\tframes\tcurves\tcurves that move\tverdict"] };
const pass = {}, fail = [];
const one = async (j) => {
  const why = [];
  for (const f of j.files) {
    const w = base(f); let cells;
    if (j.kind === "sound") {
      const d = w.length && !existsSync(join(root, f)) ? null : await decode(f);
      if (!d) cells = ["", "", ""]; else {
        if (d.code !== 0 || d.err) w.push(`does not decode (${d.err || "exit " + d.code})`);
        else if (!d.frames) w.push("decodes to nothing"); else if (d.flat) w.push("one flat value"); else if (d.peakDb < -60) w.push(`silent (peak ${d.peakDb.toFixed(1)} dBFS)`);
        cells = [d.seconds.toFixed(2), j.seconds[f], Number.isFinite(d.peakDb) ? d.peakDb.toFixed(1) : "none"];
      }
    } else {
      let frames = "", n = "", moving = "";
      try {
        const o = JSON.parse(readFileSync(join(root, f), "utf8")); const cs = Object.values(o.curves ?? {});
        frames = o.frames; n = cs.length; moving = cs.filter((c) => typeof c === "string" && new Set(Buffer.from(c, "base64")).size > 1).length;
        if (o.id !== j.r.id.split(".performance.")[1]) w.push(`its id is ${o.id}`);
        if (!(frames > 0) || !n) w.push("no frames or no curves"); else if (!moving) w.push("one flat value: no curve moves");
      } catch (e) { w.push("does not parse"); }
      cells = [frames, n, moving];
    }
    lines[j.kind].push([j.r.id, f, ...cells, w.length ? "FAIL: " + w.join("; ") : "PASS"].join("\t"));
    for (const x of w) why.push(`${f}: ${x}`);
  }
  if (why.length) fail.push([j.r.id, why.join(" | ")].join("\t")); else pass[j.r.id] = j.files;
};
let next = 0; const worker = async () => { while (next < jobs.length) await one(jobs[next++]); };
await Promise.all([worker(), worker(), worker()]);
const order = new Map(reg.rows.map((r, i) => [r.id, i])); const byRow = (a, b) => order.get(a.split("\t")[0]) - order.get(b.split("\t")[0]);
for (const k of ["sound", "faces"]) writeFileSync(join(here, `proof.${k}.tsv`), [lines[k][0], ...lines[k].slice(1).sort(byRow)].join("\n") + "\n");
writeFileSync(join(here, "proof.fail.tsv"), "id\twhy\n" + fail.sort(byRow).join("\n") + (fail.length ? "\n" : ""));
writeFileSync(join(here, "proof.pass.json"), JSON.stringify({ commit: head, first: FIRST, rows: Object.fromEntries(Object.entries(pass).sort((a, b) => order.get(a[0]) - order.get(b[0]))) }, null, 1) + "\n");
const n = (k) => jobs.filter((j) => j.kind === k).length, p = (k) => jobs.filter((j) => j.kind === k && pass[j.r.id]).length;
console.log(`tip ${head.slice(0, 8)}; sound rows ${p("sound")} of ${n("sound")} pass, ${lines.sound.length - 1} files; faces rows ${p("faces")} of ${n("faces")} pass; ${first.size} paths were there at f29afa43; fail ${fail.length}`);
