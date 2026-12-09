// Test Talk 24: where the plate's letters change, frame by frame, row by row. For each row of the part the stretch of the
// frame where its speaker's plate holds its letters is read at full size; a point is "lit" where luma is over 128; a new
// run begins where more than 30 points differ from the frame before. One full-size crop is written for each run of 2
// frames or more that has letters. usage: node phrases.mjs FILE.mp4 JOIN.json OUTDIR
import { spawnSync, execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
const [file, joinFile, outDir] = process.argv.slice(2);
const join = JSON.parse(readFileSync(joinFile, "utf8"));
const lines = new Map(JSON.parse(readFileSync("/home/user/workspace/VR-Poker/script/lines.json", "utf8")).map((l) => [l.id, l]));
const BOX = { Sal: [515, 445, 150, 46], Donnie: [595, 448, 160, 44], Vince: [0, 0, 0, 0] };
const all = [];
for (const p of join.parts) {
  const who = lines.get(p.row).speaker;
  const [X, Y, W, H] = (process.env.BOX ? process.env.BOX.split(",").map(Number) : BOX[who]);
  const raw = spawnSync("ffmpeg", ["-nostdin", "-v", "error", "-i", file, "-vf", `select=between(n\\,${p.firstFrameInTheJoin}\\,${p.firstFrameInTheJoin + p.frames - 1}),crop=${W}:${H}:${X}:${Y},format=gray`, "-vsync", "0", "-f", "rawvideo", "-"], { maxBuffer: 1 << 30 }).stdout;
  const n = raw.length / (W * H);
  if (n !== p.frames) throw new Error(`${p.row}: ${n} frames read, ${p.frames} in the join`);
  const runs = [];
  let prev = null, start = 0, lit = 0;
  for (let f = 0; f < n; f++) {
    const fr = raw.subarray(f * W * H, (f + 1) * W * H);
    let diff = 0, now = 0;
    for (let i = 0; i < fr.length; i++) { const a = fr[i] > 128; if (a) now++; if (prev && a !== (prev[i] > 128)) diff++; }
    if (prev && diff > 30) { runs.push({ from: start, to: f - 1, lit }); start = f; }
    prev = fr; lit = now;
  }
  runs.push({ from: start, to: n - 1, lit });
  let k = 0;
  for (const r of runs) {
    r.row = p.row; r.who = who;
    r.fromInJoin = p.firstFrameInTheJoin + r.from; r.toInJoin = p.firstFrameInTheJoin + r.to;
    const mid = (r.fromInJoin + r.toInJoin) >> 1;
    if (r.to - r.from >= 1) {
      k++;
      r.crop = `${outDir}/${p.row}-run${k}-f${mid}.png`;
      execFileSync("ffmpeg", ["-nostdin", "-v", "error", "-y", "-i", file, "-vf", `select=eq(n\\,${mid}),crop=560:110:380:415`, "-frames:v", "1", r.crop]);
    }
    console.log(`${p.row} (${who}) frames ${r.fromInJoin}..${r.toInJoin} (${r.to - r.from + 1}) lit ${r.lit}${r.crop ? " " + r.crop.split("/").pop() : ""}`);
    all.push(r);
  }
}
writeFileSync(`${outDir}/runs.json`, JSON.stringify(all, null, 1));
