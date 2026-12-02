#!/usr/bin/env node
// npm run radiosampler -- [--list] [--no-deliver] [--replace]
// Run it as: node tools/radiosampler.mjs
// The radio sampler (kit/12-SOUND.md, section 9: "a stretch of each piece as it sounds from the seat"; the
// lead's Decision B52, Dec 2, 2026, 4:53 AM MT), named by export.files.radioSampler.
// - It is NOT a take of the game: the rows of the sound log are written here, by this tool, and the record
//   says so. Everything after the rows is the game's own offline road: mixTake of tools/mix.mjs (the loader,
//   the list first, the speaker's band of src/sound/tuning.ts, the place, the room, the seat).
// - The pieces: the four of music.radio in the config, in the config's order. Donnie's tape is not the radio.
// - Each piece: a stretch of OWN.stretchSeconds that starts at OWN.startShare of the piece's length, from the
//   radio's place in the room (radioAt of src/scenes/room/room.ts), on the radio's key and with the room's own
//   stop fade (src/scenes/room/layout.ts), heard from the seat. Between two pieces the static alone for
//   OWN.gapSeconds, which must lie inside the game's own span (timing.radio.gapSeconds of
//   src/scenes/room/layout.ts, drawn by the seed: Decision B65); the opening card says both. bed.radio_static
//   plays under all of it, from the first tick.
// - The file: what the game plays, the list's shipped file of the piece (public/audio/<set>/music/<id>), and
//   the source only where no shipped file is there (Decision B64); the record names the file of each piece.
// - The level: each piece is set by its loudness to mix.voiceLufs - mix.radioBelowVoiceDb, which is the same as
//   bringing it to music.matchLufs first and then to the radio's level; the record says both steps. Then one
//   gain for the whole video to mix.programLufs, held under mix.truePeakMaxDb on the read-back of the finished
//   file (Decisions B47, B49). No limiter, no compressor. The opening card says the game's level and the gain.
// - One card a piece: its title, "seconds A to B of L", and its credit line by music.creditPattern.
// Nobody in the build can hear (mix.note): the record holds what was measured, never how it sounds.
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { UsageError, main, parse, sha256Of, shown, needDisk, recordOf, writeJson, config, root, at } from "./lib/cli.mjs";
import { FROM, RATE, integratedLufs, levelLufs, lufsAfterBand, narrowBand, truePeakDb } from "./lib/mixer.mjs";
import { decode } from "./lib/loader.mjs";
import { SOUND_TUNING, candidates, mixTake, readManifest } from "./mix.mjs";
import { fromSrc } from "./lib/src.mjs";
import { exportName, keepFile } from "./keep.mjs";
import { drawCardsWhole, cardsWholeOf, encodeCards, holdPeak, twoChannels } from "./lib/cardvideo.mjs";
import { RADIO, samplerNumberOf } from "./lib/samplers.mjs";

export const USAGE = "Usage: node tools/radiosampler.mjs [--list] [--no-deliver] [--replace] [--mark \"WORDS\"]";

/** Numbers the config and the game do not hold; each is a starting number of this tool (the lead's B52) and is in the record. */
export const OWN = {
  openSeconds: 6, // the opening card, with the static alone under it
  stretchSeconds: 20, // how much of each piece is played
  startShare: 0.25, // where in the piece the stretch starts, as a share of its length
  endSeconds: 1.5, // the static alone after the last piece
  gapSeconds: 3, // the static alone between two pieces; the game draws its own inside timing.radio.gapSeconds by the seed (Decision B65)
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
 * The rows of the sound log this tool writes, in the game's own shape (src/core/CONTRACT.md, section E): the
 * static from the first tick, looping, at the radio's place; each piece a `play` on the radio's key from its
 * offset and a `stop` with the room's stop fade. Pure.
 */
export const rowsOf = (plan, { at, key, source, stopFadeTicks, staticFadeTicks }) => {
  const rows = [{ tick: 0, action: "play", id: STATIC_ID, kind: "sound", at: [...at], source, gain: 1, take: 0, rate: 1, loop: true, key: STATIC_ID, offsetTicks: 0, fadeTicks: staticFadeTicks }];
  for (const p of plan.pieces) {
    rows.push({ tick: p.startTick, action: "play", id: p.id, kind: "music", at: [...at], source, gain: 1, take: 0, rate: 1, loop: false, key, offsetTicks: p.offsetTicks, fadeTicks: 0 });
    rows.push({ tick: p.stopTick, action: "stop", id: p.id, kind: "music", at: null, source: null, gain: 0, take: 0, rate: 1, loop: false, key, offsetTicks: 0, fadeTicks: stopFadeTicks });
  }
  return rows;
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
export const staticWords = (musicLufs, staticLufs, asHeard = false) => {
  if (!Number.isFinite(musicLufs) || !Number.isFinite(staticLufs)) return "";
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

/** The cards, for tools/lib/cards.py: the opening, one a piece, one for each gap of static. Pure but for the paths. */
export const cardsOf = (plan, dir, { nn, fps, tickHz, level, gapSeconds, gameGapSeconds, underMusic = "", mark = "" }) => {
  const header = `VR Poker  |  Sound Sampler ${String(nn).padStart(2, "0")}  |  The Radio`;
  const f = (ticks) => Math.round((ticks / tickHz) * fps);
  const cards = [];
  const add = (frames, card) => cards.push({ out: join(dir, `${String(cards.length).padStart(3, "0")}.png`), frames, header, ...card });
  add(f(plan.pieces[0].startTick), {
    counter: `${plan.pieces.length} pieces`, title: "The Radio",
    blocks: [
      { style: "body", text: `${plan.pieces.length} pieces, a stretch of each, out of the radio's one small speaker, from the seat, in the room. Static under it all, and static alone between two pieces: ${gapSeconds} s here; in the game ${gameGapSeconds[0]} to ${gameGapSeconds[1]} s, drawn by the seed.` },
      { style: "dim", text: "This is an event log written by the tool, not a take of the game. Nobody in the build has heard any of it." },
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
    const gap = plan.gaps.find((g) => g.afterN === p.n);
    const tail = i + 1 === plan.pieces.length ? plan.ticks - p.stopTick : gap.ticks;
    add(f(tail), {
      counter: "", title: "Static alone",
      blocks: [{ style: "dim", text: i + 1 === plan.pieces.length ? "The static after the last piece, to the end of this video." : `The gap between two pieces: ${gapSeconds} s of the radio's static alone here; in the game ${gameGapSeconds[0]} to ${gameGapSeconds[1]} s, drawn by the seed.` }],
      footer: `${STATIC_ID}  |  from ${(p.stopTick / tickHz).toFixed(1)} s of this video`,
    });
  });
  return cards;
};

/** What the game's own code says of the radio, read from src/ through tsx: nothing of it is copied here. */
const game = async () => {
  const [room, layout, system] = await Promise.all([fromSrc("scenes", "room", "room.ts"), fromSrc("scenes", "room", "layout.ts"), fromSrc("sound", "system.ts")]);
  return { at: [...room.radioAt], key: room.RADIO_KEY, source: room.RADIO_SOURCE, stopFadeSeconds: layout.timing.radio.stopFadeSeconds, roomGapSeconds: layout.timing.radio.gapSeconds, staticKey: system.STATIC_KEY, bedFadeSeconds: SOUND_TUNING.bedFadeSeconds };
};

const run = async (argv) => {
  const o = parse(argv, { valued: ["mark"], switches: ["list", "no-deliver", "replace"] });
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
  const nn = samplerNumberOf(RADIO);
  const name = exportName(cfg, { key: "radioSampler", nn, resolution: `${width}x${height}` });
  if (o.list) {
    console.log(`${name}.mp4: ${plan.pieces.length} pieces, ${plan.seconds} s`);
    for (const p of plan.pieces) console.log(`  ${p.n}  ${p.id}  "${p.title}"  seconds ${p.fromSeconds} to ${p.toSeconds} of ${p.lengthSeconds}; in the video from ${(p.startTick / tickHz).toFixed(1)} s`);
    return 0;
  }
  needDisk(cfg);
  const dir = at("out", "work", "samplers");
  const work = join(dir, "work", "radio");
  const out = join(dir, `${name}.mp4`);
  const rows = rowsOf(plan, { at: g.at, key: g.key, source: g.source, stopFadeTicks: Math.round(g.stopFadeSeconds * tickHz), staticFadeTicks: Math.round(g.bedFadeSeconds * tickHz) });
  // An event log of the tool's own in the shape the mix reads; no head in it, so it is heard from the seat.
  const log = { format: "vr-poker-take", preset: "the radio sampler's own event log (not a take of the game)", seed: null, clock: { tickHz }, ticks: plan.ticks, events: rows };
  // `tape: false`: the sampler is made as it was, held by its peak, with no other gain (B107). It holds no tape row.
  const mixed = mixTake(log, cfg, { tape: false });
  if (mixed.skipped.length) throw new Error(`The mix skipped ${mixed.skipped.length} row(s): ${mixed.skipped.map((s) => `${s.id} (${s.why})`).join(", ")}. The radio sampler is never made with a piece missing.`);
  const frames = Math.round((plan.ticks / tickHz) * fps);
  const length = Math.round((frames / fps) * RATE);
  const fit = (ch) => (ch.length === length ? ch : (() => { const a = new Float32Array(length); a.set(ch.subarray(0, Math.min(length, ch.length))); return a; })());
  const wav = join(work, "sound.wav");
  const held = holdPeak({ left: fit(mixed.left), right: fit(mixed.right), maxDb: cfg.mix.truePeakMaxDb, wav });
  const stats = { ...mixed.stats, programGainDb: num(mixed.stats.programGainDb - held.trimDb), lufs: num(held.readBack.lufs), truePeakDb: num(held.readBack.truePeakDb), heldByPeak: mixed.stats.heldByPeak || held.trimDb > 0 };
  // Each piece as it stands in the mix, with the static under it, at the game's level (the one gain taken out again).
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
        note: "MEASURED. fileLufs is the loudness the level was set from, named by lufsFrom: after M39 the list's lufsAfterBand, the shipped file after the speaker's band; before it, the file read as one channel, as the mix loads it (the mean of its two); music.radio[].measuredLufs in the config is the pipeline's own reading and is set beside it. theSpeakersBandChangesDb is the loudness of this stretch alone after the band less its loudness before it (under 0: the band took that much away). inTheMixAtTheGamesLevelLufs is the piece's stretch in the finished mix with the static under it, through the band, the place and the room, with the one gain taken out again.",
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
  const underMusic = staticWords(pieces[0]?.level.targetLufs, staticLevel?.targetLufs, asHeard && staticLevel?.lufsFrom === FROM.listedAfterBand);
  const cards = cardsOf(plan, work, { nn, fps, tickHz, level, gapSeconds: OWN.gapSeconds, gameGapSeconds: g.roomGapSeconds, underMusic, mark });
  const cardFrames = cards.reduce((a, c) => a + c.frames, 0);
  if (cardFrames !== frames) cards[cards.length - 1].frames += frames - cardFrames;
  // No card is cut (the lead's B145, as on the groups' samplers): a card that could not hold its words fails the check cardsWhole.
  const drawn = drawCardsWhole({ width, height, cards }, join(work, "cards.json"));
  const video = await encodeCards({ cards: cards.map((c) => ({ png: c.out, frames: c.frames })), wav, out, width, height, fps });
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
    theSpeakersBand: mixed.played.filter((r) => r.class === "radio" || r.id === STATIC_ID).every((r) => Array.isArray(r.bandHz) && r.bandHz[0] === SOUND_TUNING.radioBandHz[0] && r.bandHz[1] === SOUND_TUNING.radioBandHz[1]),
  };
  const record = await recordOf(import.meta.url, {
    what: "radio sampler", ...(mark ? { mark } : {}), name: `${name}.mp4`, nn,
    notATake: "This is an event log of the tool's own, not a take of the game: the rows under `rows` were written by tools/radiosampler.mjs (the lead's Decision B52) and mixed by the game's own offline road, mixTake of tools/mix.mjs.",
    config: { sha256: sha256Of(at("config", "showcase.json")) }, list: manifest ? { file: shown(manifestFile), sha256: sha256Of(manifestFile) } : "none",
    format: { width, height, fps, frames, seconds: num(frames / fps, 4) }, own: OWN, mix: cfg.mix, music: { matchLufs: cfg.music.matchLufs, creditPattern: cfg.music.creditPattern, sourceDir: cfg.music.sourceDir },
    fromTheGame: { radioAt: g.at, from: "radioAt of src/scenes/room/room.ts", key: g.key, stopFadeSeconds: g.stopFadeSeconds, gapSeconds: OWN.gapSeconds, gapFrom: "OWN.gapSeconds of tools/radiosampler.mjs, checked to lie inside the game's span", theGamesGapSeconds: g.roomGapSeconds, gapNote: "STATED: the game draws its gap between the two numbers of timing.radio.gapSeconds (src/scenes/room/layout.ts) by the seed (Decision B65); the sampler keeps one number inside that span.", radioBandHz: SOUND_TUNING.radioBandHz, roomSendDb: SOUND_TUNING.roomSendDb, staticFadeSeconds: g.bedFadeSeconds, listener: "the seat, facing -z (listenerOf of tools/mix.mjs with no head in the log)" },
    levelRule: mixed.rule,
    levels: `Each piece is set by its loudness to mix.voiceLufs - mix.radioBelowVoiceDb (${gameLufs} LUFS): the same as bringing it to music.matchLufs (${cfg.music.matchLufs}) first and then ${num(gameLufs - cfg.music.matchLufs)} dB to the radio's level; both steps are under pieces[].level. ${asHeard ? "The loudness that sets it is the list's lufsAfterBand, the piece's loudness after the speaker's band (kit/addenda/011, the manager's call M39); the static's too." : "The level is set before the speaker's band (Decision B56)."} The static is a bed: mix.voiceLufs - mix.bedsBelowVoiceDb. Then one gain for the whole video to mix.programLufs, held under mix.truePeakMaxDb on the read-back of the finished file.`,
    program: { beforeProgram: mixed.stats.beforeProgram, programGainDb: stats.programGainDb, heldByPeak: stats.heldByPeak, lufs: stats.lufs, truePeakDb: stats.truePeakDb, programLufs: cfg.mix.programLufs, gameRadioLufs: gameLufs, theSpeakersBandChangesDb: bandTakesDb,
      peakHold: { limitDb: cfg.mix.truePeakMaxDb, marginDb: held.marginDb, trimDb: held.trimDb, tries: held.tries, note: "The limit is checked on the finished file. Each try: the gain taken off the whole sound, its true peak as handed to the coder, its true peak read back after the coder. MEASURED." },
      words: level, theStaticUnderTheMusic: underMusic, levelledAfterTheBand: asHeard ? { rule: "kit/addenda/011 (the manager's call M39): a piece that plays through a band is levelled by its loudness after that band, the list's lufsAfterBand", words: afterBand, moves, from: "MEASURED here on each shipped file, whole, read as one channel as the mix loads it: lufsAfterBand is its loudness after its band, lufs before it, bandMovesDb the one less the other; listLufsAfterBand is the list's number and listLessMeasuredDb is how far it lies from this run's" } : null },
    readBack: { truePeakDb: num(backPeak), truePeakDbExact: num(backPeak, 4), lufs: num(integratedLufs(read)), seconds: num(read[0].length / RATE, 3), note: "MEASURED on the two channels of the finished file, decoded again after AAC" },
    checks, cardsShortened: drawn.cards.filter((c) => c.shortened).map((c) => shown(c.out)), fonts: drawn.fonts,
    pieces, gaps: plan.gaps.map((x) => ({ ...x, startSeconds: x.startTick / tickHz, seconds: x.ticks / tickHz })),
    static: { id: STATIC_ID, level: mixed.stats.levels[`sound|${STATIC_ID}|0`], source: mixed.used[`sound|${STATIC_ID}|0`] },
    rows, played: mixed.played, notes: mixed.notes,
    output: { path: shown(out), bytes: readFileSync(out).length, sha256: sha256Of(out), probe: p },
    heard: "UNKNOWN: nobody in the build can hear (mix.note)",
  });
  writeJson(`${out}.record.json`, record);
  const failed = Object.entries(checks).filter(([, ok]) => !ok).map(([k]) => k);
  console.log(`${name}.mp4: ${shown(out)}, ${pieces.length} pieces, ${record.format.seconds} s, ${frames} frames; ${stats.lufs} LUFS, true peak ${stats.truePeakDb} dB read back, one gain ${stats.programGainDb} dB over the game's level${held.trimDb ? ` (${held.trimDb.toFixed(2)} dB of it taken off for the coder's peak)` : ""}; ${(record.output.bytes / 1e6).toFixed(2)} MB`);
  for (const x of pieces) console.log(`  ${x.n}  "${x.title}"  seconds ${x.fromSeconds} to ${x.toSeconds} of ${x.lengthSeconds}; file ${x.level.fileLufs} LUFS (${x.level.lufsFrom}), gain ${x.level.gainDb} dB; the band changes it by ${x.level.theSpeakersBandChangesDb} dB; in the mix at the game's level ${x.level.inTheMixAtTheGamesLevelLufs} LUFS`);
  if (failed.length) throw new Error(`${name}: the checks ${failed.join(", ")} did not pass; the record is at ${shown(out)}.record.json`);
  if (!o["no-deliver"]) {
    const target = join(root, "deliver", `${name}.mp4`);
    if (o.replace && existsSync(target) && sha256Of(target) !== record.output.sha256) for (const f of [target, `${target}.record.json`]) rmSync(f, { force: true });
    const kept = await keepFile({ from: out, to: "deliver", key: "radioSampler", nn });
    console.log(`  ${kept.already ? "already in" : "copied to"} ${shown(kept.target)}`);
  }
  return 0;
};

await main(import.meta.url, "Radio sampler", USAGE, run);
