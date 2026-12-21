import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import { stillInputs, type Thing, type ThingsSlice, type Vec3 } from "../../src/core/world";
import type { SeatName } from "../../src/game/events";
import { gameSystem } from "../../src/game/system";
import { movesSystem } from "../../src/hands/moves";
import { pokerKeys, readShortcut } from "../../src/hands/shortcuts";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { isPastTheLine, moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { makeThing } from "../../src/scenes/table/things";

// Use the ordinary first hand and wallet. No preset deck, named push, direct
// spend, altered ante, teleported stack or forced delivery. The menu presses
// go through the same tile, Buy and Back handlers as the house card.
it("a fresh A can confirm the last settled stack after Sal takes the other for a purchase", () => {
  const set = makeSystems({ playerByHands: true });
  const mouse = mouseHands(config, tablePort);
  const keys = pokerKeys();
  const presses: string[] = [];
  const e = createEngine({ seed: 5, mode: "live", autoplay: false, systems: set.systems,
    source: { name: "mouse", at(tick, world) {
      const input = mouse.at(tick, world);
      input.presses.push(...presses.splice(0));
      return input;
    } },
  });
  const w = e.world;
  const night = set.game.night()!;
  const view = () => w.game.view!;
  const own = () => moneyOf(w.things, "You");
  const past = () => tablePort.pastTheLine(w).money.map(m => m.id);
  const takes: NonNullable<ThingsSlice["owedTakes"]> = [];
  let spent = 0;
  let observe: ((tick: number) => void) | undefined;
  const run = (ticks: number, stop?: () => boolean) => {
    for (let i = 0; i < ticks && !stop?.(); i++) {
      const tick = w.tick;
      e.step();
      for (const t of w.things.owedTakes ?? []) if (t.tick === tick) takes.push(t);
      for (const h of w.game.happenings) if (h.kind === "money_spent" && h.to === "house") spent += h.dollars;
      const v = view();
      const total = v.order.reduce((sum, s) => sum + v.seats[s].dollars, spent + v.potDollars);
      if (total !== 800 || v.totalDollars !== total) throw Error("cash mismatch at " + tick);
      observe?.(tick);
    }
    if (stop && !stop()) throw Error(JSON.stringify({ tick: w.tick, pending: w.game.pending, spent,
      stage: view().stage, orders: w.shop.orders, bought: w.shop.bought, cash: own().map(t => [t.id, t.p]) }));
  };
  const key = (k: string) => {
    const stamp = keys.press(w, k);
    expect(stamp, k + " at " + w.tick).toBeTruthy();
    presses.push(stamp!);
    run(1);
  };
  const buy = (item: string) => {
    const target = w.shop.bought.length + 1;
    for (const p of ["card.pick", "category:Fun and games", "tile:" + item, "buy", "back", "card.put"]) {
      presses.push("shop." + p);
      run(45);
    }
    run(5400, () => w.shop.bought.length === target);
    expect(w.shop.bought.at(-1)?.item).toBe(item);
    run(180);
  };
  const aim = (p: Vec3, n: number) => {
    const [x, y] = mouse.screenOf(p)!;
    mouse.push(w.tick, { type: "move", x, y });
    run(n);
  };
  const carry = (t: Thing, across: boolean) => {
    aim(t.p, 20);
    mouse.push(w.tick, { type: "down" });
    run(90, () => !!t.heldBy);
    run(12);
    aim(across ? [-.065, config.seat.tableHeightM, .074] : [-.22, config.seat.tableHeightM, .34], 55);
    mouse.push(w.tick, { type: "up" });
    run(42, () => !t.heldBy);
    run(258);
  };
  const turn = () => run(8000, () => w.game.pending?.actor === "You" && !tablePort.playerThingsBusy(w, "money"));
  for (const k of "aaad") {
    turn();
    key(k);
    expect(w.hands.moves.length).toBeGreaterThan(0);
  }
  turn();
  expect(view()).toMatchObject({ handNumber: 1, stage: "after_draw", toCallStacks: 2, seats: { You: { dollars: 170 } } });
  for (let i = 0; i < 3; i++) buy("boombox");
  expect(view().seats.You.dollars).toBe(20);
  const [offer, other] = own().sort((a, b) => b.p[1] - a.p[1] || a.p[0] - b.p[0]);
  expect(own().map(t => t.kind)).toEqual(["stack", "stack"]);
  const prompt = w.game.stepNumber;
  const from = night.events.length;
  const calls = () => night.events.slice(from).filter(h => h.kind === "move" && h.seat === "You");
  const short = () => {
    expect(w.game.stepNumber).toBe(prompt);
    expect(past()).toEqual([offer.id]);
    expect(isPastTheLine([offer.p[0], offer.p[2]])).toBe(true);
    expect(w.hands.more.reader.toldStacks).toBe(1);
    expect(view()).toMatchObject({ turn: "You", toCallStacks: 2, player: { stacksPastTheLine: 1, allIn: false } });
    expect(calls()).toEqual([]);
  };
  const withdraw = () => {
    carry(offer, false);
    expect(w.game.stepNumber).toBe(prompt);
    expect(past()).toEqual([]);
    expect(w.hands.more.reader.toldStacks).toBe(0);
    expect(view().player.stacksPastTheLine).toBe(0);
    expect(calls()).toEqual([]);
  };
  carry(offer, true);
  short();
  // The unoffered second stack still exists. A means top up, not confirm.
  expect(readShortcut(w, keys.press(w, "a")!, config.game.anteStacks)).toEqual({ do: "push_stacks", stacks: 1 });
  withdraw();
  carry(offer, true);
  short();
  expect(night.events.slice(from).filter(h => h.kind === "move_refused")).toMatchObject([
    { tried: "push_stacks", reason: "too_few" }, { tried: "push_stacks", reason: "too_few" },
  ]);
  buy("quarters");
  short();
  expect(view().seats.You.dollars).toBe(10);
  expect(own().map(t => t.id)).toEqual([offer.id]);
  const receipt = takes.filter(t => t.what === "quarters");
  expect(receipt).toMatchObject([{ hand: "Sal", to: "house", things: [other.id], left: 0 }]);
  expect(night.events.slice(from).filter(h => h.kind === "money_spent")).toMatchObject([
    { tick: receipt[0].spent, to: "house", what: "quarters", stacks: 1 },
  ]);
  expect(spent).toBe(160);
  expect(tablePort.playerThingsBusy(w, "money")).toBe(false);
  const before = view();
  const unit = config.game.stackValue;
  const balances = () => {
    const v = view();
    for (const seat of v.order) expect(worthOf(moneyOf(w.things, seat)), seat).toBe(v.seats[seat].stacks);
    expect(worthOf(potOf(w.things))).toBe(v.potStacks);
    const all = [...potOf(w.things), ...v.order.flatMap(seat => moneyOf(w.things, seat))].map(t => t.id);
    expect(new Set(all).size).toBe(all.length);
    expect(all.filter(id => id === offer.id)).toHaveLength(1);
    expect(all).not.toContain(other.id);
    return all.sort();
  };
  const ids = balances();
  const paid = before.seats.You.stacks;
  const cap = before.seats.You.putInThisRoundStacks + paid;
  const excess = (seat: SeatName) => Math.max(0, before.seats[seat].putInThisRoundStacks - cap);
  const refunds = before.order.filter(s => excess(s) > 0).map(seat => ({
    seat, stacks: excess(seat), dollars: excess(seat) * unit,
  }));
  let checked = 0;
  observe = tick => {
    const list = w.game.happenings;
    if (!list.some(h => h.kind === "move" && h.seat === "You")) return;
    checked++;
    expect(w.hands.moves.filter(m => m.do === "push_stacks")).toHaveLength(1);
    expect(list.filter(h => h.kind === "move" && h.seat === "You")).toMatchObject([
      { tick, move: "call", stacks: paid, dollars: paid * unit, allIn: true },
    ]);
    expect(list.filter(h => h.kind === "player_all_in")).toMatchObject([{ tick, by: "call", amountStacks: cap }]);
    expect(list.filter(h => h.kind === "stacks_returned")).toMatchObject(refunds.map(r => ({ ...r, tick })));
    for (const seat of before.order) {
      const delta = seat === "You" ? -paid : excess(seat);
      expect(view().seats[seat].stacks, seat).toBe(before.seats[seat].stacks + delta);
    }
    expect(view().potStacks).toBe(before.potStacks + paid - refunds.reduce((sum, r) => sum + r.stacks, 0));
    expect(balances()).toEqual(ids);
    // The all-in and each return share this tick. The table takes from
    // the top of the pot, which can be precisely the stack just accepted.
    const destinations = [
      ...(potOf(w.things).includes(offer) ? ["pot"] : []),
      ...refunds.filter(r => moneyOf(w.things, r.seat).includes(offer)).map(r => r.seat),
    ];
    expect(destinations).toHaveLength(1);
    console.log("B15518 transfer", JSON.stringify({ tick, paid, refunds, id: offer.id, destinations,
      pot: view().potStacks, seats: view().order.map(s => [s, view().seats[s].stacks]) }));
  };
  const at = w.tick;
  key("a");
  const moves = [...w.hands.moves];
  run(120);
  const confirmed = calls().length === 1;
  console.log("B15518", JSON.stringify({ offer: offer.id, receipt, at, moves, confirmed, after: w.game.pending }));
  // On the broken path, determine whether it is possible to recover
  // physically without leaving, folding, or spending the stack twice.
  if (!confirmed) {
    short();
    withdraw();
    carry(offer, true);
  }
  expect(calls()).toMatchObject([{ move: "call", stacks: 1, allIn: true }]);
  expect(checked).toBe(1);
  expect(balances()).toEqual(ids);
  expect(own()).toEqual([]);
  expect(spent).toBe(160);
  expect(view().seats.You.dollars).toBe(0);
  console.log("B15518 completion", JSON.stringify(calls()));
  expect(night.result().refereeProblems).toEqual([]);
  expect(confirmed, "A should confirm an already settled all-in without a physical withdrawal and re-offer").toBe(true);
  expect(calls()[0].tick).toBe(at);
}, 90000);

// Reader-only negatives. A named zero is never a confirmation, including
// after the spend. Do not let a stale, moving or folded offer pay instead.
it("keeps a normal zero, an old prompt, moving cash and a folded hand out of the pot", () => {
  const game = gameSystem();
  const keys = pokerKeys();
  const queue: string[] = [];
  const engine = createEngine({ seed: 5, mode: "live", systems: [movesSystem(tablePort), game],
    source: { name: "keys", at(tick) {
      const input = stillInputs(tick, config);
      input.presses.push(...queue.splice(0));
      return input;
    } },
  });
  const w = engine.world;
  w.ui.screen = "seated";
  const turn = () => {
    for (let i = 0; i < 8000 && w.game.pending?.actor !== "You"; i++) engine.step();
    expect(w.game.pending?.actor).toBe("You");
  };
  const issue = (press: string) => { queue.push(press); engine.step(); };
  let stale = "";
  for (const k of "aaad") {
    turn();
    const stamp = keys.press(w, k)!;
    if (k === "a") stale = stamp;
    issue(stamp);
  }
  turn();
  expect(w.game.view!.toCallStacks).toBe(2);
  const piece = makeThing(w.things, "stack", [-.065, .743, .074], { owner: "You", data: { spot: "pile" } });
  engine.step(Math.ceil(config.game.commitSeconds * config.clock.tickHz) + 2);
  expect(w.game.view!.player.stacksPastTheLine).toBe(1);
  issue("move:" + JSON.stringify({ do: "spend", what: "test", to: "house", stacks: w.game.view!.seats.You.stacks - 1 }));
  const id = w.game.stepNumber, pot = w.game.view!.potStacks;
  const fresh = keys.press(w, "a")!;
  issue("move:" + JSON.stringify({ do: "push_stacks", stacks: 0 }));
  expect(w.game.happenings).toContainEqual(expect.objectContaining({ kind: "move_refused", tried: "push_stacks", reason: "not_now" }));
  issue(stale);
  expect(w.hands.moves).toEqual([]);
  piece.heldBy = "left";
  issue(fresh);
  expect(w.hands.more.reader.unsettledStacks).toBe(1);
  expect(w.hands.moves).toEqual([]);
  expect(w.game.stepNumber).toBe(id);
  expect(w.game.view!.seats.You.stacks).toBe(1);
  piece.heldBy = null;
  issue(keys.press(w, "x")!);
  expect(w.game.view!.seats.You.folded).toBe(true);
  issue(fresh);
  expect(w.hands.moves).toEqual([]);
  expect(w.game.view!.potStacks).toBe(pot);
  expect(w.game.view!.seats.You.stacks).toBe(1);
  expect(game.night()!.result().refereeProblems).toEqual([]);
});
