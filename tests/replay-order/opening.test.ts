import { expect, it } from "vitest";
import { startNight, type NightOptions } from "../../src/capture/worldtake";
import type { ScriptRow } from "../../src/core/inputs";
import { cardsOf, deckCards } from "../../src/scenes/table/cards";

const press: ScriptRow = { tick: 40, presses: ['move:{"do":"knock"}'] };
const moves: ScriptRow = { tick: 50, moves: [{ do: "push_stacks", stacks: 1 }] };
const open = (options: NightOptions) => startNight({
  preset: "night.first", seed: 1987, mode: "capture", autoplay: false, ...options,
}).engine.world;

it("a capture by named moves starts with the autoplay table before the first input", () => {
  const recorded = open({ autoplay: true });
  expect(deckCards(recorded.things)).toHaveLength(52);
  for (const script of [[press], [moves], [moves, press]]) {
    const replay = open({ script });
    expect(replay.tick).toBe(0);
    expect(replay.hands.autoplay).toBe(false);
    expect(replay.things).toEqual(recorded.things);
  }
});

it("first arrivals keep the fifteen backs outside the pile for player, mixed and empty scripts", () => {
  const player = open({});
  expect(deckCards(player.things)).toHaveLength(37);
  expect(cardsOf(player.things).filter(t => t.data.spot === "arrival")).toHaveLength(15);
  const controls: NightOptions[] = [
    { mode: "live", script: [press] }, { byHands: true, script: [moves] },
    { script: [press, { tick: 60, left: { pinch: 1 } }] },
    { script: [{ ...moves, right: { pinch: 1 } }] },
    { script: [{ ...press, head: player.hands.head }] },
    { script: [moves, { tick: 60, presses: ["watch.leave"] }] },
    { script: [] }, { script: [{ tick: 0 }] }, { script: [{ ...press, tick: -1 }] },
    { script: [{ tick: 1, presses: ["move:bad"] }] },
  ];
  for (const options of controls) expect(cardsOf(open(options).things)).toEqual(cardsOf(player.things));
  expect(deckCards(open({ memory: { nightsPlayed: 1, lastNightBust: false, heard: [] } }).things)).toHaveLength(52);
});
