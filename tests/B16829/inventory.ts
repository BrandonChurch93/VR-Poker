// Public files are not approval. The expected additions are only the exact
// production acceptances that match the loader's metadata gate.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";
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
  expect(records[0].source).toBe(source + ".wav");
  expect(Object.keys(records[0].files).sort()).toEqual(["mp3", "opus"]);
  const face = "public/faces/" + alias + ".json";
  const baked = json(path(face));
  expect(baked.frames).toBe(Math.round(baked.seconds * baked.hz) + 1);
  expect(baked.made).toMatchObject({ route: "pulses", sound: a.cut.slice(0, 16) });
  expect(baked.timing).toMatchObject({ file: "public/audio/opus/voice/" + alias + ".json",
    sha: digest(path(source + ".json")).slice(0, 16) });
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
    expect(digest(path(f.timing))).toBe(digest(path(source + ".json")));
    const side = json(path(f.timing));
    // shipVoice stores wordTimes at the top of the sidecar, timing.words
    // inside the game manifest. Neither representation may carry speech.
    expect(side).toMatchObject({ id: a.id, speaker: a.man, kind: "sound", model: "eleven_v4",
      wordTimes: [], timing: { cut: a.cut.slice(0, 16), passed: true, state: "no words" } });
    expect(side.timing.words ?? []).toEqual([]);
    expect(manifest.items[a.id].timing!.words).toEqual(side.wordTimes);
    expect(readLaughSound(side)).toBeTruthy();
  }
}
