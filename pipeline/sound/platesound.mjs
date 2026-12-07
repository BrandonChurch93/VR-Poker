#!/usr/bin/env node
// The plate against the sound (the lead's B2080 (3), Dec 6, 2026): a reading, not a bar.
//
//   node pipeline/sound/platesound.mjs --take <file>.take.json [--rows N] [--out file.json]
//   node pipeline/sound/platesound.mjs --preset night.first --seed 3 [--ticks N] [--hands] [--rows N] [--out file.json]
//
// For every spoken row of a stretch of a night it gives four ticks: the tick its sound begins, the tick its
// plate (the page's words hung in the room) first shows, the tick its sound ends, the tick its plate goes. Then
// three counts: rows whose plate comes more than 2 ticks after the sound begins; rows whose plate still stands
// when the next row's sound begins; rows with sound and no plate. And the worst by name. By the lead's B2097 (3)
// it also counts a plate that still stands when the next row's FIRST WORD sounds, and a plate that comes after
// its own first word.
//
// WHERE EACH NUMBER IS READ FROM (every row carries it in `readFrom`):
//   - the page's state: the tick a row's sound begins is the tick of its row in the page's own list of sounds
//     (kind "line", action "play"); the plate's ticks are the first tick whose state holds a caption of that row
//     with a place in the room, and the first tick after it whose state holds none. With --take the state is the
//     one a take wrote down tick by tick; with --preset the page is opened, the night is stepped one tick at a
//     time without a frame being drawn, and only the talk's sounds and the plates are kept (a take of a whole
//     night would be about 8 KB a tick: too long for one text).
//   - the row's file: the tick the sound ends is the begin tick and the length of audio/voice/cuts/<row>.wav as
//     the mixer lays it (less what the row skips at its start, over its rate), cut at the next row on the same
//     man's key or at a stop on it; the tick it first sounds is by the rule of gapread.mjs (a step of 0.01 s
//     within 30 dB of the file's loudest); the tick of its first word is the first of the row's timing.words in the game's list
//     (with --no-list: the first of wordTimes in <row>.json).
//   - nothing here is read from frames. A frame is drawn on every second tick with the state of that tick, so a
//     plate first in the state on tick 7 is first in the frame of tick 8.
//
// HOW THE TICKS ARE COUNTED: the list's tick t sounds at t / tickHz seconds in the mix; the state of tick T is
// what a frame of tick T is drawn with. A plate's own fromTick is one less than the tick it is first drawn with.
// The made-up player plays on unless --hands is given (without him the first night waits at the player's move).
// WHAT THE PAGE PLAYS (B2104, Dec 6): a row's sound is the file the game's list (public/audio/manifest.json of the
// tree) names for it. A cut under audio/voice/cuts that is held out of the list is not sound in the night: such a
// row is named "plate and no sound". (Until 9:46 PM MT, Dec 6, this tool took every cut on disk as played and so
// gave E2.05 and B3.05 a sound they do not have in the game.) It also counts a plate that goes before the tick
// its row last sounds, by more than RULE.tailGiveTicks.
// It measures. How a row sounds, and whether a plate should come with a sound that is not a word, is not in it.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { soundingOf } from "./gapread.mjs";

// lateTicks: the lead's "more than 2 ticks" (B2080 (3)). tailGiveTicks (B2104 (2)): a plate may go this far before
// the tick its row last sounds; 1 tick, because the last sounding is read in steps of 0.01 s (0.6 of a tick) and a
// plate goes on a whole tick. The sound's owner's number; it gives nothing for a file's silent tail, which lies
// after the last sounding.
export const RULE = { lateTicks: 2, tailGiveTicks: 1 };

/** Is the row in the game's list (public/audio/manifest.json)? Only then does the page play a file for it. */
export const inTheList = (list, id) => (list?.items?.[id]?.pieces?.length ?? 0) > 0;

const r1 = (x) => (x === null || x === undefined ? null : Math.round(x * 10) / 10);

/** A new note for noteTick. It is plain data: the page hands it back as it is. */
export function newNote(tickHz) {
  return { tickHz, firstTick: null, lastTick: null, events: 0, plays: [], stops: [], plates: [], open: {}, mostPlatesAtOnce: 0, over: false };
}

/**
 * One tick of the page's state into the note. It runs in the page (its text is sent there), so it names nothing
 * outside itself. `world` is the page's world after the tick was stepped: world.tick, world.ui.captions,
 * world.sound.events (every sound event so far), world.game.over.
 */
export function noteTick(note, world) {
  const tick = world.tick;
  if (note.lastTick !== null && tick !== note.lastTick + 1) throw new Error(`platesound: the page went from tick ${note.lastTick} to tick ${tick}; every tick must be read`);
  if (note.firstTick === null) note.firstTick = tick;
  note.lastTick = tick;
  const events = world.sound.events;
  if (events.length < note.events) throw new Error(`platesound: the page's list of sounds grew shorter (${note.events} to ${events.length}); its rows cannot be counted from where the reader left it`);
  for (let i = note.events; i < events.length; i++) {
    const e = events[i];
    const line = e.kind === "line" || (typeof e.key === "string" && e.key.indexOf("line:") === 0);
    if (!line) continue;
    if (e.action === "play") note.plays.push({ tick: e.tick, id: e.id, key: e.key, rate: e.rate === undefined ? 1 : e.rate, offsetTicks: e.offsetTicks === undefined ? 0 : e.offsetTicks });
    else if (e.action === "stop") note.stops.push({ tick: e.tick, key: e.key });
  }
  note.events = events.length;
  const now = {};
  let count = 0;
  for (const c of world.ui.captions) {
    if (!c.place) continue;
    count++;
    let p = note.open[c.lineId];
    if (!p) {
      p = { lineId: c.lineId, firstTick: tick, goesTick: null, cards: 0, from: [] };
      note.plates.push(p);
    }
    if (p.from.indexOf(c.fromTick) < 0) {
      p.from.push(c.fromTick);
      p.cards = p.from.length;
    }
    now[c.lineId] = p;
  }
  for (const id of Object.keys(note.open)) if (!now[id]) note.open[id].goesTick = tick;
  note.open = now;
  if (count > note.mostPlatesAtOnce) note.mostPlatesAtOnce = count;
  note.over = !!(world.game && world.game.over);
  return note;
}

/** The state rowsOf reads, out of a note. */
export const stateOfNote = (note) => ({
  tickHz: note.tickHz,
  firstTick: note.firstTick,
  ticks: note.lastTick,
  plays: [...note.plays].sort((a, b) => a.tick - b.tick),
  stops: note.stops,
  plates: note.plates.map((p) => ({ lineId: p.lineId, firstTick: p.firstTick, goesTick: p.goesTick, cards: p.cards })),
  mostPlatesAtOnce: note.mostPlatesAtOnce,
  over: note.over,
});

/** The same state out of a take: its list of sounds, and its ui as the take wrote it down at every tick of change. */
export const stateOfTake = (take) => {
  if (!take?.slices?.ui || !Array.isArray(take.sound)) throw new Error("platesound: this is not a take of the game (no slices.ui or no list of sounds)");
  const note = newNote(take.clock.tickHz);
  const lines = take.sound.filter((e) => e.kind === "line" || String(e.key ?? "").startsWith("line:"));
  note.plays = lines.filter((e) => e.action === "play").map((e) => ({ tick: e.tick, id: e.id, key: e.key, rate: e.rate ?? 1, offsetTicks: e.offsetTicks ?? 0 }));
  note.stops = lines.filter((e) => e.action === "stop").map((e) => ({ tick: e.tick, key: e.key }));
  // Between two ticks of change the ui is the same, so each change is one tick of the reader; the ticks between are not walked.
  for (const [tick, ui] of take.slices.ui) {
    note.lastTick = null;
    noteTick(note, { tick, ui, sound: { events: [] }, game: { over: false } });
  }
  note.firstTick = 0;
  note.lastTick = take.ticks;
  return stateOfNote(note);
};

/**
 * One row for every spoken row played, in the order they began. `fileOf(id)` gives the row's file:
 * { speaker, seconds, soundingFromSeconds, soundingToSeconds, firstWordSeconds } or null when it is not there.
 */
export const rowsOf = (state, fileOf) => {
  const hz = state.tickHz;
  const plays = [...state.plays].sort((a, b) => a.tick - b.tick);
  const stops = state.stops ?? [];
  const taken = new Set();
  return plays.map((e, i) => {
    const got = fileOf(e.id);
    // A row the page plays no file for (held out of the game's list, or never bought) has no sound in the night.
    const f = got && !got.notPlayed ? got : null;
    const next = plays[i + 1] ?? null;
    const nextOnKey = plays.slice(i + 1).find((x) => x.key === e.key) ?? null;
    const againAt = plays.slice(i + 1).find((x) => x.id === e.id)?.tick ?? Infinity;
    const at = (seconds) => e.tick + ((seconds - e.offsetTicks / hz) / e.rate) * hz;
    const fileEnd = f ? at(f.seconds) : null;
    const stop = stops.filter((s) => s.key === e.key && s.tick > e.tick && s.tick < (nextOnKey?.tick ?? Infinity)).sort((a, b) => a.tick - b.tick)[0] ?? null;
    const cut = f !== null && nextOnKey !== null && nextOnKey.tick < fileEnd && !(stop && stop.tick <= nextOnKey.tick);
    const stopped = f !== null && stop !== null && stop.tick < fileEnd && !cut;
    const ends = f === null ? null : cut ? nextOnKey.tick : stopped ? stop.tick : fileEnd;
    const pi = state.plates.findIndex((p, k) => !taken.has(k) && p.lineId === e.id && p.firstTick >= e.tick && p.firstTick < againAt);
    const p = pi < 0 ? null : state.plates[pi];
    if (pi >= 0) taken.add(pi);
    const after = p ? p.firstTick - e.tick : null;
    const soundingFrom = f ? at(f.soundingFromSeconds) : null;
    const firstWord = f && f.firstWordSeconds !== null && f.firstWordSeconds !== undefined ? at(f.firstWordSeconds) : null;
    // B2097 (3): the next row's first word, laid on its own begin tick as its sound is.
    const ng = next ? fileOf(next.id) : null;
    const nf = ng && !ng.notPlayed ? ng : null;
    const lastSounding = f ? Math.min(at(f.soundingToSeconds), ends) : null;
    const nextFirstWord = nf && nf.firstWordSeconds !== null && nf.firstWordSeconds !== undefined ? next.tick + ((nf.firstWordSeconds - next.offsetTicks / hz) / next.rate) * hz : null;
    return {
      n: i + 1,
      id: e.id,
      man: got?.speaker ?? String(e.key ?? "").replace(/^line:/, ""),
      soundBeginsTick: e.tick,
      plateShowsTick: p ? p.firstTick : null,
      soundEndsTick: r1(ends),
      plateGoesTick: p ? p.goesTick : null,
      plateCards: p ? p.cards : null,
      plateAfterSoundBeginsTicks: after,
      plateLate: p ? after > RULE.lateTicks : null,
      soundingFromTick: r1(soundingFrom),
      plateAfterSoundingTicks: p && f ? r1(p.firstTick - soundingFrom) : null,
      firstWordTick: r1(firstWord),
      plateAfterFirstWordTicks: p && firstWord !== null ? r1(p.firstTick - firstWord) : null,
      plateGoesAfterSoundEndsTicks: p && p.goesTick !== null && ends !== null ? r1(p.goesTick - ends) : null,
      lastSoundingTick: r1(lastSounding),
      plateGoesAfterLastSoundingTicks: p && p.goesTick !== null && lastSounding !== null ? r1(p.goesTick - lastSounding) : null,
      next: next ? { id: next.id, soundBeginsTick: next.tick, firstWordTick: r1(nextFirstWord) } : null,
      plateStandsIntoNextSoundTicks: p && next && p.goesTick !== null ? Math.max(0, p.goesTick - next.tick) : null,
      plateStandsIntoNextFirstWordTicks: p && next && p.goesTick !== null && nextFirstWord !== null ? Math.max(0, r1(p.goesTick - nextFirstWord)) : null,
      cutByTheNextOnHisKey: cut,
      stoppedOnHisKey: stopped,
      ...(f === null
        ? {
            noSound: `the page plays no file for ${e.id}: it is not in the game's list (public/audio/manifest.json${got?.notPlayed ? "" : ", or the list was not read"}); ${got?.cut ? "a cut of it stands under audio/voice/cuts, held out" : "there is no cut of it under audio/voice/cuts"}; the row lasts its letters' length and has no sound`,
            unknown: `UNKNOWN: no file for ${e.id}; its sound's end, where it first sounds and its first word are not read`,
          }
        : {}),
      readFrom: {
        soundBeginsTick: "the page's state: the row's tick in the page's list of sounds",
        plateShowsTick: "the page's state: the first tick whose state holds a caption of the row with a place in the room",
        plateGoesTick: "the page's state: the first tick after that whose state holds none",
        soundEndsTick: "the row's file: its length laid on the begin tick, cut at the next row on the man's key or a stop on it",
        soundingFromTick: "the row's file: the first step of 0.01 s within 30 dB of its loudest (gapread.mjs)",
        firstWordTick: "the game's list: the first of the row's timing.words (with no list: the first of wordTimes in the row's .json)",
        lastSoundingTick: "the row's file: the end of its last step of 0.01 s within 30 dB of its loudest (gapread.mjs), never past the tick the row is cut or stopped on",
        plateStandsIntoNextFirstWordTicks: "the page's state (the tick the plate goes) against the next row's file (its first word laid on its begin tick)",
      },
    };
  });
};

/**
 * The counts the lead asked for (B2080 (3), then B2097 (3): a sound with no plate; a plate that still stands when
 * the next row's first word sounds, not only when its sound begins; a plate that comes after its own first word).
 * A row whose next row has no word in its file cannot be counted against a first word: it is counted apart.
 */
export const countsOf = (rows) => {
  const withPlate = rows.filter((r) => r.plateShowsTick !== null);
  const none = rows.filter((r) => r.plateShowsTick === null && !r.noSound);
  const silent = rows.filter((r) => r.noSound);
  const early = withPlate.filter((r) => r.plateGoesAfterLastSoundingTicks !== null && r.plateGoesAfterLastSoundingTicks < -RULE.tailGiveTicks);
  const soonest = withPlate.filter((r) => r.plateGoesAfterLastSoundingTicks !== null).sort((a, b) => a.plateGoesAfterLastSoundingTicks - b.plateGoesAfterLastSoundingTicks || a.n - b.n)[0] ?? null;
  const stands = withPlate.filter((r) => r.plateStandsIntoNextSoundTicks > 0);
  const standsWord = withPlate.filter((r) => r.plateStandsIntoNextFirstWordTicks > 0);
  const afterWord = withPlate.filter((r) => r.plateAfterFirstWordTicks > 0);
  const afterWordOver = withPlate.filter((r) => r.plateAfterFirstWordTicks > RULE.lateTicks);
  return {
    rows: rows.length,
    plateMoreThan2TicksAfterSoundBegins: withPlate.filter((r) => r.plateLate).length,
    plateStandsWhenNextSoundBegins: stands.length,
    plateStandsWhenNextSoundBeginsRows: stands.map((r) => `${r.id} (${r.plateStandsIntoNextSoundTicks} into ${r.next.id})`),
    plateStandsWhenNextFirstWordSounds: standsWord.length,
    plateStandsWhenNextFirstWordSoundsRows: standsWord.map((r) => `${r.id} (${r.plateStandsIntoNextFirstWordTicks} past the first word of ${r.next.id})`),
    plateStandsIntoANextRowWithNoWord: stands.filter((r) => r.next.firstWordTick === null).length,
    soundAndNoPlate: none.length,
    soundAndNoPlateRows: none.map((r) => r.id),
    plateAndNoSound: silent.filter((r) => r.plateShowsTick !== null).length,
    plateAndNoSoundRows: silent.filter((r) => r.plateShowsTick !== null).map((r) => r.id),
    noSoundAndNoPlate: silent.filter((r) => r.plateShowsTick === null).length,
    plateGoesBeforeItsLastSounding: early.length,
    plateGoesBeforeItsLastSoundingRows: early.map((r) => `${r.id} (${r1(-r.plateGoesAfterLastSoundingTicks)} before)`),
    plateGoesSoonestAfterItsLastSounding: soonest ? { id: soonest.id, ticks: soonest.plateGoesAfterLastSoundingTicks } : null,
    plateAfterItsOwnFirstWord: afterWord.length,
    plateBeforeItsOwnFirstWord: withPlate.filter((r) => r.plateAfterFirstWordTicks !== null && r.plateAfterFirstWordTicks < 0).length,
    plateWithNoFirstWordToReadAgainst: withPlate.filter((r) => r.plateAfterFirstWordTicks === null).length,
    plateMoreThan2TicksAfterItFirstSounds: withPlate.filter((r) => r.plateAfterSoundingTicks > RULE.lateTicks).length,
    plateMoreThan2TicksAfterFirstWord: afterWordOver.length,
    plateAfterItsOwnFirstWordRowsOverTwoTicks: afterWordOver.map((r) => `${r.id} (+${r.plateAfterFirstWordTicks})`),
    rowsWithNoFile: rows.filter((r) => r.unknown).length,
  };
};

/** The rows whose plate waits longest after the sound begins: the longest first, ties in the order they were said. */
export const worstOf = (rows, n = 10) =>
  rows
    .filter((r) => r.plateAfterSoundBeginsTicks !== null)
    .sort((a, b) => b.plateAfterSoundBeginsTicks - a.plateAfterSoundBeginsTicks || a.n - b.n)
    .slice(0, n);

/** A row's file as the mixer finds it under `dir` (audio/voice/cuts): the wav read by ffmpeg, the .json beside it. */
export const fileReaderOf = (dir, list = null) => {
  const kept = new Map();
  return (id) => {
    if (kept.has(id)) return kept.get(id);
    // With the game's list, the file is the one the list names for the row; a row not in the list is not played.
    const source = list && inTheList(list, id) ? list.items[id].pieces[0].source : null;
    const wav = source && existsSync(resolve(source)) ? resolve(source) : resolve(dir, `${id}.wav`);
    // The .json lies beside the row's own cut; the listed file can lie in another folder (cuts/levelled).
    const beside = wav.replace(/\.wav$/, ".json");
    const json = existsSync(beside) ? beside : resolve(dir, `${id}.json`);
    // The first word the page plays by is the list's own (timing.words); with no list, the .json's wordTimes.
    const listed = list && inTheList(list, id) ? list.items[id].timing?.words : null;
    let out = null;
    if (list && !inTheList(list, id)) {
      const meta = existsSync(json) ? JSON.parse(readFileSync(json, "utf8")) : {};
      out = { notPlayed: true, speaker: meta.speaker ?? null, cut: existsSync(wav) };
    } else if (existsSync(wav)) {
      const got = spawnSync("ffmpeg", ["-v", "error", "-i", wav, "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], { maxBuffer: 1 << 28 });
      if (got.status !== 0) throw new Error(`platesound: ffmpeg could not read ${wav}: ${String(got.stderr).trim()}`);
      const s = soundingOf(new Float32Array(got.stdout.buffer, got.stdout.byteOffset, got.stdout.length / 4), 48000);
      const meta = existsSync(json) ? JSON.parse(readFileSync(json, "utf8")) : {};
      out = { speaker: meta.speaker ?? null, seconds: s.fileSeconds, soundingFromSeconds: s.fromSeconds, soundingToSeconds: s.toSeconds, firstWordSeconds: listed?.length ? listed[0].start : meta.wordTimes?.length ? meta.wordTimes[0].start : null };
    }
    kept.set(id, out);
    return out;
  };
};

// ---- The mouth against the sound over a night (B2080 (4), B2097 (3)) ----
// The page gives a head's shapes only as window.vrPoker.info().mouths, which a frame's draw sets, and only the
// jaw; the world's state holds no shape weight. So a frame is drawn (small: 64x36) on the even ticks of each
// row's start and nowhere else, and the jaw is read from the page after it. THE JAW'S CHANNEL only (B1981 (5)):
// with the vowels' shapes the lips can part while this channel is at rest. The rest band is mouthsound.mjs's own
// 5 of 255 over the man's lowest drawn jaw (the sound's owner's number, no bar). How a mouth looks: UNKNOWN.
export const MOUTH = { restBand: 5 / 255, noFileTicks: 60, stopAfterOffRestFrames: 2 };

/** Which ticks to draw for each row: from the last even tick before its sound to the last even tick of its sound. */
export const mouthPlanOf = (rows, { afterFirstWordTicks = null } = {}) =>
  rows.map((r) => {
    const fromTick = Math.max(0, r.soundBeginsTick - 1 - ((r.soundBeginsTick - 1) % 2));
    let end = r.soundEndsTick ?? fromTick + MOUTH.noFileTicks;
    if (afterFirstWordTicks !== null) end = Math.min(end, (r.firstWordTick ?? r.soundingFromTick ?? r.soundBeginsTick) + afterFirstWordTicks);
    const toTick = Math.max(fromTick, Math.floor(end / 2) * 2);
    return { n: r.n, id: r.id, man: r.man, fromTick, toTick };
  });

/** A new note for the page's side. Plain data; `plan` in the order the rows began. */
export function newMouthNote(plan, opts) {
  const o = opts || {};
  return { plan, band: o.restBand === undefined ? 5 / 255 : o.restBand, stopAfter: o.stopAfterOffRestFrames === undefined ? 2 : o.stopAfterOffRestFrames, head: 0, lowest: {}, off: {}, stopped: {}, frames: [] };
}

/** Does this tick get a frame? Only an even tick inside the stretch of a row that still needs one. Runs in the page. */
export function mouthWants(note, tick) {
  if (tick % 2 !== 0) return false;
  const plan = note.plan;
  while (note.head < plan.length && (plan[note.head].toTick < tick || note.stopped[plan[note.head].n] !== undefined)) note.head++;
  for (let i = note.head; i < plan.length && plan[i].fromTick <= tick; i++) if (plan[i].toTick >= tick && note.stopped[plan[i].n] === undefined) return true;
  return false;
}

/** One drawn frame's mouths (the page's info().mouths) into the note; a row whose man is off rest long enough needs no more. Runs in the page. */
export function noteMouths(note, tick, mouths) {
  const jaw = {};
  for (const m of mouths || []) {
    jaw[m.man] = Math.round(m.jawOpen * 1e4) / 1e4;
    if (note.lowest[m.man] === undefined || jaw[m.man] < note.lowest[m.man]) note.lowest[m.man] = jaw[m.man];
  }
  note.frames.push({ tick, jaw });
  const plan = note.plan;
  for (let i = note.head; i < plan.length && plan[i].fromTick <= tick; i++) {
    const p = plan[i];
    if (p.toTick < tick || note.stopped[p.n] !== undefined) continue;
    const v = jaw[p.man];
    if (v === undefined) continue;
    note.off[p.n] = v > note.lowest[p.man] + note.band + 1e-9 ? (note.off[p.n] || 0) + 1 : 0;
    if (note.stopAfter > 0 && note.off[p.n] >= note.stopAfter) note.stopped[p.n] = tick;
  }
  return note;
}

/**
 * For every row: the tick of the first frame in which the speaker's jaw is over the rest band, against the tick
 * the row's sound begins. `frames` are [{ tick, jaw: { man: value } }] as noteMouths keeps them. A row is read
 * from the first frame on or after its begin tick to its sound's end; the frame before it says whether the jaw
 * was already off rest. Where no tick can be given the row says why, and is never 0.
 */
export const mouthStartsOf = (rows, frames, { restBand = MOUTH.restBand } = {}) => {
  const lowest = {};
  for (const f of frames) for (const [man, v] of Object.entries(f.jaw)) if (lowest[man] === undefined || v < lowest[man]) lowest[man] = v;
  const sorted = [...frames].sort((a, b) => a.tick - b.tick);
  return rows.map((r) => {
    const end = r.soundEndsTick ?? r.soundBeginsTick + MOUTH.noFileTicks;
    const inRow = sorted.filter((f) => f.tick >= r.soundBeginsTick && f.tick <= end);
    const read = inRow.filter((f) => f.jaw[r.man] !== undefined);
    const rest = lowest[r.man] ?? null;
    const over = (f) => f.jaw[r.man] > rest + restBand + 1e-9;
    const before = sorted.filter((f) => f.tick < r.soundBeginsTick && f.tick >= r.soundBeginsTick - 2 && f.jaw[r.man] !== undefined).pop() ?? null;
    const first = read.find(over) ?? null;
    const unknown = !inRow.length
      ? "UNKNOWN: no frame of the row was drawn"
      : !read.length
        ? `UNKNOWN: the tool read no jaw for ${r.man} in the ${inRow.length} frame${inRow.length === 1 ? "" : "s"} drawn in the row`
        : !first
          ? `UNKNOWN past the frames read: the jaw's channel is at rest in all ${read.length} frames read, ticks ${read[0].tick} to ${read[read.length - 1].tick}${r.soundEndsTick !== null && read[read.length - 1].tick + 2 > r.soundEndsTick ? " (the whole of the row's sound)" : ""}`
          : null;
    return {
      n: r.n,
      id: r.id,
      man: r.man,
      soundBeginsTick: r.soundBeginsTick,
      soundingFromTick: r.soundingFromTick,
      firstWordTick: r.firstWordTick,
      jawRest: rest,
      jawLeavesRestTick: first ? first.tick : null,
      jawThere: first ? first.jaw[r.man] : null,
      afterSoundBeginsTicks: first ? first.tick - r.soundBeginsTick : null,
      afterSoundingTicks: first && r.soundingFromTick !== null ? r1(first.tick - r.soundingFromTick) : null,
      afterFirstWordTicks: first && r.firstWordTick !== null ? r1(first.tick - r.firstWordTick) : null,
      offRestBeforeTheRow: before ? over(before) : null,
      framesRead: read.length,
      readToTick: read.length ? read[read.length - 1].tick : null,
      ...(unknown ? { unknown } : {}),
      readFrom: "the frames: a 64x36 frame drawn by the page on the row's even ticks, and the page's info().mouths after each (the jaw's channel of the speaker's head); the sound's ticks as in the plates' rows",
    };
  });
};

/** The rows whose jaw waits longest after the sound begins: the longest first; a row with no tick is not in it. */
export const worstMouthsOf = (starts, n = 10) =>
  starts
    .filter((r) => r.afterSoundBeginsTicks !== null)
    .sort((a, b) => b.afterSoundBeginsTicks - a.afterSoundBeginsTicks || a.n - b.n)
    .slice(0, n);

const lineOf = (r) =>
  `${String(r.n).padStart(4)} ${r.id.padEnd(8)} ${String(r.man).padEnd(6)} sound ${r.soundBeginsTick} to ${r.soundEndsTick ?? "UNKNOWN"} | plate ${r.plateShowsTick ?? "none"} to ${r.plateGoesTick ?? (r.plateShowsTick === null ? "none" : "UNKNOWN: still standing at the stretch's end")} | plate after the sound begins ${r.plateAfterSoundBeginsTicks ?? "-"}, after the first word ${r.plateAfterFirstWordTicks ?? "-"}${r.plateStandsIntoNextSoundTicks > 0 ? ` | stands ${r.plateStandsIntoNextSoundTicks} into ${r.next.id}` : ""}`;

async function main(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--hands") o.hands = true;
    else if (a === "--mouths") o.mouths = true;
    else if (a === "--no-list") o.noList = true;
    else if (["--take", "--preset", "--seed", "--ticks", "--rows", "--out", "--voices", "--mouth-after", "--mouth-stop", "--mouth-size"].includes(a)) o[a.slice(2)] = argv[++i];
    else throw new Error(`platesound: I do not know ${a}. Usage: --take FILE | --preset P --seed N [--ticks N] [--hands] [--mouths [--mouth-after TICKS] [--mouth-stop FRAMES] [--mouth-size WxH]]; [--rows N] [--out FILE] [--voices DIR]`);
  }
  if (!o.take === !o.preset) throw new Error("platesound: give --take FILE or --preset P (one of them)");
  if (o.mouths && o.take) throw new Error("platesound: --mouths needs the page (--preset): a take holds no head's shapes, and the page gives them only after a frame is drawn");
  const size = /^(\d+)x(\d+)$/.exec(o["mouth-size"] ?? "64x36");
  if (!size) throw new Error(`platesound: --mouth-size is WIDTHxHEIGHT, as 64x36; I got ${o["mouth-size"]}`);
  const started = process.hrtime.bigint();
  let state;
  let source;
  let mouthsOf = null;
  let shut = async () => {};
  if (o.take) {
    const text = readFileSync(o.take, "utf8");
    const take = JSON.parse(text);
    state = stateOfTake(take);
    source = { what: "a take", file: o.take, preset: take.preset, seed: take.seed, autoplay: take.autoplay ?? null, captions: take.captions ?? null, startTick: take.startTick, ticks: take.ticks };
  } else {
    const { openPage } = await import("../../tools/lib/page.mjs");
    const seed = Number(o.seed ?? 1);
    const limit = Number(o.ticks ?? 600000);
    const { page, close } = await openPage({ width: Number(size[1]), height: Number(size[2]), tier: "rough", seed, query: { preset: o.preset } });
    shut = close;
    try {
      const begun = await page.evaluate(
        ({ src, newSrc, seed, preset, auto, tickHz }) => {
          const vr = window.vrPoker;
          const world = vr.reset(seed, preset);
          const autoplay = vr.setAutoplay(auto);
          const note = new Function(`return (${newSrc})`)()(tickHz);
          window.__platesound = { note, noteTick: new Function(`return (${src})`)() };
          window.__platesound.noteTick(note, world);
          return { tick: world.tick, autoplay, captionsOn: world.ui.captionsOn };
        },
        { src: noteTick.toString(), newSrc: newNote.toString(), seed, preset: o.preset, auto: !o.hands, tickHz: JSON.parse(readFileSync("config/showcase.json", "utf8")).clock.tickHz },
      );
      if (begun.tick !== 0) console.log(`The night begins on tick ${begun.tick}.`);
      let done = { tick: begun.tick, over: false };
      const per = 5000;
      while (!done.over && done.tick - begun.tick < limit) {
        const n = Math.min(per, limit - (done.tick - begun.tick));
        done = await page.evaluate((n) => {
          const vr = window.vrPoker;
          const p = window.__platesound;
          let world = null;
          for (let i = 0; i < n && !p.note.over; i++) {
            world = vr.step(1);
            p.noteTick(p.note, world);
          }
          return { tick: p.note.lastTick, over: p.note.over, plays: p.note.plays.length };
        }, n);
        console.log(`  tick ${done.tick}, ${done.plays} spoken rows, ${(Number(process.hrtime.bigint() - started) / 1e9).toFixed(0)} s${done.over ? "; the night is over" : ""}`);
      }
      const note = await page.evaluate(() => window.__platesound.note);
      state = stateOfNote(note);
      source = { what: "the page, stepped one tick at a time with no frame drawn", preset: o.preset, seed, autoplay: begun.autoplay, captions: begun.captionsOn, startTick: begun.tick, ticks: done.tick - begun.tick, nightOver: done.over };
      // The mouths: the same night stepped a second time from its start, a small frame drawn only on the rows' ticks.
      mouthsOf = async (rows) => {
        const t0 = process.hrtime.bigint();
        const plan = mouthPlanOf(rows, { afterFirstWordTicks: o["mouth-after"] === undefined ? null : Number(o["mouth-after"]) });
        const stop = o["mouth-stop"] === undefined ? MOUTH.stopAfterOffRestFrames : Number(o["mouth-stop"]);
        const lastTick = plan.reduce((m, p) => Math.max(m, p.toTick), 0);
        await page.evaluate(
          async ({ fns, plan, opts, seed, preset, auto, tickHz }) => {
            const vr = window.vrPoker;
            const f = {};
            for (const [k, v] of Object.entries(fns)) f[k] = new Function(`return (${v})`)();
            const world = vr.reset(seed, preset);
            vr.setAutoplay(auto);
            await vr.ready;
            const p = { f, note: f.newNote(tickHz), mouth: f.newMouthNote(plan, opts), drawn: 0 };
            window.__platemouths = p;
            f.noteTick(p.note, world);
            if (f.mouthWants(p.mouth, world.tick)) {
              vr.still("eyes");
              p.drawn++;
              f.noteMouths(p.mouth, world.tick, vr.info().mouths);
            }
          },
          { fns: { newNote: newNote.toString(), noteTick: noteTick.toString(), newMouthNote: newMouthNote.toString(), mouthWants: mouthWants.toString(), noteMouths: noteMouths.toString() }, plan, opts: { restBand: MOUTH.restBand, stopAfterOffRestFrames: stop }, seed, preset: o.preset, auto: !o.hands, tickHz: state.tickHz },
        );
        let at = { tick: begun.tick, drawn: 0 };
        while (at.tick < lastTick) {
          at = await page.evaluate(
            async ({ n, lastTick }) => {
              const vr = window.vrPoker;
              const p = window.__platemouths;
              let tick = p.note.lastTick;
              const until = p.drawn + 150;
              for (let i = 0; i < n && tick < lastTick && p.drawn < until; i++) {
                const world = vr.step(1);
                tick = world.tick;
                p.f.noteTick(p.note, world);
                if (p.f.mouthWants(p.mouth, tick)) {
                  vr.still("eyes");
                  p.drawn++;
                  p.f.noteMouths(p.mouth, tick, vr.info().mouths);
                }
              }
              await new Promise((r) => setTimeout(r, 0));
              return { tick, drawn: p.drawn };
            },
            { n: per, lastTick },
          );
          console.log(`  mouths: tick ${at.tick} of ${lastTick}, ${at.drawn} frames drawn, ${(Number(process.hrtime.bigint() - t0) / 1e9).toFixed(0)} s`);
        }
        const got = await page.evaluate(() => ({ plays: window.__platemouths.note.plays, frames: window.__platemouths.mouth.frames, stopped: window.__platemouths.mouth.stopped }));
        // The second walk must be the first: a frame drawn on the way may not move a row.
        const second = [...got.plays].sort((a, b) => a.tick - b.tick).filter((e) => e.tick <= lastTick).map((e) => `${e.tick} ${e.id}`);
        const firstWalk = state.plays.filter((e) => e.tick <= lastTick).map((e) => `${e.tick} ${e.id}`);
        const moved = second.findIndex((x, i) => x !== firstWalk[i]);
        if (second.length !== firstWalk.length || moved >= 0) throw new Error(`platesound: the night stepped with frames drawn is not the night stepped without: ${second.length} rows against ${firstWalk.length}${moved >= 0 ? `, first unlike at row ${moved + 1} (${second[moved]} against ${firstWalk[moved]})` : ""}. The mouths are not read.`);
        return { plan, frames: got.frames, stopped: got.stopped, stop, seconds: Number((Number(process.hrtime.bigint() - t0) / 1e9).toFixed(1)), size: `${size[1]}x${size[2]}`, afterFirstWordTicks: o["mouth-after"] === undefined ? null : Number(o["mouth-after"]) };
      };
    } catch (e) {
      await close();
      throw e;
    }
  }
  // What the page plays is in the game's list of this tree; a cut that is not in it is not sound in the night.
  const listFile = "public/audio/manifest.json";
  const list = !o.noList && existsSync(listFile) ? JSON.parse(readFileSync(listFile, "utf8")) : null;
  if (!list) console.log(`The game's list (${listFile}) is ${o.noList ? "not read (--no-list)" : "not in this tree"}: every cut under audio/voice/cuts is taken as played, which the page may not do.`);
  const all = rowsOf(state, fileReaderOf(o.voices ?? "audio/voice/cuts", list));
  const rows = o.rows ? all.slice(0, Number(o.rows)) : all;
  let mouths = null;
  try {
    if (o.mouths) {
      const got = await mouthsOf(rows);
      const starts = mouthStartsOf(rows, got.frames);
      const known = starts.filter((r) => r.afterSoundBeginsTicks !== null);
      const spread = {};
      for (const r of known) spread[r.afterSoundBeginsTicks] = (spread[r.afterSoundBeginsTicks] ?? 0) + 1;
      mouths = {
        what: "The mouth against the sound, THE JAW'S CHANNEL only (B1981 (5)): the first drawn frame in which the speaker's jaw is over the rest band, against the tick the row's sound begins. With the vowels' shapes the lips can part while this channel is at rest. The rest band (5 of 255 over the man's lowest drawn jaw) is the sound's owner's number and no bar. Frames are on even ticks, so a tick here is the first even tick. How a mouth looks: UNKNOWN.",
        frameSize: got.size,
        framesDrawn: got.frames.length,
        secondsToDraw: got.seconds,
        aRowIsDrawn: `from the last even tick before its sound${got.afterFirstWordTicks === null ? " to its sound's end" : ` to ${got.afterFirstWordTicks} ticks after its first word`}${got.stop > 0 ? `, or until its man's jaw has been over the rest band in ${got.stop} frames one after the other` : ""}`,
        restBand: MOUTH.restBand,
        rows: starts.length,
        read: known.length,
        unknown: starts.length - known.length,
        unknownRows: starts.filter((r) => r.unknown).map((r) => `${r.id}: ${r.unknown}`),
        offRestBeforeTheRow: starts.filter((r) => r.offRestBeforeTheRow).length,
        offRestBeforeTheRowRows: starts.filter((r) => r.offRestBeforeTheRow).map((r) => r.id),
        jawLeavesRestBeforeTheRowFirstSounds: known.filter((r) => !r.offRestBeforeTheRow && r.afterSoundingTicks !== null && r.afterSoundingTicks < 0).length,
        jawLeavesRestMoreThan2TicksAfterTheFirstWord: known.filter((r) => r.afterFirstWordTicks > RULE.lateTicks).length,
        ticksAfterSoundBeginsAndHowManyRows: spread,
        worst: worstMouthsOf(starts, 10).map((r) => ({ id: r.id, man: r.man, soundBeginsTick: r.soundBeginsTick, jawLeavesRestTick: r.jawLeavesRestTick, afterSoundBeginsTicks: r.afterSoundBeginsTicks, afterSoundingTicks: r.afterSoundingTicks, afterFirstWordTicks: r.afterFirstWordTicks })),
        worstAfterTheFirstWord: [...known].filter((r) => r.afterFirstWordTicks !== null).sort((a, b) => b.afterFirstWordTicks - a.afterFirstWordTicks || a.n - b.n).slice(0, 10).map((r) => ({ id: r.id, man: r.man, firstWordTick: r.firstWordTick, jawLeavesRestTick: r.jawLeavesRestTick, afterFirstWordTicks: r.afterFirstWordTicks, afterSoundBeginsTicks: r.afterSoundBeginsTicks })),
        starts,
        frames: got.frames,
      };
    }
  } finally {
    await shut();
  }
  // The last row of a cut list still knows the row after it; a plate is counted against that row's sound.
  const counts = countsOf(rows);
  const worst = worstOf(rows, 10);
  const out = {
    what: "The plate against the sound (B2080 (3)): a reading for the page's builder; it sets no bar and mends nothing. Every tick of the plates and of the sounds' beginnings is read from the page's state; the sounds' ends, first sounding and first words from the rows' files. Nothing here is read from frames. How anything sounds: UNKNOWN.",
    source,
    tickHz: state.tickHz,
    rule: RULE,
    theGamesList: list ? `${listFile} of this tree: ${Object.keys(list.items ?? {}).length} items; a row's sound is the file the list names for it, and a row not in it has no sound` : "not read: every cut under audio/voice/cuts taken as played",
    spokenRowsInTheStretch: all.length,
    mostPlatesAtOnce: state.mostPlatesAtOnce,
    counts,
    worst: worst.map((r) => ({ id: r.id, man: r.man, soundBeginsTick: r.soundBeginsTick, plateShowsTick: r.plateShowsTick, plateAfterSoundBeginsTicks: r.plateAfterSoundBeginsTicks, plateAfterFirstWordTicks: r.plateAfterFirstWordTicks })),
    secondsToRead: Number((Number(process.hrtime.bigint() - started) / 1e9).toFixed(1)),
    rows,
    ...(mouths ? { mouths } : {}),
  };
  for (const r of rows.length > 60 ? [] : rows) console.log(lineOf(r));
  console.log(`Rows ${counts.rows} of ${all.length} spoken in ${source.ticks} ticks (${source.what}; preset ${source.preset}, seed ${source.seed}, the made-up player ${source.autoplay ? "plays on" : "does not play"}).`);
  console.log(`Plate more than ${RULE.lateTicks} ticks after the sound begins: ${counts.plateMoreThan2TicksAfterSoundBegins}. After the row's first word: ${counts.plateMoreThan2TicksAfterFirstWord}.`);
  console.log(`Plate still standing when the next row's sound begins: ${counts.plateStandsWhenNextSoundBegins}${counts.plateStandsWhenNextSoundBegins ? `: ${counts.plateStandsWhenNextSoundBeginsRows.slice(0, 12).join(", ")}` : ""}.`);
  console.log(`Plate still standing when the next row's first word sounds: ${counts.plateStandsWhenNextFirstWordSounds}${counts.plateStandsWhenNextFirstWordSounds ? `: ${counts.plateStandsWhenNextFirstWordSoundsRows.slice(0, 12).join(", ")}` : ""}; standing into a next row that has no word: ${counts.plateStandsIntoANextRowWithNoWord}.`);
  console.log(`Plate after its own first word: ${counts.plateAfterItsOwnFirstWord} (by more than ${RULE.lateTicks} ticks: ${counts.plateMoreThan2TicksAfterFirstWord}); before it: ${counts.plateBeforeItsOwnFirstWord}; no first word to read against: ${counts.plateWithNoFirstWordToReadAgainst}.`);
  console.log(`Sound and no plate: ${counts.soundAndNoPlate}${counts.soundAndNoPlate ? `: ${counts.soundAndNoPlateRows.slice(0, 20).join(", ")}` : ""}.`);
  console.log(`Plate and no sound (the row is not in the game's list): ${counts.plateAndNoSound}${counts.plateAndNoSound ? `: ${counts.plateAndNoSoundRows.slice(0, 20).join(", ")}` : ""}; no sound and no plate: ${counts.noSoundAndNoPlate}.`);
  console.log(`Plate that goes more than ${RULE.tailGiveTicks} tick before its row last sounds: ${counts.plateGoesBeforeItsLastSounding}${counts.plateGoesBeforeItsLastSounding ? `: ${counts.plateGoesBeforeItsLastSoundingRows.slice(0, 20).join(", ")}` : ""}; the soonest: ${counts.plateGoesSoonestAfterItsLastSounding ? `${counts.plateGoesSoonestAfterItsLastSounding.id}, ${counts.plateGoesSoonestAfterItsLastSounding.ticks} ticks after` : "none"}.`);
  console.log(`The longest waits: ${worst.map((r) => `${r.id} +${r.plateAfterSoundBeginsTicks} (${r.soundBeginsTick} -> ${r.plateShowsTick})`).join(", ")}.`);
  if (mouths) {
    console.log(`THE JAW'S CHANNEL (frames ${mouths.frameSize}, ${mouths.framesDrawn} drawn in ${mouths.secondsToDraw} s; a row is drawn ${mouths.aRowIsDrawn}):`);
    console.log(`  rows ${mouths.rows}: a tick read in ${mouths.read}, UNKNOWN in ${mouths.unknown}; the jaw already off rest in the frame before the row: ${mouths.offRestBeforeTheRow}.`);
    console.log(`  ticks after the sound begins -> rows: ${Object.entries(mouths.ticksAfterSoundBeginsAndHowManyRows).map(([k, v]) => `+${k}: ${v}`).join(", ")}.`);
    console.log(`  the jaw leaves rest more than ${RULE.lateTicks} ticks after the row's first word: ${mouths.jawLeavesRestMoreThan2TicksAfterTheFirstWord}; before the row first sounds (and not off rest before the row): ${mouths.jawLeavesRestBeforeTheRowFirstSounds}.`);
    console.log(`  the longest after the sound begins: ${mouths.worst.map((r) => `${r.id} ${r.man} +${r.afterSoundBeginsTicks} (first word ${r.afterFirstWordTicks === null ? "none" : (r.afterFirstWordTicks >= 0 ? "+" : "") + r.afterFirstWordTicks})`).join(", ")}.`);
    console.log(`  the longest after the first word: ${mouths.worstAfterTheFirstWord.map((r) => `${r.id} ${r.man} ${r.afterFirstWordTicks >= 0 ? "+" : ""}${r.afterFirstWordTicks}`).join(", ")}.`);
    for (const u of mouths.unknownRows.slice(0, 30)) console.log(`  ${u}`);
    console.log("  How a mouth looks: UNKNOWN.");
  }
  console.log(`Read in ${out.secondsToRead} s. How anything sounds: UNKNOWN.`);
  if (o.out) {
    writeFileSync(o.out, JSON.stringify(out, null, 1) + "\n");
    console.log(`Written: ${o.out}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).then(
    () => process.exit(0),
    (e) => {
      console.error(e.message);
      process.exit(1);
    },
  );
}
