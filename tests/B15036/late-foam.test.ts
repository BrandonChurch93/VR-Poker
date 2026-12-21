// Kit 13 §7. Late first-contact rotations missing from shop-reaction-matrix/boundaries.
// Follow that fixture’s real purchase, pin and tracked wrist input. Nothing
// writes game state, injects a shop action or steps a reply queue directly.
import { beforeAll, expect, it } from "vitest";
import { replyWaits } from "../shop-replies/waits";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { HandSide, Quat, Vec3 } from "../../src/core/world";
import { cardOf } from "../../src/game/cards";
import type { GameEvent } from "../../src/game/events";
import { add, cross, dot, lerp3, norm, qMul, qNorm, qSlerp, rot, sub } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { jointsOf } from "../../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardIdOf, cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { MARK_MOMENTS } from "../../src/shop/markhold";
import { manInStream, nozzleOf } from "../../src/shop/stream";
import { readTheList } from "../../src/sound/testing/listread";

const men = ["Vince", "Sal", "Donnie"] as const;
type Man = typeof men[number];
const seats = [...men, "You"] as const;
const prefix = "use.extinguisher.blast.";
const deck = Array.from({ length: 52 }, (_, i) => [`card.${i}`, cardOf(i).rank, cardOf(i).suit]);
beforeAll(async () => { await readTheList(); });

const cases = (["showdown", "pot"] as const).flatMap(stage =>
  (["Sal", "Donnie"] as const).map(first => ({ stage, first })));
it.each(cases)("$stage: $first first from the paid nozzle through the next turn", ({ stage, first }) => {
  // With Sal first we cross his head a second time; with Donnie first
  // we sweep in one direction, right through the middle seat.
  const sweep: Man[] = first === "Sal" ? ["Sal", "Vince", "Donnie"] : ["Donnie", "Sal", "Vince"];
  const night = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, shop = night.set.shop;
  const replies = replyWaits(night);
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  const keys = pokerKeys();
  const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };
  let side: HandSide = "right", place: Vec3 | undefined, turn: Quat = [0, 0, 0, 1];
  let play = false, closed = false, asked = -1;
  night.setSource({ name: hands.name, at(tick, world) {
    const input = hands.at(tick, world);
    if (place) {
      const h = input.hands[side];
      h.wrist = { p: place, q: qMul(turn, h.wrist.q) };
      h.pinch = closed ? 1 : 0;
      h.curl = [h.curl[0], closed ? .9 : .08, h.curl[2], h.curl[3], h.curl[4]];
      h.joints = jointsOf(side, h.wrist, h.pinch, h.curl);
    }
    // Normal desktop poker keys, one keydown per prompt. No shop presses.
    const { pending, stepNumber, view } = world.game;
    if (play && pending?.actor === "You" && stepNumber !== asked && (view?.handNumber === 1 || pending.what === "ante")) {
      const press = [...(choices[pending.what] ?? "")].map(k => keys.press(world, k)).find(Boolean);
      if (press) { input.presses.push(press); asked = stepNumber; }
    }
    return input;
  } });
  const events: GameEvent[] = [];
  const rays: { tick: number; pending?: string; origin: Vec3; direction: Vec3 }[] = [];
  const answered: { man: Man; cause: number; id: string; start: number }[] = [];
  const hits = () => shop.dispatchedEvents().filter(e => e.event.startsWith(prefix));
  const contacts: [string, number, string, number][] = [];
  const lines = new Map<Man, Set<number>>();
  const thawed = new Set<Man>();
  const trace = () => JSON.stringify({ stage, first, contacts, tick: w.tick, pending: w.game.pending,
    hand: w.game.view?.handNumber, last: events.at(-1), heard: shop.heardByHands().map(e => e.what) });
  const balance = () => {
    const v = w.game.view!;
    expect(worthOf(potOf(w.things))).toBe(v.potStacks);
    for (const s of seats) expect(worthOf(moneyOf(w.things, s)), s).toBe(v.seats[s].stacks);
  };
  const step = () => {
    const v = w.game.view, tick = w.tick, pending = w.game.pending?.what;
    engine.step(1);
    replies.sample();
    for (const e of w.game.happenings) {
      events.push(e);
      if (e.kind === "move_refused") throw Error(trace());
      if (e.kind === "hand_ended") {
        balance();
        if (stage === "pot") expect(men.some(m => shop.engine().recovery.men[m].frostedUntilTick !== null), trace()).toBe(true);
      }
    }
    const cards = cardsOf(w.things);
    if (cards.length !== 52 || new Set(cards.map(c => c.id)).size !== 52 ||
        cards.some(c => {
          const face = deck[Number(c.data.index)];
          return !face || face[0] !== c.id || face[1] !== c.data.rank || face[2] !== c.data.suit;
        })) throw Error("deck changed " + trace());
    for (const hit of hits().slice(contacts.length)) {
      expect(hit.dispatchedTick).toBe(tick);
      contacts.push([hit.event, tick, v!.stage, v!.handNumber]);
      const ray = nozzleOf(tool())!;
      rays.push({ tick, pending, origin: [...ray.from], direction: [...ray.along] });
      expect(w.hands[side].holds, trace()).toBe(uid);
      expect(contacts.length, trace()).toBeLessThanOrEqual(3);
      expect(hit.event, trace()).toBe(prefix + sweep[contacts.length - 1].toLowerCase());
    }
    for (const m of men) {
      const line = w.talk.speaking.find(l => l.speaker === m && l.momentId === MARK_MOMENTS.frost[m]);
      if (line) {
        const cause = contacts.find(([id]) => id === prefix + m.toLowerCase());
        if (!cause || line.setOffTick !== cause[1] || !w.shop.marks[m].frostUntil)
          throw Error("unmatched frost reply " + m + trace());
        if (!lines.has(m)) lines.set(m, new Set());
        if (!lines.get(m)!.has(line.startTick))
          answered.push({ man: m, cause: cause[1], id: line.lineId, start: line.startTick });
        lines.get(m)!.add(line.startTick);
      }
      const hit = contacts.find(([id]) => id === prefix + m.toLowerCase());
      if (!hit) continue;
      const until = hit[1] + config.shop.frostThawSeconds * config.clock.tickHz;
      if (shop.engine().recovery.men[m].frostedUntilTick !== (w.tick < until ? until : null))
        throw Error("frost lost or restarted " + m + trace());
      if (w.tick === until) thawed.add(m);
    }
  };
  const wait = (done: () => boolean) => {
    for (let i = 0; i < 30000 && !done() && !w.game.over; i++) step();
    expect(done(), trace()).toBe(true);
  };
  const act = (...steps: ScriptStep[]) => {
    hands.add(steps);
    wait(() => hands.idle());
    expect(hands.skipped).toEqual([]);
  };
  const tap = (target: Extract<ScriptStep, { do: "tap_card" }>["target"]): ScriptStep =>
    ({ do: "tap_card", hand: "right", target });
  wait(() => w.game.pending?.what === "ante" && w.game.pending.actor === "You");
  const initial = w.game.view!;
  act(tap("open"), tap({ category: "Bad ideas" }), tap({ item: "extinguisher" }), tap("buy"), tap("back"));
  wait(() => w.shop.bought.length === 1);
  const { uid } = w.shop.bought[0];
  const tank = w.things.list.find(t => t.id === uid)!;
  wait(() => tank.asleep && tank.where === "table");
  side = tank.p[0] < 0 ? "left" : "right";
  act({ do: "take", hand: side, thing: uid }, { do: "wait", seconds: .3 }, { do: "squeeze", hand: side });
  expect(w.hands[side].holds).toBe(uid);
  // Same wrist/nozzle geometry as frost-in-play; the table keeps moving.
  const tool = () => ({ kind: tank.kind, ...w.hands.more[side].thing! });
  const nozzle = nozzleOf(tool())!, start = w.hands[side].wrist.p;
  const offset = sub(nozzle.from, start), raised: Vec3 = [side === "left" ? -.12 : .16, 1.2, .57];
  const aim = (m: Man) => {
    let q: Quat = [0, 0, 0, 1];
    for (let i = 0; i < 6; i++) {
      const u = rot(q, nozzle.along), v = norm(sub(w.men[m].headDrawn!.p, add(raised, rot(q, offset))));
      q = qMul(qNorm([...cross(u, v), 1 + dot(u, v)]), q);
    }
    return q;
  };
  const move = (m: Man) => {
    const from = turn, p = place ?? start;
    for (let i = 1; i <= 36; i++) {
      turn = qSlerp(from, aim(m), i / 36);
      place = lerp3(p, raised, i / 36);
      step();
    }
    expect(manInStream(w, tool())).toBe(m);
  };
  move(first);
  play = true;
  wait(() => {
    turn = aim(first);
    return w.game.view?.stage === stage && (stage !== "pot" || w.game.pending?.what === "end_hand");
  });
  closed = true;
  step();
  expect(contacts, trace()).toEqual([[prefix + first.toLowerCase(), w.tick - 1, stage, 1]]);
  if (stage === "pot") expect(rays[0].pending).toBe("end_hand");
  for (const m of sweep.slice(1)) move(m);
  closed = false;
  step();
  wait(() => w.game.view?.handNumber === 2 && w.game.pending?.what === "turn" && w.game.pending.actor === "You" &&
    cardsOf(w.things).filter(c => c.owner === "You" && c.asleep && c.data.spot === "row" && !c.data.path).length === 5);
  const pot = events.find(e => e.kind === "pot_ended")!;
  const end = events.find(e => e.kind === "hand_ended")!;
  const ready = w.game.view!;
  const rows = seats.map(seat => ({
    seat, cards: cardsOf(w.things).filter(c => c.owner === seat).map(c => c.id),
    dollars: ready.seats[seat].dollars,
    countedStacks: worthOf(moneyOf(w.things, seat)),
  }));
  console.log("B15036", JSON.stringify({ stage, first, sweep, contacts, rays, answered,
    nextTurn: w.tick, pending: w.game.pending, hand: ready.handNumber, rows,
    potStacks: ready.potStacks, countedPot: worthOf(potOf(w.things)),
    winner: pot.winners, pot: pot.potDollars, ended: end.tick, balances: end.dollarsAfter,
    milestones: events.filter(e => ["showdown_started","pot_ended","pot_pushed","hand_ended","deal_done"].includes(e.kind))
      .map(e => [e.kind, e.tick]), thawed: [...thawed] }));
  expect(pot.endedBy).toBe("showdown");
  expect(events.filter(e => e.kind === "money_spent")).toEqual([expect.objectContaining({ what: "extinguisher", dollars: 40, to: "house" })]);
  const milestones = ["deal_started", "deal_done", "showdown_started", "pot_ended", "pot_pushed", "hand_ended"];
  expect(events.filter(e => milestones.includes(e.kind)).map(e => e.kind)).toEqual([...milestones, ...milestones.slice(0, 2)]);
  expect(events.find(e => e.kind === "pot_pushed")!.to).toEqual(pot.winners);
  for (const s of seats) {
    // When the ante reaches You, the other three antes are already in the pot.
    const opening = initial.seats[s].dollars + initial.seats[s].putInThisHandStacks * config.game.stackValue;
    expect(end.dollarsAfter[s]).toBe(opening - (s === "You" ? 40 : 0) +
      ((pot.shares[s] ?? 0) - pot.putInStacks[s]) * config.game.stackValue);
    const ids = cardsOf(w.things).filter(c => c.owner === s).map(c => c.id);
    expect(ids).toHaveLength(5);
    expect(ids.sort()).toEqual(w.game.view!.seats[s].cards.map(cardIdOf).sort());
  }
  balance();
  expect(shop.heardByHands().filter(e => e.what.startsWith("extinguisher.")).map(e => e.what))
    .toEqual(["extinguisher.pull_pin", "extinguisher.squeeze", "extinguisher.sweep", "extinguisher.sweep", "extinguisher.release"]);
  expect(events.flatMap(e => e.kind === "thing_done" && e.name.startsWith(prefix) ? [[e.name, e.happenedTick]] : []))
    .toEqual(contacts.map(([id, tick]) => [id, tick]));
  expect(contacts.map(([id,,phase,hand]) => [id, phase, hand]))
    .toEqual(sweep.map(m => [prefix + m.toLowerCase(), stage, 1]));
  expect(thawed.size).toBe(3);
  for (const m of men) {
    expect(lines.get(m)?.size, m).toBe(1);
    expect(w.shop.marks[m].frostUntil).toBeNull();
    expect(w.men[m].replies?.waiting.filter(r => r.event.startsWith(prefix)) ?? []).toEqual([]);
  }
  expect(w.shop.blast).toBeNull();
  expect(shop.engine().recovery.displaced).toEqual([]);
  replies.report("B15036/" + stage + "/" + first);
});
