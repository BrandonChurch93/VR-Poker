// B14699: the tape can stop before Donnie gets the floor, or between his words and Sal's.
// Use the card and the keys, not a direct shop use before the order has reached the table.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import { stillInputs, type SpokenLine } from "../../src/core/world";
import { createShopEngine } from "../../src/shop/engine";
import { usePress } from "../../src/shop/gags";
import { createTalk } from "../../src/talk/engine";

const playing = ["G3.19", "G3.20", "G3.21"];
const stopped = ["G3.22", "G3.23"];

const buyAndPlay = () => {
  const set = makeSystems();
  const engine = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay: true });
  const w = engine.world;
  const lines: SpokenLine[] = [];
  const step = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      engine.step(1);
      for (const line of w.talk.started) if (line.lineId.startsWith("G3.")) lines.push(line);
    }
  };
  const press = (key: "buy" | "play" | "stop" | "eject", replayTogether = false) => {
    const tick = w.tick;
    const name = key === "buy" ? "shop.buy:boombox" : usePress({ item: "boombox", kind: key });
    const presses = replayTogether ? [name, usePress({ item: "boombox", kind: "play" })] : [name];
    engine.setSource({ name: "scripted", at: t => ({ ...stillInputs(t, config), presses: t === tick ? [...presses] : [] }) });
    step(1);
    if (key !== "buy") expect(w.shop.boomboxPlaying, key).toBe(key === "play" || replayTogether);
    return tick;
  };
  for (let i = 0; i < 15000 && w.game.view?.stage !== "before_draw"; i++) step(1);
  expect(w.game.view?.stage).toBe("before_draw");
  press("buy");
  for (let i = 0; i < 2000 && !w.shop.bought.length; i++) step(1);
  expect(w.shop.bought.map(b => b.item)).toEqual(["boombox"]);
  step(30);
  const play = press("play");
  step(59);
  expect(set.talk.talk()!.talk.linesSetOff()).toContain("G3.19");
  const plays = () => set.shop.dispatchedEvents().filter(e => e.event === "use.boombox.play").map(e => e.dispatchedTick);
  return { w, step, press, play, plays, lines, talk: set.talk.talk()!.talk };
};

it.each(["stop", "eject"] as const)("%s while the table is busy: answer the stop, not the music that is gone", key => {
  const { step, press, lines, talk } = buyAndPlay();
  const stop = press(key);
  step(3400);
  expect(lines.map(l => [l.lineId, l.setOffTick])).toEqual(stopped.map(id => [id, stop]));
  expect(talk.linesSetOff()).not.toContain("G3.19");
});

it.each([60, 0])("a new play %i ticks after stop gets its own exchange, not the old reservation", gap => {
  const { w, step, press, play, plays, lines } = buyAndPlay();
  // Even when Play and Stop share a step, this Play must be a separate act (001 §4).
  if (!gap) step(play + Math.round(config.talk.betweenCausesSeconds * config.clock.tickHz) - w.tick);
  const stop = press("stop", gap === 0);
  if (gap) step(gap - 1);
  const again = gap ? press("play") : stop;
  step(3400);
  expect(plays()).toEqual([play, again]);
  expect(lines.map(l => [l.lineId, l.setOffTick])).toEqual([
    ...stopped.map(id => [id, stop]), ...playing.map(id => [id, again]),
  ]);
});

it("stop and play together inside the same-act window: no new play event and no stale exchange", () => {
  const { step, press, play, plays, lines } = buyAndPlay();
  const stop = press("stop", true);
  expect(stop - play).toBe(60);
  step(3400);
  expect(plays()).toEqual([play]);
  expect(lines.map(l => [l.lineId, l.setOffTick])).toEqual(stopped.map(id => [id, stop]));
});

it("if the tape runs on, all three answer the original press, once", () => {
  const { step, play, lines } = buyAndPlay();
  step(3400);
  expect(lines.map(l => [l.lineId, l.setOffTick])).toEqual(playing.map(id => [id, play]));
});

it("stop during Donnie's line: he finishes, but Sal and Vince do not ask to turn it down or off, even after replay", () => {
  const { w, step, press, lines } = buyAndPlay();
  for (let i = 0; i < 2000 && !lines.length; i++) step(1);
  const first = lines[0];
  expect(first.lineId).toBe("G3.19");
  step(29);
  const end = first.endTick;
  expect(press("stop")).toBeLessThan(end);
  while (w.tick < end) {
    step(1);
    expect(w.talk.speaking).toContain(first);
  }
  expect(first.cutTick).toBeNull();
  step(1700);
  press("play");
  step(1700);
  expect(lines.map(l => l.lineId)).toEqual(["G3.19", ...stopped]);
});

it("a tape that runs out without a stop event invalidates the unsaid replies", () => {
  const shop = createShopEngine();
  shop.useItem({ item: "boombox", kind: "play" });
  const talk = createTalk({ seed: 1987, boomboxPlaying: () => shop.recovery.room.boomboxPlaying });
  talk.tell({ kind: "night.start", tick: 0 });
  // Present the original play to the talk on the tape's last tick. The shop then reaches its
  // natural end, with no stop event to warn the talk before the other two men get the floor.
  shop.advanceTicks(Math.round(config.music.tape.seconds * config.clock.tickHz));
  talk.step(shop.tick);
  expect(shop.recovery.room.boomboxPlaying).toBe(true);
  const first = talk.tell({ kind: "use.boombox.play", tick: shop.tick, happenedTick: 0 });
  expect(first.map(s => s.lineId)).toEqual(["G3.19"]);
  shop.advanceTicks(1);
  expect(shop.recovery.room.boomboxPlaying).toBe(false);
  expect(shop.raisedEvents.map(e => e.event)).toEqual(["use.boombox.play"]);
  expect(talk.step(shop.tick + 1200)).toEqual([]);
});
