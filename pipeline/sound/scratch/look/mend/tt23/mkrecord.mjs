// Test Talk 23's record, put together from the clips' own records, the mouth reads, the gap reads and what was looked at.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
const S = "/tmp/look/send/tt23", D = "/tmp/look/mend/tt23";
const seen = JSON.parse(readFileSync(`${D}/seen.json`, "utf8"));
const times = readFileSync(`${D}/chain.times`, "utf8").split("\n");
const sha = (f) => createHash("sha256").update(readFileSync(f)).digest("hex");
const timeOf = (name) => { const b = times.filter((l) => l.startsWith(`${name} begins`)).pop(), e = times.filter((l) => l.startsWith(`${name} ends`) && l.endsWith("exit 0")).pop();
  return { began: b?.match(/begins ([^;]+)/)?.[1] ?? null, ended: e?.match(/ends (.+) exit 0/)?.[1] ?? null }; };
const rowOf = (n, base, chain, man, row, pre = "tt23") => {
  if (!existsSync(`${S}/${base}.record.json`)) return { row: n, state: "NOT DRAWN when this record was written" };
  const r = JSON.parse(readFileSync(`${S}/${base}.record.json`, "utf8")), c = r.captionsRead;
  const out = { row: n, clip: `${base}.mp4`, sha256: sha(`${S}/${base}.mp4`), recordFile: `${base}.record.json`, take: r.take, takeFrames: { from: r.from, frames: r.frames }, seconds: r.seconds, format: r.format, tier: r.tier, samples: r.samples, view: r.view,
    commit: r.commit, drawn: { ...timeOf(chain), drawSeconds: r.secondsThisRun, alone: r.drawnAlone }, words: r.words, captions: r.captions, plateWords: r.plateWords,
    plate: { frames: c.plates, voicedFrames: c.words.voicedFrames, voicedWithoutPlate: c.words.voicedWithoutPlate, wordsOwedFrames: c.words.wordsOwedFrames, wordsShownFrames: c.words.wordsShownFrames, wordsNotShown: c.words.wordsNotShown.frames,
      lines: c.letters.lines.map((l) => ({ row: l.lineId, man: l.speaker, hung: l.hung, asTheScript: l.asTheScript, wholeLine: l.wholeLine, frames: l.frames, first: l.first, last: l.last })) },
    jawsChannelWidest: Object.fromEntries(Object.entries(r.mouths.jaw).map(([m, j]) => [m, +Math.max(...j.filter((x) => x !== null)).toFixed(3)])),
    sound: { readBackFromTheCoder: FIN(r.sound.finished), rowsPlayed: r.sound.played, rowsSkipped: r.sound.skipped.length, heard: r.sound.heard },
    lookedAt: seen[n] };
  if (man) { const m = JSON.parse(readFileSync(`${D}/${pre}-${row}.mouth.log`, "utf8").trim().split("\n").pop());
    out.jawsChannel = { what: "MEASURED from the drawn mesh against the row's file; the jaw's channel only (the lead's B1981 (5)): with the vowels' shapes the mouth can stand open while this channel is at rest, so the seconds at rest over-count closed mouths. The lips' gap is not read here.", man, fileSoundsSeconds: m.soundsSeconds, atRestWhileItSoundsSeconds: m.restWhileSoundsSeconds, longestSuchRestSeconds: m.longestRestWhileSoundsSeconds, withTheLoudnessCorrelation: m.correlation, widest: m.widest }; }
  return out; };
const FIN = (f) => ({ lufs: f.readBack.lufs, truePeakDb: f.readBack.truePeakDb, trimDb: f.trimDb });
const FACES = { inWords: "The same SCRATCH (never pushed, on no branch, NOT merged with main) with the faces' 7d6df7bd6f2e028c4dbeb71ffc2b2d8172ca8b2c merged into it without a conflict (the lead's B2015 (4)); the join's and the page's code are under it; the three rough head blobs are unchanged.", drawnOn: "112bee786c0f45d82d337a3c9bf2c0251da9f9ef", tsc: "exit 0", mouthFilesBlobBeforeToAfter: { "A10.23": "796cf38a32059f5e0b41e5d185400e69ba24e4d4 to 1c89b742c6f1c7657bb105ad11a935b222483b5e", "A7.12": "e18e8e9fb7c8faeb9ab2bd445f27accc1ca933b7 to 2ffb8dab06d6d706925b97a0086fe3f8f0df4826", "D1.106": "9f0c87a071f314c7ae9f243d5d16c14063a28a1d to 892a0f7bc637fb0295da68d64b3bc1c2c529ea0d", "C10.11": "8394633e498a8c7dfae0fee627ebee2a8dc2aa39 to 5ee76ddbc4376d8abc78a6dae9b8369151952507" } };
const TALK = { inWords: "A SCRATCH, never pushed, on no branch, NOT merged with main beyond what the talk's branch holds: the talk's 26f44378d3d2526eff58444a126bf180b58803d3 (it holds the join's ac150967) with the page's e28cb275 and the sound's 04ba7e96 laid on it by two merges without a conflict, and the scratch take makers picked onto it.", drawnOn: "5a199b17095b6ff8cdbfcf4c6144670a907289fd", tsc: "exit 0" };
const lips = JSON.parse(readFileSync(`${D}/lips-m.json`, "utf8")).rows;
const LIPS = (row) => { const r = lips.find((x) => x.id === row); return { what: "MEASURED by pipeline/faces/lips_gap.ts (the faces' owner's tool) run on the merge 112bee786: the film head and the row's files, not the drawn mesh", withTheLoudnessOverTheSpokenPart: +r.corrSpoken.toFixed(3), overTheWholeRow: +r.corrWhole.toFixed(3), widestGapInTheSpokenPartMm: +r.spokenMaxGapMm.toFixed(1), soundBeforeTheWords: r.soundLead || null }; };
const gap = (f) => existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : "NOT READ when this record was written";
const rec = {
  what: "Test Talk 23 (the lead's B1976 (2), (3), B1981 (5), B1999, B2015 (4)): the seed 3 stretch from B12.05 to B12.07 with its gap MEASURED in the page's ticks, and the worst row of each man by the table of the jaw's channel (D2.79 Sal, C5.05 Vince, E4.09 Donnie); from the seat, with the plate, words shown whole, rough tier.",
  written: process.argv[2],
  agent: "sound_owner_ninth",
  tree: { inWords: "A SCRATCH tree, never pushed, on no branch, NOT merged with main: the join's newest pushed scratch (agent/whole-game-scratch-next19) with the page's commit and then the sound's commit laid on it by two merges without a conflict, then two scratch commits (two take makers; one preset).",
    join: "ac15096738ab71873c52fa4b210fac7a60d945be", page: "e28cb2754b3f8a498796a5831259277569f64c5e", sound: "04ba7e966ea370db4f2627bd9a7f8458d1e25b2c", merged: "1c301c3edeb07619c23ba647a53b3b06ea897a0a",
    scratchTakeMakers: "4af42447208b9f294eb67f206cca08064be7a4ff", scratchPreset: "d8a2cec3f246adfb6401e5d9f3e3cfa56f1424e4", drawnOn: "d8a2cec3f246adfb6401e5d9f3e3cfa56f1424e4", tsc: "exit 0",
    scratchPresetIs: "scratch.keys.offer.auto: the page's own preset keys.offer with autoplay true (the made-up player plays on from its start). Row 1 is drawn with it; row 1b with the page's own keys.offer (nobody plays on)." },
  heads: [["Sal", "public/assets/men/sal-head.rough.glb", "9a9ba35141a503ee4c034ef15f0f98ba638e47d8"], ["Vince", "public/assets/men/vince-head.rough.glb", "9d97546851b6b11b0c2836bd6c69801ad70da829"], ["Donnie", "public/assets/men/donnie-head.rough.glb", "f0d99bea3e9813667a6a51f9920cfd1038f14854"]].map(([man, path, blob]) => ({ man, path, blob })),
  tools: { "tools/clip.mjs": "8798c9dd3720cf82af16a3f4079fa41ea7b2fd03", "src/capture/plates.ts": "dc9e1018703c9b179c6c7a9d3f6a6d3a561c8852", "src/capture/mouths.ts": "aa37923669909a949941a1c127991fef18498383", "pipeline/sound/gapread.mjs": "not committed when the rows were drawn; see the branch" },
  frameAndTick: "Frame n of a take is its tick 2n; 60 ticks a second, 30 frames a second.",
  rows: [
    { ...rowOf("1", "TT23 row 1 - seed 3 B12.05 to B12.07", "tt23-B12.05-B12.07"), night: { preset: "scratch.keys.offer.auto", seed: 3, startTick: 98179, takeSha256: "8b45d87f1bd79b65c4d701f220097f1af652d68d37f348e43015c9a4c7f0a705", begins: { "B12.04": 98190, "B12.05": 98338, "keys.drop": 98559, "B12.07": 98661, "B12.08": 98748 }, "B12.06": "not said: the made-up player plays on" }, gap: gap(`${D}/gap.json`) },
    { ...rowOf("1b", "TT23 row 1b - seed 3 nobody plays on B12.05 B12.06 B12.07", "tt23-B12.05-B12.06-B12.07"), night: { preset: "keys.offer", seed: 3, startTick: 98179, takeSha256: "b0cdb7afea4d7e4da474a44774191eed8f5201cb307ba0e13c7299fd98c6fdcc", begins: { "B12.04": 98190, "B12.05": 98338, "B12.06": 98628, "B12.07": 98921, "B12.08": 99008 } }, gapBeforeB1206: gap(`${D}/gap-1b-a.json`), gapAfterB1206: gap(`${D}/gap-1b-b.json`) },
    rowOf("2", "TT23 row 2 - D2.79 Sal", "tt23-D2.79", "Sal", "D2.79"),
    rowOf("3", "TT23 row 3 - C5.05 Vince", "tt23-C5.05", "Vince", "C5.05"),
    rowOf("4", "TT23 row 4 - E4.09 Donnie", "tt23-E4.09", "Donnie", "E4.09"),
    ...[["5", "A10.23", "Sal"], ["6", "A7.12", "Sal"], ["7", "D1.106", "Vince"], ["8", "C10.11", "Donnie"]].map(([n, row, man]) => ({ ...rowOf(n, `TT23 row ${n} - ${row} ${man} on the faces 7d6df7bd6`, `tt23m-${row}`, man, row, "tt23m"), tree: FACES, lipsGapByTheFacesTool: LIPS(row) })),
    { row: "1c", state: "WITHDRAWN by the lead's B2040 (2). The draw on the talk's tree (scratch 5a199b17095b6ff8cdbfcf4c6144670a907289fd) was stopped after 11 of 23 chunks and its folder removed. MEASURED before it began: the take made on that tree has the same bytes as row 1b's (sha256 b0cdb7afea4d…), so B12.05 to B12.07 stand on the same ticks." },
  ],
  stated: ["The paper night's gap of seed 3 between B12.05 and B12.07 is 45 ticks: STATED by the lead (93,183 to 93,228) and by the talk builder (after his mend 93,208 to 93,253). The paper night was not run here.", "The page's own night of seed 3 from the preset is not the paper night: the keys are offered on tick 98,179 here."],
  unknown: ["How the gap sits by ear: Brandon's word (an ask of Review stop 2, the lead's B1963 (1)).", "How any row sounds.", "How a mouth looks while it speaks: the lips' gap is not read here; the next read takes it from the faces' owner's tool (pipeline/faces/lips_gap.ts)."],
  levels: "Every level of the gap reads is dB of the mean square of both channels, full scale 0; not LUFS.",
  credits: "22,974 of 25,000 before and after; no paid call.",
  faults: seen.faults,
};
writeFileSync(`${S}/Test Talk 23 - record.json`, JSON.stringify(rec, null, 1));
console.log("written", `${S}/Test Talk 23 - record.json`, JSON.stringify(rec).length);
