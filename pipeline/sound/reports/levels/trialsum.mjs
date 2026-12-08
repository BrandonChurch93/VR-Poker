#!/usr/bin/env node
// The table and the summary of the trial's records (trial.mjs beside this file; the lead's B2963 (2)).
// usage: node pipeline/sound/reports/levels/trialsum.mjs OUTDIR trial-records.jsonl
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [outDir, file] = process.argv.slice(2);
if (!outDir || !file) { console.error("usage: trialsum.mjs OUTDIR trial-records.jsonl"); process.exit(2); }
const rows = readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const ok = rows.filter((r) => !r.failed);
const s = (v, n = 2) => (v == null || !Number.isFinite(v) ? "" : (v > 0 ? "+" : "") + v.toFixed(n));
const u = (v, n = 2) => (v == null || !Number.isFinite(v) ? "" : v.toFixed(n));
const head = ["id", "speaker", "role", "rank",
  "K1truePeakDb", "K1noGuardTruePeakDb", "K1lufs", "K1loudest400Lufs", "K1limiterGreatestReductionDb", "K1secondsGainUnder1", "K1differenceUnderVoiceDbThatEar", "K1differenceUnderVoiceDbBothEars", "K1differenceRmsDbThatEar", "K1lagFrames", "K1noGuardLufs",
  "K2rowGainLowerByDb", "K2truePeakDb", "K2noGuardTruePeakDb", "K2lufs", "K2loudest400Lufs", "K2limiterGreatestReductionDb", "K2secondsGainUnder1", "K2lufsMinusK1Db",
  "K3truePeakDb", "K3noGuardTruePeakDb", "K3lufs", "K3loudest400Lufs", "K3limiterGreatestReductionDb", "K3secondsGainUnder1", "K3lufsMinusK1Db",
  "before", "beforeSpeaker", "beforeLufs", "K1minusBeforeDb", "K2minusBeforeDb", "beforeLufsPlaceLower", "K3minusBeforeDb",
  "after", "afterSpeaker", "afterLufs", "K1minusAfterDb", "K2minusAfterDb", "afterLufsPlaceLower", "K3minusAfterDb"];
const lineOf = (r) => [r.id, r.speaker, r.role, r.rankByReduction ?? "",
  r.K1.truePeakDb, r.K1.noGuardTruePeakDb, r.K1.lufs, r.K1.loudest400.lufs, r.K1.limiter.greatestReductionDb, r.K1.limiter.secondsGainUnder1, r.K1.difference.thatEar.differenceUnderTheVoiceDb, r.K1.difference.bothEars.differenceUnderTheVoiceDb, r.K1.difference.thatEar.differenceRmsDb, r.K1.difference.lagFrames, r.K1.noGuardLufs,
  r.K2.rowGainLowerByDb, r.K2.truePeakDb, r.K2.noGuardTruePeakDb, r.K2.lufs, r.K2.loudest400.lufs, r.K2.limiter.greatestReductionDb, r.K2.limiter.secondsGainUnder1, r.K2.lufsMinusK1Db,
  r.K3.truePeakDb, r.K3.noGuardTruePeakDb, r.K3.lufs, r.K3.loudest400.lufs, r.K3.limiter.greatestReductionDb, r.K3.limiter.secondsGainUnder1, r.K3.lufsMinusK1Db,
  r.neighbours.before?.id ?? "", r.neighbours.before?.speaker ?? "", r.neighbours.before?.lufs ?? "", r.K1.against.before?.rowMinusItDb ?? "", r.K2.against.before?.rowMinusItDb ?? "", r.neighbours.beforeWithThePlaceLower?.lufs ?? "", r.K3.against.before?.rowMinusItDb ?? "",
  r.neighbours.after?.id ?? "", r.neighbours.after?.speaker ?? "", r.neighbours.after?.lufs ?? "", r.K1.against.after?.rowMinusItDb ?? "", r.K2.against.after?.rowMinusItDb ?? "", r.neighbours.afterWithThePlaceLower?.lufs ?? "", r.K3.against.after?.rowMinusItDb ?? ""].join("\t");
writeFileSync(join(outDir, "trial-1-three-kinds.tsv"), [head.join("\t"), ...ok.map(lineOf)].join("\n") + "\n");
const worst = ok.filter((r) => r.role === "worst"), ctl = ok.filter((r) => r.role === "control");
const range = (list, f, n = 2) => { const v = list.map(f).filter((x) => Number.isFinite(x)); return v.length ? `${s(Math.min(...v), n)} to ${s(Math.max(...v), n)}` : "none"; };
const count = (list, f) => list.filter(f).length;
const out = [];
out.push(`THE TRIAL OF THREE KINDS (the lead's B2963 (2)): ${rows.length} rows, ${rows.length - ok.length} failed; ${worst.length} with the greatest reduction, ${ctl.length} controls.`);
out.push("The page's own offline render, the shipped files, the room on, each row alone in its take (tick 0 of night.later, seed 1987, the list read). All numbers are of the whole render (the line and the render's 1 s tail), both ears.");
out.push("K1 as it stands, the guard on. K2 the guard on, the row's own gain lower until the no-guard true peak reads -1.0 dB. K3 the guard on, -1.1 dB after the panner of a side man's line (the feed to the room not moved).");
out.push(`The hunk of K3 does nothing when not asked: K1's no-guard and guarded true peak equal count 3's in ${count(ok, (r) => r.hunkDoesNothingWhenNotAsked?.equal && r.hunkDoesNothingWhenNotAsked?.guardEqual)} of ${count(ok, (r) => r.hunkDoesNothingWhenNotAsked)} rows.`);
out.push("");
out.push("ROW BY ROW (dB of full scale for true peak; LUFS for loudness; 'red' the limiter's greatest reduction in dB; 's' the seconds its gain is under 1):");
for (const r of ok) {
  const k = (K) => `TP ${s(K.truePeakDb, 3)} (no guard ${s(K.noGuardTruePeakDb, 3)}), ${u(K.lufs)} LUFS, loudest 0.4 s ${u(K.loudest400.lufs)}, red ${u(K.limiter.greatestReductionDb, 3)}, ${u(K.limiter.secondsGainUnder1, 4)} s`;
  const ag = (K) => `row minus before ${s(K.against.before?.rowMinusItDb)}, minus after ${s(K.against.after?.rowMinusItDb)} (by the loudest 0.4 s: ${s(K.against.before?.loudest400RowMinusItDb)}, ${s(K.against.after?.loudest400RowMinusItDb)})`;
  out.push(`${r.id} (${r.speaker}; ${r.role}${r.rankByReduction ? " " + r.rankByReduction : ""}; before ${r.neighbours.before?.id ?? "none"} ${r.neighbours.before?.speaker ?? ""} ${u(r.neighbours.before?.lufs)} LUFS, after ${r.neighbours.after?.id ?? "none"} ${r.neighbours.after?.speaker ?? ""} ${u(r.neighbours.after?.lufs)} LUFS)`);
  out.push(`  K1: ${k(r.K1)}; ${ag(r.K1)}; the difference signal ${s(r.K1.difference.thatEar.differenceUnderTheVoiceDb)} dB against the voice in the ${r.K1.difference.ear} ear (${u(r.K1.difference.thatEar.differenceRmsDb)} dB RMS against ${u(r.K1.difference.thatEar.voiceRmsDb)}), ${s(r.K1.difference.bothEars.differenceUnderTheVoiceDb)} dB both ears, over ${r.K1.difference.windowSeconds[0]} to ${r.K1.difference.windowSeconds[1]} s, lag ${r.K1.difference.lagFrames}`);
  out.push(`  K2: gain lower by ${u(r.K2.rowGainLowerByDb, 3)} dB; ${k(r.K2)}; ${s(r.K2.lufsMinusK1Db)} dB against K1; ${ag(r.K2)}`);
  out.push(`  K3: ${k(r.K3)}; ${s(r.K3.lufsMinusK1Db)} dB against K1; ${ag(r.K3)} (neighbours with the place lower: before ${u(r.neighbours.beforeWithThePlaceLower?.lufs)}, after ${u(r.neighbours.afterWithThePlaceLower?.lufs)} LUFS)`);
}
out.push("");
out.push(`OVER THE ${worst.length} ROWS WITH THE GREATEST REDUCTION:`);
out.push(`K1: true peak ${range(worst, (r) => r.K1.truePeakDb, 3)} dB; the limiter's greatest reduction ${range(worst, (r) => r.K1.limiter.greatestReductionDb, 3)} dB; seconds under 1: ${range(worst, (r) => r.K1.limiter.secondsGainUnder1, 4)}; the difference signal against the voice, the ear of the highest sample: ${range(worst, (r) => r.K1.difference.thatEar.differenceUnderTheVoiceDb)} dB; both ears: ${range(worst, (r) => r.K1.difference.bothEars.differenceUnderTheVoiceDb)} dB.`);
out.push(`K1 again: the guarded render's loudness minus the no-guard render's (what the guard takes of the loudness): ${range(worst, (r) => r.K1.lufs - r.K1.noGuardLufs)} dB.`);
out.push(`K2: the row's gain lower by ${range(worst, (r) => -r.K2.rowGainLowerByDb, 3)} dB; true peak ${range(worst, (r) => r.K2.truePeakDb, 3)} dB; the limiter's gain under 1 in ${count(worst, (r) => r.K2.limiter.secondsGainUnder1 > 0)} rows; loudness against K1 ${range(worst, (r) => r.K2.lufsMinusK1Db)} dB; against the line before ${range(worst, (r) => r.K2.against.before?.rowMinusItDb)} dB (K1: ${range(worst, (r) => r.K1.against.before?.rowMinusItDb)}); against the line after ${range(worst, (r) => r.K2.against.after?.rowMinusItDb)} dB (K1: ${range(worst, (r) => r.K1.against.after?.rowMinusItDb)}).`);
out.push(`K3: true peak ${range(worst, (r) => r.K3.truePeakDb, 3)} dB; the limiter's gain under 1 in ${count(worst, (r) => r.K3.limiter.secondsGainUnder1 > 0)} rows, its greatest reduction ${range(worst, (r) => r.K3.limiter.greatestReductionDb, 3)} dB, by 1 dB or more in ${count(worst, (r) => r.K3.limiter.greatestReductionDb <= -1)}; seconds under 1: ${range(worst, (r) => r.K3.limiter.secondsGainUnder1, 4)}; loudness against K1 ${range(worst, (r) => r.K3.lufsMinusK1Db)} dB; against the line before ${range(worst, (r) => r.K3.against.before?.rowMinusItDb)} dB; against the line after ${range(worst, (r) => r.K3.against.after?.rowMinusItDb)} dB.`);
const under = (K, d) => worst.filter((r) => [r[K].against.before?.rowMinusItDb, r[K].against.after?.rowMinusItDb].some((x) => Number.isFinite(x) && x <= d)).map((r) => r.id);
out.push(`By the loudest 0.4 s: K2 against K1 ${range(worst, (r) => r.K2.loudest400MinusK1Db)} dB; K3 against K1 ${range(worst, (r) => r.K3.loudest400MinusK1Db)} dB. The row minus the line before: K1 ${range(worst, (r) => r.K1.against.before?.loudest400RowMinusItDb)}, K2 ${range(worst, (r) => r.K2.against.before?.loudest400RowMinusItDb)}, K3 ${range(worst, (r) => r.K3.against.before?.loudest400RowMinusItDb)} dB; minus the line after: K1 ${range(worst, (r) => r.K1.against.after?.loudest400RowMinusItDb)}, K2 ${range(worst, (r) => r.K2.against.after?.loudest400RowMinusItDb)}, K3 ${range(worst, (r) => r.K3.against.after?.loudest400RowMinusItDb)} dB.`);
const under4 = (K, d) => worst.filter((r) => [r[K].against.before?.loudest400RowMinusItDb, r[K].against.after?.loudest400RowMinusItDb].some((x) => Number.isFinite(x) && x <= d)).map((r) => r.id);
for (const d of [-3, -6]) out.push(`Rows ${-d} dB or more under a neighbour (the loudest 0.4 s): K1 ${under4("K1", d).length} (${under4("K1", d).join(", ") || "none"}); K2 ${under4("K2", d).length} (${under4("K2", d).join(", ") || "none"}); K3 ${under4("K3", d).length} (${under4("K3", d).join(", ") || "none"}).`);
const short = ok.filter((r) => r.ticks < 60).map((r) => `${r.id} (${(r.ticks / 60).toFixed(2)} s; no guard, K1 ${u(r.K1.noGuardLufs)} LUFS with ${r.K1.noGuardGate.kept} of ${r.K1.noGuardGate.blocks} blocks kept over a gate of ${u(r.K1.noGuardGate.gateLufs)}, K2 ${u(r.K2.noGuardLufs)} LUFS with ${r.K2.noGuardGate.kept} of ${r.K2.noGuardGate.blocks} kept over ${u(r.K2.noGuardGate.gateLufs)}, for a gain ${u(r.K2.rowGainLowerByDb, 3)} dB lower)`);
out.push(`THE INTEGRATED NUMBER ON A SHORT ROW IS MOVED BY ITS GATE, not only by the level: the 0.4 s blocks 10 LU under the mean are left out, and how many are kept changes with the row\u0027s level (the beds and the radio in the render do not move with the row). Rows under 1 s here: ${short.join("; ") || "none"}. For those rows read the loudest 0.4 s.`);
for (const d of [-3, -6]) out.push(`Rows ${-d} dB or more under a neighbour (integrated loudness): K1 ${under("K1", d).length} (${under("K1", d).join(", ") || "none"}); K2 ${under("K2", d).length} (${under("K2", d).join(", ") || "none"}); K3 ${under("K3", d).length} (${under("K3", d).join(", ") || "none"}).`);
out.push("");
out.push("THE CONTROLS:");
for (const r of ctl) out.push(`${r.id} (${r.speaker}): K1 TP ${s(r.K1.truePeakDb, 3)}, ${u(r.K1.lufs)} LUFS, the limiter's gain under 1 for ${u(r.K1.limiter.secondsGainUnder1, 4)} s; K2 gain lower by ${u(r.K2.rowGainLowerByDb, 3)} dB, ${s(r.K2.lufsMinusK1Db)} dB against K1; K3 TP ${s(r.K3.truePeakDb, 3)}, ${s(r.K3.lufsMinusK1Db)} dB against K1.`);
const made = ok.filter((r) => r.wav);
if (made.length) { out.push(""); out.push("THE FILES FOR BRANDON (16 bit, 48000 Hz, two channels; each part the whole guarded render, 0.005 s in and 0.02 s out, 0.6 s of silence between):"); for (const r of made) out.push(`${r.wav.file.split("/").pop()}: ${r.wav.seconds} s; the parts start at ${r.wav.partStartsSeconds.join(", ")} s`); }
out.push("");
out.push("How any kind sounds: UNKNOWN. Nobody in the build can hear.");
writeFileSync(join(outDir, "trial-1-summary.txt"), out.join("\n") + "\n");
console.log(out.join("\n"));
