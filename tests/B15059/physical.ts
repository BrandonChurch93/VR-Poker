// Input-only §7 route. The aim is a position on the table, never an action
// sent to the shop. Observe the stage BEFORE the engine consumes this tick.
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Thing } from "../../src/core/world";
import { cardOf } from "../../src/game/cards";
import type { GameEvent, HandStage, ManName } from "../../src/game/events";
import { paceSeconds } from "../../src/game/gaps";
import { pokerKeys } from "../../src/hands/shortcuts";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { SHOP_ITEMS } from "../../src/shop/catalog";

export const men = ["Sal", "Vince", "Donnie"] as const;
const seats = [...men, "You"] as const;
const deck = Array.from({ length: 52 }, (_, i) => cardOf(i));
const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };
const price = SHOP_ITEMS.find(i => i.id === "dice")!.price;
export type Phase = Exclude<HandStage, "none" | "keys_offer" | "over">;

export function play(man: ManName, phase: Phase) {
  const n = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
  const { engine } = n, w = engine.world, shop = n.set.shop, keys = pokerKeys();
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  const opening = new Map<string, number>();
  const events: GameEvent[] = [];
  const prompts: [number, string, string, string][] = [];
  const presses: [number, string][] = [];
  const contacts: { tick: number; stage: string; hand: number; id: string; on: string; speed: number }[] = [];
  let buy = -1, served = -1, take = -1, held = 0, grabbed = -1, released = -1, asked = -1;
  let stamped = false, checkCount = 0, endTick = -1, matched = false;
  let releaseStage: HandStage | undefined;
  // The deal input stage is a single tick. Start a normal swing during
  // shuffle, using the take-to-hit durations measured in the ante routes.
  // This predicts timing only: a late or early hit does not pass.
  const swing = { Sal: 141, Vince: 144, Donnie: 128 };
  let dice: Thing[] = [];
  const cue = "hands.throw." + man.toLowerCase();
  const acts: { tick: number; event: string; action: string; since: number; cue?: number }[] = [];
  const aim = tablePort.layout(w).menEyes[man];
  const side = "left";
  n.setSource({ name: "scripted", at(tick, world) {
    const input = hands.at(tick, world);
    const { view, pending, stepNumber } = world.game;
    if (!view || !pending || view.handNumber !== 1) return input;
    const stage = view.stage;
    if (buy < 0 && pending.what === "ante" && pending.actor === "You") {
      buy = tick;
      for (const s of seats) opening.set(s, view.seats[s].dollars + view.seats[s].putInThisHandStacks * config.game.stackValue);
      input.presses.push("shop.buy:dice");
      return input;
    }
    if (served < 0 || tick < served + 120) return input;
    if (pending.actor === "You" && asked !== stepNumber && (stage !== phase || (take >= 0 && hands.idle()))) {
      const press = [...(choices[pending.what] ?? "")].map(k => keys.press(world, k)).find(Boolean);
      if (press) { input.presses.push(press); asked = stepNumber; presses.push([tick, press]); }
    }
    return input;
  } });
  for (let i = 0; i < 20000 && !w.game.over && endTick < 0; i++) {
    const tick = w.tick, view = w.game.view, pending = w.game.pending;
    if (view && pending && view.handNumber === 1) {
      const last = prompts.at(-1);
      if (!last || last[1] !== view.stage || last[2] !== pending.what || last[3] !== pending.actor)
        prompts.push([tick, view.stage, pending.what, pending.actor]);
      const begin = phase === "deal" ? pending.what === "deal" &&
        tick - prompts.at(-1)![0] === Math.round(paceSeconds.shuffle * config.clock.tickHz) - swing[man]
        : view.stage === phase;
      if (served >= 0 && tick >= served + 120 && take < 0 && begin) {
        take = tick;
        hands.add([{ do: "take", hand: side, thing: dice[0].id },
          { do: "toss", hand: side, toward: [aim[0], aim[2]] }, { do: "rest", hand: side }]);
      }
    }
    engine.step(1);
    if (served < 0 && w.shop.bought.length === 1) {
      const uid = w.shop.bought[0].uid;
      dice = w.things.list.filter(t => t.kind === "die" && t.data.bought === uid && t.data.pair === uid);
      if (dice.length === 2 && dice.every(d => d.asleep && d.where === "table")) served = tick;
    }
    const cards = cardsOf(w.things);
    if (cards.length !== 52 || new Set(cards.map(c => c.id)).size !== 52 || cards.some(c => {
      const j = Number(c.data.index), face = deck[j];
      return !face || c.id !== "card." + j || face.rank !== c.data.rank || face.suit !== c.data.suit;
    })) throw Error("deck identity failed on " + tick);
    checkCount++;
    for (const e of w.game.happenings) {
      events.push(e);
      if (e.kind === "hand_ended") {
        endTick = tick;
        const v = w.game.view!;
        matched = worthOf(potOf(w.things)) === v.potStacks &&
          seats.every(s => worthOf(moneyOf(w.things, s)) === v.seats[s].stacks);
      }
    }
    if (take < 0) continue;
    const h = w.hands[side], m = w.hands.more[side];
    if (h.holds === dice[0].id && dice.every(t => t.heldBy === side) && dice[1].data.with === dice[0].id) {
      if (!held) grabbed = tick;
      held++;
    }
    if (m.letGoAt === tick && m.lastHeld === dice[0].id) {
      released = tick;
      releaseStage = view?.stage;
      stamped = h.tracked && dice.every(d => !d.heldBy && d.data.thrown && d.data.throwTick === tick);
    }
    if (released < 0) continue;
    for (const row of w.things.happened)
      if (row.what === "hit" && dice.some(d => d.id === row.id && d.data.throwTick === released))
        contacts.push({ tick, stage: view!.stage, hand: view!.handNumber, id: row.id, on: row.on, speed: row.speed });
    const body = w.men[man], g = body.gesture;
    if (g?.event === cue && g.since != null && !acts.some(a => a.cue === g.cue))
      acts.push({ tick, event: g.event, action: g.id, since: g.since, cue: g.cue });
    if (body.args.includes(cue) && !acts.some(a => a.since === body.actionSince))
      acts.push({ tick, event: cue, action: body.action, since: body.actionSince });
  }
  const payment = events.filter(e => e.kind === "money_spent");
  const paid = payment.length === 1 && payment[0].what === "dice" && payment[0].to === "house" && payment[0].dollars === price;
  const end = events.find(e => e.kind === "hand_ended"), pot = events.find(e => e.kind === "pot_ended");
  const push = events.find(e => e.kind === "pot_pushed");
  const ledger = !!end && !!pot && !!push && JSON.stringify(push.to) === JSON.stringify(pot.winners) &&
    seats.every(s => end.dollarsAfter[s] === opening.get(s)! - (s === "You" ? price : 0)
      + ((pot.shares[s] ?? 0) - pot.putInStacks[s]) * config.game.stackValue);
  const refused = events.filter(e => e.kind === "move_refused");
  const hit = contacts.find(c => c.on === man);
  const heard = shop.heardByHands().filter(h => h.by === "throw" && h.what === "dice.throw_at_man");
  const sent = shop.dispatchedEvents().filter(e => e.event.startsWith("hands.throw."));
  const told = events.filter(e => e.kind === "thing_done" && e.name === cue);
  const reaches = paid && held > 0 && stamped && hit?.stage === phase && hit.hand === 1;
  const routed = !!hit && heard.some(h => h.tick === hit.tick) &&
    sent.some(e => e.man === man && e.event === cue && e.dispatchedTick === hit.tick && e.givenTick === hit.tick + 1) &&
    told.some(e => e.kind === "thing_done" && e.man === man && e.happenedTick === hit.tick && e.tick === hit.tick + 1);
  const responds = reaches && routed && acts.some(a => a.tick >= hit!.tick && (a.cue ?? hit!.tick) === hit!.tick);
  const finishes = paid && ledger && matched && !refused.length && !shop.refusedPresses().length && endTick > released;
  const note = !held || !stamped ? "no verified pair release" : !hit ? "miss" : !reaches ? "wrong stage" :
    !routed ? "contact without matching receipt" : !responds ? "receipt without observed action" :
    !finishes ? "hand or ledger incomplete" : "paid pair, hit, action, settlement";
  return { item: "dice", man, phase, reaches, responds, finishes, note, buy, served, take, grabbed, held,
    released, releaseStage, stamped, ids: dice.map(d => d.id), skipped: hands.skipped, contacts, heard, sent, told, routed, acts,
    payment, opening: Object.fromEntries(opening), pot, pushed: push?.tick, endTick, dollars: end?.dollarsAfter,
    ledger, matched, checkCount, refused, prompts, presses };
}
