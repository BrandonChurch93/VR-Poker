// Offline, opt-in. No directory scanning, writes, codec, buyer or runtime imports.
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { isDeepStrictEqual } from "node:util";

const load = createRequire(import.meta.url);
const lines = load("../../../script/lines.json");
const { elevenlabs, mix } = load("../../../config/showcase.json");
const formats = { opus: "ogg", mp3: "mp3" };
const eligible = new Set("07 09 10 11 12 13 14 15 21 28 30 36 37 38 39 40 41 42 43 46"
  .split(" ").map(n => "F1." + n));
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const empty = a => Array.isArray(a) && a.length === 0;
function check(ok, why) {
  if (!ok) throw new Error("Gesture pack refused: " + why);
}

function verifyReview(a, row) {
  const { id, man, role } = a;
  check(Object.keys(a).sort().join(",") === "approved,cut,id,man,model,mp3,opus,original,record,review,role,timing",
    "unexpected review fields");
  const script = lines.filter(s => s.id === id);
  const expected = id === "F1.12" || id === "F1.13" ? "breath-only"
    : id === "F1.28" ? "toothpick" : "wordless";
  check(eligible.has(id) && script.length === 1 && script[0].speaker === man &&
    script[0].kind === "sound" && script[0].spoken === "" && !script[0].sound_id &&
    role === expected, "ineligible script row, speaker or role");
  check(a.approved === true && a.model === "eleven_v4" && a.model === elevenlabs.voiceModel &&
    typeof a.review === "string" && a.review.trim(), "explicit V4 review required");
  check(row.id === id && row.piece === id && row.speaker === man && row.kind === "sound" &&
    sha(JSON.stringify(row)) === a.record, "wrong or unreviewed shipVoice record");
  check(Number.isFinite(row.gainDb) && row.gainDb <= 0 &&
    Number.isFinite(row.seconds) && row.seconds > 0, "gain or duration");
  check(isDeepStrictEqual(Object.keys(row.files).sort(), ["mp3", "opus"]), "expected both sets only");
}

function timingOf(bytes, row, a) {
  const text = new TextDecoder("utf8", { fatal: true }).decode(bytes);
  const s = JSON.parse(text);
  const canonical = JSON.stringify(s, null, 1);
  check(text === canonical || text === canonical + "\n", "ambiguous sidecar");
  const { id, man } = a;
  check(s.id === id && s.piece === id && s.kind === "sound" && s.speaker === man &&
    s.model === a.model && s.voice_id === elevenlabs.voices[man].id &&
    s.made === "one line alone" && typeof s.take === "string" && s.take.startsWith(id + ".take") &&
    /^take[1-9]\d*(?:\.[a-zA-Z0-9_-]+)*$/.test(s.take.slice(id.length + 1)) &&
    s.scene.file === "audio/voice/source/" + s.take + ".wav" &&
    Number.isFinite(s.scene.start) && s.scene.start >= 0 && Number.isFinite(s.scene.end) &&
    Math.abs(s.scene.end - s.scene.start - row.seconds) <= 0.001, "wrong voice, row or source take");
  check(s.words === null && empty(s.wordTimes) && Array.isArray(s.characters) &&
    s.characters.every(c => typeof c.c === "string" && !c.c.trim()) &&
    s.seconds === row.seconds && !s.spoken && !s.sound_id && !s.retimed, "not a wordless cut");
  const t = s.timing;
  const { from, to } = t.sound;
  check(t.cut === a.original.slice(0, 16) && t.passed === true && t.state === "no words" &&
    t.by === "nothing to time" && t.firstWordAfterSound === null && t.tool === null &&
    Object.keys(t).every(k => ["cut", "passed", "state", "by", "firstWordAfterSound",
      "rule", "tool", "sound", "why", "toleranceSeconds"].includes(k)) &&
    isDeepStrictEqual(t.sound, { from, to }) && t.why === "the row has no spoken word" &&
    Number.isFinite(from) && Number.isFinite(to) && from >= 0 && from < to && to <= s.seconds &&
    t.toleranceSeconds === 0.1, "invalid sidecar timing");
  const { passed, state, by, why, toleranceSeconds, firstWordAfterSound } = t;
  const sound = { from, to };
  const words = [];
  check(isDeepStrictEqual(row.timing, { passed, state, by, why, toleranceSeconds, sound,
    firstWordAfterSound, words }), "sidecar and record disagree");
  return { passed, state, by, sound, firstWordAfterSound, words };
}

// Reject switched containers. These are identification checks, not decoders:
// successful read-back and measurements belong to the reviewed stock record.
function container(b, type) {
  if (type === "wav") return b.length > 44 && b.toString("latin1", 0, 4) === "RIFF" &&
    b.toString("latin1", 8, 16) === "WAVEfmt " && b.readUInt16LE(22) === 1 && b.readUInt32LE(24) === 48000;
  if (type === "opus") return b.length > 47 && b.toString("latin1", 0, 4) === "OggS" &&
    b.toString("latin1", 28, 36) === "OpusHead" && b[37] === 1;
  let i = 0;
  if (b.toString("latin1", 0, 3) === "ID3")
    i = 10 + b.subarray(6, 10).reduce((n, v) => n * 128 + v, 0);
  return i + 4 < b.length && b[i] === 255 && (b[i + 1] & 254) === 250 &&
    (b[i + 2] & 12) === 4 && (b[i + 3] & 192) === 192;
}

function freeze(obj) {
  for (const v of Object.values(obj)) if (v && typeof v === "object") freeze(v);
  return Object.freeze(obj);
}

// Caller supplies trusted reviews independently, one shipVoice record per package,
// and a closed Map of exact input names to bytes. Output is a fresh in-memory delta.
export function compileGestures(reviews, packages, destination) {
  check(Array.isArray(reviews) && Array.isArray(packages) && packages.length === reviews.length &&
    reviews.length > 0, "one review per package required");
  check(destination.files instanceof Map && destination.files.size === 0 &&
    destination.items && typeof destination.items === "object" && !Array.isArray(destination.items),
    "require fresh output and current items");
  const approved = new Map(reviews.map(a => [a.id, a]));
  check(approved.size === reviews.length, "duplicate review");
  const used = new Set();
  const items = {}, files = new Map();
  for (const { row, bytes } of packages) {
    const { id, source, gainDb, seconds } = row;
    const a = approved.get(id);
    check(a && !Object.hasOwn(destination.items, id), "unreviewed, duplicate or occupied ID");
    approved.delete(id);
    verifyReview(a, row);
    const original = "audio/voice/cuts/" + id + ".wav";
    check(source === (gainDb ? "audio/voice/cuts/levelled/" + id + ".wav" : original) &&
      bytes instanceof Map && bytes.size === (gainDb ? 6 : 5), "wrong cut level, path or input count");
    function read(path, digest) {
      const b = bytes.get(path);
      check(b instanceof Uint8Array && b.length > 0, "missing bytes");
      const copy = Buffer.from(b);
      check(sha(copy) === digest, "unreviewed bytes");
      return copy;
    }
    check(container(read(original, a.original), "wav") && container(read(source, a.cut), "wav"),
      "invalid WAV");
    check((a.original === a.cut) === (gainDb === 0), "incorrect lossless cut");
    for (const hash of new Set([a.original, a.cut])) {
      check(!used.has(hash), "reused lossless cut");
      used.add(hash);
    }
    const file = "voice/" + id + "." + a.cut;
    let timing;
    for (const [set, ext] of Object.entries(formats)) {
      const f = row.files[set];
      const dir = "public/audio/" + set + "/";
      const path = dir + "voice/" + id;
      check(f.file === path + "." + ext && f.timing === path + ".json", "unexpected ship path");
      const audio = read(f.file, a[set]);
      check(!used.has(a[set]), "reused encode");
      used.add(a[set]);
      check(container(audio, set) && f.bytes === audio.length && f.sha256 === a[set].slice(0, 16) &&
        f.readBack.pass === true &&
        f.channels === 1 && f.rate === 48000 && Number.isFinite(f.seconds) && f.seconds > 0 &&
        Math.abs(f.seconds - seconds) <= 0.03 && Number.isFinite(f.lufs) && f.lufs > -70 && f.lufs < 0 &&
        Number.isFinite(f.peakDb) && f.peakDb >= -45 && f.peakDb <= mix.truePeakMaxDb,
        "invalid encode facts");
      // shipVoice writes the same JSON bytes to both sets. Check each independently.
      const sidecar = read(f.timing, a.timing);
      timing ??= timingOf(sidecar, row, a);
      check(timing.sound.to <= f.seconds, "sound outside encoded duration");
      files.set(dir + file + "." + ext, audio);
      files.set(dir + file + ".json", sidecar);
    }
    // Same first-set projection as gameManifest. No review/register is emitted.
    const f = row.files.opus;
    items[id] = { kind: "line", pieces: [{ file, seconds: f.seconds, loop: null,
      lufs: f.lufs, peakDb: f.peakDb, index: 0, id, take: 1, source }], timing };
  }
  return Object.freeze({ items: freeze(items), get files() {
    return new Map(Array.from(files, ([path, b]) => [path, Buffer.from(b)]));
  } });
}
