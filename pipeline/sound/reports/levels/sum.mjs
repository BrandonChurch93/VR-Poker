import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
// usage: node pipeline/sound/reports/levels/sum.mjs OUTDIR RECORDS.jsonl [MORE.jsonl ...]
// Reads the records of count.mjs and writes OUTDIR/count-1-every-voice-row.tsv and OUTDIR/count-1-summary.txt.
const [outDir, ...files] = process.argv.slice(2);
if (!outDir || !files.length) { console.error("usage: sum.mjs OUTDIR RECORDS.jsonl [MORE.jsonl ...]"); process.exit(2); }
const rows = [];
for (const f of files) for (const l of readFileSync(f, "utf8").split("\n").filter(Boolean)) rows.push(JSON.parse(l));
rows.sort((a, b) => b.mixBeforeGain.truePeakDb - a.mixBeforeGain.truePeakDb);
const n = rows.length;
const cnt = (f) => rows.filter(f).length;
const out = [];
const say = (s) => { out.push(s); console.log(s); };
say(`rows ${n}; ids apart ${new Set(rows.map((r) => r.id)).size}`);
say(`mix true peak before the clip tool's gain: over 0 dB ${cnt((r) => r.mixBeforeGain.truePeakDb > 0)}; over -1 dB ${cnt((r) => r.mixBeforeGain.truePeakDb > -1)}; -1 to -2: ${cnt((r) => r.mixBeforeGain.truePeakDb <= -1 && r.mixBeforeGain.truePeakDb > -2)}; -2 to -3: ${cnt((r) => r.mixBeforeGain.truePeakDb <= -2 && r.mixBeforeGain.truePeakDb > -3)}; -3 to -6: ${cnt((r) => r.mixBeforeGain.truePeakDb <= -3 && r.mixBeforeGain.truePeakDb > -6)}; at or under -6: ${cnt((r) => r.mixBeforeGain.truePeakDb <= -6)}`);
say(`heldByPeak (the clip tool's gain held): ${cnt((r) => r.heldByPeak)}: ${rows.filter((r) => r.heldByPeak).map((r) => r.id).join(" ")}`);
say(`highest sample by a voice: ${cnt((r) => r.highestSample.byAVoice)}; in the line: ${cnt((r) => r.highestSample.inTheLine)}; side left ${cnt((r) => r.highestSample.side === "left")} right ${cnt((r) => r.highestSample.side === "right")}`);
say(`level rule held by the file's listed peak: ${cnt((r) => r.gains.levelRuleHeldByItsPeakDb > 0)} rows; row gain not 0: ${cnt((r) => r.gains.rowGainDb !== 0)}; falls with distance: ${cnt((r) => r.gains.fallsWithDistance)}; placedDb values: ${[...new Set(rows.map((r) => r.gains.placedDb))].join(",")}`);
const d = rows.map((r) => r.file.truePeakDbMeasured - r.file.listedPeakDb);
say(`file true peak measured minus listed peak: min ${Math.min(...d).toFixed(2)} max ${Math.max(...d).toFixed(2)}; over +0.1: ${d.filter((x) => x > 0.1).length}; over +0.2: ${d.filter((x) => x > 0.2).length}; over +0.5: ${d.filter((x) => x > 0.5).length}; under -0.1: ${d.filter((x) => x < -0.1).length}`);
say(`after the level rule (file's measured true peak + rule): over -1 dB ${cnt((r) => r.stages.afterLevelRuleDb > -1)}; over -0.9: ${cnt((r) => r.stages.afterLevelRuleDb > -0.9)}; over 0: ${cnt((r) => r.stages.afterLevelRuleDb > 0)}`);
say(`file's own measured true peak: over -1 dB ${cnt((r) => r.file.truePeakDbMeasured > -1)}; over 0: ${cnt((r) => r.file.truePeakDbMeasured > 0)}; sources by road: ${JSON.stringify(rows.reduce((m, r) => { m[r.file.road ?? "none"] = (m[r.file.road ?? "none"] ?? 0) + 1; return m; }, {}))}`);
const ch = rows.filter((r) => r.check);
say(`rows with a kept page-made take: ${ch.length}; sound rows equal ${ch.filter((r) => r.check.soundRowsEqualThePageMadeTake).length}; same ticks ${ch.filter((r) => r.check.sameTicks).length}; not equal: ${ch.filter((r) => !r.check.soundRowsEqualThePageMadeTake).map((r) => r.id).join(" ") || "none"}`);
say(`speakers: ${JSON.stringify(rows.reduce((m, r) => { m[r.speaker] = (m[r.speaker] ?? 0) + 1; return m; }, {}))}`);
say(`over -1 by speaker: ${JSON.stringify(rows.filter((r) => r.mixBeforeGain.truePeakDb > -1).reduce((m, r) => { m[r.speaker] = (m[r.speaker] ?? 0) + 1; return m; }, {}))}`);
say(`other lines in the take: ${cnt((r) => r.linesInTheTake.length > 1)}; stand-ins: ${JSON.stringify(rows.reduce((m, r) => { const k = r.standIns.join("+") || "none"; m[k] = (m[k] ?? 0) + 1; return m; }, {}))}`);
const head = ["id", "speaker", "mixTruePeakBeforeGainDb", "mixLufsBeforeGain", "clipToolGainDb", "heldByPeak", "highestAtSeconds", "side", "highestDb", "nearestWord", "byAVoice", "fileSource", "fileTruePeakMeasuredDb", "fileListedPeakDb", "fileListedLufs", "levelRuleDb", "levelRuleHeldByItsPeakDb", "rowGainDb", "fallsWithDistance", "placedDb", "earLeftDb", "earRightDb", "afterLevelRuleDb", "dryInLouderEarSampleDb", "voicesWithRoomTruePeakDb", "ticks"];
const tsv = [head.join("\t")];
for (const r of rows) tsv.push([r.id, r.speaker, r.mixBeforeGain.truePeakDb, r.mixBeforeGain.lufs, r.clipToolGainDb, r.heldByPeak, r.highestSample.seconds, r.highestSample.side, r.highestSample.db, JSON.stringify(r.highestSample.nearestWord ?? ""), r.highestSample.byAVoice, r.file.source, r.file.truePeakDbMeasured, r.file.listedPeakDb, r.file.listedLufs, r.gains.levelRuleDb, r.gains.levelRuleHeldByItsPeakDb, r.gains.rowGainDb, r.gains.fallsWithDistance, r.gains.placedDb, r.gains.earSplitDb.left, r.gains.earSplitDb.right, r.stages.afterLevelRuleDb, r.stages.dryInLouderEarSampleDb, r.stages.voicesWithRoomTruePeakDb, r.ticks].join("\t"));
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/count-1-every-voice-row.tsv`, tsv.join("\n") + "\n");
say("--- the rows over -1 dB before the gain, highest first");
for (const r of rows.filter((r) => r.mixBeforeGain.truePeakDb > -1)) say(`${r.id} ${r.speaker} mix ${r.mixBeforeGain.truePeakDb} at ${r.highestSample.seconds}s ${r.highestSample.side} "${r.highestSample.nearestWord}" | file ${r.file.truePeakDbMeasured} (listed ${r.file.listedPeakDb}, lufs ${r.file.listedLufs}) ${r.file.source.replace("audio/voice/", "")} | rule ${r.gains.levelRuleDb} held ${r.gains.levelRuleHeldByItsPeakDb} -> ${r.stages.afterLevelRuleDb} | ear L ${r.gains.earSplitDb.left} R ${r.gains.earSplitDb.right} | dry ${r.stages.dryInLouderEarSampleDb} room ${r.stages.voicesWithRoomTruePeakDb} | clip gain ${r.clipToolGainDb} held ${r.heldByPeak}`);
writeFileSync(`${outDir}/count-1-summary.txt`, out.join("\n") + "\n");
