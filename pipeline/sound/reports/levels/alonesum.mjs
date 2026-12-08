#!/usr/bin/env node
// The split by cause the lead asked for (4:49 PM MT, Dec 7, 2026): for the rows of count 3 where the limiter's
// greatest reduction is 1 dB or more, the same row rendered by the page with the voice alone (pagecount.mjs
// --voice-alone: no beds, no radio, no fan) against the whole. Numbers only.
// usage: node pipeline/sound/reports/levels/alonesum.mjs
import { readFileSync, writeFileSync } from "node:fs";
const here = (n) => new URL(`./${n}`, import.meta.url);
const rd = (n) => readFileSync(here(n), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const full = new Map(rd("count-3-records.jsonl").map((r) => [r.id, r]));
const alone = rd("count-3-voice-alone-88-records.jsonl");
const out = [];
const say = (s) => { out.push(s); console.log(s); };
const failed = alone.filter((r) => r.failed);
const rows = alone.filter((r) => !r.failed).map((r) => ({ id: r.id, speaker: r.speaker, a: r, f: full.get(r.id) }));
const f3 = (v) => (Math.round(v * 1000) / 1000).toFixed(3);
const TH = -1;
say(`rows ${alone.length}; failed ${failed.length}; every row started ${[...new Set(rows.map((r) => r.a.started))].join(",")} sound(s) (the line alone); all of them rows of count 3 with the limiter's greatest reduction at 1 dB or more: ${rows.every((r) => r.f.guardInNode.limiterLowestGainDb <= -1)}`);
const cnt = (p) => rows.filter(p).length;
say(`voice alone, true peak no guard: over the limiter's threshold (${TH} dB) in ${cnt((r) => r.a.noGuard.truePeakDb > TH)} of ${rows.length}; over 0 dB in ${cnt((r) => r.a.noGuard.truePeakDb > 0)}`);
say(`voice alone, the limiter's greatest reduction: 1 dB or more in ${cnt((r) => r.a.guardInNode.limiterLowestGainDb <= -1)} of ${rows.length}; 0.9 dB or more in ${cnt((r) => r.a.guardInNode.limiterLowestGainDb <= -0.9)}; under 0.5 dB in ${cnt((r) => r.a.guardInNode.limiterLowestGainDb > -0.5)}; none at all in ${cnt((r) => r.a.guardInNode.limiterLowestGainDb === 0)}`);
const dp = rows.map((r) => r.f.noGuard.truePeakDb - r.a.noGuard.truePeakDb);
const dl = rows.map((r) => r.f.guardInNode.limiterLowestGainDb - r.a.guardInNode.limiterLowestGainDb);
const ds = rows.map((r) => r.f.guardInNode.secondsGainUnder1 - r.a.guardInNode.secondsGainUnder1);
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
say(`what the beds, the radio and the fan change (the whole minus the voice alone): true peak no guard ${f3(Math.min(...dp))} to ${f3(Math.max(...dp))} dB, mean ${f3(mean(dp))}; the limiter's greatest reduction ${f3(Math.min(...dl))} to ${f3(Math.max(...dl))} dB, mean ${f3(mean(dl))}; seconds under 1 ${f3(Math.min(...ds))} to ${f3(Math.max(...ds))} s, mean ${f3(mean(ds))}`);
say(`rows where the whole is over the voice alone by 0.2 dB or more in true peak: ${cnt((r) => r.f.noGuard.truePeakDb - r.a.noGuard.truePeakDb >= 0.2)}; by 0.5 dB or more: ${cnt((r) => r.f.noGuard.truePeakDb - r.a.noGuard.truePeakDb >= 0.5)}`);
say("--- id speaker | voice alone: true peak no guard, limiter greatest reduction dB, seconds under 1 | the whole: the same three | whole minus alone in true peak");
rows.sort((x, y) => x.f.guardInNode.limiterLowestGainDb - y.f.guardInNode.limiterLowestGainDb || (x.id < y.id ? -1 : 1));
for (const r of rows) say(`${r.id} ${r.speaker} | ${r.a.noGuard.truePeakDb} ${r.a.guardInNode.limiterLowestGainDb} ${r.a.guardInNode.secondsGainUnder1} | ${r.f.noGuard.truePeakDb} ${r.f.guardInNode.limiterLowestGainDb} ${r.f.guardInNode.secondsGainUnder1} | ${f3(r.f.noGuard.truePeakDb - r.a.noGuard.truePeakDb)}`);
writeFileSync(here("count-3-voice-alone-88-summary.txt"), out.join("\n") + "\n");
