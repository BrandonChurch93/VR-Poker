#!/usr/bin/env node
// B2919 (3), B2933 (2): the table and the summary of pagecount.mjs's records, each row beside the clip tool's number
// (count-1-every-voice-row.tsv, the mixer on the SOURCE wav) and beside the shipped opus file as ffmpeg decodes it
// (listed-peak-against-the-files.json), with the level rule's gain as it is and as it would be if the rule read the
// opus file's TRUE peak (rounded to 0.1 dB as the list holds its numbers) in place of the listed sample peak.
// usage (in the clone): node pipeline/sound/reports/levels/pagesum.mjs OUTDIR RECORDS.jsonl [MORE.jsonl ...]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const R = new URL("../../../../", import.meta.url);
const here = new URL("./", import.meta.url);
const { fromSrc } = await import(R.href + "tools/lib/src.mjs");
const { config } = await import(R.href + "tools/lib/paths.mjs");
const { gainDbOf } = await fromSrc("sound", "levels.ts");
const { TUNING } = await fromSrc("sound", "tuning.ts");
const [outDir, ...files] = process.argv.slice(2);
if (!outDir || !files.length) { console.error("usage: pagesum.mjs OUTDIR RECORDS.jsonl [MORE.jsonl ...]"); process.exit(2); }
const cfg = config();
const rows = [];
for (const f of files) for (const l of readFileSync(f, "utf8").split("\n").filter(Boolean)) rows.push(JSON.parse(l));
const tsvIn = readFileSync(new URL("count-1-every-voice-row.tsv", here), "utf8").split("\n").filter(Boolean).map((l) => l.split("\t"));
const head1 = tsvIn[0];
const clip = new Map(tsvIn.slice(1).map((c) => [c[0], Object.fromEntries(head1.map((h, i) => [h, c[i]]))]));
const shipped = new Map(JSON.parse(readFileSync(new URL("listed-peak-against-the-files.json", here), "utf8")).map((r) => [r.id, r]));
const one = (v) => Math.round(v * 10) / 10;
const two = (v) => (Number.isFinite(v) ? Number(v.toFixed(2)) : "");
const failed = rows.filter((r) => r.failed);
const ok = rows.filter((r) => !r.failed);
for (const r of ok) {
  const s = shipped.get(r.id);
  const c = clip.get(r.id);
  r.opus = s.opus;
  r.listed = { peakDb: s.listedPeakDb, lufs: s.listedLufs };
  r.rule = { now: gainDbOf("voice", { lufs: s.listedLufs, peakDb: s.listedPeakDb }, cfg.mix), ifTruePeak: gainDbOf("voice", { lufs: s.listedLufs, peakDb: one(s.opus.truePeakDb) }, cfg.mix) };
  r.clip = { truePeakDb: Number(c.mixTruePeakBeforeGainDb), atSeconds: Number(c.highestAtSeconds), side: c.side, levelRuleDb: Number(c.levelRuleDb) };
}
ok.sort((a, b) => b.noGuard.truePeakDb - a.noGuard.truePeakDb || (a.id < b.id ? -1 : 1));
const out = [];
const say = (s) => { out.push(s); console.log(s); };
const cnt = (f, of = ok) => of.filter(f).length;
const by = (f) => JSON.stringify(ok.filter(f).reduce((m, r) => { m[r.speaker] = (m[r.speaker] ?? 0) + 1; return m; }, {}));
say(`rows ${rows.length}; ids apart ${new Set(rows.map((r) => r.id)).size}; failed ${failed.length}${failed.length ? `: ${failed.map((r) => `${r.id} (${r.failed})`).join("; ")}` : ""}; by speaker ${by(() => true)}`);
say(`every row: started ${[...new Set(ok.map((r) => r.started))].join(",")} sound(s) of the take's rows; ids not on the list ${[...new Set(ok.map((r) => r.notOnList))].join(",")}; files not fetched ${[...new Set(ok.map((r) => r.notFetched))].join(",")}; rows whose take holds another line: ${cnt((r) => r.linesInTheTake.length > 1)}`);
say(`the page, NO guard, true peak: over 0 dB ${cnt((r) => r.noGuard.truePeakDb > 0)} ${by((r) => r.noGuard.truePeakDb > 0)}; over -1 dB ${cnt((r) => r.noGuard.truePeakDb > -1)} ${by((r) => r.noGuard.truePeakDb > -1)}; highest ${ok[0]?.id} ${ok[0]?.noGuard.truePeakDb}; lowest ${ok[ok.length - 1]?.id} ${ok[ok.length - 1]?.noGuard.truePeakDb}`);
const g = [...ok].sort((a, b) => b.guard.truePeakDb - a.guard.truePeakDb);
say(`the page, WITH the guard, true peak: over ${TUNING.pageTruePeakMaxDb} dB (TUNING.pageTruePeakMaxDb) ${cnt((r) => r.guard.truePeakDb > TUNING.pageTruePeakMaxDb)}; over -0.8 dB ${cnt((r) => r.guard.truePeakDb > -0.8)}; over -1 dB ${cnt((r) => r.guard.truePeakDb > -1)}; highest ${g[0]?.id} ${g[0]?.guard.truePeakDb}`);
const turned = ok.filter((r) => r.guardInNode.secondsGainUnder1 > 0);
const deep = [...turned].sort((a, b) => a.guardInNode.limiterLowestGainDb - b.guardInNode.limiterLowestGainDb);
const long = [...turned].sort((a, b) => b.guardInNode.secondsGainUnder1 - a.guardInNode.secondsGainUnder1);
say(`the limiter's gain under 1 (the page's guard run in node on the no-guard render): ${turned.length} rows ${by((r) => r.guardInNode.secondsGainUnder1 > 0)}; greatest reduction ${deep[0]?.id} ${deep[0]?.guardInNode.limiterLowestGainDb} dB; longest ${long[0]?.id} ${long[0]?.guardInNode.secondsGainUnder1} s; reduction of 0.5 dB or more in ${cnt((r) => r.guardInNode.limiterLowestGainDb <= -0.5)} rows, 1 dB or more in ${cnt((r) => r.guardInNode.limiterLowestGainDb <= -1)}; under 1 for 0.2 s or more in ${cnt((r) => r.guardInNode.secondsGainUnder1 >= 0.2)} rows, 0.5 s or more in ${cnt((r) => r.guardInNode.secondsGainUnder1 >= 0.5)}`);
say(`the fixed curve after the limiter (in node): bent a sample in ${cnt((r) => r.guardInNode.samplesBentByTheCurve > 0)} rows; most ${Math.min(0, ...ok.map((r) => r.guardInNode.curveMostDb))} dB; most samples ${Math.max(0, ...ok.map((r) => r.guardInNode.samplesBentByTheCurve))}`);
say(`the page's own count of the guard (the player's stats, read at ticks): holds over 0 in ${cnt((r) => (r.guard.holds ?? 0) > 0)} rows; limiter on the page: ${JSON.stringify(ok.reduce((m, r) => { m[r.guard.limiterOnThePage] = (m[r.guard.limiterOnThePage] ?? 0) + 1; return m; }, {}))}`);
const worst = [...ok].sort((a, b) => b.guardInNode.againstTheBrowser.worstDifference - a.guardInNode.againstTheBrowser.worstDifference);
say(`node's guarded samples against the browser's own guarded render, 2000 frames each side of the highest sample: lags ${JSON.stringify(ok.reduce((m, r) => { const k = r.guardInNode.againstTheBrowser.lagFrames; m[k] = (m[k] ?? 0) + 1; return m; }, {}))}; worst difference ${worst[0]?.id} ${worst[0]?.guardInNode.againstTheBrowser.worstDifference.toExponential(2)} of full scale; over 0.001 in ${cnt((r) => r.guardInNode.againstTheBrowser.worstDifference > 0.001)} rows, over 0.01 in ${cnt((r) => r.guardInNode.againstTheBrowser.worstDifference > 0.01)}`);
const dn = ok.map((r) => r.guardInNode.truePeakDbAfterTheGuard - r.guard.truePeakDb);
say(`true peak after the guard, node minus the browser: ${Math.min(...dn).toFixed(3)} to ${Math.max(...dn).toFixed(3)} dB`);
const d = ok.map((r) => r.noGuard.truePeakDb - r.clip.truePeakDb);
say(`the page (no guard) minus the clip tool's mix before its gain: ${Math.min(...d).toFixed(2)} to ${Math.max(...d).toFixed(2)} dB; over +0.2 in ${d.filter((x) => x > 0.2).length} rows; under -0.2 in ${d.filter((x) => x < -0.2).length}; under -1 in ${d.filter((x) => x < -1).length}; the clip tool over 0 dB in ${cnt((r) => r.clip.truePeakDb > 0)} of these rows, over -1 dB in ${cnt((r) => r.clip.truePeakDb > -1)}`);
const o = ok.map((r) => r.opus.truePeakDb - r.listed.peakDb);
say(`the shipped opus file: true peak minus the listed peak ${Math.min(...o).toFixed(2)} to ${Math.max(...o).toFixed(2)} dB; sample peak minus listed ${Math.min(...ok.map((r) => r.opus.samplePeakDb - r.listed.peakDb)).toFixed(2)} to ${Math.max(...ok.map((r) => r.opus.samplePeakDb - r.listed.peakDb)).toFixed(2)} dB`);
const moved = ok.filter((r) => Math.abs(r.rule.ifTruePeak.gainDb - r.rule.now.gainDb) > 1e-9);
say(`the level rule if it read the opus file's true peak (rounded to 0.1 dB): the gain moves in ${moved.length} of these rows ${by((r) => Math.abs(r.rule.ifTruePeak.gainDb - r.rule.now.gainDb) > 1e-9)}, by ${moved.length ? `${Math.min(...moved.map((r) => r.rule.ifTruePeak.gainDb - r.rule.now.gainDb)).toFixed(1)} to ${Math.max(...moved.map((r) => r.rule.ifTruePeak.gainDb - r.rule.now.gainDb)).toFixed(1)} dB` : "nothing"}; the rule's gain as computed here differs from the clip tool's record in ${cnt((r) => Math.abs(r.rule.now.gainDb - r.clip.levelRuleDb) > 0.051)} rows`);
say(`of the rows whose gain would move: the limiter turns today in ${cnt((r) => r.guardInNode.secondsGainUnder1 > 0, moved)}; of the ${turned.length} rows where the limiter turns today the gain would move in ${cnt((r) => moved.includes(r), turned)}`);
const head = ["id", "speaker", "pageNoGuardTruePeakDb", "pageGuardTruePeakDb", "limiterGreatestReductionDb", "secondsLimiterGainUnder1", "curveSamplesBent", "curveMostDb", "browserReductionAtHighestSampleDb", "pageHighestSampleDb", "pageHighestAtSeconds", "pageEar", "clipToolMixTruePeakBeforeGainDb", "clipToolHighestAtSeconds", "clipToolSide", "pageMinusClipToolDb", "opusSamplePeakDb", "opusTruePeakDb", "listedPeakDb", "listedLufs", "levelRuleGainDb", "levelRuleHeldByPeakDb", "levelRuleGainIfTruePeakDb", "gainWouldMoveDb", "nodeAgainstBrowserWorstDifference", "guardedRenderLagFrames", "ticks"];
const tsv = [head.join("\t")];
for (const r of ok) tsv.push([r.id, r.speaker, r.noGuard.truePeakDb, r.guard.truePeakDb, r.guardInNode.limiterLowestGainDb, r.guardInNode.secondsGainUnder1, r.guardInNode.samplesBentByTheCurve, r.guardInNode.curveMostDb, r.browserAtTheHighestSample.reductionDb, r.noGuard.highestSampleDb, r.noGuard.atSeconds, r.noGuard.ear, r.clip.truePeakDb, r.clip.atSeconds, r.clip.side, two(r.noGuard.truePeakDb - r.clip.truePeakDb), r.opus.samplePeakDb, r.opus.truePeakDb, r.listed.peakDb, r.listed.lufs, two(r.rule.now.gainDb), two(r.rule.now.heldByPeakDb), two(r.rule.ifTruePeak.gainDb), two(r.rule.ifTruePeak.gainDb - r.rule.now.gainDb), r.guardInNode.againstTheBrowser.worstDifference.toExponential(2), r.guardInNode.againstTheBrowser.lagFrames, r.ticks].join("\t"));
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/count-3-side-men-on-the-page.tsv`, tsv.join("\n") + "\n");
say("--- the rows where the limiter's gain goes under 1, greatest reduction first");
for (const r of deep) say(`${r.id} ${r.speaker} | page no guard ${r.noGuard.truePeakDb} at ${r.noGuard.atSeconds}s ${r.noGuard.ear}, with the guard ${r.guard.truePeakDb} | limiter ${r.guardInNode.limiterLowestGainDb} dB, under 1 for ${r.guardInNode.secondsGainUnder1} s | clip tool ${r.clip.truePeakDb} | opus sample ${r.opus.samplePeakDb} true ${r.opus.truePeakDb} listed ${r.listed.peakDb} | rule ${two(r.rule.now.gainDb)} (held ${two(r.rule.now.heldByPeakDb)}), if true peak ${two(r.rule.ifTruePeak.gainDb)}`);
writeFileSync(`${outDir}/count-3-summary.txt`, out.join("\n") + "\n");
