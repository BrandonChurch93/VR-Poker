// SCRATCH reading (the lead's B2080 (3), (4)); not a tool of the branch. The plate against the sound, and the jaw's channel against the sound.
// node plate2.mjs <take> <clip.state.json | record.json | none> <rows> <out.json>     (cwd = the tree: the rows' files are read from audio/voice/cuts)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { soundingOf } from "/home/user/workspace/VR-Poker/pipeline/sound/gapread.mjs";
const [takeFile, drawnFile, rowsN, outFile] = process.argv.slice(2);
const t = JSON.parse(readFileSync(takeFile, "utf8")), HZ = t.clock.tickHz, BAND = 5 / 255;
const r1 = (x) => (x === null || x === undefined ? null : Math.round(x * 10) / 10);
// the page's state, as the take wrote it down tick by tick
const plays = t.sound.filter((e) => e.kind === "line" && e.action === "play").sort((a, b) => a.tick - b.tick);
const talk = new Map(); for (const [tick, s] of t.slices.talk) for (const l of s.started) if (!talk.has(l.lineId)) talk.set(l.lineId, { stateTick: tick, ...l });
const plate = new Map(); let prev = new Set();
for (const [tick, s] of t.slices.ui) {
  const now = new Set(s.captions.map((c) => c.lineId));
  for (const c of s.captions) { if (!plate.has(c.lineId)) plate.set(c.lineId, { spans: [], cards: new Set() }); const p = plate.get(c.lineId); p.cards.add(c.fromTick); if (!prev.has(c.lineId)) p.spans.push([tick, null]); }
  for (const id of prev) if (!now.has(id)) plate.get(id).spans.at(-1)[1] = tick;
  prev = now;
}
// what was drawn: the clip tool's own rows per frame (plates of the scene each frame was drawn with; each seen head's jawOpen of the drawn mesh)
let frames = null;
if (drawnFile && drawnFile !== "none" && existsSync(drawnFile)) { const d = JSON.parse(readFileSync(drawnFile, "utf8")); const done = d.done ?? null; if (!done) throw new Error("give the clip's state file"); frames = new Map(); for (const c of done) { for (const w of c.words ?? []) frames.set(w.frame, { ...(frames.get(w.frame) ?? {}), plates: w.plates.map((p) => p.lineId) }); for (const m of c.mouths ?? []) frames.set(m.frame, { ...(frames.get(m.frame) ?? {}), jaw: m.jaw }); for (let f = c.from; f < c.from + c.frames; f++) if (!frames.get(f)?.plates) frames.set(f, { ...(frames.get(f) ?? {}), plates: (c.plates ?? []).includes(f) ? ["?"] : [] }); } }
const drawnTo = frames ? Math.max(...frames.keys()) : -1;
const rest = {}; if (frames) for (const f of frames.values()) for (const [m, j] of Object.entries(f.jaw ?? {})) if (typeof j === "number") rest[m] = Math.min(rest[m] ?? Infinity, j);
const rows = plays.slice(0, Number(rowsN)).map((e, i) => {
  const wav = `audio/voice/cuts/${e.id}.wav`, meta = JSON.parse(readFileSync(`audio/voice/cuts/${e.id}.json`, "utf8"));
  const pcm = execFileSync("ffmpeg", ["-v", "error", "-i", wav, "-ac", "1", "-f", "f32le", "-ar", "48000", "-"], { maxBuffer: 1 << 28 });
  const s = soundingOf(new Float32Array(pcm.buffer, pcm.byteOffset, pcm.length / 4), 48000);
  const next = plays[i + 1] ?? null, nextSame = plays.slice(i + 1).find((x) => x.key === e.key) ?? null;
  const fileEnd = e.tick + ((s.fileSeconds - e.offsetTicks / HZ) / e.rate) * HZ, soundEnd = Math.min(fileEnd, nextSame ? nextSame.tick : Infinity);
  const k = talk.get(e.id) ?? null, p = plate.get(e.id) ?? null;
  const first = p ? p.spans[0][0] : null, gone = p ? p.spans.at(-1)[1] : null;
  const row = { n: i + 1, id: e.id, man: meta.speaker, sound: { beginsTick: e.tick, soundingFromTick: r1(e.tick + (s.fromSeconds / e.rate) * HZ), firstWordTick: meta.wordTimes?.length ? r1(e.tick + (meta.wordTimes[0].start / e.rate) * HZ) : null, soundingToTick: r1(Math.min(soundEnd, e.tick + (s.toSeconds / e.rate) * HZ)), endsTick: r1(soundEnd), fileSeconds: s.fileSeconds, cutByTheNextOnHisKey: soundEnd < fileEnd },
    talk: k ? { startTick: k.startTick, endTick: k.endTick, cutTick: k.cutTick } : null,
    plate: p ? { firstShowsTick: first, goesTick: gone, spans: p.spans, cards: p.cards.size } : null,
    plateAfterSoundBeginsTicks: p ? first - e.tick : null, plateAfterSoundingTicks: p ? r1(first - (e.tick + s.fromSeconds * HZ)) : null, plateAfterFirstWordTicks: p && meta.wordTimes?.length ? r1(first - (e.tick + meta.wordTimes[0].start * HZ)) : null,
    next: next ? { id: next.id, beginsTick: next.tick } : null,
    plateStandsIntoNextSoundTicks: p && next && gone !== null ? Math.max(0, gone - next.tick) : null,
    plateGoesAfterSoundEndsTicks: p && gone !== null ? r1(gone - soundEnd) : null };
  if (frames) {
    const f0 = Math.ceil(e.tick / 2), f1 = Math.min(drawnTo, Math.floor((next ? Math.min(next.tick, soundEnd + 60) : soundEnd) / 2));
    const withPlate = []; for (let f = Math.max(0, f0 - 5); f <= Math.min(drawnTo, Math.ceil((gone ?? soundEnd) / 2) + 5); f++) if (frames.get(f)?.plates?.includes(e.id)) withPlate.push(f);
    const whole = Math.ceil((gone ?? soundEnd) / 2) + 5 <= drawnTo;
    row.frames = { drawnWhole: whole, plateFirstFrame: withPlate[0] ?? null, plateLastFrame: whole ? withPlate.at(-1) ?? null : null, plateFirstTick: withPlate.length ? withPlate[0] * 2 : null, plateLastTick: whole && withPlate.length ? withPlate.at(-1) * 2 : null,
      agreesWithState: withPlate.length && p ? withPlate[0] === Math.ceil(first / 2) && (!whole || withPlate.at(-1) === Math.ceil(gone / 2) - 1) : null };
    let off = null, seen = 0, unread = 0; const before = frames.get(f0 - 1)?.jaw?.[meta.speaker];
    for (let f = f0; f <= f1; f++) { const j = frames.get(f)?.jaw?.[meta.speaker]; if (typeof j !== "number") { unread++; continue; } seen++; if (off === null && j > rest[meta.speaker] + BAND + 1e-9) off = f; }
    row.mouth = f0 > drawnTo ? { read: "UNKNOWN: not drawn yet" } : seen === 0 ? { read: "UNKNOWN: the tool read no jaw for him in these frames" } : { jawRest: rest[meta.speaker], offRestBeforeTheRow: typeof before === "number" ? before > rest[meta.speaker] + BAND + 1e-9 : null, firstOffRestFrame: off, firstOffRestTick: off === null ? null : off * 2, afterSoundBeginsTicks: off === null ? null : off * 2 - e.tick, afterSoundingTicks: off === null ? null : r1(off * 2 - (e.tick + s.fromSeconds * HZ)), framesRead: seen, framesUnread: unread, never: off === null };
  }
  return row;
});
const withP = rows.filter((r) => r.plate);
const counts = { rows: rows.length, plateMoreThan2TicksAfterSoundBegins: withP.filter((r) => r.plateAfterSoundBeginsTicks > 2).length, plateMoreThan2TicksAfterItSounds: withP.filter((r) => r.plateAfterSoundingTicks > 2).length, plateMoreThan2TicksAfterFirstWord: withP.filter((r) => r.plateAfterFirstWordTicks > 2).length,
  plateStandsWhenNextSoundBegins: withP.filter((r) => r.plateStandsIntoNextSoundTicks > 0).length, soundAndNoPlate: rows.filter((r) => !r.plate).length, framesAgreeWithState: frames ? `${rows.filter((r) => r.frames?.agreesWithState === true).length} of ${rows.filter((r) => r.frames?.agreesWithState !== null && r.frames).length} read` : "not drawn" };
const out = { take: { file: takeFile, preset: t.preset, seed: t.seed, autoplay: t.autoplay, captions: t.captions, startTick: t.startTick, ticks: t.ticks }, drawnToFrame: drawnTo, restBand: BAND, counts, rows };
writeFileSync(outFile, JSON.stringify(out, null, 1));
console.log(JSON.stringify(counts));
for (const r of rows) console.log([String(r.n).padStart(2), r.id.padEnd(6), r.man.padEnd(6), "snd", r.sound.beginsTick, r.sound.soundingFromTick, "w" + r.sound.firstWordTick, "to", r.sound.soundingToTick, r.sound.endsTick, "| talk", r.talk?.startTick, r.talk?.endTick, "| plate", r.plate?.firstShowsTick, r.plate?.goesTick, "c" + r.plate?.cards, "| late", r.plateAfterSoundBeginsTicks, r.plateAfterSoundingTicks, r.plateAfterFirstWordTicks, "| into next", r.plateStandsIntoNextSoundTicks, "after end", r.plateGoesAfterSoundEndsTicks, "| fr", r.frames ? `${r.frames.plateFirstTick}..${r.frames.plateLastTick} ${r.frames.agreesWithState}` : "-", "| mouth", r.mouth ? (r.mouth.read ?? `${r.mouth.firstOffRestTick} (+${r.mouth.afterSoundBeginsTicks}, +${r.mouth.afterSoundingTicks}) pre:${r.mouth.offRestBeforeTheRow}`) : "-"].join(" "));
