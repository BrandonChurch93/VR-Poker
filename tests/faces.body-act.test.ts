// The six accents that borrow a physical action's clock. A file is allowed
// to change the upper face only. Removing that file alone, replacing all its
// channels with zero or removing the whole library must give the same face.
import { readFileSync } from "node:fs";
import { beforeEach, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { ALL_ACTS, PUFF_ACTION, forgetActFiles, giveActFile } from "../src/faces/acts";
import { bodyActAt } from "../src/faces/body-act";
import { faceAt } from "../src/faces/face";
import { liveOf } from "../src/faces/live";
import { isEyeLook, isMouthShape } from "../src/faces/names";
import { readPerformance } from "../src/faces/performance";
import type { FaceWorld } from "../src/faces/types";
import type { ManName } from "../src/game/events";
import { TELL_WORD as puff } from "../src/scenes/sal/built/played";
import { TELL_WORD as toothpick } from "../src/scenes/vince/built/played";

const files = ALL_ACTS.map(({ id }) => readPerformance(
  JSON.parse(readFileSync(`public/faces/${id}.json`, "utf8")), msg => { throw Error(msg); })!);
const load = (except?: string) => {
  forgetActFiles();
  for (const f of files) if (f.id !== except) giveActFile(f);
};
beforeEach(() => load());
const k = config.clock.tickHz / config.clock.puppetStepHz, start = 200;
const ease = Math.round(liveOf(config).lineEaseSeconds * config.clock.tickHz);
function action(man: ManName, what: string, span: number, variant = 0) {
  const w = emptyWorld(config, 2);
  Object.assign(w.men[man], { action: what, actionSince: start, actionUntil: start + span, variant });
  if (what === PUFF_ACTION) w.men.Sal.tellSince[puff] = start;
  return w;
}
const examples = [
  ["F1.13", "Sal", PUFF_ACTION, 180, 4 * k, "eyeSquintRight"],
  ["F1.14", "Sal", "sip", 220, 30 * k + 12, "eyeSquintLeft"],
  ["F1.15", "Sal", "shuffle", 200, 12, "browOuterUpLeft"],
  ["F1.28", "Vince", "idle", 8, 8 * k + 16, "noseSneerRight"],
  ["F1.30", "Vince", "sip", 51 * k, 28 * k + 16, "eyeSquintRight"],
  ["F1.44", "Donnie", "drum the rail", 72, 9, "browOuterUpLeft"],
] as const;
for (const [id, man, what, span, peak, key] of examples) {
  const w = action(man, what, span);
  const at = (age: number, input: FaceWorld = w) => bodyActAt(input, man, start + age, config);
  const read = (age: number, world: FaceWorld = w, stepped = false) =>
    faceAt({ world, man, tick: start + age, config, stepped });

  it(id + " depends on its own file, preserves speech and aim, and is seekable", () => {
    const snapshot = JSON.stringify(w);
    const loaded = read(peak);
    const a = at(peak)!;
    expect(a?.id).toBe(id);
    expect(loaded.act).toEqual({ id, frame: a.frame });
    expect(at(-1)).toBeNull();
    expect(at(Math.max(span, 120))).toBeNull();
    expect(read(peak, JSON.parse(snapshot))).toEqual(loaded);
    expect(read(peak - peak % k + k - 1, w, true).act).toEqual(read(peak - peak % k, w, true).act);
    load(id);
    const off = read(peak);
    expect(at(peak)).toBeNull();
    expect(loaded.shapes[key] - off.shapes[key]).toBeGreaterThan(.08);
    expect({ ...loaded, act: undefined, shapes: {} }).toEqual({ ...off, act: undefined, shapes: {} });
    for (const name in loaded.shapes) if (loaded.shapes[name] !== off.shapes[name]) {
      expect(isMouthShape(name, man, config) || isEyeLook(name), name).toBe(false);
      expect(name in a.values || name.startsWith("eyeBlink"), name).toBe(true);
    }
    const file = files.find(f => f.id === id)!;
    giveActFile({ ...file, curves: Object.fromEntries(Object.keys(file.curves).map(n => [n, 0])) });
    expect(read(peak)).toEqual(off);
    forgetActFiles();
    expect(read(peak)).toEqual(off);
    giveActFile({ ...file, man: man === "Sal" ? "Vince" : "Sal" });
    expect(read(peak)).toEqual(off);
    giveActFile(file);
    expect(read(peak)).toEqual(loaded);
    expect(JSON.stringify(w)).toBe(snapshot);
  });

  it(id + " yields to a line, never restarts on a second line, and requires the right action", () => {
    const rows = [peak, peak + 7].map(t => ({
      tick: start + t, source: man + ".mouth", action: "play", kind: "line",
    } as const));
    const speaking = { ...w, sound: { events: rows } };
    expect(at(peak - 1, speaking)).toEqual(at(peak - 1));
    for (let t = peak + ease; t < Math.max(span, 120); t++) expect(at(t, speaking)).toBeNull();
    expect(at(peak, action(man, "fold", span))).toBeNull();
    if (what !== "idle") {
      const ended = structuredClone(w);
      ended.men[man].actionUntil = start + peak;
      expect(at(peak, ended)).toBeNull();
    }
  });
}

it("only an already showing quick-puff tell gets the three accents of the drawn cigar", () => {
  const w = action("Sal", PUFF_ACTION, 180);
  const at = (step: number) => bodyActAt(w, "Sal", start + step * k, config)?.values.eyeSquintRight ?? 0;
  for (const step of [4, 11, 18]) {
    expect(at(step)).toBeGreaterThan(.29);
    expect(at(step - 1)).toBeLessThan(at(step));
    expect(at(step + 1)).toBeLessThan(at(step));
  }
  expect(at(24)).toBe(0);
  w.men.Sal.tellSince[puff] = start + 1;
  expect(at(4)).toBe(0);
  w.men.Sal.tellSince = {};
  expect(at(4)).toBe(0);
});

it("the real lowering step of each glass variant is the first frame, not the pickup", () => {
  for (const man of ["Sal", "Vince"] as const) for (let variant = 0; variant < 3; variant++) {
    const w = action(man, "sip", 64 * k, variant);
    const offset = (man === "Sal" ? [30, 38, 28][variant]! : 28) * k;
    const at = (t: number) => bodyActAt(w, man, start + t, config);
    for (let t = 0; t <= offset; t++) expect(at(t), man + " " + variant + " " + t).toBeNull();
    expect(at(offset + 16)?.id).toBe(man === "Sal" ? "F1.14" : "F1.30");
    expect(at(offset + 72)).toBeNull();
  }
});

it("Vince gets one idle accent after settling, never while the toothpick is stopped", () => {
  const w = action("Vince", "idle", 8);
  const at = (t: number) => bodyActAt(w, "Vince", start + t, config);
  expect(at(8 * k)).toBeNull();
  expect(at(8 * k + 16)?.id).toBe("F1.28");
  expect(at(8 * k + 72 + 16)).toBeNull();
  w.men.Vince.tellSince[toothpick] = start;
  expect(at(8 * k + 16)).toBeNull();
  w.men.Vince.tellSince = {};
  w.men.Vince.tellUntil[toothpick] = { since: start, until: start + 8 * k + 1 };
  expect(at(8 * k + 16)).toBeNull();
});

it("six alternating accents follow the six knocks and give the right hand priority", () => {
  const w = action("Donnie", "drum the rail", 72);
  for (let i = 0; i < 6; i++) {
    const t = start + Math.round((.12 + .13 * i) * 72);
    const tap = bodyActAt(w, "Donnie", t, config)!;
    const key = i % 2 ? "browOuterUpRight" : "browOuterUpLeft";
    expect(tap.id).toBe("F1.44");
    expect(tap.values[key]).toBeGreaterThan(tap.values[i % 2 ? "browOuterUpLeft" : "browOuterUpRight"] ?? 0);
  }
  w.men.Donnie.carried = [{ what: "glass", hand: "R", from: [0, 0, 0] }];
  expect(bodyActAt(w, "Donnie", start + 9, config)).toBeNull();
});
