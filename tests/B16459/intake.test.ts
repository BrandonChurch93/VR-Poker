import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { allowedGestures } from "../../src/sound/gesture-approval";
import type { Manifest } from "../../src/sound/manifest";
import { compareCodec, inspectWordless, measureMedia, type Pins } from "../../tools/sound/wordless-intake";

const read = (path: string) => readFileSync(path);
const wav = read("audio/voice/cuts/F1.01.wav");
const control = { original: wav, cut: wav, opus: read("public/audio/opus/voice/F1.01.ogg"),
  mp3: read("public/audio/mp3/voice/F1.01.mp3"), timing: read("public/audio/opus/voice/F1.01.json") };
const sha = (data: Uint8Array | string) => createHash("sha256").update(data).digest("hex");

it("measures only the existing F1.01 control against the stock face fields, no eligibility", () => {
  expect(sha(wav)).toBe("a2d556ea2bab5fa9957d32e8892f0c459889120ec5fec0385a856f8c38296134");
  expect(control.timing.equals(read("public/audio/mp3/voice/F1.01.json"))).toBe(true);
  expect(control.timing.equals(read("audio/voice/cuts/F1.01.json"))).toBe(true);
  const report = measureMedia(control, 0);
  console.log("F1.01 control only", JSON.stringify(report));
  expect(report).toMatchObject({ seconds: 1.22, from: .03, to: 1.1, pulses: 3, bursts: 1, levels: 37 });
});

it("rejects pulse, envelope, sound bound, codec and lossless inconsistencies", () => {
  for (const key of ["pulses", "level30", "bursts", "pulsesBy", "faceFieldsBy", "timing"]) {
    const s = JSON.parse(control.timing.toString());
    if (key === "timing") s.timing.sound.to -= .02;
    else delete s[key];
    expect(() => measureMedia({ ...control, timing: Buffer.from(JSON.stringify(s)) }, 0)).toThrow(/face fields|cut timing/);
  }
  expect(() => measureMedia({ ...control, opus: control.mp3 }, 0)).toThrow(/ogg/);
  expect(() => measureMedia(control, -3)).toThrow(/attenuation/);
});

it("tolerates small codec head and tail padding, not silence, different content or excessive delay", () => {
  // Numeric arrays only; no encoding or sample files created.
  const x = Float32Array.of(1, 0, -.5, 0, .5);
  expect(compareCodec(x, Float32Array.of(0, ...x, 0))).toMatchObject({ lag: 1, pad: 2 });
  expect(() => compareCodec(x, new Float32Array(5))).toThrow(/silent/);
  expect(() => compareCodec(x, Float32Array.of(1, 1, 1, 1, 1))).toThrow(/correspondence/);
  expect(() => compareCodec(x, new Float32Array(2000))).toThrow(/duration/);
});

// Isolated malformed proposals: no shipping tree, no register, no successful
// optional take. The control never plays the part of an eligible recording.
function fixture(id = "F1.07") {
  const pin: Pins = { id, man: "Sal", role: "wordless", model: "eleven_v4", cut: "a".repeat(64),
    original: "", timing: "", opus: "", mp3: "", record: "" };
  const proposal: Manifest = { version: 1, sets: {}, items: { [id]: { kind: "line",
    pieces: [{ file: "voice/" + id + "." + pin.cut, seconds: 1, loop: null, lufs: -22, peakDb: -2 }],
    timing: { passed: true, state: "no words", by: "nothing to time", firstWordAfterSound: null,
      words: [], sound: { from: .1, to: .9 } } } } };
  const row = { id, piece: id, speaker: "Sal", kind: "sound", source: "audio/voice/cuts/" + id + ".wav",
    seconds: 1, gainDb: 0, timing: proposal.items[id].timing!, files: {} } as Parameters<typeof inspectWordless>[1]["row"];
  const bytes = new Map<string, Uint8Array>();
  return { pin, row, proposal, bytes, run: () => inspectWordless(pin, { row, bytes }, proposal) };
}

it.each(["F1.01", "F1.17", "F1.44", "F1.12", "F1.13", "F1.28", "E2.02"])(
  "%s cannot enter as a generic Sal wordless take", id => {
    const f = fixture(id);
    if (id === "F1.17" || id === "F1.28") f.pin.man = "Vince";
    if (id === "F1.44") f.pin.man = "Donnie";
    if (id === "F1.01") {
      f.pin.cut = sha(wav);
      f.proposal.items[id].pieces[0].file = "voice/" + id + "." + f.pin.cut;
    }
    expect(f.run).toThrow(/ineligible/);
  });

it("requires independent pins, V4, exact stem and a complete package", () => {
  const f = fixture();
  expect(allowedGestures(f.proposal)).toEqual([]);
  expect(f.run).toThrow(/independent record/);
  f.pin.record = sha(JSON.stringify(f.row));
  expect(f.run).toThrow(/source or sets/);
  f.pin.model = "other";
  expect(f.run).toThrow(/independent record/);
  f.proposal.items[f.pin.id].pieces[0].file = "voice/F1.01." + f.pin.cut;
  expect(f.run).toThrow(/ineligible/);
});

it("rejects the real control's cut or either encoding even relabelled to an eligible ID", () => {
  for (const key of ["original", "opus", "mp3"] as const) {
    const f = fixture();
    f.pin[key] = sha(control[key]);
    expect(f.run).toThrow(/control only/);
  }
});

// Simulate an incoming metadata envelope over deliberately non-media marker
// bytes. Even the intact envelope must fail at decode. No real row is minted.
function envelope() {
  const f = fixture(), { pin, row, proposal, bytes } = f;
  const { id } = pin;
  const mark = Buffer.from("NOT A WAV");
  pin.original = pin.cut = sha(mark);
  bytes.set(row.source, mark);
  const item = proposal.items[id];
  item.pieces[0].file = "voice/" + id + "." + pin.cut;
  const stock = { passed: true, state: "no words", by: "nothing to time", sound: { from: .1, to: .9 },
    firstWordAfterSound: null, why: "the row has no spoken word", toleranceSeconds: .1 };
  row.timing = { ...stock, words: [] };
  const side = { id, piece: id, speaker: pin.man, kind: "sound", model: pin.model,
    voice_id: config.elevenlabs.voices.Sal.id, made: "one line alone", take: id + ".take1",
    scene: { file: "audio/voice/source/" + id + ".take1.wav", start: 0, end: 1 }, seconds: 1,
    words: null, wordTimes: [], characters: [], timing: { ...stock, tool: null, cut: pin.cut.slice(0, 16),
      rule: "kit/addenda/009, section 4 (M23)" } };
  for (const set of ["opus", "mp3"] as const) {
    const base = "public/audio/" + set + "/voice/" + id;
    const file = base + (set === "opus" ? ".ogg" : ".mp3");
    const token = Buffer.from("NOT " + set);
    pin[set] = sha(token);
    bytes.set(file, token);
    row.files[set] = { file, timing: base + ".json", seconds: 1, rate: 48000, channels: 1, bytes: token.length,
      sha256: pin[set].slice(0, 16), lufs: -22, peakDb: -2, readBack: { pass: true } };
  }
  pin.record = sha(JSON.stringify(row));
  function put() {
    const data = Buffer.from(JSON.stringify(side, null, 1) + "\n");
    for (const facts of Object.values(row.files)) bytes.set(facts.timing, data);
    pin.timing = sha(data);
  }
  put();
  return { ...f, side, put };
}

it("a plausible envelope never stands in for a successful independent decode", () => {
  expect(envelope().run).toThrow(/wav: decoder or probe failed/);
});

it("refuses changed bytes against independently pinned digests, including the second timing copy", () => {
  const f = envelope();
  for (const [path, original] of f.bytes) {
    f.bytes.set(path, Buffer.from("changed"));
    expect(f.run).toThrow(/missing or changed/);
    f.bytes.set(path, original);
  }
});

it("even internally consistent repinning cannot legitimize contradictory speech or provenance fields", () => {
  for (const change of [{ words: "spoken" }, { characters: [{ c: "b" }] }, { wordTimes: [{ w: "word" }] },
    { speaker: "Vince" }, { id: "F1.01" }, { model: "other" }, { voice_id: undefined }, { take: "F1.01.take1" },
    { characters: undefined }, { seconds: 1.5 }, { spoken: "speech" }]) {
    const f = envelope();
    Object.assign(f.side, change);
    f.put();
    expect(f.run).toThrow(/provenance or speech/);
  }
  const f = envelope();
  f.side.timing.sound = { from: .5, to: .9 };
  f.put();
  expect(f.run).toThrow(/wordless timing/);
});
