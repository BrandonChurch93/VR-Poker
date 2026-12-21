// Offline evidence only. Never registers a row, accepts a path or writes a file.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { isDeepStrictEqual as equal } from "node:util";
import { config } from "../../src/core/config";
import { matches, type Acceptance } from "../../src/sound/gesture-approval";
import type { LineTiming, Manifest } from "../../src/sound/manifest";
// @ts-expect-error Stock measurement modules have no declarations.
import { faceFields } from "../../pipeline/sound/lib/noword.mjs";
// @ts-expect-error Stock measurement modules have no declarations.
import { pulsesFields } from "../../pipeline/sound/lib/laugh.mjs";
// @ts-expect-error Stock measurement modules have no declarations.
import { soundOfSamples } from "../../pipeline/sound/lib/retime.mjs";

const rate = 48000;
// One historical decoder control only. Its bytes are never a new gesture,
// even under a relabelled package. Other substitutions depend on trusted pins.
const controlOnly = new Set([
  "a2d556ea2bab5fa9957d32e8892f0c459889120ec5fec0385a856f8c38296134",
  "413427ae819ee66bc9e0234837882597477d38c9a51b542bb1f0e822984b0016",
  "50b773c4b6dc65aff8700d6caa890f58e65931fe02f695124ba3b12db9dbc32d",
]);
const sha = (b: Uint8Array | string) => createHash("sha256").update(b).digest("hex");
function need(ok: unknown, reason: string): asserts ok {
  if (!ok) throw new Error("Wordless intake: " + reason);
}
const formats = { wav: "pcm_s16le", ogg: "opus", mp3: "mp3" };
function decode(bytes: Uint8Array, format: keyof typeof formats) {
  need(bytes.byteLength > 0 && bytes.byteLength <= 4_000_000, "file size");
  const input = ["-v", "error", "-protocol_whitelist", "pipe", "-f", format, "-i", "pipe:0"];
  function run(cmd: string, args: string[]) {
    const r = spawnSync(cmd, args, { input: bytes, maxBuffer: 4_000_000, timeout: 8000,
      env: { PATH: process.env.PATH, LC_ALL: "C" } });
    need(!r.error && r.status === 0 && !r.stderr.length, format + ": decoder or probe failed");
    return r.stdout;
  }
  const { streams } = JSON.parse(run("ffprobe", [...input, "-show_entries",
    "stream=codec_name,sample_rate,channels", "-of", "json"]).toString());
  need(streams.length === 1 && streams[0].codec_name === formats[format] &&
    streams[0].channels === 1 && Number(streams[0].sample_rate) === rate, format + ": unsupported stream");
  const data = run("ffmpeg", ["-xerror", ...input, "-map", "0:a:0", "-f", "f32le", "pipe:1"]);
  need(data.length >= 4 && data.length % 4 === 0, "empty decode");
  const samples = Float32Array.from({ length: data.length / 4 }, (_, i) => data.readFloatLE(4 * i));
  let peak = 0;
  for (const x of samples) peak = Math.max(peak, Math.abs(x));
  need(Number.isFinite(peak) && peak >= 10 ** (-45 / 20), format + ": silent or below review floor");
  return samples;
}

// Positive lag means codec priming. Compare full energy (including unpaired
// samples), not just the loud part; padding cannot hide a second event.
export function compareCodec(source: Float32Array, decoded: Float32Array) {
  const pad = decoded.length - source.length, limit = Math.round(rate * .03);
  need(Math.abs(pad) <= limit, "duration mismatch");
  const energy = (a: Float32Array) => a.reduce((s, x) => s + x * x, 0);
  const a = energy(source), b = energy(decoded);
  need(a > 0 && b > 0, "silent material");
  function dot(lag: number, step: number) {
    let d = 0;
    for (let i = 0; i < source.length; i += step) d += source[i] * (decoded[i + lag] ?? 0);
    return d;
  }
  const stride = Math.max(1, Math.floor(source.length / 4096));
  let lag = 0, best = dot(0, stride);
  for (let i = -limit; i <= limit; i++) {
    const v = dot(i, stride);
    if (v > best) { lag = i; best = v; }
  }
  const correlation = dot(lag, 1) / Math.sqrt(a * b), deltaDb = 10 * Math.log10(b / a);
  need(correlation >= .95 && Math.abs(deltaDb) <= 1, "inconclusive codec correspondence");
  return { samples: decoded.length, lag, pad, correlation, deltaDb };
}

type Media = { original: Uint8Array; cut: Uint8Array; opus: Uint8Array; mp3: Uint8Array; timing: Uint8Array };
// Also usable for a known shipped control. This returns no eligibility signal.
export function measureMedia(m: Media, gainDb: number) {
  const original = decode(m.original, "wav");
  need(Number.isFinite(gainDb) && gainDb <= 0, "unsupported gain");
  const cut = gainDb ? decode(m.cut, "wav") : original;
  const gain = 10 ** (gainDb / 20);
  need(gainDb ? original.length === cut.length && original.every((x, i) =>
    Math.abs(cut[i] - gain * x) <= 2 / 32768) : sha(m.original) === sha(m.cut), "not declared attenuation");
  const s = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(m.timing));
  const { from, to, seconds } = soundOfSamples(original, rate);
  need(s.seconds === seconds && from < to && to <= seconds &&
    equal(s.timing.sound, { from, to }) && s.timing.cut === sha(m.original).slice(0, 16), "cut timing");
  const fields = { ...faceFields(original, rate), ...pulsesFields(original, rate) };
  need(fields.bursts.length && fields.pulses.length && Object.entries(fields).every(([k, v]) =>
    equal(s[k], v)), "face fields disagree with pre-level cut");
  return { seconds, from, to, bursts: fields.bursts.length, pulses: fields.pulses.length,
    levels: fields.level30.length, opus: compareCodec(cut, decode(m.opus, "ogg")),
    mp3: compareCodec(cut, decode(m.mp3, "mp3")) };
}

// Digest subset of a B16410 independent record, not a grant of approval.
export type Pins = Acceptance & Record<keyof Media | "model" | "record", string>;
type Facts = { file: string; timing: string; seconds: number; rate: number; channels: number;
  bytes: number; sha256: string; lufs: number; peakDb: number; readBack: { pass: boolean } };
type Row = { id: string; piece: string; speaker: string; kind: string; source: string; gainDb: number;
  seconds: number; timing: LineTiming; files: Record<"opus" | "mp3", Facts> };
export function inspectWordless(pin: Pins, incoming: { row: Row; bytes: ReadonlyMap<string, Uint8Array> },
  proposal: Manifest) {
  const { row, bytes } = incoming, { id, man } = pin;
  need(matches(proposal, pin), "ineligible row, owner, role, timing or immutable stem");
  need(![pin.original, pin.cut, pin.opus, pin.mp3].some(d => controlOnly.has(d)), "control only");
  need(pin.model === "eleven_v4" && pin.model === config.elevenlabs.voiceModel &&
    row.id === id && row.speaker === man && row.kind === "sound" && row.piece === id &&
    sha(JSON.stringify(row)) === pin.record, "independent record");
  function read(path: string, key: keyof Media) {
    const data = bytes.get(path);
    need(data instanceof Uint8Array && data.length && sha(data) === pin[key], "missing or changed " + key);
    return Buffer.from(data);
  }
  const original = "audio/voice/cuts/" + id + ".wav";
  need(row.source === (row.gainDb ? "audio/voice/cuts/levelled/" + id + ".wav" : original) &&
    bytes.size === (row.gainDb ? 6 : 5) && equal(Object.keys(row.files).sort(), ["mp3", "opus"]), "source or sets");
  const piece = proposal.items[id].pieces[0], opus = row.files.opus;
  need((!("source" in piece) || piece.source === row.source) && (!("id" in piece) || piece.id === id) &&
    piece.seconds === opus.seconds && piece.lufs === opus.lufs && piece.peakDb === opus.peakDb, "proposal facts");
  function encoded(set: "opus" | "mp3") {
    const f = row.files[set], base = "public/audio/" + set + "/voice/" + id;
    need(f.file === base + (set === "opus" ? ".ogg" : ".mp3") && f.timing === base + ".json", "set path");
    const audio = read(f.file, set);
    need(f.bytes === audio.length && f.sha256 === pin[set].slice(0, 16) && f.readBack.pass === true &&
      f.channels === 1 && f.rate === rate && Number.isFinite(f.lufs) && f.lufs > -70 && f.lufs < 0 &&
      Number.isFinite(f.peakDb) && f.peakDb >= -45 && f.peakDb <= config.mix.truePeakMaxDb && Number.isFinite(f.seconds) &&
      Math.abs(f.seconds - row.seconds) <= .03 && f.seconds >= row.timing.sound!.to, "set facts");
    return { audio, timing: read(f.timing, "timing") };
  }
  const a = encoded("opus"), b = encoded("mp3");
  const s = JSON.parse(a.timing.toString());
  need(a.timing.equals(b.timing) && a.timing.equals(Buffer.from(JSON.stringify(s, null, 1) + "\n")), "sidecars");
  need(s.id === id && s.piece === id && s.speaker === man && s.kind === "sound" && s.model === pin.model &&
    s.voice_id === config.elevenlabs.voices[man].id && s.made === "one line alone" &&
    s.take.startsWith(id + ".take") && /^take[1-9]\d*(?:\.[\w-]+)*$/.test(s.take.slice(id.length + 1)) &&
    s.scene.file === "audio/voice/source/" + s.take + ".wav" && Number.isFinite(s.scene.start) &&
    s.scene.start >= 0 && Number.isFinite(s.scene.end) && Math.abs(s.scene.end - s.scene.start - row.seconds) <= .001 &&
    s.seconds === row.seconds && s.words === null && equal(s.wordTimes, []) && Array.isArray(s.characters) &&
    s.characters.every((c: { c: string }) => typeof c.c === "string" && !c.c.trim()) &&
    !s.spoken && !s.sound_id && !s.retimed, "provenance or speech");
  const timing = { passed: true, state: "no words", by: "nothing to time", sound: s.timing.sound,
    firstWordAfterSound: null };
  const stock = { ...timing, why: "the row has no spoken word", toleranceSeconds: .1 };
  need(equal(proposal.items[id].timing, { ...timing, words: [] }) && equal(row.timing, { ...stock, words: [] }) &&
    equal(s.timing, { ...stock, tool: null, cut: pin.original.slice(0, 16),
      rule: "kit/addenda/009, section 4 (M23)" }), "wordless timing");
  const measured = measureMedia({ original: read(original, "original"), cut: read(row.source, "cut"),
    opus: a.audio, mp3: b.audio, timing: a.timing }, row.gainDb);
  for (const set of ["opus", "mp3"] as const)
    need(Math.abs(measured[set].samples / rate - row.files[set].seconds) <= .03, "decoded duration");
  return { id, originalSha256: pin.original, sourceSha256: pin.cut, opusSha256: pin.opus, mp3Sha256: pin.mp3, measured };
}
