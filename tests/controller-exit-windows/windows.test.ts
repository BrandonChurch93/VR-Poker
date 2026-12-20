import { expect, it } from "vitest";
import { tableLine } from "../../src/capture/pagewords";
import { config } from "../../src/core/config";
import { cardsOf, placeOf } from "../../src/scenes/table";
import { handOf } from "../../src/scenes/table/cards";
import { computeServeGate } from "../../src/shop/system";
import { dealCounts, DEAL_ID } from "../../src/sound/deal";
import { swapExitControllers } from "../swap-exit-controllers";

// Published worlds, not event stamps. Fixed independently of the observed path:
// Sal's purchase take ends at 3140, then the table publishes his deal to You.
const P = 3141, launch = P + 13, felt = P + 36, cue = P + 42, settle = P + 53;
const historical = [3137, 3138, 3149, 3150, 3151, 3166, 3175, 3181, 3191];
const exits = new Set([
  0, 3136, ...historical, ...historical.map(t => P + (t - 3137)),
  // pathT0 is a separate boundary: still stationary there AND one world later.
  P + 11,
  ...[P, launch, felt, cue, settle].flatMap(t => [t - 1, t, t + 1]),
]);
if (exits.size !== 30) throw Error("expected 30 distinct controller draw cases");
const [x, z] = placeOf("deck").at;
const four = ["card.22", "card.3", "card.6", "card.14"];
const stack = "stack.You.12";

it.each([...exits].sort((a, b) => a - b))("controller draw: watch exit %i (0 stays)", exit => {
  const stop = exit <= 3136 ? 3887 : 3999;
  const scheduled = !exit || exit > P, keep = !exit || exit >= launch;
  const presses: string[] = [], requests: number[] = [], paid: number[][] = [], swaps: number[][] = [];
  const reports: number[][] = [], returns: number[] = [], arrived = new Map<string, number>();
  let checked = 0, onPile = 0, firstTouch = 0;
  const replay = swapExitControllers(!!exit, w => {
    const t = w.tick, cards = cardsOf(w.things), wait = w.things.waitingSwap;
    if (++checked !== t || cards.length !== 52 || new Set(cards.map(c => c.id)).size !== 52)
      throw Error("deck or clock at " + t);
    for (const p of w.hands.presses) presses.push(t + ":" + p);
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") throw Error("refused at " + t);
      if (e.kind === "cards_swapped" && e.seat === "You") swaps.push([t, e.count]);
      if (e.kind === "money_spent") {
        expect(e).toMatchObject({ tick: 2836, what: "beer", to: "house", stacks: 1 });
        paid.push([t, e.dollars]);
      }
      if (e.kind === "player_left") {
        expect(e.tick).toBe(exit - 1);
        reports.push([t, e.givenBack ?? 0, e.dollars]);
      }
      if (e.kind === "night_ended") reports.push([t, e.givenBack ?? 0, e.playerDollars]);
    }
    if (t === 2372) expect(handOf(w.things, "You").map(c => c.heldBy)).toEqual(Array(5).fill("right"));
    for (const spend of w.shop.spends) {
      expect(spend).toMatchObject({ to: "house", what: "beer", stacks: 1 });
      requests.push(t);
    }
    if (t < 2801) return;
    const sal = w.men.Sal, gone = !!exit && t >= exit;
    if (t <= 2836) {
      const gate = computeServeGate(w);
      expect(!!gate.holdNewPrice).toBe(t < 2836);
      expect(gate.openingSquare || gate.repeatOf).toBeFalsy();
      if (t < 2836) expect(sal).toMatchObject({ action: "nudge", actionSince: 2788, actionUntil: 2836 });
      else expect(sal.action).toBe("idle");
    }
    if (w.game.view?.seats.You.dollars !== (t < 2837 || gone ? 190 : 180)) throw Error("balance at " + t);
    if (t >= 2840 && t < 3140 && !gone &&
        (sal.action !== "take the money" || sal.args[0] !== "purchase" || sal.actionSince !== 2840 || sal.actionUntil !== 3140))
      throw Error("dealer not collecting at " + t);
    if (t === 3140 && !gone) expect(sal).toMatchObject({ action: "deal the draw", actionSince: 3140, args: ["You", 1] });
    // The cash transfer is stamped 2960 and visible for the first time in world 2961.
    if (w.things.owedTakes?.length) firstTouch ||= t;
    if (t === 2961) expect(w.things.owedTakes).toMatchObject([
      { tick: 2960, spent: 2836, hand: "Sal", what: "beer", things: [stack], left: 0 },
    ]);
    if (t < 2914) return;
    const ids = handOf(w.things, "You").map(c => c.id);
    if (t < P && !gone) {
      expect(wait).toMatchObject({ seat: "You", hand: 1, since: 2913, dealt: null });
      expect(ids).toEqual(four);
    }
    for (const id of ids) if (!four.includes(id) && !arrived.has(id)) arrived.set(id, t);
    if ((gone || t === 3887) && wait) throw Error("stale exchange at " + t);
    // Two ledger reports, one actual return of the same physical stack.
    const back = w.things.owedBack;
    if (back && back.tick === t - 1) {
      expect(back).toMatchObject({ hand: "Sal", to: "You", stacks: 1, things: [stack] });
      returns.push(t);
    }
    if (gone) {
      const s = w.things.list.find(o => o.id === stack)!;
      if (s.data.owedBack === exit && s.owner === "You" && s.where === "table" && s.data.spot === "pile" && !s.data.path)
        onPile ||= t;
      else if (onPile) throw Error("lost refund at " + t);
    }
    if (t < 3135) return;
    const c = cards.find(o => o.id === "card.33")!, d = dealCounts(w);
    if (t === 3135) expect(d).toMatchObject({ sounds: 21, waiting: 0 });
    if (t === P && scheduled) {
      expect(wait?.dealt).toBe(3140);
      expect(c.data).toMatchObject({ path: true, pathT0: P + 11, pathFly: 24, pathSlide: 17, toFaceUp: false });
    }
    // An unlaunched path disappears on the very exit frame. A launched card
    // and its delayed sound finish even if the watch is pressed in flight.
    const assigned = t >= P && (keep || !gone);
    const moved = keep && t >= launch, down = keep && t >= settle;
    if (!assigned && (c.data.spot !== "deck" || c.data.seat || c.owner)) throw Error("stale card at " + t);
    if (!!c.data.path !== (assigned && !down) || (c.p[0] !== x || c.p[2] !== z) !== moved ||
        (moved && c.p[1] <= .74016) !== (keep && t >= felt) ||
        (moved && c.asleep && !c.data.path && c.where === "table") !== down || c.data.faceUp !== false)
      throw Error("draw position or face at " + t);
    if ((exit || t <= settle) && d.waiting !== Number(assigned && t < cue)) throw Error("pending cue at " + t);
    if (gone && (t === exit || t === stop || t === settle - 1 || t === settle)) {
      const note = tableLine(w, config.game.stackValue);
      expect(note).toContain(", over | ");
      expect(/\b(?:10|[2-9JQKA])[cdhs]\b/.test(note), note).toBe(down);
    }
    if (t === stop) {
      expect(d.waiting).toBe(0);
      const plays = w.sound.events.filter(s => s.id === DEAL_ID && s.action === "play" && s.tick >= 3135 &&
        (exit || s.source === "seat:You"));
      expect(plays.map(s => [s.tick + 1, s.source])).toEqual(keep ? [[cue, "seat:You"]] : []);
    }
  }, { dwell: Math.max(0, exit - 3136), stop });
  expect(checked).toBe(stop);
  expect(replay.skipped).toEqual([]);
  expect(replay.prefix).toBe("c946ce91b35202b650be06dd745284b4cb155fbfd50746dc90aa932c349fdf0e");
  if (exit === 3136) expect(replay.hash).toBe("a029257d03d6843b69f5f3a81b19fe1cc7e5389788bbd4bb823fc6f8b38c9f50");
  expect(presses).toEqual(["2801:shop.buy:beer", ...(exit ? ["2998:watch.help", exit + ":watch.leave"] : [])]);
  expect([requests, paid, firstTouch, swaps]).toEqual([[2836], [[2837, 10]], 2961, [[2913, 1]]]);
  expect([...arrived]).toEqual(scheduled ? [["card.33", P]] : []);
  expect([replay.held, replay.bought]).toEqual([0, exit ? [] : ["beer"]]);
  expect(reports).toEqual(exit ? [[exit, 10, 190], [3861, 10, 190]] : []);
  expect(returns).toEqual(exit ? [exit + 1] : []);
  expect(onPile).toBe(!exit ? 0 : exit < P ? exit + 49 : 3265);

  if (![launch - 1, launch, settle].includes(exit)) return;
  let ante = 0, dealt = false, final: number[] = [];
  const visit = replay.again(w => {
    const cards = cardsOf(w.things), d = dealCounts(w);
    if (cards.length !== 52 || new Set(cards.map(c => c.id)).size !== 52 || w.things.waitingSwap ||
        w.shop.orders.length || w.shop.held.length || w.shop.bought.length || w.shop.serve || w.hands.presses.length || w.ui.helpOpen)
      throw Error("carryover at " + w.tick);
    for (const e of w.game.happenings) {
      if (["player_left", "move_refused", "cards_swapped", "money_spent"].includes(e.kind)) throw Error(e.kind);
      if (e.kind === "ante_paid" && e.seat === "You") { expect(w.tick).toBe(426); ante += e.dollars; }
      if (e.kind === "deal_done") dealt = true;
    }
    if (!dealt && (w.things.waitingDeal || d.waiting || d.cards || d.sounds || cards.some(c => c.data.path || c.data.spot !== "deck")))
      throw Error("stale flight or cue at " + w.tick);
    final = [w.tick, ante, handOf(w.things, "You").length, d.sounds, w.game.view?.seats.You.dollars ?? 0, w.game.view?.potDollars ?? 0];
  });
  expect(visit).toEqual({ carried: 4, kept: "page", skipped: [] });
  expect(final).toEqual([1300, 10, 5, 20, 190, 40]);
}, 90_000);
