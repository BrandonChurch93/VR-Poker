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

// B15549's two real tens. Here the fold, NOT the purchase, ends our turn.
// The mouse takes the same path on both nights, without a grip in the control.
for (const crossed of [false, true]) it("X then hairspray, " + (crossed ? "settled short" : "both at home"), () => {
  const set = makeSystems({ playerByHands: true });
  const mouse = mouseHands(config, tablePort), keys = pokerKeys();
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
  const cash = () => own().map(t => [t.id, t.p, t.heldBy, t.asleep, t.data.spot]);
  const log = (label: string, data: unknown) => console.log(label, JSON.stringify({ crossed, step: w.tick, data }));
  let spent = 0, returned = 0;
  const step = () => {
    engine.step();
    for (const e of w.game.happenings) {
      if (e.kind === "money_spent" && e.to === "house") spent += e.dollars;
      if (e.kind === "night_ended") returned = e.givenBack ?? 0;
    }
    const v = view();
    const total = v.order.reduce((sum, s) => sum + v.seats[s].dollars, spent + v.potDollars);
    // The engine returns held prices before the final spoken night_ended.
    if (v.totalDollars !== 800 || (!v.nightOver && total !== 800))
      throw Error(JSON.stringify({ tick: w.tick, total, spent, v: v.totalDollars }));
  };
  const run = (ticks: number, stop?: () => boolean) => {
    for (let i = 0; i < ticks && !stop?.(); i++) step();
    if (stop && !stop()) throw Error(JSON.stringify({ tick: w.tick, pending: w.game.pending, spent,
      orders: w.shop.orders, bought: w.shop.bought, cash: cash() }));
  };
  const menu = (...taps: string[]) => {
    for (const tap of taps) { presses.push("shop." + tap); run(45); }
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
  if (crossed) mouse.push(w.tick, { type: "down" });
  run(90);
  expect(!!offer.heldBy).toBe(crossed);
  run(12);
  aim([-.065, config.seat.tableHeightM, .074], 55);
  if (crossed) mouse.push(w.tick, { type: "up" });
  run(42 + 258);
  menu("card.pick", "category:Bad ideas", "tile:hairspray");
  const before = view();
  const refusal = crossed ? [{ tried: "push_stacks", reason: "too_few" }] : [];
  expect(events().filter(h => h.kind === "move_refused")).toMatchObject(refusal);
  expect(w.game.stepNumber).toBe(prompt);
  expect(before).toMatchObject({ turn: "You", toCallStacks: 2, seats: { You: { dollars: 20 } },
    player: { stacksPastTheLine: Number(crossed), allIn: false } });
  expect(past()).toEqual(crossed ? [offer.id] : []);
  expect(offer).toMatchObject({ owner: "You", where: "table", heldBy: null, asleep: true });
  expect(isPastTheLine([offer.p[0], offer.p[2]])).toBe(crossed);
  expect(w.hands.more.reader.toldStacks).toBe(Number(crossed));
  const fold = w.tick, x = keys.press(w, "x");
  log("before X", { fold, prompt, x, cash: cash(), past: past(), pot: before.potStacks, spent,
    refusals: events().filter(h => h.kind === "move_refused") });
  expect(x).toBeTruthy();
  presses.push(x!);
  step();
  log("after X", { input: w.hands.moves, events: w.game.happenings, cash: cash(), past: past(),
    credit: view().player.stacksPastTheLine, pot: view().potStacks, pending: w.game.pending });
  expect(w.hands.more.reader.shortcutFoldTick).toBe(fold);
  expect(events().filter(h => h.kind === "move" && h.seat === "You")).toMatchObject([
    { tick: fold, move: "fold", stacks: 0 },
  ]);
  expect(view()).toMatchObject({ seats: { You: { folded: true, dollars: 20 } },
    player: { stacksPastTheLine: 0, allIn: false }, potStacks: before.potStacks });
  expect(own().map(t => t.id).sort()).toEqual(ids);
  const shop = set.shop.engine(), buy = w.tick;
  presses.push("shop.buy");
  step();
  log("Buy", { buy, queue: shop.buying.queue, spent, held: w.shop.held, events: w.game.happenings });
  const order = shop.buying.queue.find(o => o.itemId === "hairspray")!;
  expect(order).toMatchObject({ paidDollars: 20, paid: false });
  const { uid } = order;
  const debt = () => w.things.owed?.find(r => r.what === "hairspray");
  const takes: NonNullable<ThingsSlice["owedTakes"]> = [];
  let last = "", held = false, serve = -1, delivered = -1, ended = -1, next = -1;
  // Buy is the last input. Observe the next player prompt, including its
  // normal no-input timeout and the dealer's return of any held price.
  for (let i = 0; i < 7200 && (ended < 0 || w.tick <= ended + 180); i++) {
    const tick = w.tick;
    step();
    const owed = debt();
    for (const t of w.things.owedTakes ?? []) if (t.tick === tick && t.what === "hairspray") takes.push(t);
    const holding = w.shop.held.find(h => h.uid === uid);
    if (holding?.item === "hairspray" && holding.stacks === 2 && order.paid) held = true;
    if (serve < 0 && w.shop.serve?.uid === uid) serve = tick;
    if (delivered < 0 && w.shop.bought.some(b => b.uid === uid)) delivered = tick;
    if (w.game.happenings.some(h => h.kind === "night_ended")) ended = tick;
    if (next < 0 && w.game.pending?.actor === "You") {
      next = tick;
      log("next prompt", { tick, pending: w.game.pending, hand: view().handNumber,
        stakeAvailable: !!keys.press(w, "y"), bank: view().seats.You.dollars, cash: cash(), owed,
        gate: computeServeGate(w).handTakes, held: w.shop.held, delivered });
    }
    if (w.game.happenings.some(h => h.kind === "money_spent")) log("debit", {
      tick, events: w.game.happenings, cash: cash(), held: w.shop.held, owed, orders: w.shop.orders,
      priceDue: (w.shop as { priceDue?: string }).priceDue, pot: view().potStacks });
    const state = JSON.stringify({ uid, phase: order.phase, holding, debt: owed && [owed.n, owed.stacks, owed.take?.things],
      pending: w.game.pending, stage: view().stage, bank: view().seats.You.dollars,
      own: own().map(t => t.id), past: past(), serve, delivered, ended });
    if (state !== last) console.log("transition", tick, state);
    last = state;
  }
  const debits = events().filter(h => h.kind === "money_spent");
  const receipts = w.shop.bought.filter(b => b.uid === uid);
  const physical = w.things.list.filter(t => t.id === uid);
  const terminal = events().filter(h => h.kind === "night_ended");
  const bank = view().seats.You.dollars;
  const total = view().order.reduce((sum, s) => sum + view().seats[s].dollars, spent - returned + view().potDollars);
  log("outcome", { fold, buy, debits, takes, next, serve, delivered, receipts, physical: physical.map(t => [t.id, t.kind, t.where]),
    terminal, bank, total, spent, returned, givenBack: shop.givenBack, cash: cash(), held: w.shop.held,
    past: past(), debt: debt(), queue: shop.buying.queue, referee: night.result().refereeProblems,
    milestones: events().filter(h => ["keys_offered", "keys_kept", "hand_ended", "move_refused", "player_all_in"].includes(h.kind)) });
  expect(events().filter(h => h.kind === "move_refused")).toMatchObject(refusal);
  expect(events().filter(h => h.kind === "player_all_in")).toEqual([]);
  expect(debits).toMatchObject([{ to: "house", what: "hairspray", stacks: 2, dollars: 20 }]);
  expect(debits[0].tick).toBeGreaterThan(buy);
  expect([spent, held, total]).toEqual([170, true, 800]);
  expect(next).toBeGreaterThan(fold);
  expect(terminal).toMatchObject([{ reason: "kept_keys" }]);
  expect(ended).toBeGreaterThan(next);
  expect(night.result().refereeProblems).toEqual([]);
  for (const s of before.order) expect(worthOf(moneyOf(w.things, s)), s).toBe(view().seats[s].stacks);
  expect(worthOf(potOf(w.things))).toBe(view().potStacks);
  expect(takes.flatMap(t => t.things).sort(), "both free tens must pay after X").toEqual(ids);
  for (const t of takes) expect(t).toMatchObject({ kind: "purchase", hand: "Sal", to: "house", spent: debits[0].tick });
  expect(takes.at(-1)?.left).toBe(0);
  expect(serve).toBeGreaterThan(takes.at(-1)!.tick);
  expect(delivered).toBeGreaterThan(serve);
  expect(delivered).toBeLessThan(ended);
  expect(receipts).toMatchObject([{ item: "hairspray" }]);
  expect(physical).toMatchObject([{ kind: "hairspray" }]);
  expect([bank, returned, debt(), w.shop.held, shop.buying.queue, shop.givenBack]).toEqual([0, 0, undefined, [], [], []]);
}, 120000);
