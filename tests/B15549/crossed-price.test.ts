import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import type { ThingsSlice, Vec3 } from "../../src/core/world";
import { pokerKeys } from "../../src/hands/shortcuts";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { isPastTheLine, moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { computeServeGate } from "../../src/shop/system";

// B15549: a refused ten is NOT in the pot. Unlike B15518, the price needs
// both tens. No withdrawal, re-offer or confirmation. Buy is the last input.
it("Sal collects both last tens for hairspray when one is a settled short offer", () => {
  const set = makeSystems({ playerByHands: true });
  const mouse = mouseHands(config, tablePort);
  const keys = pokerKeys();
  const presses: string[] = [];
  const engine = createEngine({ seed: 5, mode: "live", autoplay: false, systems: set.systems,
    source: { name: "mouse", at(tick, world) {
      const input = mouse.at(tick, world);
      input.presses.push(...presses.splice(0));
      return input;
    } },
  });
  const w = engine.world, night = set.game.night()!;
  const view = () => w.game.view!;
  const own = () => moneyOf(w.things, "You");
  const past = () => tablePort.pastTheLine(w).money.map(m => m.id);
  let spent = 0;
  const step = () => {
    engine.step();
    for (const h of w.game.happenings) if (h.kind === "money_spent" && h.to === "house") spent += h.dollars;
    const v = view();
    const total = v.order.reduce((sum, s) => sum + v.seats[s].dollars, spent + v.potDollars);
    if (total !== 800 || total !== v.totalDollars) throw Error("cash mismatch at " + w.tick);
  };
  const run = (ticks: number, stop?: () => boolean) => {
    for (let i = 0; i < ticks && !stop?.(); i++) step();
    if (stop && !stop()) throw Error(JSON.stringify({ tick: w.tick, pending: w.game.pending, spent,
      orders: w.shop.orders, bought: w.shop.bought, cash: own().map(t => [t.id, t.p]) }));
  };
  const menu = (...taps: string[]) => {
    for (const tap of taps) {
      presses.push("shop." + tap);
      run(45);
    }
  };
  const turn = () => run(8000, () => w.game.pending?.actor === "You" && !tablePort.playerThingsBusy(w, "money"));
  for (const k of "aaad") {
    turn();
    const stamp = keys.press(w, k);
    expect(stamp).toBeTruthy();
    presses.push(stamp!);
    step();
    expect(w.hands.moves.length).toBeGreaterThan(0);
  }
  turn();
  expect(view()).toMatchObject({ handNumber: 1, stage: "after_draw", toCallStacks: 2, seats: { You: { dollars: 170 } } });
  for (let n = 1; n <= 3; n++) {
    menu("card.pick", "category:Fun and games", "tile:boombox", "buy", "back", "card.put");
    run(5400, () => w.shop.bought.length === n);
    expect(w.shop.bought.at(-1)?.item).toBe("boombox");
    run(180);
  }
  const aim = (p: Vec3, n: number) => {
    const [x, y] = mouse.screenOf(p)!;
    mouse.push(w.tick, { type: "move", x, y });
    run(n);
  };
  expect(own().map(t => t.kind)).toEqual(["stack", "stack"]);
  const [offer, other] = own().sort((a, b) => b.p[1] - a.p[1] || a.p[0] - b.p[0]);
  const ids = [offer.id, other.id].sort();
  const prompt = w.game.stepNumber, from = night.events.length;
  const events = () => night.events.slice(from);
  aim(offer.p, 20);
  mouse.push(w.tick, { type: "down" });
  run(90, () => !!offer.heldBy);
  run(12);
  aim([-.065, config.seat.tableHeightM, .074], 55);
  mouse.push(w.tick, { type: "up" });
  run(42, () => !offer.heldBy);
  run(258);
  menu("card.pick", "category:Bad ideas", "tile:hairspray");
  const before = view();
  expect(w.game.stepNumber).toBe(prompt);
  expect(events().filter(h => h.kind === "move_refused")).toMatchObject([{ tried: "push_stacks", reason: "too_few" }]);
  expect(before).toMatchObject({ turn: "You", toCallStacks: 2, seats: { You: { dollars: 20 } },
    player: { stacksPastTheLine: 1, allIn: false } });
  expect(own().map(t => t.id).sort()).toEqual(ids);
  expect(past()).toEqual([offer.id]);
  expect(offer).toMatchObject({ owner: "You", where: "table", heldBy: null, asleep: true });
  expect(isPastTheLine([offer.p[0], offer.p[2]])).toBe(true);
  expect(w.hands.more.reader.toldStacks).toBe(1);
  const cap = before.seats.You.putInThisRoundStacks;
  const refunds = before.order.flatMap(seat => {
    const stacks = before.seats[seat].putInThisRoundStacks - cap;
    return stacks > 0 ? [{ seat, stacks, dollars: stacks * config.game.stackValue }] : [];
  });
  const takes: NonNullable<ThingsSlice["owedTakes"]> = [];
  const shop = set.shop.engine();
  const debt = () => w.things.owed?.find(r => r.what === "hairspray");
  const buy = w.tick;
  console.log("B15549 Buy", JSON.stringify({ buy, offer: offer.id, other: other.id, pot: before.potStacks,
    refusals: events().filter(h => h.kind === "move_refused"), refunds }));
  presses.push("shop.buy");
  step();
  const order = shop.buying.queue.find(o => o.itemId === "hairspray")!;
  expect(order).toMatchObject({ paidDollars: 20, paid: false });
  const { uid, orderId } = order;
  let last = "", held = false, row = -1, firstServe = -1;
  // Observe for 90 simulated seconds, including the quiet wait to show.
  // No scripted show, imagined next ante, timeout refund or rescue grip.
  for (let i = 0; i < 5400; i++) {
    const tick = w.tick;
    step();
    if (w.game.happenings.some(h => h.kind === "money_spent")) {
      const { toldStacks, seenStacks, unsettledStacks } = w.hands.more.reader;
      console.log("B15549 debit", JSON.stringify({ tick, settled: past(), toldStacks, seenStacks,
        unsettledStacks: unsettledStacks ?? 0, held: w.shop.held, orders: w.shop.orders,
        priceDue: (w.shop as { priceDue?: string }).priceDue, grips: [w.hands.left.holds, w.hands.right.holds],
        events: w.game.happenings.map(h => h.kind), pending: w.game.pending }));
    }
    const owed = debt();
    if (owed && row < 0) row = owed.n;
    for (const t of w.things.owedTakes ?? []) if (t.tick === tick && t.what === "hairspray") takes.push(t);
    const holding = w.shop.held.find(h => h.uid === uid);
    if (holding?.item === "hairspray" && holding.stacks === 2 && order.paid) held = true;
    if (firstServe < 0 && w.shop.serve?.uid === uid) firstServe = tick;
    const state = JSON.stringify({ uid, orderId, phase: order.phase, paid: order.paid, holding,
      debt: owed && [owed.n, owed.spent, owed.stacks, owed.aim?.thing, owed.take?.things],
      pending: w.game.pending, stage: view().stage, cash: view().seats.You.dollars, pot: view().potStacks,
      own: own().map(t => t.id), past: past(), serve: w.shop.serve?.phase });
    if (state !== last) console.log("B15549 change", tick, state);
    last = state;
  }
  const delivered = w.shop.bought.filter(b => b.uid === uid);
  const can = w.things.list.filter(t => t.id === uid);
  const debits = events().filter(h => h.kind === "money_spent");
  const allIn = events().filter(h => h.kind === "player_all_in");
  const returned = events().filter(h => h.kind === "stacks_returned");
  console.log("B15549 end", JSON.stringify({ tick: w.tick, debits, allIn, returned, takes, owed: debt(),
    firstServe, delivered, can: can.map(t => [t.kind, t.where, t.p]), pending: w.game.pending,
    since: w.game.waitingSince, gate: computeServeGate(w), held: w.shop.held, queue: shop.buying.queue,
    cash: [offer, other].map(t => [t.id, t.owner, t.where, t.p, t.asleep, t.heldBy, t.data.spot]) }));
  expect(debits).toMatchObject([{ to: "house", what: "hairspray", stacks: 2, dollars: 20 }]);
  const debit = debits[0].tick;
  expect([spent, held]).toEqual([170, true]);
  expect(allIn).toMatchObject([{ tick: debit, by: "spending", amountStacks: cap }]);
  expect(returned).toMatchObject(refunds.map(r => ({ ...r, tick: debit })));
  expect(events().filter(h => h.kind === "move" && h.seat === "You")).toEqual([]);
  expect(view().potStacks).toBe(before.potStacks - refunds.reduce((sum, r) => sum + r.stacks, 0));
  expect(view()).toMatchObject({ stage: "showdown", turn: "You", handNumber: 1,
    seats: { You: { dollars: 0 } }, player: { allIn: true, stacksPastTheLine: 0 } });
  expect(w.game.pending).toMatchObject({ actor: "You", what: "show" });
  expect(w.tick - w.game.waitingSince).toBeGreaterThan(config.clock.tickHz);
  expect(row).toBeGreaterThan(0);
  expect(takes.flatMap(t => t.things).sort(), "Sal must take BOTH original tens").toEqual(ids);
  for (const t of takes) expect(t).toMatchObject({ n: row, kind: "purchase", hand: "Sal", to: "house", spent: debit });
  expect(takes.at(-1)?.left).toBe(0);
  expect(firstServe).toBeGreaterThan(takes.at(-1)!.tick);
  expect([debt(), w.shop.held, shop.buying.queue, shop.givenBack]).toEqual([undefined, [], [], []]);
  expect(delivered).toMatchObject([{ item: "hairspray" }]);
  expect(can).toMatchObject([{ kind: "hairspray", where: "table", heldBy: null }]);
  expect(past()).toEqual([]);
  for (const s of before.order) expect(worthOf(moneyOf(w.things, s)), s).toBe(view().seats[s].stacks);
  expect(worthOf(potOf(w.things))).toBe(view().potStacks);
  expect(night.result().refereeProblems).toEqual([]);
}, 90000);
