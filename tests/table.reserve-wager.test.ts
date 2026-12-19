// A paid pot can leave part of the player's cash on the rail. The move
// reader, the wager on the table, and the dealer must agree on which ten
// moved. Equal totals alone won't catch a different stack being taken.
import { expect, it } from "vitest";
import { gamePresets } from "../src/capture/presets";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Thing, Vec3 } from "../src/core/world";
import { playerHands, tablePort } from "../src/hands";
import { mouseHands } from "../src/hands/sources/mouse";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";

it.each(["felt", "rail"] as const)("after winning a reserve pile, the next mouse ante takes the exact ten from the %s", from => {
  const preset = "night.later";
  const memory = gamePresets[preset].memory!;
  const { systems } = makeSystems({ playerByHands: true });
  const offers: string[][] = [];
  systems.push({
    name: "observe.reserve", slot: "moves", init() {},
    step(w) {
      if (w.game.view?.handNumber !== 2 || !w.hands.moves.some(m => m.do === "push_stacks")) return;
      offers.push(tablePort.pastTheLine(w).money.map(t => t.id));
    },
  });
  const engine = createEngine({
    seed: 22, preset, mode: "live", systems, autoplay: true,
    before: w => { w.talk.memory = { ...memory, heard: [...memory.heard] }; },
  });
  const w = engine.world;
  const mine = () => moneyOf(w.things, "You");
  const rail = () => mine().filter(t => t.kind === "stack" && Number(t.data.pile) >= 2);
  const ids = (money: Thing[]) => money.map(t => t.id).sort();
  const step = (ticks: number, until = () => false) => {
    for (let j = 0; j < ticks && !until(); j++) engine.step(1);
  };
  // No edited balances or repositioned props. The first pot brings the
  // extra stacks in by the game's real award path, with their old ids.
  engine.setSource(playerHands(config, tablePort, engine.ctx.random));
  step(12000, () => w.game.view?.handNumber === 2 && w.game.pending?.actor === "You");
  expect(w.game.pending?.what).toBe("ante");
  expect(w.game.view?.seats.You.dollars).toBe(370);
  expect(rail()).toHaveLength(8);

  w.hands.autoplay = false;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  const point = (p: Vec3, ticks: number) => {
    const [x, y] = mouse.screenOf(p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
    mouse.push(w.tick, { type: "move", x, y });
    step(ticks);
  };
  const before = mine();
  const pot = potOf(w.things);
  const stake = before
    .filter(t => t.kind === "stack" && !t.data.path && t.where === "table" && (Number(t.data.pile) >= 2) === (from === "rail"))
    .sort((a, b) => b.p[1] - a.p[1] || a.p[0] - b.p[0])[0]!;
  expect(stake).toBeDefined();
  const untouched = ids(rail().filter(t => t !== stake));
  point(stake.p, 16);
  mouse.push(w.tick, { type: "down" });
  step(90, () => !!stake.heldBy);
  expect(stake.heldBy).toBeTruthy();
  step(12);
  point([-0.065, config.seat.tableHeightM, 0.074], 55);
  expect([w.hands.left.holds, w.hands.right.holds]).toContain(stake.id);
  mouse.push(w.tick, { type: "up" });
  step(300, () => offers.length > 0);
  expect(offers).toEqual([[stake.id]]);
  expect(w.game.happenings).toContainEqual(expect.objectContaining({ kind: "ante_paid", seat: "You", stacks: 1, dollars: 10, hand: 2 }));
  expect(stake.owner).toBeNull();
  expect(stake.heldBy).toBeNull();
  expect(ids(potOf(w.things))).toEqual(ids([...pot, stake]));
  expect(ids(mine())).toEqual(ids(before.filter(t => t !== stake)));
  expect(ids(rail())).toEqual(untouched);
  expect(worthOf(mine())).toBe(w.game.view!.seats.You.stacks);
  expect(w.game.view!.seats.You.dollars).toBe(360);
  expect(worthOf(potOf(w.things))).toBe(w.game.view!.potStacks);
  step(180);
  expect(offers).toEqual([[stake.id]]);
  expect(tablePort.pastTheLine(w).money).toEqual([]);
  expect(ids(rail())).toEqual(untouched);
  expect(ids(potOf(w.things))).toEqual(ids([...pot, stake]));
  expect(w.game.view!.seats.You.dollars).toBe(360);
}, 60000);
