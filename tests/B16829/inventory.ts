// Public files are not approval. The expected additions are only the exact
// production acceptances that match the loader's metadata gate.
import { createHash } from "node:crypto";
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { expect } from "vitest";
import { config } from "../../src/core/config";
// @ts-expect-error offline PCM checker
import { gestureBakeIdentity, gesturePcm } from "../../tools/lib/gesture-pcm.mjs";
// @ts-expect-error offline timing tool
import { timeCuts } from "../../pipeline/sound/timing.mjs";
// @ts-expect-error offline pulse measurement
import { writeFaceFields } from "../../pipeline/sound/facefields.mjs";
import { readManifest } from "../../src/sound/manifest";
import { allowedGestures, matches, type Acceptance } from "../../src/sound/gesture-approval";
import { readPerformance } from "../../src/faces/performance";
import { readLaughSound } from "../../src/faces/laugh-sound";

const eligible = new Set("43 36 37 38 41 42 07 09 11 12 14 10 46".split(" ").map(n => "F1." + n));
const json = (file: string) => JSON.parse(readFileSync(file, "utf8"));
const digest = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
export const shipped = readManifest(json("public/audio/manifest.json")).manifest;
export const approvals = allowedGestures(shipped);
export const stems = new Map(approvals.map(a => [a.id, a.id + "." + a.cut]));
export const voiceStem = (id: string) => stems.get(id) ?? id;

// A batch starts from a kept, untimed sidecar. An isolated stage can
// already contain the enriched copy. Require exact regeneration either way.
function gestureTiming(stem: string, id: string) {
  const dir = mkdtempSync(join(tmpdir(), "verify-pulse-"));
  try {
    for (const ext of [".wav", ".json"]) copyFileSync(stem + ext, join(dir, id + ext));
    const side = json(stem + ".json");
    expect(side.id).toBe(id);
    expect(side.kind).toBe("sound");
    const [row] = timeCuts({ cutsDir: dir, ids: [id], write: true, run: false, data: { files: {} } });
    const fields = writeFaceFields(id, { dir, ship: join(dir, "none") });
    expect(fields.wordless && fields.numbers && fields.bursts).toBeTruthy();
    const file = join(dir, id + ".json");
    if (side.timing != null) expect(digest(stem + ".json")).toBe(digest(file));
    expect(row.cut.timing.cut).toBe(digest(stem + ".wav").slice(0,16));
    return digest(file);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

// Exercise the same byte checks on real approvals and the isolated CLI fixture.
export function verifyGesture(root: string, a: Acceptance) {
  const path = (f: string) => join(root, f);
  const raw = json(path("public/audio/manifest.json"));
  const { manifest, problems } = readManifest(raw);
  const alias = a.id + "." + a.cut;
  expect(problems).toEqual([]);
  expect(eligible.has(a.id), a.id).toBe(true);
  expect(matches(manifest, a), a.id).toBe(true);
  const source = "audio/voice/cuts/" + a.id;
  expect(digest(path(source + ".wav"))).toBe(a.cut);
  const records = raw.record.voice.filter((r: {id: string}) => r.id === a.id);
  expect(records).toHaveLength(1);
  const pcm = gesturePcm(a, raw.items[a.id].pieces[0], records[0], resolve(root), config.mix.truePeakMaxDb);
  const timingSha = gestureTiming(path(source), a.id);
  expect(Object.keys(records[0].files).sort()).toEqual(["mp3", "opus"]);
  const face = "public/faces/" + alias + ".json";
  const baked = json(path(face));
  expect(baked.frames).toBe(Math.round(baked.seconds * baked.hz) + 1);
  expect(baked.made).toMatchObject({ route: "pulses", sound: pcm.soundSha.slice(0, 16) });
  expect(baked.made.pcmSha256).toBe(gestureBakeIdentity(a, pcm.soundSha, records[0].gainDb, timingSha));
  expect(baked.timing).toMatchObject({ file: "public/audio/opus/voice/" + alias + ".json",
    sha: timingSha.slice(0, 16) });
  const perf = readPerformance(baked);
  expect(perf).toMatchObject({ id: alias, man: a.man, kind: "sound", silent: false,
    timing: { from: "pulses" }, words: [], seconds: manifest.items[a.id].pieces[0].seconds });
  expect(json(path("public/faces/index.json")).rows[alias]).toEqual({
    man: a.man, silent: false, seconds: perf!.seconds, checked: perf!.timing.checked,
    bytes: readFileSync(path(face)).length });
  for (const [dir, ext] of [["opus", "ogg"], ["mp3", "mp3"]]) {
    const file = "public/audio/" + dir + "/voice/" + alias;
    const f = records[0].files[dir];
    expect(f).toMatchObject({ file: file + "." + ext, timing: file + ".json", readBack: { pass: true } });
    expect(digest(path(f.file)).slice(0, 16)).toEqual(f.sha256);
    expect(readFileSync(path(f.file)).length).toBe(f.bytes);
    expect(digest(path(f.timing))).toBe(timingSha);
    const side = json(path(f.timing));
    // shipVoice stores wordTimes at the top of the sidecar, timing.words
    // inside the game manifest. Neither representation may carry speech.
    expect(side).toMatchObject({ id: a.id, speaker: a.man, kind: "sound", model: "eleven_v4",
      wordTimes: [], timing: { cut: a.cut.slice(0, 16), passed: true, state: "no words" } });
    expect(side.timing.words ?? []).toEqual([]);
    expect(manifest.items[a.id].timing!.words).toEqual(side.wordTimes);
    expect(manifest.items[a.id].timing!.sound).toEqual(side.timing.sound);
    expect(records[0].timing.sound).toEqual(side.timing.sound);
    expect(readLaughSound(side)).toBeTruthy();
  }
  return pcm;
}
