// B7148 (3): A SUM OVER THE 9 SOUND RECORDS' TICKS BY laughSoundAt (Donnie's head's second builder, Dec 12, 2026).
//
// What it runs (ONE start; a sum in memory; no page, no server, no browser, no head file, no src line):
//   cd <the join's tree>; node_modules/.bin/tsx <this file> <the join's tree> <report file>
// It reads the join's own src/faces/laugh-sound.ts (readLaughSound, laughSoundAt, isBreathSidecar,
// BREATH_EXHALE_ROW_IDS, LAUGH_TAIL_EASE_SECONDS) and the 9 records public/audio/{opus,mp3}/voice/<id>.json
// (item 230 (3)), and at every tick (60 a second, tick 0 the row's start, as live.ts line 1128 takes tSec)
// from 0 to the last tick at or before the later of the record's seconds and its last burst's end plus the
// tail, it reads jaw and hold. It lays no face, reads no night and no row's end tick; it writes one report.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const tree = process.argv[2];
const reportFile = process.argv[3];
if (!tree || !reportFile) throw new Error("usage: tsx sound_laugh_ticks_over_the_9_records.tool.ts <tree> <report>");
const t0 = Date.now();
const ls = await import(join(tree, "src/faces/laugh-sound.ts"));
const IDS = ["B6.r01", "C10.r01", "D1.r02", "F1.31", "F1.32", "F1.33", "F1.34", "F1.35", "F1.45"];
const HZ = 60;
// My stills' ticks into F1.33 (items 245, 249: seed 5, tick 58348, the row since 58327; item 252: seed 2,
// tick 21644, the row since 21483).
const STILLS: Record<string, number[]> = { "F1.33": [58348 - 58327, 21644 - 21483] };
const r4 = (x: number): number => Math.round(x * 10000) / 10000;
const rows: unknown[] = [];
const all = { ticks: 0, holdOver0: 0, hold999: 0, jawOver0: 0, jaw55: 0, jaw80: 0, jaw90: 0, jaw99: 0, jaw1: 0, jaw90hold999: 0, jaw99hold999: 0, jaw1hold1: 0 };
for (const id of IDS) {
  const bytes = { opus: readFileSync(join(tree, "public/audio/opus/voice", id + ".json")), mp3: readFileSync(join(tree, "public/audio/mp3/voice", id + ".json")) };
  const sha = { opus: createHash("sha256").update(bytes.opus).digest("hex").slice(0, 8), mp3: createHash("sha256").update(bytes.mp3).digest("hex").slice(0, 8) };
  const json = JSON.parse(bytes.opus.toString("utf8"));
  const sound = ls.readLaughSound(json);
  const row: Record<string, unknown> = { id, sha, breathById: ls.BREATH_EXHALE_ROW_IDS.has(id), breathByText: ls.isBreathSidecar(json), read: sound !== null };
  if (sound) {
    const lastEnd = sound.bursts[sound.bursts.length - 1][1];
    const endSec = Math.max(sound.seconds, lastEnd + ls.LAUGH_TAIL_EASE_SECONDS);
    const lastTick = Math.floor(endSec * HZ);
    const c = { ticks: 0, holdOver0: 0, hold999: 0, jawOver0: 0, jaw55: 0, jaw80: 0, jaw90: 0, jaw99: 0, jaw1: 0, jaw90hold999: 0, jaw99hold999: 0, jaw1hold1: 0 };
    let maxJaw = -1, maxJawTick = -1, holdAtMaxJaw = -1;
    const jaw1Ticks: number[] = [];
    for (let tick = 0; tick <= lastTick; tick++) {
      const s = ls.laughSoundAt(sound, tick / HZ);
      c.ticks++;
      if (s.hold > 0) c.holdOver0++;
      if (s.hold >= 0.999) c.hold999++;
      if (s.jaw > 0) c.jawOver0++;
      if (s.jaw >= 0.55) c.jaw55++;
      if (s.jaw >= 0.8) c.jaw80++;
      if (s.jaw >= 0.9) c.jaw90++;
      if (s.jaw >= 0.99) c.jaw99++;
      if (s.jaw === 1) { c.jaw1++; jaw1Ticks.push(tick); }
      if (s.jaw >= 0.9 && s.hold >= 0.999) c.jaw90hold999++;
      if (s.jaw >= 0.99 && s.hold >= 0.999) c.jaw99hold999++;
      if (s.jaw === 1 && s.hold === 1) c.jaw1hold1++;
      if (s.jaw > maxJaw) { maxJaw = s.jaw; maxJawTick = tick; holdAtMaxJaw = s.hold; }
    }
    for (const k of Object.keys(c) as (keyof typeof c)[]) all[k] += c[k];
    row.seconds = sound.seconds;
    row.bursts = sound.bursts.length;
    row.firstBurstStart = sound.bursts[0][0];
    row.lastBurstEnd = lastEnd;
    row.level30 = sound.level30.length;
    row.lastTick = lastTick;
    row.counts = c;
    row.maxJaw = r4(maxJaw);
    row.maxJawTick = maxJawTick;
    row.holdAtMaxJaw = r4(holdAtMaxJaw);
    row.jaw1Ticks = jaw1Ticks;
    if (STILLS[id]) {
      row.atMyStills = STILLS[id].map((tick) => {
        const s = ls.laughSoundAt(sound, tick / HZ);
        return { tick, seconds: r4(tick / HZ), jaw: r4(s.jaw), hold: r4(s.hold), level: r4(s.level), db: r4(s.db) };
      });
    }
  }
  rows.push(row);
}
const report = {
  what: "B7148 (3): jaw and hold by the join's own laughSoundAt at every tick (60 a second) of the 9 sound records; a sum; no face laid, no night read, no page",
  tree,
  tickHz: HZ,
  tailSeconds: ls.LAUGH_TAIL_EASE_SECONDS,
  rows,
  all,
  seconds: (Date.now() - t0) / 1000,
};
writeFileSync(reportFile, JSON.stringify(report, null, 1) + "\n");
console.log(JSON.stringify({ rows: rows.length, all, seconds: report.seconds }));
