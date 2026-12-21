import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import type { World } from "../../src/core/world";
import { forgetActFiles } from "../../src/faces/acts";
import { stepDrinks } from "../../src/scenes/table/drinks";
import { GLASS_ID } from "../../src/scenes/table/glasshold";
import { TELL_WORD } from "../../src/scenes/vince/built/played";
import * as talk from "../../src/talk/system";
import { bench, load, start } from "./bench";
import { observe } from "./pilot";

beforeAll(load);
afterAll(forgetActFiles);
const glass = (w: World) => w.things.list.find(x => x.id === GLASS_ID.Vince)!;
const sipRun = (variant: number, change?: (w: World, age: number) => void) => {
  const w = bench("sip", variant), sample = observe(w), marks = [];
  let drank = -1;
  for (let age = 0; age <= 160; age++) {
    w.tick = start + age;
    stepDrinks(w, w.tick, config.clock.tickHz);
    if (drank < 0 && glass(w).data.manSip === start) drank = age;
    change?.(w, age);
    const r = sample(w);
    if (r) marks.push(r);
    expect(sample(w)).toBeNull();
  }
  expect(w.sound.events).toEqual([]);
  return { marks, drank };
};

it.each([0, 1, 2])("one trace, no event; variant %i", variant => {
  const { marks, drank } = sipRun(variant);
  expect(marks.map(x => [x.mark, x.tick - start, x.active])).toEqual([
    ["contact", 92, false], ["swallow", 112, false], ["return", 156, false],
  ]);
  expect(marks[0]!.mouth?.every(Number.isFinite)).toBe(true);
  expect(drank).toBe([102, 108, 102][variant]);
});

const conflicts: Record<string, (w: World) => void> = {
  speech: w => { w.men.Vince.faceLineId = "busy"; },
  hit: w => { w.men.Vince.startledAt = w.tick; },
  cut: w => { w.men.Vince.cut = true; },
  action: w => { w.men.Vince.action = "idle"; },
  seat: w => { w.ui.screen = "over"; },
  broken: w => { glass(w).data.broken = true; },
  empty: w => { glass(w).data.fill = 0; },
  floor: w => { glass(w).where = "floor"; },
  swap: w => { w.things.list = w.things.list.map(x => x === glass(w) ? { ...x } : x); },
  log: w => { w.sound.events = []; },
  mouth: w => { Object.defineProperty(w.men.Vince, "headDrawn", { value: { mouth: [0, NaN, 0] } }); },
  tell: w => { w.men.Vince.tells.push(TELL_WORD); },
  queued: w => { w.men.Vince.tellSince[TELL_WORD] = w.tick + 1; },
  recent: w => { w.men.Vince.tellUntil[TELL_WORD] = { since: w.tick - 8, until: w.tick - 1 }; },
  replacement: w => { w.men.Vince.replacingPick = { lost: w.tick }; },
};
for (const [name, conflict] of Object.entries(conflicts)) {
  it(name + " blocks at onset and cuts after contact", () => {
    for (const at of [92, 97]) {
      const { marks } = sipRun(0, (w, age) => { if (age === at) conflict(w); });
      expect(marks.map(m => [m.mark, m.tick - start])).toEqual(
        at === 92 ? [["blocked", 92]] : [["contact", 92], ["cut", 97]]);
    }
  });
}
it("one-tick siren is terminal, even with the same action still drawn", () => {
  const siren = vi.spyOn(talk, "sirenStartTick").mockImplementation(w => w.tick === start + 95 ? w.tick : null);
  try {
    expect(sipRun(0).marks.map(m => [m.mark, m.tick - start])).toEqual([["contact", 92], ["cut", 95]]);
  } finally { siren.mockRestore(); }
});
it("no late, rewound or foreign-world contact", () => {
  for (const fault of ["gap", "rewind", "world", "cold"]) {
    const w = bench("sip"), sample = observe(w);
    if (fault !== "cold") for (let i = 0; i < 92; i++) {
      w.tick = start + i;
      expect(sample(w)).toBeNull();
    }
    w.tick = start + (fault === "gap" ? 93 : fault === "rewind" ? 90 : 92);
    expect(sample(fault === "world" ? { ...w } : w)?.mark).toBe("blocked");
    w.tick = start + 92;
    expect(sample(w)).toBeNull();
  }
});
it("known speech before back or stale drink marker vetoes contact", () => {
  for (const booked of [true, false]) {
    const { marks } = sipRun(0, (w, age) => {
      if (age !== 92) return;
      if (!booked) glass(w).data.manSip = start;
      else w.talk.coming.push({ lineId: "busy", speaker: "Sal", what: "line", startTick: w.tick + 18,
        setOffTick: w.tick, endTick: w.tick + 40, cutTick: null, momentId: null });
    });
    expect(marks.map(m => [m.mark, m.tick - start])).toEqual([["blocked", 92]]);
  }
});

it.each(["tell", "queued", "recent", "replacement", "speech", "hit"])(
  "idle: %s ends observation before the nominal edge", key => {
    const w = bench("idle"), sample = observe(w), marks = [];
    // Stationary negative fixture only. Real positions are measured in native.test.
    const still = { local: [0, 0, 0], bite: 0 };
    for (let age = 0; age < 104; age++) {
      w.tick = start + age;
      if (age === 31) conflicts[key]!(w);
      const r = sample(w, still);
      if (r) marks.push(r);
    }
    expect(marks).toEqual([{ tick: start + 31, mark: "blocked", active: false }]);
    expect(w.sound.events).toEqual([]);
  });

it("missing act file stays silent even if restored next tick", () => {
  try {
    const result = sipRun(0, (_w, age) => {
      if (age === 92) forgetActFiles();
      if (age === 93) load();
    });
    expect(result.marks).toEqual([{ tick: start + 92, mark: "blocked", active: false }]);
  } finally { load(); }
});
