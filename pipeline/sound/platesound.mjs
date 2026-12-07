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
//     within 30 dB of the file's loudest); the tick of its first word is the first of wordTimes in <row>.json.
//   - nothing here is read from frames. A frame is drawn on every second tick with the state of that tick, so a
//     plate first in the state on tick 7 is first in the frame of tick 8.
//
// HOW THE TICKS ARE COUNTED: the list's tick t sounds at t / tickHz seconds in the mix; the state of tick T is
// what a frame of tick T is drawn with. A plate's own fromTick is one less than the tick it is first drawn with.
// The made-up player plays on unless --hands is given (without him the first night waits at the player's move).
// It measures. How a row sounds, and whether a plate should come with a sound that is not a word, is not in it.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { soundingOf } from "./gapread.mjs";

export const RULE = { lateTicks: 2 };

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
    const f = fileOf(e.id);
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
    const nf = next ? fileOf(next.id) : null;
    const nextFirstWord = nf && nf.firstWordSeconds !== null && nf.firstWordSeconds !== undefined ? next.tick + ((nf.firstWordSeconds - next.offsetTicks / hz) / next.rate) * hz : null;
    return {
      n: i + 1,
      id: e.id,
      man: f?.speaker ?? String(e.key ?? "").replace(/^line:/, ""),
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
      next: next ? { id: next.id, soundBeginsTick: next.tick, firstWordTick: r1(nextFirstWord) } : null,
      plateStandsIntoNextSoundTicks: p && next && p.goesTick !== null ? Math.max(0, p.goesTick - next.tick) : null,
      plateStandsIntoNextFirstWordTicks: p && next && p.goesTick !== null && nextFirstWord !== null ? Math.max(0, r1(p.goesTick - nextFirstWord)) : null,
      cutByTheNextOnHisKey: cut,
      stoppedOnHisKey: stopped,
      ...(f === null ? { unknown: `UNKNOWN: no file for ${e.id}; its sound's end, where it first sounds and its first word are not read` } : {}),
      readFrom: {
        soundBeginsTick: "the page's state: the row's tick in the page's list of sounds",
        plateShowsTick: "the page's state: the first tick whose state holds a caption of the row with a place in the room",
        plateGoesTick: "the page's state: the first tick after that whose state holds none",
        soundEndsTick: "the row's file: its length laid on the begin tick, cut at the next row on the man's key or a stop on it",
        soundingFromTick: "the row's file: the first step of 0.01 s within 30 dB of its loudest (gapread.mjs)",
        firstWordTick: "the row's file: the first of wordTimes in its .json",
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
  const none = rows.filter((r) => r.plateShowsTick === null);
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
export const fileReaderOf = (dir) => {
  const kept = new Map();
  return (id) => {
    if (kept.has(id)) return kept.get(id);
    const wav = resolve(dir, `${id}.wav`);
    const json = resolve(dir, `${id}.json`);
    let out = null;
    if (existsSync(wav)) {
      const got = spawnSync("ffmpeg", ["-v", "error", "-i", wav, "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], { maxBuffer: 1 << 28 });
      if (got.status !== 0) throw new Error(`platesound: ffmpeg could not read ${wav}: ${String(got.stderr).trim()}`);
      const s = soundingOf(new Float32Array(got.stdout.buffer, got.stdout.byteOffset, got.stdout.length / 4), 48000);
      const meta = existsSync(json) ? JSON.parse(readFileSync(json, "utf8")) : {};
      out = { speaker: meta.speaker ?? null, seconds: s.fileSeconds, soundingFromSeconds: s.fromSeconds, soundingToSeconds: s.toSeconds, firstWordSeconds: meta.wordTimes?.length ? meta.wordTimes[0].start : null };
    }
    kept.set(id, out);
    return out;
  };
};

const lineOf = (r) =>
  `${String(r.n).padStart(4)} ${r.id.padEnd(8)} ${String(r.man).padEnd(6)} sound ${r.soundBeginsTick} to ${r.soundEndsTick ?? "UNKNOWN"} | plate ${r.plateShowsTick ?? "none"} to ${r.plateGoesTick ?? (r.plateShowsTick === null ? "none" : "UNKNOWN: still standing at the stretch's end")} | plate after the sound begins ${r.plateAfterSoundBeginsTicks ?? "-"}, after the first word ${r.plateAfterFirstWordTicks ?? "-"}${r.plateStandsIntoNextSoundTicks > 0 ? ` | stands ${r.plateStandsIntoNextSoundTicks} into ${r.next.id}` : ""}`;

async function main(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--hands") o.hands = true;
    else if (["--take", "--preset", "--seed", "--ticks", "--rows", "--out", "--voices"].includes(a)) o[a.slice(2)] = argv[++i];
    else throw new Error(`platesound: I do not know ${a}. Usage: --take FILE | --preset P --seed N [--ticks N] [--hands]; [--rows N] [--out FILE] [--voices DIR]`);
  }
  if (!o.take === !o.preset) throw new Error("platesound: give --take FILE or --preset P (one of them)");
  const started = process.hrtime.bigint();
  let state;
  let source;
  if (o.take) {
    const text = readFileSync(o.take, "utf8");
    const take = JSON.parse(text);
    state = stateOfTake(take);
    source = { what: "a take", file: o.take, preset: take.preset, seed: take.seed, autoplay: take.autoplay ?? null, captions: take.captions ?? null, startTick: take.startTick, ticks: take.ticks };
  } else {
    const { openPage } = await import("../../tools/lib/page.mjs");
    const seed = Number(o.seed ?? 1);
    const limit = Number(o.ticks ?? 600000);
    const { page, close } = await openPage({ width: 64, height: 36, tier: "rough", seed, query: { preset: o.preset } });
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
    } finally {
      await close();
    }
  }
  const all = rowsOf(state, fileReaderOf(o.voices ?? "audio/voice/cuts"));
  const rows = o.rows ? all.slice(0, Number(o.rows)) : all;
  // The last row of a cut list still knows the row after it; a plate is counted against that row's sound.
  const counts = countsOf(rows);
  const worst = worstOf(rows, 10);
  const out = {
    what: "The plate against the sound (B2080 (3)): a reading for the page's builder; it sets no bar and mends nothing. Every tick of the plates and of the sounds' beginnings is read from the page's state; the sounds' ends, first sounding and first words from the rows' files. Nothing here is read from frames. How anything sounds: UNKNOWN.",
    source,
    tickHz: state.tickHz,
    rule: RULE,
    spokenRowsInTheStretch: all.length,
    mostPlatesAtOnce: state.mostPlatesAtOnce,
    counts,
    worst: worst.map((r) => ({ id: r.id, man: r.man, soundBeginsTick: r.soundBeginsTick, plateShowsTick: r.plateShowsTick, plateAfterSoundBeginsTicks: r.plateAfterSoundBeginsTicks, plateAfterFirstWordTicks: r.plateAfterFirstWordTicks })),
    secondsToRead: Number((Number(process.hrtime.bigint() - started) / 1e9).toFixed(1)),
    rows,
  };
  for (const r of rows.length > 60 ? [] : rows) console.log(lineOf(r));
  console.log(`Rows ${counts.rows} of ${all.length} spoken in ${source.ticks} ticks (${source.what}; preset ${source.preset}, seed ${source.seed}, the made-up player ${source.autoplay ? "plays on" : "does not play"}).`);
  console.log(`Plate more than ${RULE.lateTicks} ticks after the sound begins: ${counts.plateMoreThan2TicksAfterSoundBegins}. After the row's first word: ${counts.plateMoreThan2TicksAfterFirstWord}.`);
  console.log(`Plate still standing when the next row's sound begins: ${counts.plateStandsWhenNextSoundBegins}${counts.plateStandsWhenNextSoundBegins ? `: ${counts.plateStandsWhenNextSoundBeginsRows.slice(0, 12).join(", ")}` : ""}.`);
  console.log(`Plate still standing when the next row's first word sounds: ${counts.plateStandsWhenNextFirstWordSounds}${counts.plateStandsWhenNextFirstWordSounds ? `: ${counts.plateStandsWhenNextFirstWordSoundsRows.slice(0, 12).join(", ")}` : ""}; standing into a next row that has no word: ${counts.plateStandsIntoANextRowWithNoWord}.`);
  console.log(`Plate after its own first word: ${counts.plateAfterItsOwnFirstWord} (by more than ${RULE.lateTicks} ticks: ${counts.plateMoreThan2TicksAfterFirstWord}); before it: ${counts.plateBeforeItsOwnFirstWord}; no first word to read against: ${counts.plateWithNoFirstWordToReadAgainst}.`);
  console.log(`Sound and no plate: ${counts.soundAndNoPlate}${counts.soundAndNoPlate ? `: ${counts.soundAndNoPlateRows.slice(0, 20).join(", ")}` : ""}.`);
  console.log(`The longest waits: ${worst.map((r) => `${r.id} +${r.plateAfterSoundBeginsTicks} (${r.soundBeginsTick} -> ${r.plateShowsTick})`).join(", ")}.`);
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
