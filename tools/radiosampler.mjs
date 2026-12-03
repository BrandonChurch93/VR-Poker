#!/usr/bin/env node
// npm run radiosampler -- [--list] [--no-deliver] [--replace] [--out DIR] [--mark "WORDS"]
// Run it as: node tools/radiosampler.mjs
// The radio sampler (kit/12-SOUND.md, section 9: "a stretch of each piece as it sounds from the seat"; the
// lead's Decision B52, Dec 2, 2026, 4:53 AM MT), named by export.files.radioSampler.
// - It is NOT a take of the game: the tool says which piece the radio plays at each tick (the plan below), and
//   the record says so. The rows of the sound log are then written by the game's own sound system
//   (createSoundSystem of src/sound/system.ts, run here tick by tick over that plan; `rowsOf`): the music's
//   rows and the static's rows, with the game's own levels and fades. No row is written by this tool. So the
//   static follows the game's rule of the tree the tool runs on: with the manager's call M57
//   (kit/addenda/012, section 3.3) it sounds only in the gap between two pieces, never under a piece, at the
//   trim of config mix.trimDb and with the fade of config mix.radioStaticFadeSeconds.
//   Everything after the rows is the game's own offline road: mixTake of tools/mix.mjs (the loader,
//   the list first, the speaker's band of src/sound/tuning.ts, the place, the room, the seat).
// - Its number is 10 (tools/lib/samplers.mjs): 08 is the film of before M57, and no name is used twice.
// - The pieces: the four of music.radio in the config, in the config's order. Donnie's tape is not the radio.
// - Each piece: a stretch of OWN.stretchSeconds that starts at OWN.startShare of the piece's length, from the
//   radio's place in the room, on the radio's key, stopped as the game's sound system stops a piece, heard
//   from the seat. Between two pieces a gap of OWN.gapSeconds, which must lie inside the game's own span
//   (timing.radio.gapSeconds of src/scenes/room/layout.ts, drawn by the seed: Decision B65); the opening card
//   says both. Where bed.radio_static sounds is the game's to say; the record's `static` block says where it
//   sounds in this video, in seconds, and four checks hold it: in a gap, under no piece, none before the first
//   piece, none after the last.
// - The file: what the game plays, the list's shipped file of the piece (public/audio/<set>/music/<id>), and
//   the source only where no shipped file is there (Decision B64); the record names the file of each piece.
// - The level: each piece is set by its loudness to mix.voiceLufs - mix.radioBelowVoiceDb, which is the same as
//   bringing it to music.matchLufs first and then to the radio's level; the record says both steps. Then one
//   gain for the whole video to mix.programLufs, held under mix.truePeakMaxDb on the read-back of the finished
//   file (Decisions B47, B49). No limiter, no compressor. The opening card says the game's level and the gain.
// - One card a piece: its title, "seconds A to B of L", and its credit line by music.creditPattern.
// Nobody in the build can hear (mix.note): the record holds what was measured, never how it sounds.
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { UsageError, main, parse, sha256Of, shown, needDisk, recordOf, writeJson, config, root, at } from "./lib/cli.mjs";
import { FROM, RATE, integratedLufs, levelLufs, lufsAfterBand, narrowBand, truePeakDb } from "./lib/mixer.mjs";
import { decode } from "./lib/loader.mjs";
import { SOUND_TUNING, candidates, mixTake, readManifest } from "./mix.mjs";
import { fromSrc } from "./lib/src.mjs";
import { exportName, keepFile } from "./keep.mjs";
import { drawCardsWhole, cardsWholeOf, encodeCards, holdPeak, twoChannels, writeCardsList } from "./lib/cardvideo.mjs";
import { RADIO_M57, samplerNumberOf } from "./lib/samplers.mjs";

export const USAGE = "Usage: node tools/radiosampler.mjs [--list] [--no-deliver] [--replace] [--out DIR] [--mark \"WORDS\"]\n  --out DIR  a trial: the file is made in DIR, a folder under out/work/, and is not copied to deliver/";

/** Numbers the config and the game do not hold; each is a starting number of this tool (the lead's B52) and is in the record. */
export const OWN = {
  openSeconds: 6, // the opening card; what sounds under it is the game's to say (with M57: nothing)
  stretchSeconds: 20, // how much of each piece is played
  startShare: 0.25, // where in the piece the stretch starts, as a share of its length
  endSeconds: 1.5, // after the last piece; what sounds there is the game's to say (with M57: nothing, no piece follows)
  silenceDb: -200, // a highest sample under this many dB of full scale is counted as silence: the sums of the mix in floating numbers leave about -300 dB where no row plays
  gapSeconds: 3, // the gap between two pieces; the game draws its own inside timing.radio.gapSeconds by the seed (Decision B65)
};

export const STATIC_ID = "bed.radio_static";

/** The credit line of a piece, by music.creditPattern. Pure. */
export const creditOf = (music, piece) => music.creditPattern.replace("<Title>", piece.title);

/**
 * The plan of the sampler: for each piece of music.radio, in the config's order, where its stretch lies in the
 * piece and in the video. Pure. `gapSeconds` is OWN.gapSeconds, inside the game's own span.
 * Returns { ticks, seconds, pieces: [{ n, id, title, file, lengthSeconds, fromSeconds, toSeconds, offsetTicks,
 * startTick, stopTick, credit }], gaps: [{ afterN, startTick, ticks }] }.
 */
export const planRadio = (music, tickHz, gapSeconds, own = OWN) => {
  const t = (s) => Math.round(s * tickHz);
  let tick = t(own.openSeconds);
  const pieces = [];
  const gaps = [];
  music.radio.forEach((p, i) => {
    if (!(p.seconds > own.stretchSeconds * (1 + own.startShare))) throw new Error(`${p.id} is ${p.seconds} s long: a stretch of ${own.stretchSeconds} s from ${own.startShare} of its length does not fit in it.`);
    const fromSeconds = Number((p.seconds * own.startShare).toFixed(2));
    const offsetTicks = t(fromSeconds);
    pieces.push({ n: i + 1, id: p.id, title: p.title, file: p.file, lengthSeconds: p.seconds, fromSeconds: Number((offsetTicks / tickHz).toFixed(2)), toSeconds: Number((offsetTicks / tickHz + own.stretchSeconds).toFixed(2)), offsetTicks, startTick: tick, stopTick: tick + t(own.stretchSeconds), credit: creditOf(music, p) });
    tick += t(own.stretchSeconds);
    if (i + 1 < music.radio.length) {
      gaps.push({ afterN: i + 1, startTick: tick, ticks: t(gapSeconds) });
      tick += t(gapSeconds);
    }
  });
  const ticks = tick + t(own.endSeconds);
  return { ticks, seconds: ticks / tickHz, pieces, gaps };
};

/**
 * The rows of the sound log, WRITTEN BY THE GAME'S OWN SOUND SYSTEM and not by this tool (the manager's call
 * M57: the static is the game's, read and not copied). The tool only says what the room would say: which piece
 * the radio plays at each tick (world.room.radio), where in the piece it starts (world.room.radioQueue.offsetTicks)
 * and, in a gap, the tick the next piece is due (world.room.radioQueue.nextAt). After the last piece no piece
 * is due, so nextAt is left where it stood. The sound system is then stepped tick by tick, as the game steps
 * it, and writes its rows: the music's `play` and `stop`, and the static's by its own rule and the config's own
 * numbers. The beds and every other row it writes are left out: the sampler is the radio alone.
 * `game` is the game's own code: { config, clock, emptyWorld, stillInputs, createRandom, createSoundSystem,
 * staticKey }. Returns { rows, leftOut: { id: count } }.
 */
export const rowsOf = (plan, game) => {
  const ctx = { config: game.config, random: game.createRandom(0), clock: game.clock };
  const world = game.emptyWorld(game.config, 0);
  const system = game.createSoundSystem({ gameSounds: false });
  system.init(world, ctx);
  let last = null;
  for (let tick = 1; tick <= plan.ticks; tick++) {
    world.tick = tick;
    const p = plan.pieces.find((x) => x.startTick <= tick && tick < x.stopTick) ?? null;
    if (p) {
      // As the room does (stepRadio of src/scenes/room/room.ts): `since` is the tick the piece's first sample
      // sounded, or would have, so tick less since is the place in the piece. The sound system reads that and
      // nothing more (the manager's call 191, M101).
      world.room.radio = { pieceId: p.id, since: p.startTick - p.offsetTicks };
      world.room.radioQueue.offsetTicks = p.offsetTicks;
      last = p;
    } else {
      world.room.radio = { pieceId: null, since: last ? last.stopTick : 0 };
      const next = last ? plan.pieces.find((x) => x.n === last.n + 1) : null;
      if (next) world.room.radioQueue.nextAt = next.startTick;
    }
    system.step(world, game.stillInputs(tick, game.config), tick, ctx);
  }
  const ids = new Set(plan.pieces.map((x) => x.id));
  const mine = (r) => (r.kind === "music" && ids.has(r.id)) || r.id === game.staticKey;
  const leftOut = {};
  for (const r of world.sound.events) if (!mine(r)) leftOut[r.id] = (leftOut[r.id] ?? 0) + 1;
  return { rows: world.sound.events.filter(mine).map((r) => ({ ...r, at: r.at ? [...r.at] : null })), leftOut };
};

/**
 * WHERE THE STATIC SOUNDS, read from the rows (the lead's brief of Dec 2, 2026, 1:24 PM MT, and his word of
 * 1:31 PM MT). A piece plays from its `play` row to its `stop` row; after it comes its own short fade. The
 * static sounds from its `play` row to the end of the fade of its `stop` row (to the end of the video where it
 * is never stopped). Pure. Returns
 * { pieces: [{ id, playTick, stopTick, fadeOutTicks }],
 *   sounds: [{ fromSeconds, fullFromSeconds, fullToSeconds, toSeconds, fadeInSeconds, fadeOutSeconds, gain, gainDb, afterPiece, beforePiece }],
 *   underAPiece: [{ id, fromSeconds, toSeconds }], overAPiecesOwnFadeOut: [{ id, fromSeconds, toSeconds }],
 *   beforeTheFirstPiece, afterTheLastPiece: [{ fromSeconds, toSeconds }],
 *   checks: { staticInAGap, staticUnderNoPiece, noStaticBeforeTheFirstPiece, noStaticAfterTheLastPiece } }.
 */
export const staticOf = (rows, ticks, tickHz, staticId = STATIC_ID) => {
  const s = (t) => Number((t / tickHz).toFixed(4));
  const pieces = [];
  const stretches = [];
  let piece = null;
  let still = null;
  for (const r of [...rows].sort((a, b) => a.tick - b.tick)) {
    if (r.kind === "music") {
      if (r.action === "play") { piece = { id: r.id, playTick: r.tick, stopTick: ticks, fadeOutTicks: 0 }; pieces.push(piece); }
      else if (r.action === "stop" && piece) { piece.stopTick = r.tick; piece.fadeOutTicks = r.fadeTicks ?? 0; piece = null; }
    } else if (r.id === staticId) {
      if (r.action === "play") { still = { fromTick: r.tick, fadeInTicks: r.fadeTicks ?? 0, stopTick: ticks, fadeOutTicks: 0, gain: r.gain }; stretches.push(still); }
      else if (r.action === "stop" && still) { still.stopTick = r.tick; still.fadeOutTicks = r.fadeTicks ?? 0; still = null; }
    }
  }
  const endOf = (x) => Math.min(ticks, x.stopTick + x.fadeOutTicks);
  const over = (a0, a1, b0, b1) => (Math.min(a1, b1) > Math.max(a0, b0) ? { fromSeconds: s(Math.max(a0, b0)), toSeconds: s(Math.min(a1, b1)) } : null);
  const underAPiece = [];
  const overAPiecesOwnFadeOut = [];
  for (const x of stretches) for (const p of pieces) {
    const under = over(x.fromTick, endOf(x), p.playTick, p.stopTick);
    if (under) underAPiece.push({ id: p.id, ...under });
    const tail = over(x.fromTick, endOf(x), p.stopTick, endOf(p));
    if (tail) overAPiecesOwnFadeOut.push({ id: p.id, ...tail });
  }
  const first = pieces[0];
  const lastPiece = pieces[pieces.length - 1];
  const beforeTheFirstPiece = first ? stretches.map((x) => over(x.fromTick, endOf(x), 0, first.playTick)).filter(Boolean) : [];
  const afterTheLastPiece = lastPiece ? stretches.map((x) => over(x.fromTick, endOf(x), lastPiece.stopTick, ticks + 1)).filter(Boolean) : [];
  // The gap a stretch lies in: from one piece's `stop` row to the next piece's `play` row, both ends counted.
  const gapOf = (x) => pieces.findIndex((p, i) => i + 1 < pieces.length && x.fromTick >= p.stopTick && endOf(x) <= pieces[i + 1].playTick);
  const sounds = stretches.map((x) => {
    const g = gapOf(x);
    return { fromSeconds: s(x.fromTick), fullFromSeconds: s(Math.min(endOf(x), x.fromTick + x.fadeInTicks)), fullToSeconds: s(Math.min(ticks, x.stopTick)), toSeconds: s(endOf(x)), fadeInSeconds: s(x.fadeInTicks), fadeOutSeconds: s(x.fadeOutTicks), gain: x.gain, gainDb: Number((20 * Math.log10(x.gain)).toFixed(2)), afterPiece: g >= 0 ? pieces[g].id : null, beforePiece: g >= 0 ? pieces[g + 1].id : null };
  });
  return {
    pieces, sounds, underAPiece, overAPiecesOwnFadeOut, beforeTheFirstPiece, afterTheLastPiece,
    checks: {
      staticInAGap: sounds.length > 0 && sounds.every((x) => x.afterPiece !== null),
      staticUnderNoPiece: underAPiece.length === 0,
      noStaticBeforeTheFirstPiece: beforeTheFirstPiece.length === 0,
      noStaticAfterTheLastPiece: afterTheLastPiece.length === 0,
    },
  };
};

/**
 * The static's own sentence for the opening card and the record, from `staticOf`: where it sounds, how it
 * comes and goes, and its row's gain. Every number in it is read from the rows the game's sound system wrote. Pure.
 */
export const gapWords = (st) => {
  const ok = st.checks.staticInAGap && st.checks.staticUnderNoPiece && st.checks.noStaticBeforeTheFirstPiece && st.checks.noStaticAfterTheLastPiece;
  if (!st.sounds.length) return "The game's sound system wrote no row of the radio's static for this video.";
  const at = st.sounds.map((x) => `${x.fromSeconds.toFixed(1)} to ${x.toSeconds.toFixed(1)} s`).join(", ");
  if (!ok) return `The radio's static does not keep to the gaps between two pieces on this tree: it sounds at ${at} of this video${st.underAPiece.length ? `, under ${st.underAPiece.length === 1 ? "a piece" : "pieces"} (${[...new Set(st.underAPiece.map((u) => u.id))].join(", ")})` : ""}.`;
  const one = st.sounds[0];
  const same = (k) => st.sounds.every((x) => x[k] === one[k]);
  const fades = same("fadeInSeconds") && same("fadeOutSeconds") ? ` It comes up over ${one.fadeInSeconds} s from the tick its piece stops and goes down over ${one.fadeOutSeconds} s, to end on the next piece's first tick.` : "";
  const gain = same("gainDb") ? ` Its row's own gain is ${one.gainDb >= 0 ? "+" : ""}${one.gainDb.toFixed(2)} dB.` : "";
  return `The radio's static sounds only in the gap between two pieces, never under a piece (the manager's call M57): at ${at} of this video.${fades}${gain} None before the first piece and none after the last.`;
};

const signed = (v) => `${v >= 0 ? "+" : ""}${v.toFixed(2)}`;
const signed1 = (v) => `${v >= 0 ? "+" : ""}${v.toFixed(1)}`;
const num = (v, places = 2) => (Number.isFinite(v) ? Number(v.toFixed(places)) : null);

/** The words on the level, for the opening card and the record. Pure. Every number in them is measured or the config's. */
export const levelWords = (stats, mix, bandTakesDb = null, afterBand = "") => {
  const game = mix.voiceLufs - mix.radioBelowVoiceDb;
  const reached = stats.lufs === null ? "The loudness of this video could not be measured." : `Loudness of this video, MEASURED: ${stats.lufs.toFixed(2)} LUFS, true peak ${stats.truePeakDb.toFixed(2)} dB.`;
  const band = bandTakesDb === null ? "" : ` The speaker's narrow band then changes that by ${signed1(bandTakesDb[0])} to ${signed1(bandTakesDb[1])} dB, by the piece.`;
  // With M39 the rule's own sentence and its five numbers stand in place of the two sentences of before it.
  const set = afterBand || `In the game each piece is set to ${game} LUFS by its whole file: ${mix.radioBelowVoiceDb} dB under a voice at ${mix.voiceLufs} LUFS.${band}`;
  return `${set} ${reached} One gain for the whole video: ${signed(stats.programGainDb)} dB, so the radio here is that much above the game's level.${stats.heldByPeak ? ` The peak limit held it ${Math.max(0, mix.programLufs - stats.lufs).toFixed(2)} dB under the ${mix.programLufs} LUFS a finished video is brought to.` : ""} No limiter and no compressor.`;
};

/**
 * The sentence on the static under the music, for the opening card and the record (the manager's answer on
 * B58): how far under a piece the static is set, before the speaker's band. `musicLufs` and `staticLufs` are
 * the levels the mix set the two to (their `targetLufs`), which come from the config's `mix`. Pure.
 */
export const staticWords = (musicLufs, staticLufs, asHeard = false, trimDb = null) => {
  if (!Number.isFinite(musicLufs) || !Number.isFinite(staticLufs)) return "";
  // With M57 the static never plays under a piece, and its row holds a gain of its own (config mix.trimDb,
  // written into the row by the game): the sentence then sets the two levels side by side, the trim counted.
  if (Number.isFinite(trimDb)) {
    const own = Number((staticLufs + trimDb).toFixed(2));
    const gap = Number((musicLufs - own).toFixed(2));
    return `The static is set ${Math.abs(gap)} dB ${gap >= 0 ? "under" : "over"} a piece's level ${asHeard ? "after the speaker's band, as heard" : "before the speaker's band"} (the static at ${own} LUFS: a bed at ${staticLufs} LUFS, its row's gain ${trimDb >= 0 ? "+" : ""}${trimDb.toFixed(2)} dB; a piece at ${musicLufs} LUFS).`;
  }
  const under = musicLufs - staticLufs;
  // With M39 both are levelled by their loudness after the band, so the difference is as heard out of the speaker.
  return `The static plays ${Math.abs(under)} dB ${under >= 0 ? "under" : "over"} its music ${asHeard ? "after the speaker's band, as heard" : "before the speaker's band"} (the static at ${staticLufs} LUFS as a bed, a piece at ${musicLufs} LUFS).`;
};

/**
 * The rule of M39 (kit/addenda/011) in one sentence, and the five numbers: how far its band moves the loudness
 * of each of the five pieces of music: its loudness after the band less its loudness before it. `moves` is one
 * row a piece: { title, lufs, lufsAfterBand, tape }. Gives "" while the list has no such number for one of them. Pure.
 */
export const afterBandWords = (mix, moves) => {
  if (!moves.length || moves.some((m) => !Number.isFinite(m.lufs) || !Number.isFinite(m.lufsAfterBand))) return "";
  const game = mix.voiceLufs - mix.radioBelowVoiceDb;
  // The move is taken before rounding where the row has it, so the card and the record give one number.
  const by = (m) => `${m.title} ${signed(Number.isFinite(m.bandMovesDb) ? m.bandMovesDb : m.lufsAfterBand - m.lufs)}`;
  const songs = moves.filter((m) => !m.tape);
  const tape = moves.filter((m) => m.tape);
  return `In the game a piece is levelled by its loudness after its speaker's band, so every song leaves the radio at ${game} LUFS, ${mix.radioBelowVoiceDb} dB under a voice. The band moves a piece's loudness, in dB: ${songs.map(by).join(", ")}${tape.length ? `; the tape's band, ${tape.map(by).join(", ")}` : ""}.`;
};

/**
 * The cards, for tools/lib/cards.py: the opening, one a piece, one for each gap and one after the last piece.
 * `st` is `staticOf` of the rows: each card says of the static what the rows say (where it sounds, or that it
 * does not). With no `st` a card says nothing of the static. Pure but for the paths.
 */
export const cardsOf = (plan, dir, { nn, fps, tickHz, level, gapSeconds, gameGapSeconds, underMusic = "", mark = "", st = null }) => {
  const header = `VR Poker  |  Sound Sampler ${String(nn).padStart(2, "0")}  |  The Radio`;
  const f = (ticks) => Math.round((ticks / tickHz) * fps);
  const cards = [];
  const add = (frames, card) => cards.push({ out: join(dir, `${String(cards.length).padStart(3, "0")}.png`), frames, header, ...card });
  // The stretches of static that sound inside a span of the video, by the rows.
  const within = (fromTick, toTick) => (st ? st.sounds.filter((x) => x.toSeconds > fromTick / tickHz && x.fromSeconds < toTick / tickHz) : []);
  const kept = !!st && Object.values(st.checks).every(Boolean);
  const game = `${gapSeconds} s here; in the game ${gameGapSeconds[0]} to ${gameGapSeconds[1]} s, drawn by the seed`;
  const opens = !st ? `A gap between two pieces: ${game}.` : kept ? `Static only in the gap between two pieces, never under a piece: ${game}.` : `A gap between two pieces: ${game}. On this tree the radio's static does not keep to the gaps.`;
  add(f(plan.pieces[0].startTick), {
    counter: `${plan.pieces.length} pieces`, title: "The Radio",
    blocks: [
      { style: "body", text: `${plan.pieces.length} pieces, a stretch of each, out of the radio's one small speaker, from the seat, in the room. ${opens}` },
      { style: "dim", text: `The game's own sound system wrote the rows; it is not a take of the game.${kept ? " Nothing sounds under this card." : ""} Nobody in the build has heard any of it.` },
      // The static's sentence and --mark (words on the file as a whole, set by whoever runs the command) ride
      // in the block of the levels: a block of their own takes room from the others and the first words are cut.
      { style: "small", accent: true, text: [mark ? `Mark: ${mark}.` : "", level, underMusic].filter(Boolean).join(" ") },
    ],
    footer: "Each card names its piece and the seconds of it that play, so a note can name the piece.",
  });
  plan.pieces.forEach((p, i) => {
    add(f(p.stopTick - p.startTick), {
      counter: `piece ${p.n} of ${plan.pieces.length}`, title: p.title,
      blocks: [
        { style: "body", text: `seconds ${p.fromSeconds.toFixed(1)} to ${p.toSeconds.toFixed(1)} of ${p.lengthSeconds.toFixed(1)}` },
        { style: "dim", text: p.credit },
      ],
      footer: `piece ${p.n}  |  ${p.id}  |  starts at ${(p.startTick / tickHz).toFixed(1)} s of this video`,
    });
    const last = i + 1 === plan.pieces.length;
    const gap = plan.gaps.find((g) => g.afterN === p.n);
    const tail = last ? plan.ticks - p.stopTick : gap.ticks;
    const still = within(p.stopTick, p.stopTick + tail);
    const times = still.map((x) => `from ${x.fromSeconds.toFixed(1)} s to ${x.toSeconds.toFixed(1)} s of this video, up over ${x.fadeInSeconds} s and down over ${x.fadeOutSeconds} s`).join("; ");
    const between = `The gap between two pieces: ${game}.`;
    const text = last
      ? still.length ? "The static after the last piece, to the end of this video." : st ? "No piece follows in this video, so the game plays no static here." : "After the last piece, to the end of this video."
      : still.length ? `${between} The radio's static sounds here, alone: ${times}.` : st ? `${between} No static sounds here on this tree.` : between;
    add(f(tail), {
      counter: "", title: still.length ? "Static alone" : last ? "After the last piece" : "The gap",
      blocks: [{ style: "dim", text }],
      footer: still.length ? `${STATIC_ID}  |  from ${still[0].fromSeconds.toFixed(1)} s of this video` : `no static  |  from ${(p.stopTick / tickHz).toFixed(1)} s of this video`,
    });
  });
  return cards;
};

/** What the game's own code says of the radio, read from src/ through tsx: nothing of it is copied here. */
export const game = async () => {
  const [room, layout, system, world, random, core] = await Promise.all([fromSrc("scenes", "room", "room.ts"), fromSrc("scenes", "room", "layout.ts"), fromSrc("sound", "system.ts"), fromSrc("core", "world.ts"), fromSrc("core", "random.ts"), fromSrc("core", "config.ts")]);
  return {
    at: [...room.radioAt], key: room.RADIO_KEY, source: room.RADIO_SOURCE, roomGapSeconds: layout.timing.radio.gapSeconds, staticKey: system.STATIC_KEY,
    // The game's own sound system and what it is stepped with (`rowsOf`).
    config: core.config, clock: core.clockNumbers(core.config), emptyWorld: world.emptyWorld, stillInputs: world.stillInputs, createRandom: random.createRandom, createSoundSystem: system.createSoundSystem,
  };
};

const run = async (argv) => {
  const o = parse(argv, { valued: ["mark", "out"], switches: ["list", "no-deliver", "replace"] });
  const mark = typeof o.mark === "string" ? o.mark.trim().replace(/\.$/, "") : "";
  if (o._.length) throw new UsageError("Nothing is given without a name.");
  const cfg = config();
  const { width, height, fps } = cfg.formats.preview;
  const tickHz = cfg.clock.tickHz;
  const g = await game();
  if (g.staticKey !== STATIC_ID) throw new Error(`The game's static is ${g.staticKey}, not ${STATIC_ID}: this tool must be mended before it is run.`);
  const [gapLow, gapHigh] = g.roomGapSeconds;
  if (!(OWN.gapSeconds >= gapLow && OWN.gapSeconds <= gapHigh)) throw new Error(`The sampler's gap is ${OWN.gapSeconds} s; the game's is ${gapLow} to ${gapHigh} s (timing.radio.gapSeconds of src/scenes/room/layout.ts). The sampler's must lie inside it: this tool must be mended before it is run.`);
  const plan = planRadio(cfg.music, tickHz, OWN.gapSeconds);
  const manifestFile = at("public", "audio", "manifest.json");
  const manifest = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, "utf8")) : null;
  // Its number is the one written for it, once, beside the groups' (tools/lib/samplers.mjs; Decision B166).
  // 10: the film with M57 in it. 08 is the film of before it and keeps its number (no name is used twice).
  const nn = samplerNumberOf(RADIO_M57);
  const name = exportName(cfg, { key: "radioSampler", nn, resolution: `${width}x${height}` });
  if (o.list) {
    console.log(`${name}.mp4: ${plan.pieces.length} pieces, ${plan.seconds} s`);
    for (const p of plan.pieces) console.log(`  ${p.n}  ${p.id}  "${p.title}"  seconds ${p.fromSeconds} to ${p.toSeconds} of ${p.lengthSeconds}; in the video from ${(p.startTick / tickHz).toFixed(1)} s`);
    return 0;
  }
  needDisk(cfg);
  // --out DIR: a trial, under out/work/ and never in deliver/ (as on tools/sampler.mjs).
  const trial = typeof o.out === "string";
  const dir = trial ? resolve(root, o.out) : at("out", "work", "samplers");
  if (trial && !dir.startsWith(at("out", "work") + sep)) throw new UsageError(`--out is a folder under out/work/ (a trial), not ${o.out}.`);
  const work = join(dir, "work", "radio");
  const out = join(dir, `${name}.mp4`);
  if (g.clock.tickHz !== tickHz) throw new Error(`The game's clock is ${g.clock.tickHz} ticks a second, the config's ${tickHz}.`);
  // The rows are the game's own: its sound system, stepped over the sampler's plan of the radio.
  const { rows, leftOut } = rowsOf(plan, g);
  const st = staticOf(rows, plan.ticks, tickHz);
  // The log in the shape the mix reads; no head in it, so it is heard from the seat.
  const log = { format: "vr-poker-take", preset: "the radio sampler's plan of the radio, with the rows the game's sound system wrote for it (not a take of the game)", seed: null, clock: { tickHz }, ticks: plan.ticks, events: rows };
  // `tape: false`: the sampler is made as it was, held by its peak, with no other gain (B107). It holds no tape row.
  const mixed = mixTake(log, cfg, { tape: false });
  if (mixed.skipped.length) throw new Error(`The mix skipped ${mixed.skipped.length} row(s): ${mixed.skipped.map((s) => `${s.id} (${s.why})`).join(", ")}. The radio sampler is never made with a piece missing.`);
  const frames = Math.round((plan.ticks / tickHz) * fps);
  const length = Math.round((frames / fps) * RATE);
  const fit = (ch) => (ch.length === length ? ch : (() => { const a = new Float32Array(length); a.set(ch.subarray(0, Math.min(length, ch.length))); return a; })());
  const wav = join(work, "sound.wav");
  const held = holdPeak({ left: fit(mixed.left), right: fit(mixed.right), maxDb: cfg.mix.truePeakMaxDb, wav });
  const stats = { ...mixed.stats, programGainDb: num(mixed.stats.programGainDb - held.trimDb), lufs: num(held.readBack.lufs), truePeakDb: num(held.readBack.truePeakDb), heldByPeak: mixed.stats.heldByPeak || held.trimDb > 0 };
  // Each piece as it stands in the mix at the game's level (the one gain taken out again).
  const back = 10 ** (-stats.programGainDb / 20);
  const stretch = (fromTick, toTick) => [held.left, held.right].map((ch) => ch.subarray(Math.round((fromTick / tickHz) * RATE), Math.round((toTick / tickHz) * RATE)).map((v) => v * back));
  const gameLufs = cfg.mix.voiceLufs - cfg.mix.radioBelowVoiceDb;
  const pieces = plan.pieces.map((p) => {
    const level = mixed.stats.levels[`music|${p.id}|0`];
    const inMix = integratedLufs(stretch(p.startTick, p.stopTick));
    // What the speaker's band takes from this stretch: the stretch alone, before and after the two filters.
    const whole = decode(at(...mixed.used[`music|${p.id}|0`].file.split("/")));
    const dry = whole.subarray(Math.round(p.fromSeconds * RATE), Math.round(p.toSeconds * RATE));
    const bandChangesDb = num(integratedLufs([narrowBand(dry, SOUND_TUNING.radioBandHz)]) - integratedLufs([dry]));
    return {
      ...p, source: mixed.used[`music|${p.id}|0`],
      level: {
        fileLufs: level.fileLufs, lufsFrom: level.lufsFrom, measure: level.measure, configMeasuredLufs: cfg.music.radio[p.n - 1].measuredLufs,
        toMatchLufsDb: num(cfg.music.matchLufs - level.fileLufs), matchLufs: cfg.music.matchLufs, thenToTheRadiosLevelDb: num(gameLufs - cfg.music.matchLufs), gainDb: level.gainDb, targetLufs: level.targetLufs,
        theSpeakersBandChangesDb: bandChangesDb, inTheMixAtTheGamesLevelLufs: num(inMix),
        note: "MEASURED. fileLufs is the loudness the level was set from, named by lufsFrom: after M39 the list's lufsAfterBand, the shipped file after the speaker's band; before it, the file read as one channel, as the mix loads it (the mean of its two); music.radio[].measuredLufs in the config is the pipeline's own reading and is set beside it. theSpeakersBandChangesDb is the loudness of this stretch alone after the band less its loudness before it (under 0: the band took that much away). inTheMixAtTheGamesLevelLufs is the piece's stretch in the finished mix (with whatever the game plays under it: with M57 nothing), through the band, the place and the room, with the one gain taken out again.",
      },
    };
  });
  const takes = pieces.map((x) => x.level.theSpeakersBandChangesDb);
  const bandTakesDb = [Math.min(...takes), Math.max(...takes)];
  // M39: once the list gives each piece its loudness after its band, the card says the rule and the five numbers.
  // Each number is measured here on the shipped file, whole, before and after its band, and set beside the list's.
  const list = readManifest();
  const moves = [...cfg.music.radio.map((m) => ({ ...m, tape: false })), ...(cfg.music.tape ? [{ ...cfg.music.tape, tape: true }] : [])].map((m) => {
    const listed = list?.items?.[m.id]?.pieces?.[0] ?? {};
    const c = candidates({ kind: "music", id: m.id, take: 0 }, cfg, { manifest: list }).find((x) => existsSync(x.file));
    const row = { id: m.id, title: m.title, tape: m.tape, listLufs: listed.lufs, listLufsAfterBand: listed.lufsAfterBand, file: c ? shown(c.file) : null };
    if (!c || typeof listed.lufsAfterBand !== "number") return row;
    const whole = decode(c.file);
    const before = levelLufs([whole]).lufs;
    const after = lufsAfterBand(whole, m.tape ? SOUND_TUNING.tapeBandHz : SOUND_TUNING.radioBandHz).lufs;
    return { ...row, lufs: num(before), lufsAfterBand: num(after), bandHz: m.tape ? SOUND_TUNING.tapeBandHz : SOUND_TUNING.radioBandHz, bandMovesDb: num(after - before), listLessMeasuredDb: num(listed.lufsAfterBand - after) };
  });
  const asHeard = pieces.every((x) => x.level.lufsFrom === FROM.listedAfterBand);
  const afterBand = asHeard ? afterBandWords(cfg.mix, moves) : "";
  const level = levelWords(stats, cfg.mix, bandTakesDb, afterBand);
  const staticLevel = mixed.stats.levels[`sound|${STATIC_ID}|0`];
  // The static's own gain is its row's (the game writes its trim of config mix.trimDb there); 0 dB where the tree has no trim.
  const rowGainDb = st.sounds.length && st.sounds.every((x) => x.gainDb === st.sounds[0].gainDb) ? st.sounds[0].gainDb : null;
  const keptToTheGaps = Object.values(st.checks).every(Boolean);
  // The opening card's own words say where the static sounds, and each gap's card its seconds; the whole sentence (gapWords) is in the record.
  const underMusic = [staticWords(pieces[0]?.level.targetLufs, staticLevel?.targetLufs, asHeard && staticLevel?.lufsFrom === FROM.listedAfterBand, keptToTheGaps ? rowGainDb : null)].filter(Boolean).join(" ");
  // MEASURED on the sound handed to the coder, with the one gain taken out again: the static in the full part of
  // each of its stretches, and the highest sample before the first piece and after the last piece's own fade.
  const span = (fromSeconds, toSeconds) => [held.left, held.right].map((ch) => ch.subarray(Math.round(fromSeconds * RATE), Math.round(toSeconds * RATE)).map((v) => v * back));
  const peakOf = (chs) => Math.max(0, ...chs.map((ch) => ch.reduce((m, v) => Math.max(m, Math.abs(v)), 0)));
  const staticMeasured = st.sounds.map((x) => ({ fullFromSeconds: x.fullFromSeconds, fullToSeconds: x.fullToSeconds, lufsAtTheGamesLevel: x.fullToSeconds - x.fullFromSeconds >= 0.4 ? num(integratedLufs(span(x.fullFromSeconds, x.fullToSeconds))) : null }));
  const firstPlay = st.pieces[0] ? st.pieces[0].playTick / tickHz : 0;
  const highestBeforeTheFirstPiece = peakOf(span(0, firstPlay));
  const cards = cardsOf(plan, work, { nn, fps, tickHz, level, gapSeconds: OWN.gapSeconds, gameGapSeconds: g.roomGapSeconds, underMusic, mark, st });
  const cardFrames = cards.reduce((a, c) => a + c.frames, 0);
  if (cardFrames !== frames) cards[cards.length - 1].frames += frames - cardFrames;
  // No card is cut (the lead's B145, as on the groups' samplers): a card that could not hold its words fails the check cardsWhole.
  const drawn = drawCardsWhole({ width, height, cards }, join(work, "cards.json"));
  const video = await encodeCards({ cards: cards.map((c) => ({ png: c.out, frames: c.frames })), wav, out, width, height, fps });
  // The cards in the order played, with their seconds, beside the record (as the groups' sampler writes it).
  writeCardsList(out, { name: `${name}.mp4`, by: "tools/radiosampler.mjs", fps, cards });
  const p = video.probe;
  const read = twoChannels(out);
  const backPeak = truePeakDb(read);
  const checks = {
    frames: p.video?.frames === frames,
    video: p.video?.codec === "h264" && p.video?.pixFmt === "yuv420p" && p.video?.width === width && p.video?.height === height && p.video?.fps === fps,
    audio: p.audio?.codec === "aac" && p.audio?.rate === RATE && p.audio?.channels === 2,
    program: stats.lufs !== null && (Math.abs(stats.lufs - cfg.mix.programLufs) <= 0.5 || stats.heldByPeak),
    truePeak: Number.isFinite(backPeak) && backPeak <= cfg.mix.truePeakMaxDb,
    everyPiece: pieces.length === cfg.music.radio.length && pieces.every((x, i) => x.id === cfg.music.radio[i].id && mixed.played.some((r) => r.id === x.id && r.class === "radio")),
    cardsWhole: cardsWholeOf(drawn),
    // Where the static sounds, by the rows the game's sound system wrote (M57; the lead's word of 1:31 PM MT).
    ...st.checks,
    silentBeforeTheFirstPiece: highestBeforeTheFirstPiece < 10 ** (OWN.silenceDb / 20),
    theRadiosPlace: rows.filter((r) => r.action === "play").every((r) => Array.isArray(r.at) && r.at.every((v, i) => Math.abs(v - g.at[i]) < 1e-9)),
    theSpeakersBand: mixed.played.filter((r) => r.class === "radio" || r.id === STATIC_ID).every((r) => Array.isArray(r.bandHz) && r.bandHz[0] === SOUND_TUNING.radioBandHz[0] && r.bandHz[1] === SOUND_TUNING.radioBandHz[1]),
  };
  const record = await recordOf(import.meta.url, {
    what: "radio sampler", ...(mark ? { mark } : {}), name: `${name}.mp4`, nn,
    notATake: "This is not a take of the game. The tool says which piece the radio plays at each tick (the lead's Decision B52: `own` and `pieces`). The rows under `rows` were then written by the game's own sound system (createSoundSystem of src/sound/system.ts, stepped tick by tick by `rowsOf` of tools/radiosampler.mjs), not by the tool, and mixed by the game's own offline road, mixTake of tools/mix.mjs. The other rows that system wrote (the room's beds) are left out and counted under `rowsLeftOut`.",
    config: { sha256: sha256Of(at("config", "showcase.json")) }, list: manifest ? { file: shown(manifestFile), sha256: sha256Of(manifestFile) } : "none",
    format: { width, height, fps, frames, seconds: num(frames / fps, 4) }, own: OWN, mix: cfg.mix, music: { matchLufs: cfg.music.matchLufs, creditPattern: cfg.music.creditPattern, sourceDir: cfg.music.sourceDir },
    fromTheGame: { radioAt: g.at, from: "radioAt of src/scenes/room/room.ts", key: g.key, rowsBy: "createSoundSystem({ gameSounds: false }) of src/sound/system.ts over emptyWorld of src/core/world.ts, seed 0", trimDbOfTheStatic: cfg.mix.trimDb?.[STATIC_ID] ?? null, radioStaticFadeSeconds: cfg.mix.radioStaticFadeSeconds ?? null, configNote: "STATED by the config, set beside the rows: mix.trimDb of bed.radio_static and mix.radioStaticFadeSeconds (null on a tree that has none). The tool does not use them: the game's sound system reads them and writes the row's gain and fade.", gapSeconds: OWN.gapSeconds, gapFrom: "OWN.gapSeconds of tools/radiosampler.mjs, checked to lie inside the game's span", theGamesGapSeconds: g.roomGapSeconds, gapNote: "STATED: the game draws its gap between the two numbers of timing.radio.gapSeconds (src/scenes/room/layout.ts) by the seed (Decision B65); the sampler keeps one number inside that span.", radioBandHz: SOUND_TUNING.radioBandHz, listener: "the seat, facing -z (listenerOf of tools/mix.mjs with no head in the log)" },
    levelRule: mixed.rule,
    levels: `Each piece is set by its loudness to mix.voiceLufs - mix.radioBelowVoiceDb (${gameLufs} LUFS): the same as bringing it to music.matchLufs (${cfg.music.matchLufs}) first and then ${num(gameLufs - cfg.music.matchLufs)} dB to the radio's level; both steps are under pieces[].level. ${asHeard ? "The loudness that sets it is the list's lufsAfterBand, the piece's loudness after the speaker's band (kit/addenda/011, the manager's call M39); the static's too." : "The level is set before the speaker's band (Decision B56)."} The static is a bed: mix.voiceLufs - mix.bedsBelowVoiceDb, times its row's own gain. Then one gain for the whole video to mix.programLufs, held under mix.truePeakMaxDb on the read-back of the finished file.`,
    program: { beforeProgram: mixed.stats.beforeProgram, programGainDb: stats.programGainDb, heldByPeak: stats.heldByPeak, lufs: stats.lufs, truePeakDb: stats.truePeakDb, programLufs: cfg.mix.programLufs, gameRadioLufs: gameLufs, theSpeakersBandChangesDb: bandTakesDb,
      peakHold: { limitDb: cfg.mix.truePeakMaxDb, marginDb: held.marginDb, trimDb: held.trimDb, tries: held.tries, note: "The limit is checked on the finished file. Each try: the gain taken off the whole sound, its true peak as handed to the coder, its true peak read back after the coder. MEASURED." },
      words: level, theStaticUnderTheMusic: underMusic, levelledAfterTheBand: asHeard ? { rule: "kit/addenda/011 (the manager's call M39): a piece that plays through a band is levelled by its loudness after that band, the list's lufsAfterBand", words: afterBand, moves, from: "MEASURED here on each shipped file, whole, read as one channel as the mix loads it: lufsAfterBand is its loudness after its band, lufs before it, bandMovesDb the one less the other; listLufsAfterBand is the list's number and listLessMeasuredDb is how far it lies from this run's" } : null },
    readBack: { truePeakDb: num(backPeak), truePeakDbExact: num(backPeak, 4), lufs: num(integratedLufs(read)), seconds: num(read[0].length / RATE, 3), note: "MEASURED on the two channels of the finished file, decoded again after AAC" },
    checks, cardsShortened: drawn.cards.filter((c) => c.shortened).map((c) => shown(c.out)), fonts: drawn.fonts,
    pieces, gaps: plan.gaps.map((x) => ({ ...x, startSeconds: x.startTick / tickHz, seconds: x.ticks / tickHz })),
    static: {
      id: STATIC_ID, level: mixed.stats.levels[`sound|${STATIC_ID}|0`] ?? null, source: mixed.used[`sound|${STATIC_ID}|0`] ?? null,
      rule: "Where the static sounds is read from the rows the game's sound system wrote. A piece plays from its `play` row to its `stop` row; the static sounds from its `play` row to the end of the fade of its `stop` row.",
      sounds: st.sounds, underAPiece: st.underAPiece, beforeTheFirstPiece: st.beforeTheFirstPiece, afterTheLastPiece: st.afterTheLastPiece,
      overAPiecesOwnFadeOut: st.overAPiecesOwnFadeOut, fadeOutNote: "A piece's `stop` row holds a short fade of its own. The static's `play` row is on the same tick, so for that fade the piece goes down while the static comes up. That stretch is named here and is not counted as under a piece.",
      pieces: st.pieces.map((x) => ({ id: x.id, playSeconds: x.playTick / tickHz, stopSeconds: x.stopTick / tickHz, fadeOutSeconds: x.fadeOutTicks / tickHz })),
      theMusicsStopFade: { seconds: [...new Set(st.pieces.filter((x) => x.fadeOutTicks > 0).map((x) => x.fadeOutTicks / tickHz))], inSampler08Seconds: 0.1, note: "`seconds` is read from the `stop` rows the game's sound system wrote for the pieces in this video (its own stop fade, TUNING.stopFadeSeconds of src/sound/tuning.ts): MEASURED on this run's rows. Sound Sampler 08 was made before the tool followed the game's sound system: its rows were the tool's own, with a stop fade of 0.1 s (STATED: the fourth and sixth owners of tools/, tools/HANDOVER.md). The difference comes with following the game (the lead's ruling of Dec 2, 2026, 1:50 PM MT: it stands)." },
      measured: { inItsFullPart: staticMeasured, highestSampleBeforeTheFirstPiece: highestBeforeTheFirstPiece, highestSampleBeforeTheFirstPieceDb: highestBeforeTheFirstPiece > 0 ? num(20 * Math.log10(highestBeforeTheFirstPiece)) : null, countedAsSilenceUnderDb: OWN.silenceDb, note: "MEASURED on the sound handed to the coder, the one gain taken out again: the loudness of the video in the full part of each stretch of static (after its fade in, before its fade out), where no other row plays but what the room still holds of the piece before; and the highest sample of the video before the first piece's `play` row (0, or a number under OWN.silenceDb left by the sums of the mix, is silence)." },
      words: gapWords(st),
    },
    rows, rowsLeftOut: leftOut, played: mixed.played, notes: mixed.notes,
    output: { path: shown(out), bytes: readFileSync(out).length, sha256: sha256Of(out), probe: p },
    heard: "UNKNOWN: nobody in the build can hear (mix.note)",
  });
  writeJson(`${out}.record.json`, record);
  const failed = Object.entries(checks).filter(([, ok]) => !ok).map(([k]) => k);
  console.log(`${name}.mp4: ${shown(out)}, ${pieces.length} pieces, ${record.format.seconds} s, ${frames} frames; ${stats.lufs} LUFS, true peak ${stats.truePeakDb} dB read back, one gain ${stats.programGainDb} dB over the game's level${held.trimDb ? ` (${held.trimDb.toFixed(2)} dB of it taken off for the coder's peak)` : ""}; ${(record.output.bytes / 1e6).toFixed(2)} MB`);
  for (const x of pieces) console.log(`  ${x.n}  "${x.title}"  seconds ${x.fromSeconds} to ${x.toSeconds} of ${x.lengthSeconds}; file ${x.level.fileLufs} LUFS (${x.level.lufsFrom}), gain ${x.level.gainDb} dB; the band changes it by ${x.level.theSpeakersBandChangesDb} dB; in the mix at the game's level ${x.level.inTheMixAtTheGamesLevelLufs} LUFS`);
  if (failed.length) throw new Error(`${name}: the checks ${failed.join(", ")} did not pass; the record is at ${shown(out)}.record.json`);
  if (!o["no-deliver"] && !trial) {
    const target = join(root, "deliver", `${name}.mp4`);
    if (o.replace && existsSync(target) && sha256Of(target) !== record.output.sha256) for (const f of [target, `${target}.record.json`]) rmSync(f, { force: true });
    const kept = await keepFile({ from: out, to: "deliver", key: "radioSampler", nn });
    console.log(`  ${kept.already ? "already in" : "copied to"} ${shown(kept.target)}`);
  }
  return 0;
};

await main(import.meta.url, "Radio sampler", USAGE, run);
