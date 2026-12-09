// Row 8's cut: what sounds at the cut after frame 70 (tick 142, sample 113,600), and at a cut after frame 68 (tick 138, sample 110,400).
import { readFileSync, writeFileSync } from "node:fs";
const T = "/tmp/look/tt23";
const { mixTake } = await import(`${T}/tools/mix.mjs`);
const { config } = await import(`${T}/tools/lib/cli.mjs`);
const cfg = config();
const take = JSON.parse(readFileSync(`${T}/out/work/takes/line.C10.11.night.later.s1987.take.json`, "utf8"));
const mix = (keep) => mixTake({ ...take, sound: take.sound.filter(keep) }, cfg, { sounds: null, fromTick: 0, ticks: 150 });
const all = mix(() => true), g = all.stats.programGainDb;
const at = (m) => { const k = 10 ** ((g - m.stats.programGainDb) / 20); return { left: Float64Array.from(m.left, (x) => x * k), right: Float64Array.from(m.right, (x) => x * k) }; };
const noE = at(mix((e) => e.id !== "E3.04")), noC = at(mix((e) => e.id !== "C10.11")), noV = at(mix((e) => e.kind !== "line"));
const sub = (a, b) => ({ left: a.left.map((x, i) => x - b.left[i]), right: a.right.map((x, i) => x - b.right[i]) });
const A = { left: Float64Array.from(all.left), right: Float64Array.from(all.right) };
const db = (m, a, b) => { let s = 0; for (let i = a; i < b; i++) s += m.left[i] ** 2 + m.right[i] ** 2; const v = s / (2 * (b - a)); return v > 0 ? +(10 * Math.log10(v)).toFixed(2) : -Infinity; };
const peak = (m, a, b) => { let p = 0; for (let i = a; i < b; i++) p = Math.max(p, Math.abs(m.left[i]), Math.abs(m.right[i])); return p > 0 ? +(20 * Math.log10(p)).toFixed(2) : -Infinity; };
const parts = { whole: A, "E3.04": sub(A, noE), "C10.11": sub(A, noC), "everything but the voices": noV };
const out = { gainDb: g, E304BeginsOnTick: take.sound.find((e) => e.id === "E3.04").tick - take.startTick, cuts: {} };
for (const [name, n] of [["after frame 70", 113600], ["after frame 68", 110400]]) {
  out.cuts[name] = { sample: n, seconds: +(n / 48000).toFixed(4), tick: n / 800 };
  for (const [p, m] of Object.entries(parts)) out.cuts[name][p] = { last50msDb: db(m, n - 2400, n), last250msDb: db(m, n - 12000, n), lastSampleDb: peak(m, n - 1, n), peakInLast50msDb: peak(m, n - 2400, n) };
}
out.E304FromItsStartToFrame70 = { seconds: +((113600 - 137 * 800) / 48000).toFixed(4), levelDb: db(parts["E3.04"], 137 * 800, 113600), peakDb: peak(parts["E3.04"], 137 * 800, 113600) };
out.E304InFrames71to74 = { levelDb: db(parts["E3.04"], 113600, 120000), peakDb: peak(parts["E3.04"], 113600, 120000) };
out.C1011Spoken = { levelDb: db(parts["C10.11"], Math.round(1.1 * 48000), Math.round(2.25 * 48000)) };
out.E304FromItsStartToFrame68 = { samples: 110400 - 137 * 800, seconds: +((110400 - 137 * 800) / 48000).toFixed(4), levelDb: db(parts["E3.04"], 137 * 800, 110400), peakDb: peak(parts["E3.04"], 137 * 800, 110400) };
out.restInThoseSamples = { levelDb: db(noE, 137 * 800, 110400), peakDb: peak(noE, 137 * 800, 110400) };
writeFileSync("/tmp/look/mend/tt23/join/cut8b.json", JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
