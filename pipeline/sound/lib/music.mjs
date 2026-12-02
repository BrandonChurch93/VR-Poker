// The music that ships (kit/12-SOUND.md, section 7): the four finished recordings of the radio (config
// `music.radio`) and Donnie's tape (`music.tape`). No music is made and no call is made: each file of
// `music.sourceDir` is checked against its hash in the config, brought to `music.matchLufs` before anything else,
// and encoded into both sets as the effects are (audio/FORMAT.json, `game`). The game treats it after that (one
// speaker, narrow band): nothing of that is done here.
//
// The lead's words (Dec 2, 2026, 4:53 AM MT): manifest items of kind "music" with id, seconds, lufs, peakDb and
// the credit line by `music.creditPattern`; no file over `budgets.site.largestFileMb`; not part of the first load
// (the game's loader keeps music apart from its first load by the item's kind).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { decode, loudness, sha } from "./files.mjs";
import { mixLevel, bandOf, levelAfterBand } from "./ship.mjs";
import { levelLufs } from "../../../tools/lib/mixer.mjs";

/** The lead, Dec 2, 2026, 5:07 AM MT: a music item keeps ffmpeg's number while `levelLufs` on the same shipped file agrees within this. */
export const MIX_AGREE_LU = 0.5;

const r1 = (x) => Math.round(x * 10) / 10;
const r3 = (x) => Math.round(x * 1000) / 1000;

/** The pieces of music in the config, the radio's in their order and then the tape. Pure. */
export const musicPieces = (config) => [...(config.music?.radio ?? []).map((p) => ({ ...p, use: "radio" })), ...(config.music?.tape ? [{ ...config.music.tape, use: "tape" }] : [])];

/** A piece's credit line, by `music.creditPattern`. Pure. */
export const creditLine = (config, title) => String(config.music.creditPattern).replace("<Title>", title);

/**
 * The gain that brings a measured loudness to `music.matchLufs`, in decibels to a hundredth. Pure.
 * A piece that would then go over the true peak limit is named by `overPeak`: it is not turned down here, because
 * that would leave it under the loudness the kit asks for.
 */
export const matchGain = ({ lufs, truePeak, matchLufs, truePeakMaxDb }) => {
  const gainDb = Math.round((matchLufs - lufs) * 100) / 100;
  return { gainDb, peakAfter: r1(truePeak + gainDb), overPeak: truePeak + gainDb > truePeakMaxDb + 1e-9 };
};

/**
 * Ships one piece of music into both sets. Throws, and writes nothing, when the source is missing or its hash is
 * not the config's. Returns the entry the manifest's record keeps.
 * ctx: { root, shipDir, sets, config }
 */
export const shipMusic = (piece, ctx) => {
  const { config } = ctx;
  const src = path.join(ctx.root, config.music.sourceDir, piece.file);
  if (!fs.existsSync(src)) throw new Error(`${piece.id}: the file ${path.relative(ctx.root, src)} is missing. Nothing of it was shipped.`);
  const hash = sha(src);
  if (hash !== piece.sha256) throw new Error(`${piece.id}: the hash of ${path.relative(ctx.root, src)} is ${hash}, and the config says ${piece.sha256}. Nothing of it was shipped.`);
  const source = loudness(src);
  if (!Number.isFinite(source.lufs) || !Number.isFinite(source.truePeak)) throw new Error(`${piece.id}: the loudness of ${path.relative(ctx.root, src)} could not be measured. Nothing of it was shipped.`);
  const g = matchGain({ lufs: source.lufs, truePeak: source.truePeak, matchLufs: config.music.matchLufs, truePeakMaxDb: config.mix.truePeakMaxDb });
  const maxBytes = config.budgets.site.largestFileMb * 1e6;
  const files = {};
  for (const set of ctx.sets) {
    const out = path.join(ctx.shipDir, set.name, "music", `${piece.id}.${set.ext}`);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", src, "-vn", "-af", `volume=${g.gainDb}dB`, ...set.codec, "-b:a", `${set.sfx.kbps}k`, "-ac", String(set.sfx.channels), "-ar", String(set.rate), "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", out], { encoding: "utf8" });
    if (r.status !== 0) throw new Error(`${piece.id}: ffmpeg failed: ${String(r.stderr).slice(0, 300)}`);
    // Read back from disk: it decodes, and its length, loudness and true peak are measured on the file that ships.
    const d = decode(out);
    const l = loudness(out);
    const bytes = fs.statSync(out).size;
    // M31 and Decision B64: the list's `lufs` of a music piece is `levelLufs` of the mix on the SHIPPED file as the
    // mix decodes it (ONE channel, the mean of the two), with its measure, like a bed's. The match to
    // music.matchLufs is made and checked by ffmpeg's ebur128 on BOTH channels; that number is kept in the record as
    // `twoChannelLufs`, and `levelLufs` on both channels must agree with it within MIX_AGREE_LU.
    const both = levelLufs(d.chans, d.rate);
    const mix = mixLevel(out);
    // M39: the loudness of the whole piece after its own band (the radio's for a song, the tape's for the tape),
    // by the same measure, on the same shipped file. Stored in the list as `lufsAfterBand`.
    const band = bandOf({ id: piece.id, kind: "music" });
    const after = band ? levelAfterBand(out, band) : {};
    const lines = [
      { pass: true, name: "the file decodes", detail: `${d.channels} channel(s) at ${d.rate} Hz` },
      { pass: Math.abs(d.seconds - piece.seconds) <= 1, name: "its length is the config's", detail: `${r3(d.seconds)} s against ${piece.seconds} s in the config` },
      { pass: Math.abs(l.lufs - config.music.matchLufs) <= 0.5, name: "its loudness is music.matchLufs", detail: `${r1(l.lufs)} LUFS against ${config.music.matchLufs}, within 0.5` },
      { pass: l.truePeak <= config.mix.truePeakMaxDb + 1e-9, name: "its true peak is at or under mix.truePeakMaxDb", detail: `${r1(l.truePeak)} dB against ${config.mix.truePeakMaxDb}` },
      { pass: Math.abs(both.lufs - l.lufs) <= MIX_AGREE_LU, name: "levelLufs of the mix agrees on the same file, both channels", detail: `${both.lufs.toFixed(2)} LUFS (${both.measure}) against ${l.lufs.toFixed(2)} by ffmpeg's ebur128, within ${MIX_AGREE_LU}; as the mix loads it, one channel: ${mix.lufs} LUFS` },
      { pass: bytes <= maxBytes, name: "it is not over budgets.site.largestFileMb", detail: `${(bytes / 1e6).toFixed(3)} MB against ${config.budgets.site.largestFileMb} MB` },
    ];
    files[set.name] = { file: path.relative(ctx.root, out), bytes, sha256: sha(out).slice(0, 16), seconds: r3(d.seconds), channels: d.channels, rate: d.rate, lufs: mix.lufs, measure: mix.measure, ...after, twoChannelLufs: r1(l.lufs), twoChannelLevelLufs: Math.round(both.lufs * 100) / 100, peakDb: r1(l.truePeak), readBack: { pass: lines.every((x) => x.pass), lines: lines.map((x) => `${x.pass ? "PASS" : "FAIL"}: ${x.name}: ${x.detail}`) } };
  }
  return {
    id: piece.id, use: piece.use, title: piece.title, credit: creditLine(config, piece.title),
    source: path.relative(ctx.root, src), sourceSha256: hash,
    sourceLufs: r1(source.lufs), sourceTruePeakDb: r1(source.truePeak), configLufs: piece.measuredLufs, matchLufs: config.music.matchLufs, gainDb: g.gainDb,
    files,
  };
};
