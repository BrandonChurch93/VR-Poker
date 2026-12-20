import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { handsPress } from "../../src/shop/gags";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

// The same live $10 call as temper-felt. Count by the tick AFTER stepping:
// asked is the first snapshot with a request, not the spend or the table row.
const run = (label: string, pressAt?: number, across = false) => {
  const night = startNight({ mode: "live", seed: 1, byHands: true });
  const w = night.engine.world, shop = night.set.shop.engine();
  const mouse = mouseHands(config, tablePort);
  const presses: string[] = [];
  const push = (e: MouseEvent) => mouse.push(w.tick, e);
  night.setSource({ name: "mouse", at(tick, world) {
    const input = mouse.at(tick, world);
    input.presses.push(...presses.splice(0));
    return input;
  } });
  const items = ["boombox", "camera", "extinguisher", "clippers", "beer", "lighter"];
  const mine = () => moneyOf(w.things, "You");
  const view = () => w.game.view!;
  let ante = false;
  while (!w.game.over && w.tick < 14000 && !(mine().length === 1 && w.shop.bought.length === items.length &&
    !w.shop.serve && !w.things.owed?.length && view().turn === "You")) {
    const item = items[w.tick - 200];
    if (item) presses.push("shop.buy:" + item);
    if (!ante && w.game.view?.potStacks === 3 * config.game.anteStacks) {
      presses.push('move:{"do":"push_stacks","stacks":1}');
      ante = true;
    }
    night.engine.step(1);
  }
  expect([view().turn, view().toCallStacks, view().seats.You.stacks, mine().length]).toEqual(["You", 1, 1, 1]);
  const stack = mine()[0]!;
  const at = mouse.screenOf(stack.p)!;
  const seats = ["You", "Sal", "Vince", "Donnie"] as const;
  const total = () => seats.reduce((sum, s) => sum + view().seats[s].stacks, view().potStacks);
  const start = w.tick, before = view().seats.Sal.stacks, bank = total(), pot = view().potStacks;
  const asked: number[] = [], spent: number[] = [], taken: number[] = [], refusals: string[] = [], moves: string[] = [];
  const changes: string[] = [], allIn: string[] = [], returned: number[] = [];
  let booked = -1, grip = -1, up = -1, released = -1;
  let previous = "";
  const step = () => {
    night.engine.step(1);
    const tick = w.tick, hand = stack.heldBy;
    if (total() !== bank) throw new Error("seats + pot changed at " + tick);
    if (hand && w.hands[hand].holds !== stack.id) throw new Error("inconsistent hand at " + tick);
    if (hand && grip < 0) grip = tick;
    if (!hand && grip >= 0 && released < 0) released = tick;
    for (const s of w.shop.spends) if (s.what === "fine") asked.push(tick);
    for (const h of w.game.happenings) {
      if (h.kind === "money_spent") {
        expect([h.to, h.what, h.stacks]).toEqual(["Sal", "fine", 1]);
        spent.push(tick);
      }
      if (h.kind === "player_all_in") allIn.push(h.by);
      if (h.kind === "stacks_returned") returned.push(h.stacks);
      if (h.kind === "move_refused") refusals.push([h.tried, h.reason].join(":"));
      if (h.kind === "move" && h.seat === "You") moves.push([h.tick, h.move, h.stacks].join(":"));
    }
    const debt = w.things.owed?.find(r => r.kind === "fine");
    if (debt && booked < 0) booked = tick;
    if (debt && (debt.stacks !== 1 || debt.spent !== asked[0])) throw new Error("wrong debt at " + tick);
    const take = w.things.owedTaken;
    if (take?.kind === "fine" && take.tick !== taken.at(-1)) {
      expect([take.things, take.to, take.spent, take.left]).toEqual([[stack.id], "Sal", asked[0], 0]);
      taken.push(take.tick);
    }
    if (view().seats.You.stacks !== 1 - spent.length || view().seats.Sal.stacks !== before + spent.length)
      throw new Error("wrong transfer at " + tick);
    if (stack.owner !== (taken.length ? "Sal" : "You")) throw new Error("wrong physical owner at " + tick);
    if (spent.length && tick > spent[0]! && !taken.length && !debt) throw new Error("missing debt at " + tick);
    const state = [hand ?? "-", stack.where, stack.owner, view().seats.You.stacks, view().seats.Sal.stacks,
      view().potStacks, debt?.stacks ?? 0, view().stage].join("/");
    if (state !== previous) changes.push(tick + ":" + state);
    previous = state;
  };
  push({ type: "move", x: at[0], y: at[1] });
  while (w.tick < start + 1200 && !w.game.over) {
    if (w.tick === start + 80) presses.push(handsPress({ kind: "fist", man: "Sal" }));
    if (w.tick === start + 320) presses.push(handsPress({ kind: "slap", man: "Sal" }));
    if (w.tick === pressAt) push({ type: "down" });
    step();
  }
  if (across && stack.heldBy) {
    const to = mouse.screenOf(potOf(w.things)[0]!.p)!;
    for (let k = 1; k <= 30; k++) {
      push({ type: "move", x: at[0] + (to[0] - at[0]) * k / 30, y: at[1] + (to[1] - at[1]) * k / 30 });
      step(); step();
    }
    for (let i = 0; i < 20; i++) step();
  }
  if (pressAt !== undefined) { up = w.tick; push({ type: "up" }); }
  for (let i = 0; i < 1450 && !w.game.over; i++) step();
  const said = shop.raisedEvents.filter(e => e.event === "temper.sal.3").map(e => e.tick);
  const result = { label, start, pressAt, grip, asked, spent, booked, up, released, taken, said, moves, refusals,
    changes, before, bank, allIn, returned, owner: stack.owner, at: w.tick };
  console.log("WINDOW", JSON.stringify(result));
  expect(moves).toEqual([]);
  expect(w.things.owed ?? []).toEqual([]);
  expect(stack.heldBy).toBeNull();
  expect(stack.where).toBe("table");
  expect(w.things.list.filter(t => t.id === stack.id)).toHaveLength(1);
  expect(seats.map(s => worthOf(moneyOf(w.things, s)))).toEqual(seats.map(s => view().seats[s].stacks));
  expect(worthOf(potOf(w.things))).toBe(view().potStacks);
  expect(view().potStacks).toBe(pot - returned.reduce((sum, n) => sum + n, 0));
  return result;
};

it("books the last stack once even if the mouse first closes on the debit tick", () => {
  const control = run("no grip");
  expect(control.asked).toHaveLength(1);
  const t = control.asked[0]!;
  const paid = (r: ReturnType<typeof run>) => {
    expect([r.asked, r.spent, r.booked]).toEqual([[t], [t + 1], t + 2]);
    expect(r.allIn).toEqual(["spending"]);
    expect(r.returned).toEqual([1]);
    expect(r.taken).toHaveLength(1);
    expect(r.said).toEqual(r.taken);
    expect(r.owner).toBe("Sal");
  };
  paid(control);
  // Measured with this same real approach: down at 6860, first grip at
  // 6876. Only the input shifts; the assertions read actual contact.
  const down = t - 16;
  const early = run("decision", down);
  expect(early.grip).toBe(t);
  expect([early.asked, early.spent, early.taken, early.said]).toEqual([[], [], [], []]);
  expect(early.owner).toBe("You");
  for (const across of [false, true]) {
    const r = run(across ? "debit across" : "debit on felt", down + 1, across);
    paid(r);
    expect(r.grip).toBe(t + 1);
    expect(r.up).toBeGreaterThan(r.booked);
    expect(r.released).toBeGreaterThan(r.up);
    expect(r.taken[0]).toBeGreaterThan(r.released);
    expect(r.refusals).toEqual(across ? ["push_stacks:not_now"] : []);
  }
  const booked = run("booking", down + 2);
  paid(booked);
  expect(booked.grip).toBe(-1);
  expect(booked.taken).toEqual(control.taken);
}, 240_000);
