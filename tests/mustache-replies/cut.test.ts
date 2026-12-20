import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type SpokenLine } from "../../src/core/world";
import { usePress } from "../../src/shop/gags";
import { readTheList } from "../../src/sound/testing/listread";
import { createBench, secondNightMemory, type Bench } from "../../src/talk/bench";
import { MOMENTS } from "../../src/talk/data";

beforeAll(async () => { await readTheList(); });

const moment = "D1.m04";
const ids = ["D1.11", "D1.12", "D1.r03", "D1.13", "D1.14"];

// B14681: real purchases and uses. Tonic on Vince puts the first word
// behind a remark. Without that use, the clippers land between entries.
for (const queued of [true, false]) it(queued ? "cut while queued" : "cut between Donnie and Vince", () => {
  const n = startNight({ preset: "night.later", seed: 2, mode: "capture", autoplay: true });
  const w = n.engine.world, talk = n.set.talk.talk()!.talk;
  const on = usePress({ item: "clippers", kind: "switch_on" });
  const cut = queued ? 6672 : 6871;
  const actions = new Map<number, string>([
    [30, "shop.buy:clippers"], [31, "shop.buy:tonic"], [2545, on],
    [cut, usePress({ item: "clippers", kind: "cut", man: "Donnie", zone: "mustache" })],
  ]);
  if (queued) {
    actions.set(6535, usePress({ item: "clippers", kind: "switch_off" }));
    actions.set(6539, usePress({ item: "tonic", kind: "open" }));
    actions.set(6550, usePress({ item: "tonic", kind: "shake_on_man", man: "Vince" }));
    actions.set(6580, on);
  }
  n.setSource({ name: "scripted", at(tick) {
    const frame = stillInputs(tick, config), press = actions.get(tick);
    if (press) frame.presses.push(press);
    return frame;
  } });
  const entries: SpokenLine[] = [], stale: string[] = [];
  let answer = -1;
  while (w.tick < 8000 && !w.game.over) {
    const tick = w.tick;
    if (tick === cut) {
      expect(w.shop.hair.salBald).toBe(true);
      expect(w.shop.hair.donnieMustacheWhole).toBe(true);
      expect(talk.linesSetOff().includes("D1.11")).toBe(queued);
      expect(entries.map(e => e.lineId)).toEqual(queued ? [] : ["D1.11"]);
      if (!queued) expect(entries[0].endTick).toBeLessThan(tick);
    }
    n.engine.step(1);
    if (tick === cut) expect(w.shop.hair.donnieMustacheWhole).toBe(false);
    for (const l of w.talk.started) {
      if (l.lineId === "G5.05") answer = l.startTick;
      if (l.momentId !== moment) continue;
      entries.push(l);
      if (!w.shop.hair.donnieMustacheWhole) stale.push(l.lineId + "@" + l.startTick);
    }
  }
  const hit = n.set.shop.dispatchedEvents().find(e => e.event === "use.clippers.mustache.donnie");
  console.log({ queued, cut, given: hit?.givenTick, answer, entries: entries.map(l => l.lineId + "@" + l.startTick), stale });
  expect(n.set.shop.refusedPresses()).toEqual([]);
  expect(hit?.dispatchedTick).toBe(cut);
  expect(hit?.givenTick).toBe(cut + 1);
  expect(answer).toBeGreaterThan(cut);
  expect(stale).toEqual([]);
  expect(talk.memory().heard.includes(moment)).toBe(!queued);
});

// A fresh exchange at the shuffle. Every other D1 has been heard on
// an earlier night. The short slap answer leaves a gap before D1.11.
const hz = config.clock.tickHz;
const table = () => {
  const heard = MOMENTS.filter(m => m.block === "D1" && m.id !== moment).map(m => m.id);
  const b = createBench({ seed: 2, memory: { ...secondNightMemory(), heard } });
  b.tell("hand.start", { hand: 1 });
  b.tell("ante.paid");
  b.settle();
  b.tell("hands.slap.vince");
  b.settle();
  b.tell("shuffle.start");
  b.run(1 / hz);
  expect(b.talk.linesSetOff()).toContain("D1.11");
  return b;
};
const said = (b: Bench) => b.said.filter(l => l.moment === moment);
const through = (b: Bench, tick: number) => b.run((tick - b.tick()) / hz);

it("the unsaid exchange can start in full after regrowth; no once-only reservation leaked", () => {
  const b = table(), twin = table();
  twin.run(15);
  const first = said(twin)[0];
  b.table.donnieMustacheWhole = false;
  through(b, first.tick);
  expect(said(b)).toEqual([]);
  expect(b.talk.memory().heard).not.toContain(moment);
  expect(b.talk.linesSetOff()).not.toContain("D1.11");
  expect(b.talk.mayMove("Sal", false)).toBe(true);
  b.table.donnieMustacheWhole = true;
  b.run(15);
  expect(said(b).map(l => l.lineId)).toEqual(ids);
  expect(said(b)[0].setOffTick).toBeGreaterThan(first.tick);
});

for (const [i, id] of ids.entries()) {
  if (i === 0) continue;
  it(`a cut before ${id} ends the exchange without stopping its active voice`, () => {
    const twin = table(), b = table();
    twin.run(15);
    const all = said(twin);
    expect(all.map(l => l.lineId)).toEqual(ids);
    const previous = all[i - 1], due = all[i].tick;
    through(b, previous.tick);
    expect(b.talk.mayMove("Vince", false)).toBe(false);
    b.table.donnieMustacheWhole = false;
    through(b, due);
    expect(said(b)).toEqual(all.slice(0, i));
    // D1.13 would cut into the cue. Dropping it must leave that cue alone.
    if (previous.endTick > due) expect(b.talk.saying()).toContainEqual(expect.objectContaining({
      lineId: previous.lineId, endTick: previous.endTick,
    }));
    b.table.donnieMustacheWhole = true;
    b.run(15);
    expect(said(b)).toEqual(all.slice(0, i));
    expect(b.talk.memory().heard).toContain(moment);
    expect(b.talk.mayMove("Vince", false)).toBe(true);
  });
}
