import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { createNight } from "../../src/game/night";
import { gameNumbers } from "../../src/game/numbers";
import { madeUpNightPlayer } from "../../src/game/player";
import { talkForANight } from "../../src/talk/adapter";
import { createBench, secondNightMemory, type Bench } from "../../src/talk/bench";

const hz = config.clock.tickHz;
const ordinary = Math.round(config.game.stareSeconds * hz);
const long = Math.round(config.game.stareDuringHandSeconds * hz);
const donnie = { man: "Donnie" } as const;
const lines = (b: Bench) => b.said.filter(s => s.what === "line" && s.moment.startsWith("C11."))
  .map(s => [s.lineId, s.setOffTick]);

// Stock game and adapter. Only the look and the player's delay over his second
// ante are scripted. The real pot, push, and next ante call set the boundaries.
for (const at of ["ante", "pot"] as const) {
  it(`a single look from the first ${at} gets one fresh check in the second hand`, () => {
    const seed = 42;
    const hook = talkForANight({ seed, memory: secondNightMemory() });
    const player = madeUpNightPlayer(createRandom(seed), gameNumbers());
    const night = createNight({
      seed, hook, nightNumber: 2,
      player: {
        ...player,
        plan(step, view, tries) {
          const plan = player.plan(step, view, tries);
          return step.what === "ante" && view.handNumber === 2
            ? { ...plan, waitSeconds: config.game.stareDuringHandSeconds + 2 } : plan;
        },
      },
      things: [{ hand: 1, at, input: { do: "thing", name: "stare.start", ...donnie } }],
    });
    while (!night.over && night.tick < 180 * hz && night.game.view().handNumber < 2) night.step();
    const call = night.events.find(e => e.kind === "ante_called" && e.hand === 2)!.tick;
    while (!night.over && night.tick <= call + long + 1) night.step();
    const looks = night.events.filter(e => e.kind === "thing_done" && e.name.startsWith("stare."));
    expect(looks).toHaveLength(1);
    const start = looks[0].tick;
    const push = night.events.find(e => e.kind === "pot_pushed")!.tick;
    expect(start).toBeLessThan(push);
    expect(push).toBeLessThan(call);
    expect(night.game.view().stillIn).toContain("Donnie");
    expect(night.game.view().stage).toBe("ante");
    const said = hook.takeSaid().filter(s => s.what === "line");
    const checks = hook.takeNotes().filter(n => n.moment === "C11.m04" && n.tick > push).map(n => n.tick);
    console.log({ at, start, push, call, due: call + long, checks });
    expect(said.filter(s => s.lineId === "C11.10").map(s => s.setOffTick)).toEqual([start + ordinary]);
    expect(said.filter(s => s.moment === "C11.m04" && s.tick > push)).toEqual([]);
    // No cards yet: the engine notes the empty draw, never invents a tell.
    expect(checks).toEqual([call + long]);
  });
}

it("the keys hand starts its own count without restarting the ordinary reply", () => {
  const b = createBench();
  const start = b.tick();
  b.tell("stare.start", donnie);
  b.run(2);
  const call = b.tick();
  b.tell("hand.start", { hand: 2, keysHand: true });
  b.tell("keys.offer");
  b.run(1);
  b.tell("keys.in");
  b.run(3);
  b.table.kind.Donnie = "two_pair";
  b.tell("deal.done");
  b.run((call + long - 1 - b.tick()) / hz);
  expect(lines(b)).toEqual([["C11.10", start + ordinary]]);
  b.run(1 / hz);
  b.settle();
  expect(lines(b)).toEqual([["C11.10", start + ordinary], ["C11.14", call + long], ["C11.15", call + long]]);
});

for (const end of ["look", "fold", "pot", "night"] as const) {
  it(`the ${end} ending one tick short leaves no stale tell`, () => {
    const b = createBench();
    b.dealHand(1);
    b.table.kind.Donnie = "flush";
    const start = b.tick();
    b.tell("stare.start", donnie);
    b.run((long - 1) / hz);
    if (end === "look") b.tell("stare.end", donnie);
    if (end === "fold") {
      b.table.stillIn = ["You", "Sal", "Vince"];
      b.tell("move", { who: "Donnie", move: "fold" });
    }
    if (end === "pot") b.tell("pot.end", { winners: ["Donnie"], pot: 40, by: "fold" });
    if (end === "night") b.tell("night.end");
    b.run(12);
    expect(lines(b)).toEqual([["C11.10", start + ordinary]]);
    expect(b.talk.takeNotes().filter(n => n.moment === "C11.m04")).toEqual([]);
  });
}

it("a new look after interruption gets a full count, the bluff and Sal's reply", () => {
  const b = createBench();
  b.dealHand(1);
  b.table.kind.Donnie = "nothing";
  b.table.bluffing.Donnie = true;
  const start = b.tick();
  b.tell("stare.start", donnie);
  b.run((long - 1) / hz);
  b.tell("stare.end", donnie);
  b.run(1);
  const again = b.tick();
  b.tell("stare.start", donnie);
  b.run(long / hz);
  b.settle();
  expect(lines(b)).toEqual([["C11.10", start + ordinary], ["C11.13", again + long], ["C11.15", again + long]]);
});

it("a tell still waiting behind the ordinary reply is discarded when Donnie folds", () => {
  const b = createBench({ lineSeconds: id => id === "C11.10" ? 8 : undefined });
  b.dealHand(1);
  b.table.kind.Donnie = "nothing";
  b.table.bluffing.Donnie = true;
  const start = b.tick();
  b.tell("stare.start", donnie);
  b.run((long + 1) / hz);
  b.table.stillIn = ["You", "Vince", "Sal"];
  b.table.bluffing.Donnie = false;
  b.tell("move", { who: "Donnie", move: "fold" });
  b.settle();
  expect(lines(b)).toEqual([["C11.10", start + ordinary]]);
  expect(b.talk.takeNotes().filter(n => n.moment === "C11.m04").map(n => n.tick)).toEqual([start + long + 1]);
});
