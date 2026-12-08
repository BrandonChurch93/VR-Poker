#!/usr/bin/env node
// B3001 (2): the summary of lower.mjs's records, numbers only. It reads no sound and makes no call.
// usage: node pipeline/sound/reports/levels/lowersum.mjs RECORDS.jsonl NEIGHBOURS.jsonl > SUMMARY.txt
import { readFileSync } from "node:fs";
const [recFile, nearFile] = process.argv.slice(2);
if (!recFile || !nearFile) { console.error("usage: lowersum.mjs RECORDS.jsonl NEIGHBOURS.jsonl"); process.exit(2); }
const rd = (f) => readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const rows = rd(recFile), near = rd(nearFile);
const count3 = rd(new URL("./count-3-records.jsonl", import.meta.url)).filter((r) => !r.failed);
const UNDER_DB = -3.0;
const MEN = ["Vince", "Donnie"];
const out = [];
const say = (t = "") => out.push(t);
const u = (v, n = 2) => (v == null || !Number.isFinite(v) ? "n/a" : v.toFixed(n));
const s = (v, n = 2) => (v == null || !Number.isFinite(v) ? "n/a" : (v >= 0 ? "+" : "") + v.toFixed(n));
const median = (a) => { const b = [...a].sort((x, y) => x - y); return b.length ? (b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2) : null; };
const ok = rows.filter((r) => !r.failed), bad = rows.filter((r) => r.failed);
const byId = new Map(ok.map((r) => [r.id, r]));
const nearBy = new Map(near.filter((r) => !r.failed).map((r) => [r.id, r]));
const of = (man) => (man ? ok.filter((r) => r.speaker === man) : ok);
say("THE ROW'S OWN GAIN LOWERED ON EVERY SIDE ROW THE PAGE'S LIMITER TOUCHES (B3001 (2)). Numbers only.");
say(`Records: ${recFile} (${rows.length} rows, ${bad.length} failed); neighbours: ${nearFile} (${near.length} lines, ${near.filter((r) => r.failed).length} failed).`);
say("All on the page's own player (its offline render in the build's headless browser): the shipped files, the room on,");
say("the browser's head model, the page's guard on. K1 = the row as it stands; K2 = its own gain lower by just what");
say("brings the take's true peak to -1.010 to -1.000 dB, so that the limiter's gain stays 1. dB throughout.");
say("The loudest 0.4 s is K-weighted, both ears, a window moved in steps of 0.01 s.");
say();
say("1. THE ROWS");
say(`Side rows in count 3: ${count3.length} (${MEN.map((m) => `${m} ${count3.filter((r) => r.speaker === m).length}`).join(", ")}).`);
say(`Rows the limiter touches there, which the rule would change: ${rows.length} (${MEN.map((m) => `${m} ${rows.filter((r) => r.speaker === m).length}`).join(", ")}). Not changed: ${count3.length - rows.length}.`);
say(`K1 here equals count 3's guarded true peak on ${ok.filter((r) => r.sameAsCount3?.equal).length} of ${ok.length}.`);
say(`K2 landed (true peak -1.010 to -1.000 with the guard on, the limiter's gain 1 all through, read in node on the render): ${ok.filter((r) => r.K2.landed).length} of ${ok.length}. The page's own count of seconds held under K2 is 0 on ${ok.filter((r) => r.K2.heldSecondsOnThePage === 0).length} of ${ok.length}.`);
const notLanded = ok.filter((r) => !r.K2.landed);
if (notLanded.length) say(`NOT landed: ${notLanded.map((r) => `${r.id} (true peak ${u(r.K2.truePeakDb, 3)}, ${r.K2.rendersToFindIt} renders)`).join("; ")}`);
say(`Renders to find K2: ${[2, 4, 6, 8].map((n) => `${n}: ${ok.filter((r) => r.K2.rendersToFindIt === n).length} rows`).join("; ")}.`);
say();
say("2. THE STEP (how far the row's own gain goes down), dB");
say("man      rows  smallest  median  largest  1 dB or more  2 dB or more  3 dB or more");
for (const man of [...MEN, null]) {
  const st = of(man).map((r) => r.K2.rowGainLowerByDb);
  say(`${(man ?? "both").padEnd(8)} ${String(st.length).padEnd(5)} ${u(Math.min(...st), 3).padEnd(9)} ${u(median(st), 3).padEnd(7)} ${u(Math.max(...st), 3).padEnd(8)} ${String(st.filter((v) => v >= 1).length).padEnd(13)} ${String(st.filter((v) => v >= 2).length).padEnd(13)} ${st.filter((v) => v >= 3).length}`);
}
const big = [...ok].sort((a, b) => b.K2.rowGainLowerByDb - a.K2.rowGainLowerByDb).slice(0, 10);
say(`The ten largest: ${big.map((r) => `${r.id} ${r.speaker} ${u(r.K2.rowGainLowerByDb, 3)}`).join("; ")}.`);
say();
say("3. WHAT THE STEP DOES TO THE ROW AS HEARD THROUGH THE GUARD (K2 minus K1), dB");
say("man      loudest 0.4 s: least  median  most     integrated loudness: least  median  most");
for (const man of [...MEN, null]) {
  const a = of(man).map((r) => r.K2.loudest400MinusK1Db), b = of(man).map((r) => r.K2.lufsMinusK1Db);
  say(`${(man ?? "both").padEnd(8)} ${s(Math.max(...a)).padEnd(21)} ${s(median(a)).padEnd(7)} ${s(Math.min(...a)).padEnd(8)} ${s(Math.max(...b)).padEnd(27)} ${s(median(b)).padEnd(7)} ${s(Math.min(...b))}`);
}
say("The integrated loudness of a row under 1 s is moved by the meter's own gate; the loudest 0.4 s is not.");
say();
say("4. THE ROWS THAT STAND 3.00 dB OR MORE UNDER A NEIGHBOUR IN THE SAME BLOCK, BY THE LOUDEST 0.4 s");
say("A neighbour: the line before the row and the line after it in script/lines.json that has a file on the list, if it");
say("is in the row's own block. As it stands: both as they stand. With the rule: the row lowered, and the neighbour");
say("lowered too if the limiter touches it.");
const l4 = (id, kind) => (byId.has(id) ? byId.get(id)[kind].loudest400.lufs : nearBy.has(id) ? nearBy.get(id).loudest400.lufs : null);
const missing = new Set();
const gaps = ok.map((r) => {
  const g = { id: r.id, speaker: r.speaker, K1: [], K2: [] };
  for (const n of [r.before, r.after]) {
    if (!n) continue;
    const a = l4(n, "K1"), b = l4(n, "K2");
    if (a == null) { missing.add(n); continue; }
    g.K1.push({ n, d: r.K1.loudest400.lufs - a });
    g.K2.push({ n, d: r.K2.loudest400.lufs - b });
  }
  g.worst1 = g.K1.length ? g.K1.reduce((x, y) => (y.d < x.d ? y : x)) : null;
  g.worst2 = g.K2.length ? g.K2.reduce((x, y) => (y.d < x.d ? y : x)) : null;
  return g;
});
say(`Rows with no neighbour in their block: ${gaps.filter((g) => !g.K1.length).length}. Neighbours with no render: ${missing.size}${missing.size ? " (" + [...missing].join(", ") + ")" : ""}.`);
const under1 = gaps.filter((g) => g.worst1 && g.worst1.d <= UNDER_DB), under2 = gaps.filter((g) => g.worst2 && g.worst2.d <= UNDER_DB);
const ids1 = new Set(under1.map((g) => g.id)), ids2 = new Set(under2.map((g) => g.id));
say("man      of the changed rows  as it stands  with the rule  newly under  no longer under");
for (const man of [...MEN, null]) {
  const f = (a) => a.filter((g) => !man || g.speaker === man);
  say(`${(man ?? "both").padEnd(8)} ${String(f(gaps).length).padEnd(20)} ${String(f(under1).length).padEnd(13)} ${String(f(under2).length).padEnd(14)} ${String(f(under2).filter((g) => !ids1.has(g.id)).length).padEnd(12)} ${f(under1).filter((g) => !ids2.has(g.id)).length}`);
}
const line = (g) => `${g.id} ${g.speaker}: as it stands ${s(g.worst1.d)} (under ${g.worst1.n}), with the rule ${s(g.worst2.d)} (under ${g.worst2.n}), step ${u(byId.get(g.id).K2.rowGainLowerByDb, 3)}`;
say("Newly under with the rule:");
for (const g of under2.filter((x) => !ids1.has(x.id))) say("  " + line(g));
say("Under both as it stands and with the rule:");
for (const g of under2.filter((x) => ids1.has(x.id))) say("  " + line(g));
say("Under as it stands, no longer with the rule:");
for (const g of under1.filter((x) => !ids2.has(x.id))) say("  " + line(g));
say();
say("5. THE OTHER WAY ROUND: a line the rule does not change, beside a changed row in its block");
say("How far such a line stands under the changed row (its loudest 0.4 s less the changed row's), as it stands and with");
say("the rule. It can only stand less far under: the changed row goes down and the line does not move.");
const other = [];
for (const r of ok) for (const n of [r.before, r.after]) if (n && nearBy.has(n)) other.push({ id: n, speaker: nearBy.get(n).speaker, of: r.id, d1: nearBy.get(n).loudest400.lufs - r.K1.loudest400.lufs, d2: nearBy.get(n).loudest400.lufs - r.K2.loudest400.lufs });
const o1 = new Set(other.filter((x) => x.d1 <= UNDER_DB).map((x) => x.id)), o2 = new Set(other.filter((x) => x.d2 <= UNDER_DB).map((x) => x.id));
const who = (set) => { const sp = [...set].map((id) => nearBy.get(id).speaker); return [...new Set(sp)].sort().map((m) => `${m} ${sp.filter((x) => x === m).length}`).join(", ") || "none"; };
say(`Unchanged lines beside a changed row: ${new Set(other.map((x) => x.id)).size}. 3.00 dB or more under it as it stands: ${o1.size} (${who(o1)}); with the rule: ${o2.size} (${who(o2)}).`);
say();
say("NOT IN THIS COUNT: the side rows the limiter does not touch were not rendered for their own sake; how far one of");
say("them stands under a neighbour the rule does not change is the same with the rule as without it.");
process.stdout.write(out.join("\n") + "\n");
