import { readFileSync } from "node:fs";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { TAKE_SLICES, worldAt, worldTakeText, parseWorldTake, type WorldTake } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { addSound, emptyWorld, stillInputs, type World } from "../../src/core/world";
import { forgetActFiles, giveActFile } from "../../src/faces/acts";
import { readPerformance } from "../../src/faces/performance";
import { stepDrinks, MAN_SIP_L } from "../../src/scenes/table/drinks";
import { litresOf } from "../../src/scenes/table/pour";
import { setTable } from "../../src/scenes/table/setup";
import { headDrawnAt } from "../../src/scenes/vince/built/headdrawn";
import { SIPS } from "../../src/scenes/vince/built/played";
import { SOUND } from "../../src/sound/book";
import { readManifest } from "../../src/sound/manifest";
import { recordedSip, sipRecorder, type SipWitness } from "../../src/sound/sip-witness";
import { createSoundSystem, stepGlassDown } from "../../src/sound/system";
import { liveGestures } from "../../src/sound/wordless";
import { LINE } from "../../src/talk/data";
// @ts-expect-error node command module
import { gesturePlan, publicSound } from "../../tools/lib/gesture-plan.mjs";

const start = 200, seed = 2, ticks = 157, clock = clockNumbers(config);
const json = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const glass = (w: World) => w.things.list.find(g => g.id === "glass.Vince")!;
const face = readPerformance(json("public/faces/F1.30.json"))!;
beforeAll(() => giveActFile(face));
afterAll(forgetActFiles);

interface Options {
  variant?: number;
  fill?: number;
  mutate?: (w: World, age: number) => void;
  soundSystem?: boolean;
  observe?: boolean;
}

// Controlled action, not a claim of a naturally occurring night. Use the
// engine's state boundary and its own WorldTake slice/count conventions.
function run({ variant = 0, fill = 0.5, mutate, soundSystem, observe = true }: Options = {}) {
  const w = emptyWorld(config, seed, "live");
  const ctx = { config, random: createRandom(seed), clock };
  setTable(w.things);
  const system = createSoundSystem();
  if (soundSystem) system.init?.(w, ctx);
  w.ui.screen = "seated";
  w.game.started = true;
  glass(w).data.fill = fill;
  const span = SIPS[`vince.action.sip.${variant + 1}`]!.steps * 4;
  Object.assign(w.men.Vince, { action: "sip", actionSince: start, actionUntil: start + span, variant });
  Object.defineProperty(w.men.Vince, "headDrawn", { configurable: true, get: () => headDrawnAt(w, w.tick, config) });
  const sample = sipRecorder(config), records: SipWitness[] = [];
  const take: WorldTake = { format: "vr-poker-world-take", version: 1, mode: "capture", preset: "",
    startTick: start, seed, ticks, clock, autoplay: false, cards: null, line: null, captions: false, script: [],
    slices: Object.fromEntries(TAKE_SLICES.map(key => [key, []])) as unknown as WorldTake["slices"],
    sound: w.sound.events, soundCount: [], disturbances: [], standIns: [] };
  const last = new Map<string, string>();
  for (let age = 0; age <= ticks; age++) {
    w.tick = start + age;
    mutate?.(w, age);
    if (observe) {
      const r = sample(w);
      if (r) records.push(r);
      if (sample(w)) throw Error("duplicate witness");
    }
    for (const key of TAKE_SLICES) {
      const text = JSON.stringify(w[key]);
      if (text !== last.get(key)) take.slices[key].push([age, JSON.parse(text)]);
      last.set(key, text);
    }
    if (take.soundCount.at(-1)?.[1] !== w.sound.events.length) take.soundCount.push([age, w.sound.events.length]);
    if (age === ticks) break;
    stepDrinks(w, w.tick, clock.tickHz);
    if (soundSystem) system.step(w, stillInputs(w.tick, config), w.tick, ctx);
    else stepGlassDown(w, ctx);
  }
  return { records, take: parseWorldTake(worldTakeText(take)) };
}
function* states(take: WorldTake, skip = -1) {
  for (let i = 0; i <= take.ticks; i++) if (i !== skip) yield worldAt(take, i);
}
const offline = (take: WorldTake, skip?: number) => recordedSip(states(take, skip), config);

it.each([0, 1, 2])("records exact edges on live and offline clocks, variant %i", variant => {
  const { records, take } = run({ variant });
  expect(records).toHaveLength(1);
  const r = records[0]!;
  expect(r).toMatchObject({ cue: "F1.30", since: start, top: 292, liquid: [302, 308, 302][variant],
    lowers: 312, back: 356, recordedAt: 357, lastDrop: false, playable: false });
  expect(r.litres).toBeCloseTo(MAN_SIP_L, 12);
  expect(Object.isFrozen(r) && Object.isFrozen(r.mouthAtTop)).toBe(true);
  expect(worldAt(take, 92).men.Vince.headDrawn).toBeUndefined();
  expect(offline(take)).toEqual(r);
  expect(offline(take, 92)).toBeNull();
  expect(offline(take, r.liquid + 1 - start)).toBeNull();
  expect(offline(take, 157)).toBeNull();
});

it("a verified final drop can empty the glass, unlike a dry start", () => {
  const { records, take } = run({ fill: MAN_SIP_L / (2 * litresOf("glass")) });
  expect(records).toHaveLength(1);
  expect(records[0]!.lastDrop).toBe(true);
  expect(records[0]!.litres).toBeCloseTo(MAN_SIP_L / 2, 12);
  expect(glass(worldAt(take, 103)).data.fill).toBe(0);
  expect(offline(take)).toEqual(records[0]);
  expect(run({ fill: 0 }).records).toEqual([]);
});

it("keeps the full stock sound log, draw-based glass-down and both default playback gates", () => {
  const { records, take } = run({ soundSystem: true });
  const control = run({ soundSystem: true, observe: false });
  expect(take).toEqual(control.take);
  expect(records).toHaveLength(1);
  expect(offline(take)).toEqual(records[0]);
  const down = take.sound.filter(r => r.id === "glass.down_felt");
  expect(down).toHaveLength(1);
  expect(down[0]).toMatchObject({ source: "seat:Vince", tick: 356, action: "play", kind: "sound", loop: false });
  expect(LINE.get("F1.30")).toMatchObject({ speaker: "Vince", kind: "sound", spoken: "", text: "a sip and a quiet swallow" });
  expect(face.silent).toBe(true);
  const { manifest, problems } = readManifest(json("public/audio/manifest.json"));
  expect(problems).toEqual([]);
  for (const id of ["F1.30", "vince.sip_swallow"]) {
    expect(SOUND.has(id)).toBe(false);
    expect(manifest.items[id]).toBeUndefined();
    expect(take.sound.some(e => e.id === id)).toBe(false);
  }
  const request = vi.fn(() => false);
  expect(liveGestures(manifest, config, request)).toBeUndefined();
  expect(gesturePlan({ take, cfg: config, events: take.sound, list: manifest, shipped: true,
    inputOf: request, history: () => true })).toEqual([]);
  expect(request).not.toHaveBeenCalled();
  expect(publicSound(down[0], manifest)).toBe(true);
});

const faults: Record<string, [number, (w: World) => void]> = {
  stale: [91, w => { glass(w).data.manSip = start; }],
  stampWithoutDrink: [103, w => { glass(w).data.fill = 0.5; }],
  spill: [94, w => { glass(w).data.fill = 0; }],
  early: [97, w => { glass(w).data.manSip = start; }],
  broken: [111, w => { glass(w).data.broken = true; }],
  floor: [112, w => { glass(w).where = "floor"; }],
  cut: [93, w => { w.men.Vince.cut = true; }],
  exit: [154, w => { w.ui.screen = "over"; }],
  action: [131, w => { w.men.Vince.action = "idle"; }],
  hit: [120, w => { w.men.Vince.startledAt = w.tick; }],
  occupied: [91, w => { w.men.Donnie.faceLineId = "busy"; }],
  recent: [0, w => { w.men.Sal.lineUntil = w.tick - 1; }],
  activeSiren: [0, w => { addSound(w, { id: "street.siren_pass" }).tick = w.tick - 60; }],
  lineOnLastTick: [157, w => { addSound(w, { id: "busy", kind: "line", source: "Sal.mouth" }); }],
  booked: [92, w => { w.talk.coming.push({ speaker: "Sal", lineId: "busy", what: "line",
    startTick: w.tick + 10, endTick: w.tick + 20, setOffTick: w.tick, cutTick: null, momentId: null }); }],
  vanished: [157, w => { w.sound.events.length = 0; }],
  duplicate: [157, w => { w.sound.events.push({ ...w.sound.events[0]! }); }],
  wrongPlace: [157, w => { w.sound.events[0]!.at = [0, 0, 0]; }],
  silent: [157, w => { w.sound.events[0]!.silent = true; }],
};
for (const [name, [at, fault]] of Object.entries(faults)) {
  it("rejects " + name + " in both clocks", () => {
    const { records, take } = run({ mutate: (w, age) => { if (age === at) fault(w); } });
    expect(records).toEqual([]);
    expect(offline(take)).toBeNull();
  });
}

it("a missing live mouth or changed log cannot be retroactively claimed", () => {
  for (const fault of ["mouth", "log"]) {
    const { records } = run({ mutate: (w, age) => {
      if (age !== 92) return;
      if (fault === "mouth") Object.defineProperty(w.men.Vince, "headDrawn", { value: undefined });
      else w.sound.events = w.sound.events.slice();
    } });
    expect(records).toEqual([]);
  }
});

it("offline inspection cannot start late or change nights", () => {
  const { take } = run();
  expect(offline(take, 0)).toBeNull();
  const frames = [...states(take)];
  frames[100]!.seed++;
  expect(recordedSip(frames, config)).toBeNull();
});
