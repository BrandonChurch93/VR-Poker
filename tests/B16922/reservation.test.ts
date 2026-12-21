import { readFileSync } from "node:fs";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { makeWorldTake, parseWorldTake, startNight, worldAt, worldTakeText, type WorldTake } from "../../src/capture/worldtake";
import { emptyWorld, type SpokenLine, type World } from "../../src/core/world";
import { forgetActFiles, giveActFile } from "../../src/faces/acts";
import { gesturesAt } from "../../src/faces/gesture-cue";
import { readPerformance } from "../../src/faces/performance";
import type { Manifest } from "../../src/sound/manifest";
import { readTheList } from "../../src/sound/testing/listread";
import { type Acceptance, liveGestures } from "../../src/sound/wordless";
import { recordedVetoes, speechReserved } from "../../src/sound/wordless-reservation";
import { firstSpeech, linesSetOff } from "../../src/talk/system";

const t = 17232;
const accepts: Acceptance[] = ["F1.11", "F1.43"].map((id, i) =>
  ({ id, man: i ? "Donnie" : "Sal", cut: (i ? "b" : "a").repeat(64), role: "wordless" }));
const list: Manifest = { version: 1, sets: {}, items: {} };
beforeAll(async () => {
  await readTheList();
  for (const { id, cut } of accepts) {
    giveActFile(readPerformance(JSON.parse(readFileSync(`public/faces/${id}.json`, "utf8")))!);
    list.items[id] = { kind: "line", pieces: [{ file: "voice/" + id + "." + cut, seconds: .86, loop: null,
      peakDb: -2, lufs: -19 }], timing: { passed: true, words: [], state: "no words", by: "test",
      firstWordAfterSound: null, sound: { from: .04, to: .58 } } };
  }
});
afterAll(forgetActFiles);
const reader = (loaded = () => true) => liveGestures(list, config, loaded, accepts)!;

it("natural 1987 night.first: imminent B1.09 protects the first step of F1.11", () => {
  const { engine } = startNight({ preset: "night.first", seed: 1987, mode: "live", autoplay: true, byHands: false });
  const w = engine.world, ready = vi.fn(() => true), r = reader(ready);
  engine.step(t - 1);
  expect(r.read(w, true)).toBeUndefined();
  engine.step();
  expect(w.tick).toBe(t);
  expect(w.talk.coming).toEqual([]);
  expect(linesSetOff(w)).toContain("B1.09");
  expect(firstSpeech(w)).toContainEqual({ lineId: "B1.09", due: t + 2 });
  expect(gesturesAt(w, "Sal", config)).toContainEqual({ man: "Sal", since: t, id: "F1.11" });
  const before = JSON.stringify(w);
  expect(r.read(w, true)).toBeUndefined();
  expect(ready).not.toHaveBeenCalled();
  expect(JSON.stringify(w)).toBe(before);
  expect(speechReserved(w, "Donnie", config)).toBe(false);
  // Same snapshot detached from the live join: neither the action itself
  // nor an unrelated timer could have caused the veto.
  const copy = { ...w, tick: t - 1 }, detached = reader();
  detached.read(copy, true);
  copy.tick = t;
  expect(detached.read(copy, true)?.id).toBe("F1.11");
  for (let n = 1; n <= 3; n++) {
    engine.step();
    expect(r.read(w, true)).toBeUndefined();
  }
  expect(w.talk.started).toContainEqual(expect.objectContaining({ lineId: "B1.09", startTick: t + 2 }));
  expect(w.sound.events.some(e => e.id === "F1.11")).toBe(false);
}, 120000);

function setup() {
  const w = emptyWorld(config, 2, "live");
  w.tick = t - 1;
  w.game.started = true;
  w.ui.screen = "seated";
  w.men.Donnie.headDrawn = { p: [0, 1, 0], q: [0, 0, 0, 1], halfM: [.1, .1, .1], radiusM: .1, mouth: [.1, 1, 0] };
  const r = reader();
  r.read(w, true);
  w.men.Donnie.witness = { id: "F1.43", since: ++w.tick };
  return { r, w };
}
const booking = (extra: Partial<SpokenLine> = {}): SpokenLine => ({
  lineId: "A6.54", speaker: "Donnie", what: "line", startTick: t + 2, endTick: t + 60,
  cutTick: null, momentId: null, ...extra,
});
it.each([
  ["now", { startTick: t }, true], ["through first face step", { startTick: t + 3 }, true],
  ["past first face step", { startTick: t + 4 }, false], ["cancelled", { cutTick: t }, false],
  ["stale", { startTick: t - 1 }, false], ["other speaker", { speaker: "Sal", lineId: "B1.09" }, false],
  ["wrong scripted owner", { lineId: "B1.09" }, false], ["unnamed", { lineId: "" }, false],
  ["cue", { what: "cue" }, false], ["sound", { lineId: "F1.43", what: "sound" }, false],
] as const)("coming: %s", (_label, change, veto) => {
  const { w, r } = setup();
  w.talk.coming = [booking(change)];
  const offer = r.read(w, true);
  expect(offer?.id).toBe(veto ? undefined : "F1.43");
  w.talk.coming = [];
  expect(r.read(w, true)).toBeUndefined();
  w.tick++;
  expect(r.read(w, true)).toBeUndefined();
});

it("same-tick late reservation consumes an authentic handoff and never authenticates a clone", () => {
  const { w, r } = setup();
  const row = r.read(w, true)!;
  expect(r.claim(w, { ...row })).toBeUndefined();
  w.talk.coming.push(booking());
  expect(r.claim(w, row)).toBeUndefined();
  w.talk.coming = [];
  expect(r.claim(w, row)).toBeUndefined();
  expect(liveGestures(list, config, () => true)).toBeUndefined();
});
it("no retrospective cancellation for a later booking; actual speech keeps priority", () => {
  const { w, r } = setup(), stop = vi.fn();
  const grant = r.claim(w, r.read(w, true)!)!;
  r.attach(grant.row, stop);
  w.tick++;
  w.talk.coming = [booking()];
  r.read(w, true);
  expect(stop).not.toHaveBeenCalled();
  w.talk.started = [booking()];
  w.tick = t + 3;
  r.read(w, true);
  expect(stop).toHaveBeenCalledWith(true);
});

it("real capture: stock bytes, sparse evidence, same speaker only and identical offline decisions", () => {
  const options = { preset: "night.later", seed: 3, ticks: 1330, autoplay: false, script: [
    { tick: 290, moves: [{ do: "push_stacks" as const, stacks: 1 }] },
    { tick: 1312, moves: [{ do: "push_stacks" as const, stacks: 2 }] },
  ] };
  const stock = makeWorldTake(options);
  expect(Object.hasOwn(stock, "speechReservations")).toBe(false);
  const captured = parseWorldTake(worldTakeText(makeWorldTake({ ...options, recordSpeechReservations: true })));
  const { speechReservations, ...ordinary } = captured;
  expect(worldTakeText(ordinary)).toBe(worldTakeText(stock));
  expect(speechReservations!.length).toBeLessThan(20);
  const projected = recordedVetoes(captured, config)!;
  expect(projected.legacy).toBe(false);
  const queued = [{ lineId: "B1.11", due: 1324 }];
  expect(projected.at(1313)).toEqual(queued);
  expect(projected.at(1325)).toEqual([]);
  const w = worldAt(captured, 1322);
  expect(speechReserved(w, "Sal", config, projected.at(1322))).toBe(true);
  expect(speechReserved(w, "Donnie", config, projected.at(1322))).toBe(false);
  expect(speechReserved(worldAt(captured, 1313), "Sal", config, projected.at(1313))).toBe(false);
  expect(worldAt(captured, 1325).talk.started[0]?.lineId).toBe("B1.11");
  const legacy = recordedVetoes(stock, config)!;
  expect(legacy.legacy).toBe(true);
  expect(legacy.at(1322)).toEqual(queued);
  expect(legacy.at(1313)).toEqual([]);
  for (const damaged of [[], speechReservations!.slice(1), speechReservations!.slice(0, -1),
    [[0, 1330, [{ lineId: "x", due: 1324 }]]], [[0, 1330, [{ lineId: "B1.11", due: NaN }]]]]) {
    expect(recordedVetoes({ ...captured, speechReservations: damaged } as WorldTake, config)).toBeNull();
  }
}, 60000);
