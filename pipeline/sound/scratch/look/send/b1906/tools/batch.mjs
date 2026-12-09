// B1906 (3): for each row of the lot a take, a rough-tier draw on the scratch of merge 31 with the tool as it stands, then mouthsound.mjs. One draw at a time; a PAUSE file holds the batch between rows.
import { readFileSync, existsSync, appendFileSync, copyFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
const dir = "/tmp/look/mend/b1906", lot = JSON.parse(readFileSync(`${dir}/lot.json`, "utf8")), format = process.env.B1906_FORMAT ?? "160x90";
const aims = { Sal: [0.039, 1.192, -0.859], Vince: [-0.839, 1.292, -0.016], Donnie: [0.871, 1.261, 0.012] };
const done = new Set(existsSync(`${dir}/results.jsonl`) ? readFileSync(`${dir}/results.jsonl`, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l).row) : []);
const only = process.argv[2] ? new Set(process.argv[2].split(",")) : null;
const env = { ...process.env, VRPOKER_AGENT: "sound_owner_ninth" };
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
for (const r of lot.rows) {
  if (done.has(r.row) || (only && !only.has(r.row))) continue;
  while (existsSync(`${dir}/PAUSE`)) { writeFileSync(`${dir}/PAUSED`, r.row); sleep(2000); }
  if (existsSync(`${dir}/PAUSED`)) rmSync(`${dir}/PAUSED`);
  const t0 = Date.now(), res = { row: r.row, man: r.man, kind: r.kind, ticks: r.ticks, frames: r.ticks / 2, format };
  const take = `out/work/takes/line.${r.row}.night.later.s1987.take.json`;
  if (!existsSync(take)) { const t = spawnSync("node", ["tools/_scratch_take_line.mjs", r.row, String(r.ticks)], { env, encoding: "utf8" }); writeFileSync(`${dir}/logs/${r.row}.take.log`, (t.stdout ?? "") + (t.stderr ?? "")); if (t.status !== 0) { res.failed = "take: exit " + t.status; appendFileSync(`${dir}/results.jsonl`, JSON.stringify(res) + "\n"); continue; } }
  const name = `b1906-${r.row}`, cam = JSON.stringify({ place: [0, 1.25, 0.898], aim: aims[r.man], fov: 26.3 });
  const d = spawnSync("node", ["tools/_scratch_clip21.mjs", "--take", take, "--tier", "rough", "--format", format, "--captions", "--name", name, "--attached"], { env: { ...env, CLIP21_CAM: cam }, encoding: "utf8", maxBuffer: 1 << 26 });
  writeFileSync(`${dir}/logs/${r.row}.draw.log`, (d.stdout ?? "") + (d.stderr ?? ""));
  const rec = `out/work/clips/${name}.mp4.record.json`;
  if (d.status !== 0 || !existsSync(rec)) { res.failed = "draw: exit " + d.status; appendFileSync(`${dir}/results.jsonl`, JSON.stringify(res) + "\n"); continue; }
  copyFileSync(rec, `${dir}/records/${name}.mp4.record.json`);
  const m = spawnSync("node", ["pipeline/sound/mouthsound.mjs", "--record", rec, "--man", r.man, "--audio", `public/audio/opus/voice/${r.row}.ogg`, "--audio-from-frame", "0"], { env, encoding: "utf8" });
  writeFileSync(`${dir}/logs/${r.row}.mouth.log`, (m.stdout ?? "") + (m.stderr ?? ""));
  try { Object.assign(res, JSON.parse((m.stdout ?? "").trim().split("\n").pop())); } catch { res.failed = "mouthsound: exit " + m.status; }
  const R = JSON.parse(readFileSync(rec, "utf8")); res.commit = R.commit; res.framesDrawn = R.frames; res.words = R.words; res.captions = R.captions; res.clipSha256 = R.sha256 ?? null;
  res.wallSeconds = (Date.now() - t0) / 1000;
  appendFileSync(`${dir}/results.jsonl`, JSON.stringify(res) + "\n");
  rmSync(`out/work/clips/${name}.mp4`, { force: true });
}
writeFileSync(`${dir}/batch.exit`, "0");
