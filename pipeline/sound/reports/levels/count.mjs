#!/usr/bin/env node
// B2850 (the lead, 2:35 PM MT, Dec 7, 2026): at no credit, for every voice row of the list, the row's mix as the
// clip tool mixes it BEFORE its own gain. Each row is said alone by the take's `line` at tick 0 of night.later,
// seed 1987 (makeWorldTake of src/capture/worldtake.ts, the list read first: readTheList), for round(file
// seconds * 60) ticks, and mixed by mixTake of tools/mix.mjs: the same code the clip tool runs. Nothing is drawn.
// usage (in the clone): node pipeline/sound/reports/levels/count.mjs OUT.jsonl [--only id,id] [--part k/n] [--check] [--kept-ticks] [--wav] [--shipped]
// --shipped (the lead's B2933 (3)): the mix reads every row from the list's shipped file, the file the page plays.
// The record's "file" block and the first two stages measure the file the mix read (file.measuredOn names it); the
// take's length is the source file's on both roads, so the take is the same take.
// --check and --kept-ticks read the page-made takes kept under /tmp/look/mend/tt24/keep/ when they are there (Test Talk 24).
// The table and the summary of the records: sum.mjs beside this file.
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { relative } from "node:path";
const R = new URL("../../../../", import.meta.url).href;
const { fromSrc } = await import(R + "tools/lib/src.mjs");
const { mixTake, mixerInputOf, listenerOf, referenceDistanceM, fallsWithDistance } = await import(R + "tools/mix.mjs");
const { truePeakDb, RATE, placeOf, placedDbOf, OWN } = await import(R + "tools/lib/mixer.mjs");
const { decode } = await import(R + "tools/lib/loader.mjs");
const { config, at } = await import(R + "tools/lib/paths.mjs");
const out = process.argv[2];
const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : null; };
const only = arg("only")?.split(",") ?? null;
const part = arg("part")?.split("/").map(Number) ?? null;
const check = process.argv.includes("--check");
const cfg = config();
const { readTheList } = await fromSrc("sound", "testing", "listread.ts");
const read = await readTheList();
console.error(read.said);
const { makeWorldTake, worldTakeText } = await fromSrc("capture", "worldtake.ts");
const manifest = JSON.parse(readFileSync(at("public", "audio", "manifest.json"), "utf8"));
const script = new Map(JSON.parse(readFileSync(at("script", "lines.json"), "utf8")).map((l) => [l.id, l]));
const done = new Set(existsSync(out) ? readFileSync(out, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l).id) : []);
const two = (v) => (Number.isFinite(v) ? Number(v.toFixed(2)) : null);
const db = (v) => (v > 0 ? 20 * Math.log10(v) : -Infinity);
let ids = Object.entries(manifest.items).filter(([, x]) => x.kind === "line").map(([id]) => id);
if (only) ids = ids.filter((id) => only.includes(id));
if (part) ids = ids.filter((_, i) => i % part[1] === part[0]);
for (const id of ids) {
  if (done.has(id)) continue;
  const began = Date.now();
  const row = { id, speaker: script.get(id)?.speaker ?? null };
  try {
    const piece = manifest.items[id].pieces[0];
    const file = at(piece.source);
    const samples = decode(file);
    const keptTake = `/tmp/look/mend/tt24/keep/${id}/take.json`;
    const ticks = Number(arg("ticks")) || (process.argv.includes("--kept-ticks") && existsSync(keptTake) ? JSON.parse(readFileSync(keptTake, "utf8")).ticks : Math.round((samples.length / RATE) * 60));
    const take = makeWorldTake({ preset: "night.later", seed: cfg.seed, line: id, ticks, cards: null, gag: null, captions: true });
    if (check) {
      const kept = `/tmp/look/mend/tt24/keep/${id}/take.json`;
      if (existsSync(kept)) {
        const k = JSON.parse(readFileSync(kept, "utf8"));
        row.check = { keptTicks: k.ticks, sameTicks: k.ticks === take.ticks, soundRowsEqualThePageMadeTake: JSON.stringify(k.sound) === JSON.stringify(take.sound), sameStartTick: k.startTick === take.startTick, headEqual: JSON.stringify(k.slices?.hands?.[0]?.[1]?.head) === JSON.stringify(take.slices?.hands?.[0]?.[1]?.head) };
      }
    }
    const ev = (take.sound ?? []).filter((r) => r.kind === "line" && r.tick - (take.startTick ?? 0) >= 0 && r.tick - (take.startTick ?? 0) < ticks);
    const mine = ev.find((r) => r.id === id && r.action === "play");
    row.ticks = ticks;
    row.fileSeconds = Number((samples.length / RATE).toFixed(4));
    row.linesInTheTake = ev.filter((r) => r.action === "play").map((r) => `${r.id}@${r.tick - (take.startTick ?? 0)}`);
    row.standIns = take.standIns ?? null;
    if (!mine) throw new Error("the take holds no play row of the line");
    const shipped = process.argv.includes("--shipped");
    const m = mixTake(take, cfg, { shipped });
    // What the mix read for the line: on the shipped road the shipped file as decoded, else the source file.
    const input = shipped ? mixerInputOf(mine, cfg, { shipped: true }) : null;
    const measured = input?.samples ?? samples;
    const measuredOn = input ? relative(at(), input.file) : piece.source;
    row.mixedFrom = m.mixedFrom;
    const s = m.stats;
    const g = s.programGainDb;
    const key = `line|${id}|${mine.take}`;
    const lv = s.levels[key];
    const played = m.played.find((p) => p.class === "voice" && p.id === id);
    const place = placeOf(mine.at, listenerOf(take, cfg)(0), referenceDistanceM, "page");
    const own = s.highest?.voices?.find((v) => v.id === id);
    const words = manifest.items[id].timing?.words ?? [];
    const t = s.highest?.seconds;
    const far = (x) => (t < x.start ? x.start - t : t > x.end ? t - x.end : 0);
    const w = words.length ? words.reduce((a, x) => (far(x) < far(a) ? x : a)) : null;
    Object.assign(row, {
      mixBeforeGain: { truePeakDb: s.beforeProgram.truePeakDb, lufs: s.beforeProgram.lufs },
      clipToolGainDb: g, heldByPeak: s.heldByPeak,
      highestSample: {
        seconds: t, side: s.highest.side, db: two(s.highest.sampleDb - g), voicesPartDb: two(s.highest.voicesDb - g), restPartDb: s.highest.restDb === null ? null : two(s.highest.restDb - g), byAVoice: s.highest.byAVoice,
        inTheLine: s.highest.voices.some((v) => v.id === id), nearestWord: w ? w.w : null, wordFromTo: w ? [w.start, w.end] : null, secondsOutsideThatWord: w ? Number(far(w).toFixed(3)) : null,
      },
      file: { source: piece.source, listedLufs: piece.lufs ?? null, listedPeakDb: piece.peakDb ?? null, measuredOn, truePeakDbMeasured: two(truePeakDb([measured])), samplePeakDbMeasured: two(db(measured.reduce((a, x) => Math.max(a, Math.abs(x)), 0))), road: m.used[key]?.road ?? null },
      gains: {
        levelRuleDb: lv?.gainDb ?? null, levelRuleHeldByItsPeakDb: lv?.heldByItsPeakDb ?? null, levelRuleFrom: lv ? `${lv.lufsFrom}; peak ${lv.peakFrom}` : null,
        rowGainDb: two(db(mine.gain)), fallsWithDistance: fallsWithDistance("voice"), distanceM: played?.distanceM ?? null,
        placedDb: two(placedDbOf(mine.at)), earSplitDb: { left: two(db(place.left)), right: two(db(place.right)) }, source: mine.source ?? null,
      },
      stages: {
        fileTruePeakDb: two(truePeakDb([measured])),
        afterLevelRuleDb: two(truePeakDb([measured]) + (played?.fileGainDb ?? NaN)),
        dryInLouderEarSampleDb: own ? two(own.ownHighestDb - g) : null, dryHighestAtSeconds: own?.ownHighestAtSeconds ?? null,
        voicesWithRoomTruePeakDb: two(s.highest.voicesAloneTruePeakDb - g),
        wholeMixTruePeakDb: s.beforeProgram.truePeakDb,
      },
      seconds: Number(((Date.now() - began) / 1000).toFixed(1)),
    });
    if (process.argv.includes("--wav")) {
      const { writeFileSync } = await import("node:fs");
      const gg = Math.pow(10, g / 20);
      const b = Buffer.alloc(m.left.length * 8);
      for (let i = 0; i < m.left.length; i++) { b.writeFloatLE(m.left[i] / gg, i * 8); b.writeFloatLE(m.right[i] / gg, i * 8 + 4); }
      writeFileSync(`${out}.${id}.f32`, b);
    }
  } catch (e) {
    row.failed = String(e?.message ?? e).slice(0, 300);
  }
  appendFileSync(out, JSON.stringify(row) + "\n");
}
console.error("done");
