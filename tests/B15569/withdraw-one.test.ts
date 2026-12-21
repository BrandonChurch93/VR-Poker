import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Thing, ThingsSlice, Vec3 } from "../../src/core/world";
import { pokerKeys } from "../../src/hands/shortcuts";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { isPastTheLine, moneyOf, potOf, worthOf } from "../../src/scenes/table/money";

// B15569. Two refused tens, only ONE still affordable after the purchase.
// A real withdrawal has to change that count before a fresh A can be used.
it("withdraws one ten for an outstanding price without silently calling with the other", () => {
  const session = startNight({ preset: "night.later", seed: 70, mode: "live", byHands: true, autoplay: false });
  const w = session.engine.world, game = session.set.game.night()!, shop = session.set.shop.engine();
  const mouse = mouseHands(config, tablePort), keys = pokerKeys(), presses: string[] = [];
  session.setSource({ name: "mouse", at(tick, world) {
    const input = mouse.at(tick, world);
    input.presses.push(...presses.splice(0));
    return input;
  } });
  const view = () => w.game.view!;
  const mine = () => moneyOf(w.things, "You");
  const past = () => tablePort.pastTheLine(w).money.map(m => m.id).sort();
  const takes: NonNullable<ThingsSlice["owedTakes"]> = [];
  const rows = () => (w.things.owed ?? []).filter(r => r.what === "hairspray");
  const trace = () => JSON.stringify({ tick: w.tick, pending: w.game.pending, step: w.game.stepNumber,
    bank: view().seats.You.stacks, pot: view().potStacks, call: view().toCallStacks,
    past: past(), told: w.hands.more.reader.toldStacks, credit: view().player.stacksPastTheLine,
    unsettled: w.hands.more.reader.unsettledStacks, moves: w.hands.moves, held: w.shop.held, rows: rows(),
    cash: mine().map(t => [t.id, t.p, t.heldBy]), takes, queue: shop.buying.queue });
  let spent = 0, locked = -1, firstServe = -1;
  const step = () => {
    const tick = w.tick;
    session.engine.step();
    for (const h of w.game.happenings) if (h.kind === "money_spent" && h.to === "house") spent += h.dollars;
    for (const t of w.things.owedTakes ?? []) if (t.tick === tick && t.what === "hairspray") takes.push(t);
    if (w.shop.serve?.item === "hairspray" && firstServe < 0) firstServe = tick;
    const v = view();
    const total = v.order.reduce((sum, s) => sum + v.seats[s].dollars, spent + v.potDollars);
    if (total !== 800 || total !== v.totalDollars) throw Error("cash imbalance " + trace());
    if (locked >= 0 && (w.game.stepNumber !== locked || w.game.pending?.actor !== "You" ||
        w.game.pending.what !== "turn" || w.hands.moves.some(m => m.do === "push_stacks")))
      throw Error("unrequested decision " + trace());
  };
  const run = (n: number, stop?: () => boolean) => {
    for (let i = 0; i < n && !stop?.(); i++) step();
    if (stop && !stop()) throw Error(trace());
  };
  const free = () => !tablePort.playerThingsBusy(w, "money");
  const turn = (what: string) => run(8000, () => w.game.pending?.actor === "You" && w.game.pending.what === what && free());
  const a = () => {
    const stamp = keys.press(w, "a");
    expect(stamp, trace()).toBeTruthy();
    presses.push(stamp!);
    step();
  };
  const knock = () => {
    mouse.push(w.tick, { type: "key", code: "Space", down: true });
    mouse.push(w.tick + 3, { type: "key", code: "Space", down: false });
    run(160);
  };
  const aim = (p: Vec3, n: number) => {
    const [x, y] = mouse.screenOf(p)!;
    mouse.push(w.tick, { type: "move", x, y });
    run(n);
  };
  const pickup = (t: Thing) => {
    aim(t.p, 20);
    mouse.push(w.tick, { type: "down" });
    run(90, () => !!t.heldBy);
    run(12);
  };
  const lay = (x: number, z: number) => {
    aim([x, config.seat.tableHeightM, z], 55);
    mouse.push(w.tick, { type: "up" });
    run(258);
  };
  const nextTen = () => mine().filter(t => t.kind === "stack" && !past().includes(t.id))
    .sort((a, b) => b.p[1] - a.p[1] || a.p[0] - b.p[0])[0]!;
  // The opening of hands.qa4's capped raise, with a mouse ante and a Space knock.
  turn("ante");
  pickup(nextTen());
  lay(-.065, .074);
  turn("turn");
  expect(view().toCallStacks, trace()).toBe(0);
  knock();
  turn("turn");
  expect(view(), trace()).toMatchObject({ handNumber: 1, stage: "before_draw", raisesLeftThisRound: 0,
    toCallStacks: 3, seats: { You: { dollars: 190 } } });
  for (const item of ["boombox", "boombox", "boombox", "lighter"]) {
    const target = w.shop.bought.length + 1;
    presses.push("shop.buy:" + item);
    run(5400, () => w.shop.bought.length === target);
    expect(w.shop.bought.at(-1)?.item).toBe(item);
    run(180);
  }
  expect([spent, view().seats.You.dollars, mine().map(t => t.kind)]).toEqual([160, 30, ["stack", "stack", "stack"]]);
  const before = view(), prompt = w.game.stepNumber, from = game.events.length;
  const events = () => game.events.slice(from);
  const calls = () => events().filter(h => h.kind === "move" && h.seat === "You");
  const refusals = () => events().filter(h => h.kind === "move_refused");
  const keep = nextTen();
  pickup(keep);
  lay(-.065, .074);
  expect(past(), trace()).toEqual([keep.id]);
  const withdraw = nextTen();
  pickup(withdraw);
  lay(keep.p[0], keep.p[2]);
  const spare = nextTen();
  const offered = [keep.id, withdraw.id].sort();
  expect(past(), trace()).toEqual(offered);
  for (const t of [keep, withdraw]) expect(isPastTheLine([t.p[0], t.p[2]])).toBe(true);
  expect(new Set([...offered, spare.id]).size).toBe(3);
  expect(refusals()).toMatchObject([{ reason: "too_few" }, { reason: "too_few" }]);
  expect(w.game.stepNumber).toBe(prompt);
  locked = prompt;
  presses.push("shop.buy:hairspray");
  step();
  const order = shop.buying.queue.find(o => o.itemId === "hairspray")!;
  expect(order, trace()).toMatchObject({ paid: false, paidDollars: 20 });
  const { uid, orderId } = order;
  run(5400, () => takes.length === 1 && free());
  const debit = takes[0].spent, row = takes[0].n;
  const purchases = () => events().filter(h => h.kind === "money_spent");
  expect(purchases()).toMatchObject([{ tick: debit, stacks: 2, dollars: 20, to: "house", what: "hairspray" }]);
  expect(order).toMatchObject({ uid, orderId, paid: true, phase: "taking_payment" });
  expect(w.shop.held).toEqual([{ uid, item: "hairspray", stacks: 2 }]);
  expect((w.shop as { priceDue?: string }).priceDue).toBe(uid);
  expect(w.shop.orders).toMatchObject([{ uid, item: "hairspray" }]);
  expect(rows()).toMatchObject([{ n: row, spent: debit, stacks: 1, aim: null }]);
  expect(takes).toMatchObject([{ things: [spare.id], left: 1 }]);
  expect([view().seats.You.stacks, view().player.stacksPastTheLine, past()]).toEqual([1, 2, offered]);
  console.log("B15569 partial", orderId, uid, trace());
  a();
  expect(w.hands.moves).toEqual([]);
  knock();
  expect(refusals().map(h => h.reason)).toEqual(["too_few", "too_few", "knock_facing_a_bet"]);
  expect(past()).toEqual(offered);
  pickup(withdraw);
  expect(w.hands.more.reader.unsettledStacks).toBe(1);
  a();
  expect(w.hands.moves).toEqual([]);
  expect(withdraw.heldBy).not.toBeNull();
  expect([view().player.stacksPastTheLine, past(), takes.length]).toEqual([2, [keep.id], 1]);
  console.log("B15569 held", trace());
  lay(-.22, .34);
  run(5400, () => w.shop.bought.some(b => b.uid === uid) && free());
  run(180);
  expect(takes).toMatchObject([spare, withdraw].map((t, i) => ({
    n: row, hand: "Sal", to: "house", kind: "purchase", spent: debit, things: [t.id], left: 1 - i,
  })));
  expect(firstServe).toBeGreaterThan(takes[1].tick);
  expect(w.shop.bought.filter(b => b.uid === uid)).toMatchObject([{ item: "hairspray" }]);
  expect(w.things.list.filter(t => t.id === uid)).toMatchObject([{ kind: "hairspray", where: "table" }]);
  expect([w.shop.held, rows(), shop.buying.queue, shop.givenBack, calls()]).toEqual([[], [], [], [], []]);
  expect([past(), mine().map(t => t.id), w.hands.more.reader.toldStacks, view().player.stacksPastTheLine])
    .toEqual([[keep.id], [keep.id], 1, 1]);
  expect([view().seats.You.stacks, view().potStacks, view().toCallStacks]).toEqual([1, before.potStacks, 3]);
  console.log("B15569 withdrawn", trace());
  // The price is now physically complete. Only a new, deliberate A can call.
  const at = w.tick, cap = before.seats.You.putInThisRoundStacks + 1;
  const refunds = before.order.flatMap(seat => {
    const stacks = before.seats[seat].putInThisRoundStacks - cap;
    return stacks > 0 ? [{ tick: at, seat, stacks, dollars: stacks * config.game.stackValue }] : [];
  });
  const physical = () => [...potOf(w.things), ...before.order.flatMap(s => moneyOf(w.things, s))].map(t => t.id).sort();
  const ids = physical();
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids).toContain(keep.id);
  for (const t of [spare, withdraw]) expect(ids).not.toContain(t.id);
  locked = -1;
  a();
  expect(w.hands.moves).toEqual([{ do: "push_stacks", stacks: 0 }]);
  expect(calls()).toMatchObject([{ tick: at, move: "call", stacks: 1, dollars: 10, allIn: true }]);
  expect(events().filter(h => h.kind === "player_all_in")).toMatchObject([{ tick: at, by: "call", amountStacks: cap }]);
  expect(events().filter(h => h.kind === "stacks_returned")).toMatchObject(refunds);
  expect(view().potStacks).toBe(before.potStacks + 1 - refunds.reduce((sum, r) => sum + r.stacks, 0));
  for (const seat of before.order) {
    const gain = refunds.find(r => r.seat === seat)?.stacks ?? 0;
    expect(view().seats[seat].stacks).toBe(seat === "You" ? 0 : before.seats[seat].stacks + gain);
    expect(worthOf(moneyOf(w.things, seat)), seat).toBe(view().seats[seat].stacks);
  }
  expect(worthOf(potOf(w.things))).toBe(view().potStacks);
  expect(physical()).toEqual(ids);
  console.log("B15569 call", JSON.stringify({ at, uid, orderId, debit, firstServe, keep: keep.id,
    call: calls(), refunds, pot: view().potStacks, owner: keep.owner, spot: keep.data.spot, takes }));
  run(120);
  expect([spent, purchases().length, takes.length, calls().length, mine().length]).toEqual([180, 1, 2, 1, 0]);
  expect(game.result().refereeProblems).toEqual([]);
}, 90000);
