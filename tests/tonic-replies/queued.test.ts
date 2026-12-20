import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type SpokenLine } from "../../src/core/world";
import { handsPress, usePress } from "../../src/shop/gags";
import { readTheList } from "../../src/sound/testing/listread";
import { createBench } from "../../src/talk/bench";

beforeAll(async () => { await readTheList(); });

// Addendum 001 §6. Buy the items and use them through the game's action
// presses. Vince answers a slap, leaving the bald remark waiting its turn.
for (const [item, event, ids] of [
  ["hairspray", "use.hairspray.spray.sal", ["G4.04"]],
  ["clippers", "buy.clippers", ["G5.01", "G5.02"]],
] as const) {
  for (const grow of [true, false]) it(`${event}: ${grow ? "tonic before the first word" : "still bald after the wait"}`, () => {
    const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
    const w = night.engine.world, talk = night.set.talk.talk()!.talk;
    const events = night.set.shop.dispatchedEvents();
    const lines: SpokenLine[] = [];
    let input: string | undefined;
    night.setSource({ name: "scripted", at(tick) {
      const frame = stillInputs(tick, config);
      if (input) frame.presses.push(input);
      return frame;
    } });
    const step = (press?: string) => {
      input = press;
      night.engine.step(1);
      lines.push(...w.talk.started);
    };
    const until = (ready: () => boolean) => {
      for (let i = 0; i < 5000 && !w.game.over && !ready(); i++) step();
      expect(ready(), JSON.stringify({ tick: w.tick, ids: lines.map(l => l.lineId), events })).toBe(true);
    };
    until(() => w.game.pending?.what === "ante" && w.game.pending.actor === "You");
    step("shop.buy:tonic");
    step("shop.buy:" + item);
    until(() => w.shop.serve?.item === item && w.shop.serve.phase === "sliding");
    step(usePress({ item: "tonic", kind: "open" }));
    step(handsPress({ kind: "slap", man: "Vince" }));
    until(() => w.shop.bought.length === 2 && w.talk.speaking.some(l => l.lineId === "H1.02"));
    if (item === "hairspray") step(usePress({ item, kind: "spray", men: ["Sal"] }));
    until(() => talk.linesSetOff().includes(ids[0]));
    const cause = events.find(e => e.event === event)!;
    expect(cause.givenTick).not.toBeNull();
    expect(talk.shopMomentPending(event, cause.dispatchedTick)).toBe(true);
    expect(w.shop.hair.salBald).toBe(true);
    const blocker = w.talk.speaking.find(l => l.lineId === "H1.02")!;
    expect(blocker.endTick).toBeGreaterThan(w.tick);
    if (grow) step(usePress({ item: "tonic", kind: "shake_on_man", man: "Sal" }));
    expect(w.shop.hair.salBald).toBe(!grow);
    until(() => events.every(e => e.givenTick !== null && !talk.shopMomentPending(e.event, e.dispatchedTick)));
    expect(night.set.shop.refusedPresses()).toEqual([]);
    expect(events.filter(e => e.event === event)).toHaveLength(1);
    expect(lines.filter(l => l.lineId === "G5.13")).toHaveLength(grow ? 1 : 0);
    const own = lines.filter(l => l.momentId === cause.moment);
    console.log(event, { grow, raised: cause.dispatchedTick, blockerEnd: blocker.endTick,
      grown: events.find(e => e.event === "use.tonic.grow.sal")?.dispatchedTick,
      spoken: own.map(l => [l.lineId, l.startTick]) });
    expect(own.map(l => l.lineId)).toEqual(grow ? [] : ids);
    for (const l of own) expect(l.startTick).toBeGreaterThanOrEqual(blocker.endTick);
  });
}

it("a dropped sale releases both reservations; a fact change alone never cuts a started exchange", () => {
  const b = createBench();
  const tick = 1 / config.clock.tickHz;
  b.tell("hands.slap.vince");
  for (let i = 0; i < 1000 && !b.ids().includes("H1.02"); i++) b.run(tick);
  expect(b.talk.saying().map(l => l.lineId)).toContain("H1.02");
  b.tell("buy.clippers");
  expect(b.talk.linesSetOff()).toContain("G5.01");
  b.table.salBald = false;
  b.settle();
  expect(b.ids()).not.toContain("G5.01");
  // A reversible test fact lets the same once-only lines be asked for
  // again without another night resetting their reservations.
  b.table.salBald = true;
  b.tell("buy.clippers");
  for (let i = 0; i < 1000 && !b.ids().includes("G5.01"); i++) b.run(tick);
  expect(b.talk.saying().map(l => l.lineId)).toContain("G5.01");
  b.table.salBald = false;
  b.settle();
  expect(b.ids().filter(id => id === "G5.01" || id === "G5.02")).toEqual(["G5.01", "G5.02"]);
});
