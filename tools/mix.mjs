#!/usr/bin/env node
// npm run mix -- --take FILE.take.json [--sounds DIR] [--out FILE.wav] [--from-tick N] [--ticks N] [--no-reverb]
// Run it as: node tools/mix.mjs --take out/work/takes/phase0.throw.s1987.take.json
// The deterministic offline mix of a take's sound event log (kit/05-ARCHITECTURE.md, The helper commands;
// src/core/CONTRACT.md, section E), by the numbers of `mix` in config/showcase.json:
//   - a line's voice is brought to mix.voiceLufs; a bed (order 1 of sound/sounds.json, and every loop) to
//     mix.bedsBelowVoiceDb under it; the radio and the tape to mix.radioBelowVoiceDb under it; any other
//     sound plays as loud as its kept file, times the row's gain, falling with distance from the head;
//   - a placed sound sits between the ears by where it is; the room answers for mix.roomReverbSeconds;
//   - the whole is brought to mix.programLufs and held under mix.truePeakMaxDb (true peak);
//   - the record says how far the voices stand over the rest (mix.voiceOverRestMinDb).
// It reads the WAV sources under audio/, never the files that ship, and it never builds a source's path
// (Decision B26): public/audio/manifest.json names each kept piece's `source` and its `index`, and a row's
// `take` is the index of the piece the game chose (src/sound/log.ts). The list's `record.sfx` says which
// stretch of the source the piece is (`cut`, seconds in the source) and by how much it was turned up or down
// to ship (`gainDb`): the mix plays that stretch at that level, as the shipped file does, and where the
// record names a shorter length than the source (a tail trimmed away) it stops there. A line the list does
// not hold yet is read from audio/voice/cuts/<line id>.wav, where the voice cuts live; music the list does
// not hold from `music` in the config. --sounds DIR is looked in first, for <id>.take<N>.wav and <id>.wav.
// A take of the game (vr-poker-world-take) keeps the night's sound rows so far: what began before the take and
// still sounds at its start is heard from where it then is.
// With no sound file yet, the row is logged and skipped: a missing file is never a failure. A take with no
// sound at all gives silence of the take's length. The same take and the same files give the same bytes.
// The mix is out/work/mix/<take>.mix.wav (48 kHz, 16-bit, two channels) with its record. Nobody in the build
// can hear (mix.note): the record holds what was measured, not how it sounds.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, isAbsolute, join, relative, resolve } from "node:path";
import { UsageError, main, parse, whole, ffmpeg, safeOutput, sha256, sha256Of, shown, recordOf, writeJson, config, at, root } from "./lib/cli.mjs";
import { OWN, RATE, classOf, plainRow, renderMix, wavBytes } from "./lib/mixer.mjs";

export const USAGE = "Usage: node tools/mix.mjs --take FILE.take.json [--sounds DIR] [--out FILE.wav] [--from-tick N] [--ticks N] [--no-reverb]";

/** The fades at the two ends of a stretch cut out of a source, in seconds: the shipping command's own (pipeline/sound/lib/ship.mjs). */
export const CUT_FADE = { in: 0.005, out: 0.02 };

/**
 * The list of what ships, as the mix reads it: the items, and for each piece's id what the list's own record
 * says of its source (`cut`, `gainDb`, `seconds`). Null when there is no list, or it cannot be read.
 */
export const readManifest = (base = root) => {
  const file = join(base, "public", "audio", "manifest.json");
  if (!existsSync(file)) return null;
  try {
    const raw = JSON.parse(readFileSync(file, "utf8"));
    const items = raw && typeof raw.items === "object" && raw.items ? raw.items : {};
    const facts = new Map();
    for (const e of [...(raw.record?.sfx ?? []), ...(raw.record?.voice ?? [])]) if (e && typeof e.id === "string") facts.set(e.id, e);
    return { file, items, facts };
  } catch {
    return null;
  }
};

/** A path the list names, from the repo's root; null when it is not a path inside the repo. */
const inside = (base, path) => {
  if (typeof path !== "string" || !path || isAbsolute(path)) return null;
  const file = resolve(base, path);
  const rel = relative(resolve(base), file);
  return rel && !rel.startsWith("..") && !isAbsolute(rel) ? file : null;
};

/**
 * Where a row's sound is, in the order it is looked for. Each is { file, cut, gainDb, seconds, by }:
 * `cut` the stretch of the file that is the piece (seconds, or null for the whole file), `gainDb` what it was
 * turned by to ship, `seconds` the length the list names for it, `by` which road named the file.
 * Pure but for the config and the list handed in: no path of a sound is built here.
 */
export const candidates = (row, cfg, { sounds = null, base = root, manifest = null } = {}) => {
  const whole_ = (file, by) => ({ file, cut: null, gainDb: 0, seconds: null, by });
  const list = [];
  if (sounds) list.push(whole_(join(sounds, `${row.id}.take${row.take + 1}.wav`), "--sounds"), whole_(join(sounds, `${row.id}.wav`), "--sounds"));
  const item = manifest?.items?.[row.id];
  const pieces = Array.isArray(item?.pieces) ? item.pieces : [];
  // A line and a piece of music have one piece; a sound's row names the piece by its `index`.
  const piece = row.kind === "sound" ? pieces.find((p) => p?.index === row.take) ?? null : pieces[0] ?? null;
  const file = piece ? inside(base, piece.source) : null;
  if (file) {
    const fact = manifest.facts?.get(piece.id) ?? null;
    const cut = fact?.cut && typeof fact.cut.start === "number" && typeof fact.cut.end === "number" && fact.cut.end > fact.cut.start && fact.cut.start >= 0 ? { start: fact.cut.start, end: fact.cut.end } : null;
    list.push({ file, cut, gainDb: typeof fact?.gainDb === "number" ? fact.gainDb : 0, seconds: typeof fact?.seconds === "number" && fact.seconds > 0 && !fact.loop ? fact.seconds : null, by: "the list's source" });
  }
  if (row.kind === "line" && !file) list.push(whole_(join(base, "audio", "voice", "cuts", `${row.id}.wav`), "audio/voice/cuts"));
  if (row.kind === "music" && !file) {
    const m = [...(cfg.music?.radio ?? []), ...(cfg.music?.tape ? [cfg.music.tape] : [])].find((x) => x.id === row.id);
    if (m) list.push(whole_(join(base, cfg.music.sourceDir, m.file), "music in the config"));
  }
  return list;
};

/** Why a row has no file, in words for the record. */
export const whyNot = (row, { manifest = null } = {}) => {
  if (row.kind === "music") return "no file of this music is there";
  const item = manifest?.items?.[row.id];
  if (row.kind === "line") return item ? "the list's source of this line is not there" : "the list of what ships does not hold this line, and audio/voice/cuts has no cut of it";
  if (!manifest) return "there is no list of what ships (public/audio/manifest.json)";
  if (!item) return "the list of what ships does not hold this sound";
  if (!(item.pieces ?? []).some((p) => p?.index === row.take)) return `the list holds ${(item.pieces ?? []).length} piece(s) of this sound and none with index ${row.take}`;
  return "the list's source of this piece is not there";
};

/** The stretch of a decoded source that is the piece, turned as it was to ship, faded at an edge that is not the file's own. */
export const pieceOf = (samples, { cut = null, gainDb = 0, seconds = null } = {}) => {
  let from = 0, to = samples.length;
  if (cut) {
    from = Math.min(samples.length, Math.round(cut.start * RATE));
    to = Math.min(samples.length, Math.round(cut.end * RATE));
  } else if (seconds !== null) to = Math.min(samples.length, Math.round(seconds * RATE));
  if (from === 0 && to === samples.length && gainDb === 0) return samples;
  const y = samples.slice(from, to);
  const g = 10 ** (gainDb / 20);
  if (g !== 1) for (let i = 0; i < y.length; i++) y[i] *= g;
  const a = from > 0 ? Math.min(Math.round(CUT_FADE.in * RATE), y.length >> 1) : 0;
  const b = to < samples.length ? Math.min(Math.round(CUT_FADE.out * RATE), y.length >> 1) : 0;
  for (let i = 0; i < a; i++) y[i] *= i / a;
  for (let i = 0; i < b; i++) y[y.length - 1 - i] *= i / b;
  return y;
};

/**
 * One channel of a sound file at 48 kHz, as numbers from -1 to 1. A file of two channels is read as their
 * mean: without -rematrix_maxval ffmpeg adds the two at 0.707 each when it writes floats, and a sound that is
 * the same in both ears comes out 3 dB louder than either (MEASURED, Dec 2, 2026).
 */
export const decode = (file) => {
  const bytes = ffmpeg(["-i", file, "-map", "0:a:0", "-rematrix_maxval", "1.0", "-ac", "1", "-ar", String(RATE), "-f", "f32le", "-c:a", "pcm_f32le", "-"]);
  return new Float32Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.length / 4)).slice();
};

/** The ids of the beds: order 1 of sound/sounds.json, and every loop. */
export const bedIdsOf = (base = root) => {
  try {
    const data = JSON.parse(readFileSync(join(base, "sound", "sounds.json"), "utf8"));
    return new Set((data.sounds ?? []).filter((s) => s.order === 1 || s.kind === "loop" || s.group === "beds").map((s) => s.id));
  } catch {
    return new Set();
  }
};

/** Where the player's head is at a tick: the take's head when it has one, else the seat. */
export const listenerOf = (take, cfg) => {
  const head = take.tracks?.head;
  if (head && head.width >= 3) return (tick) => { const i = Math.min(Math.max(tick, 0), take.ticks) * head.width; return [head.rows[i], head.rows[i + 1], head.rows[i + 2]]; };
  // A take of the game keeps world.hands each tick it changed: [tick, hands], and hands.head.p is the head.
  const slices = (take.slices?.hands ?? []).filter((s) => Array.isArray(s?.[1]?.head?.p));
  if (slices.length) {
    return (tick) => {
      let lo = 0, hi = slices.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (slices[mid][0] <= tick) lo = mid;
        else hi = mid - 1;
      }
      return slices[lo][1].head.p.slice(0, 3);
    };
  }
  const seat = [0, cfg.seat.eyeHeightM, cfg.seat.tableDiameterM / 2 + 0.3];
  return () => seat;
};

/**
 * The sound log of a take, counted from the take's first tick. A phase0 take (`vr-poker-take`) keeps it as
 * `events`. A take of the game (`vr-poker-world-take`) keeps every sound row of the night so far as `sound`,
 * by the night's tick, and starts at `startTick`: a row before that gets a tick under 0, and what is left of
 * its sound when the take begins is heard.
 */
export const soundLogOf = (take) => {
  if (!take || !take.clock || !Number.isInteger(take.ticks)) throw new Error("Not a take this command can read.");
  if (take.format === "vr-poker-take") return take.events ?? [];
  if (take.format === "vr-poker-world-take") return (take.sound ?? []).map((r) => ({ ...r, tick: r.tick - (take.startTick ?? 0) }));
  throw new Error(`Not a take this command can read: its format is ${take.format}.`);
};

/** Mixes a take, or a stretch of it. Returns the samples and everything measured. */
export const mixTake = (take, cfg, { sounds = null, base = root, fromTick = 0, ticks = null, reverb = true } = {}) => {
  const span = ticks ?? take.ticks - fromTick;
  if (fromTick < 0 || span < 1 || fromTick + span > take.ticks) throw new UsageError(`The take has ${take.ticks} ticks; ticks ${fromTick} to ${fromTick + span} are not all inside it.`);
  const manifest = readManifest(base);
  const cache = new Map();
  const decoded = new Map();
  const used = {};
  const missing = {};
  const load = (row) => {
    const key = `${row.kind}|${row.id}|${row.take}`;
    if (!cache.has(key)) {
      const c = candidates(row, cfg, { sounds, base, manifest }).find((x) => existsSync(x.file));
      if (c && !decoded.has(c.file)) decoded.set(c.file, decode(c.file));
      cache.set(key, c ? pieceOf(decoded.get(c.file), c) : null);
      if (c) used[key] = { file: shown(c.file), sha256: sha256Of(c.file), by: c.by, cut: c.cut, gainDb: c.gainDb, seconds: Number((cache.get(key).length / RATE).toFixed(4)) };
      else missing[key] = whyNot(row, { manifest });
    }
    return cache.get(key);
  };
  const tickHz = take.clock.tickHz;
  // The whole take is mixed and the stretch cut out of it: a sound that began before the stretch is in it, and
  // two stretches of one take have one level (the measures in `stats` are of the whole take). A cut that is
  // not the take's own edge is faded over OWN.endFadeSeconds, so it does not click.
  const all = renderMix({ events: soundLogOf(take), ticks: take.ticks, tickHz, mix: cfg.mix, load, listener: listenerOf(take, cfg), bedIds: bedIdsOf(base), reverb });
  const perTick = RATE / tickHz;
  const fade = Math.round(OWN.endFadeSeconds * RATE);
  const cut = (x) => {
    const y = x.slice(fromTick * perTick, (fromTick + span) * perTick);
    const n = Math.min(fade, y.length >> 1);
    if (fromTick > 0) for (let i = 0; i < n; i++) y[i] *= i / n;
    if (fromTick + span < take.ticks) for (let i = 0; i < n; i++) y[y.length - 1 - i] *= i / n;
    return y;
  };
  return { ...all, left: cut(all.left), right: cut(all.right), used, missing, list: manifest ? shown(manifest.file) : null, fromTick, ticks: span, seconds: span / tickHz };
};

const run = async (argv) => {
  const o = parse(argv, { valued: ["take", "sounds", "out", "from-tick", "ticks"], switches: ["no-reverb"] });
  if (!o.take || o._.length) throw new UsageError("--take FILE is needed, and nothing else without a name.");
  const file = resolve(o.take);
  if (!existsSync(file)) throw new Error(`Take not found: ${o.take}`);
  const text = readFileSync(file, "utf8");
  const take = JSON.parse(text);
  soundLogOf(take);
  const cfg = config();
  const fromTick = o["from-tick"] ? whole(o["from-tick"], "from-tick") : 0;
  const ticks = o.ticks ? whole(o.ticks, "ticks", 1) : null;
  const sounds = o.sounds ? resolve(o.sounds) : null;
  if (sounds && !existsSync(sounds)) throw new UsageError(`--sounds ${o.sounds} is not a folder that exists.`);
  const m = mixTake(take, cfg, { sounds, fromTick, ticks, reverb: !o["no-reverb"] });
  const out = safeOutput(o.out ? resolve(o.out) : join(at("out", "work", "mix"), `${basename(file).replace(/\.take\.json$/, "").replace(/\.json$/, "")}.mix.wav`));
  const bytes = wavBytes(m.left, m.right);
  writeFileSync(out, bytes);
  const s = m.stats;
  const overRest = typeof s.voiceOverRestDb === "number" ? s.voiceOverRestDb : null;
  const checks = {
    truePeak: s.silent ? null : s.truePeakDb <= cfg.mix.truePeakMaxDb,
    program: s.lufs === null ? null : Math.abs(s.lufs - cfg.mix.programLufs) <= 0.5 || s.heldByPeak,
    voiceOverRest: overRest === null ? null : overRest >= cfg.mix.voiceOverRestMinDb,
  };
  writeJson(`${out}.record.json`, await recordOf(import.meta.url, {
    what: "mix", take: { file: shown(file), sha256: sha256(text), preset: take.preset, seed: take.seed, ticks: take.ticks, tickHz: take.clock.tickHz },
    fromTick: m.fromTick, ticks: m.ticks, seconds: m.seconds, mix: cfg.mix, own: OWN, reverb: !o["no-reverb"], listener: take.tracks?.head || take.slices?.hands?.[0]?.[1]?.head?.p ? "the take's head, facing -z" : "the seat, facing -z", takeFormat: take.format, startTick: take.startTick ?? 0,
    whole: s.skipped === 0, stats: s, checks, list: m.list ?? "none: public/audio/manifest.json is not there or cannot be read", used: m.used, missing: m.missing, played: m.played, skipped: m.skipped, notes: m.notes,
    output: { path: shown(out), bytes: bytes.length, sha256: sha256(bytes), rate: RATE, channels: 2, bits: 16, samples: m.left.length },
    heard: "UNKNOWN: nobody in the build can hear (mix.note)",
  }));
  console.log(`Mix: ${shown(out)}, ${m.seconds.toFixed(3)} s, ${m.left.length} samples at ${RATE} Hz, two channels; sha256 ${sha256(bytes).slice(0, 12)}`);
  console.log(`Events ${s.events}: ${s.played} played, ${s.skipped} skipped for a missing file, ${m.notes.length} left out with a note.`);
  const missing = [...new Set(m.skipped.map((k) => `${k.kind} ${k.id} take ${k.take + 1}${m.missing[`${k.kind}|${k.id}|${k.take}`] ? ` (${m.missing[`${k.kind}|${k.id}|${k.take}`]})` : ""}`))];
  for (const k of missing.slice(0, 12)) console.log(`  skipped, no file yet: ${k}`);
  if (missing.length > 12) console.log(`  and ${missing.length - 12} more (all in the record)`);
  for (const n of m.notes.slice(0, 6)) console.log(`  note, tick ${n.tick}, ${n.id}: ${n.note}`);
  if (s.skipped && !s.silent) console.log("The mix is not whole: the levels below are of the sounds that have a file, brought to the program level without the rest.");
  console.log(s.silent ? "The mix is silence: no sound of this take has a file yet." : `Loudness ${s.lufs === null ? "not measurable (under 0.4 s of sound)" : `${s.lufs} LUFS (mix.programLufs ${cfg.mix.programLufs}${s.heldByPeak ? "; held under it by the peak limit" : ""})`}, true peak ${s.truePeakDb} dB (mix.truePeakMaxDb ${cfg.mix.truePeakMaxDb}), program gain ${s.programGainDb} dB${overRest === null ? "" : `; the voices stand ${overRest} dB over the rest (mix.voiceOverRestMinDb ${cfg.mix.voiceOverRestMinDb}: ${checks.voiceOverRest ? "met" : "NOT met"})`}.`);
  return 0;
};

export { classOf, plainRow };
await main(import.meta.url, "Mix", USAGE, run);
