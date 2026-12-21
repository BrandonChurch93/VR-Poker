// Paired paid wagers; B15070 flight with poker input continuing through pickup and release.
import { stroke } from "./stroke";
import { MEN_SOLIDS } from "../../src/scenes/table/things";
import { beforeAll, afterAll, describe, expect, it } from "vitest";
import { Vector3, Quaternion } from "three";
import { seatThree, type SeatedMen } from "../../src/scenes/men/nightwrists.tool";
import { readTheList } from "../../src/sound/testing/listread";
import type { Face } from "../../src/faces/types";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Thing } from "../../src/core/world";
import { cardOf } from "../../src/game/cards";
import type { GameEvent } from "../../src/game/events";
import { pokerKeys } from "../../src/hands/shortcuts";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { SHOP_ITEMS } from "../../src/shop/catalog";

const men = ["Sal", "Vince", "Donnie"] as const;
const seats = [...men, "You"] as const;
const deck = Array.from({ length: 52 }, (_, i) => cardOf(i));
const choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };
const price = SHOP_ITEMS.find(i => i.id === "ball")!.price;
type Side = "Vince" | "Donnie";
type Frame = { tier: string; action: string; until: number; tick: number; hit: number | null; head: Vector3; q: Quaternion; sum: Quaternion; L: Vector3; R: Vector3; blink: number; act?: string; cards: string };
const tiers: SeatedMen[] = [];
afterAll(() => tiers.forEach(s => s.leave()));
const k = config.clock.tickHz / config.clock.puppetStepHz;
function play(man: Side, when: number) {
  const n = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
  const { engine } = n, w = engine.world, shop = n.set.shop, keys = pokerKeys();
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  const opening = new Map<string, number>();
  const events: GameEvent[] = [];
  const frames: Frame[] = [];
  const contacts: { tick: number; stage: string; hand: number; id: string; on: string; speed: number }[] = [];
  let buy = -1, served = -1, take = -1, held = 0, grabbed = -1, released = -1, asked = -1;
  let stamped = false, checkCount = 0, endTick = -1, matched = false;
  const lead = { Vince: 204, Donnie: 197 };
  const side = man === "Donnie" ? "right" : "left";
  let ball: Thing | undefined, swing: ReturnType<typeof stroke> | undefined;
  let start = -1, first = -1, caught = false, free = 0;
  const stamps: unknown[] = [];
  const cue = "use.ball.hit." + man.toLowerCase();
  const acts: { tick: number; event: string; action: string; since: number; cue?: number }[] = [];
  n.setSource({ name: "scripted", at(tick, world) {
    const input = hands.at(tick, world);
    swing?.feed(input.hands[side], tick - start);
    const { view, pending, stepNumber } = world.game;
    if (!view || !pending || view.handNumber !== 1) return input;
    if (buy < 0 && pending.what === "ante" && pending.actor === "You") {
      buy = tick;
      for (const s of seats) opening.set(s, view.seats[s].dollars + view.seats[s].putInThisHandStacks * config.game.stackValue);
      input.presses.push("shop.buy:ball");
      return input;
    }
    if (served < 0 || tick < served + 120) return input;
    if (pending.actor === "You" && asked !== stepNumber) {
      const press = [...(choices[pending.what] ?? "")].map(k => keys.press(world, k)).find(Boolean);
      if (press) { input.presses.push(press); asked = stepNumber; }
    }
    return input;
  } });
  for (let i = 0; i < 20000 && !w.game.over && endTick < 0; i++) {
    const tick = w.tick, view = w.game.view;
    if (tick === when - lead[man]) {
      take = tick;
      hands.add([{ do: "take", hand: side, thing: ball!.id }, { do: "wait", seconds: .4 }]);
    }
    if (take >= 0 && hands.idle() && !swing) {
      start = tick;
      swing = stroke(side, w.hands[side].wrist, ball!.p, MEN_SOLIDS.find(m => m.name === man)!);
    }
    engine.step(1);
    const s = w.men[man];
    if (first < 0 && s.action === (man === "Vince" ? "call" : "push a bet")) first = s.actionSince;
    if (first >= 0 && w.tick % k === 0 && w.tick <= first + 64) for (const seated of tiers) {
      const m = seated.men[man], head = m.root.getObjectByName("head")!;
      const { face } = m.drawAt(w, w.tick) as { face: Face };
      frames.push({ tier: seated.tier, action: s.action, until: s.actionUntil, tick: w.tick, hit: s.startledAt ?? null,
        head: head.getWorldPosition(new Vector3()), q: head.getWorldQuaternion(new Quaternion()).normalize(),
        sum: new Quaternion().fromArray(s.headDrawn!.q).normalize(),
        L: seated.bones[man].L.getWorldPosition(new Vector3()), R: seated.bones[man].R.getWorldPosition(new Vector3()),
        blink: face.blink, act: face.act?.id, cards: s.cards });
      if (when > 0 && w.tick === when + 2*k) {
        // Same pose with only the loose ball removed from consideration.
        const things = { ...w.things, list: w.things.list.filter(t => t.id !== ball!.id) };
        const other = m.drawAt({ ...w, things }, w.tick) as { face: Face };
        expect(other.face.eyes).toEqual(face.eyes);
        expect(other.face.act).toEqual(face.act);
        expect(other.face.blink).toBe(face.blink);
        m.drawAt(w, w.tick);
        expect(head.getWorldQuaternion(new Quaternion()).normalize().angleTo(frames.at(-1)!.q)).toBeLessThan(1e-6);
      }
    }
    if (served < 0 && w.shop.bought.length === 1) {
      const uid = w.shop.bought[0].uid;
      ball = w.things.list.find(t => t.kind === "ball" && t.data.bought === uid && t.id === uid);
      if (ball?.asleep && ball.where === "table") served = tick;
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
    if (h.holds === ball!.id && ball!.heldBy === side) {
      if (!held) grabbed = tick;
      held++;
    }
    if (m.letGoAt === tick && m.lastHeld === ball!.id) {
      released = tick;
      stamped = h.tracked && !ball!.heldBy && ball!.where === "air";
    }
    if (released < 0) continue;
    caught ||= !!w.shop.ballHeld?.some(b => b.id === ball!.id);
    for (const row of w.things.happened)
      if (row.what === "hit" && row.id === ball!.id)
        contacts.push({ tick, stage: view!.stage, hand: view!.handNumber, id: row.id, on: row.on, speed: row.speed });
    if (!contacts.length && ball!.where === "air" && !ball!.heldBy && !h.holds && !ball!.data.path) free++;
    if (contacts.length && tick % k === 0 && tick <= contacts[0].tick + 5*k)
      stamps.push([tick, ball!.where, { ...ball!.data }]);
    const body = w.men[man], g = body.gesture;
    if (g?.event === cue && g.since != null && !acts.some(a => a.cue === g.cue))
      acts.push({ tick, event: g.event, action: g.id, since: g.since, cue: g.cue });
    if (body.args.includes(cue) && !acts.some(a => a.since === body.actionSince))
      acts.push({ tick, event: cue, action: body.action, since: body.actionSince });
  }
  const payment = events.filter(e => e.kind === "money_spent");
  const paid = payment.length === 1 && payment[0].what === "ball" && payment[0].to === "house" && payment[0].dollars === price;
  const end = events.find(e => e.kind === "hand_ended"), pot = events.find(e => e.kind === "pot_ended");
  const push = events.find(e => e.kind === "pot_pushed");
  const ledger = !!end && !!pot && !!push && JSON.stringify(push.to) === JSON.stringify(pot.winners) &&
    seats.every(s => end.dollarsAfter[s] === opening.get(s)! - (s === "You" ? price : 0)
      + ((pot.shares[s] ?? 0) - pot.putInStacks[s]) * config.game.stackValue);
  const refused = events.filter(e => e.kind === "move_refused");
  const hit = contacts.find(c => c.on === man);
  const heard = shop.heardByHands().filter(h => h.by === "throw" && h.what === "ball.throw_at_man");
  const sent = shop.dispatchedEvents().filter(e => e.event.startsWith("use.ball."));
  const told = events.filter(e => e.kind === "thing_done" && e.name === cue);
  const reaches = paid && held > 0 && stamped && hit?.tick === when && hit.hand === 1;
  const routed = !!hit && heard.some(h => h.tick === hit.tick) &&
    sent.some(e => e.man === man && e.event === cue && e.dispatchedTick === hit.tick && e.givenTick === hit.tick + 1) &&
    told.some(e => e.kind === "thing_done" && e.man === man && e.happenedTick === hit.tick && e.tick === hit.tick + 1);
  const responds = reaches && routed && acts.some(a => a.tick >= hit!.tick && (a.cue ?? hit!.tick) === hit!.tick);
  const finishes = paid && ledger && matched && !refused.length && !shop.refusedPresses().length && endTick > released;
  return { stamps, first, caught, free, finishes, reaches, responds, frames, contacts, acts, sent, pot: pot?.potDollars, winners: pot?.winners,
    endTick, checkCount, released, grabbed, held, skipped: hands.skipped };
}
beforeAll(async () => {
  await readTheList();
  for (const tier of ["rough", "film"] as const) tiers.push(await seatThree(tier, false));
});
describe.each(["Vince", "Donnie"] as const)("%s paid ball", man => {
  let quiet: ReturnType<typeof play>;
  beforeAll(() => {
    quiet = play(man, -1);
    expect(quiet.finishes).toBe(true);
    expect(quiet.first).toBeGreaterThan(0);
    expect(quiet.contacts).toEqual([]);
  }, 30_000);
  it("reacts during the wager and answers after it", () => {
    const when = quiet.first + 20;
    const { frames, ...result } = play(man, when);
    const rows = frames.filter(f => f.tick >= when && f.tick <= when + 8*k).map(f => {
      const base = quiet.frames.find(b => b.tick === f.tick && b.tier === f.tier)!;
      return { tier: f.tier, t: f.tick, action: f.action, until: f.until, hit: f.hit, act: f.act, blink: f.blink, quietBlink: base.blink,
        headMm: f.head.distanceTo(base.head) * 1000, turn: f.q.angleTo(base.q), hitboxTurn: f.sum.angleTo(base.sum),
        leftMm: f.L.distanceTo(base.L) * 1000, rightMm: f.R.distanceTo(base.R) * 1000, cards: f.cards, same: f.action === base.action && f.cards === base.cards };
    });
    console.log("ball", JSON.stringify({ man, when, ...result, rows }));
    expect(result).toMatchObject({ finishes: true, reaches: true, responds: true, skipped: [], caught: false, pot: quiet.pot, winners: quiet.winners });
    expect(result.free).toBe(when - result.released);
    expect(result.free).toBeGreaterThan(6);
    expect(result.sent).toHaveLength(1);
    expect(result.acts).toHaveLength(1);
    expect(result.acts[0].cue).toBe(when);
    expect(result.sent[0].moment).toBeNull();
    expect(result.acts[0].action).toBe("bounce." + man.toLowerCase());
    expect(result.acts[0].since).toBe(rows[0].until);
    expect(rows.every(r => r.same && r.leftMm < .01 && r.rightMm < .01 && r.cards === "held")).toBe(true);
    for (const tier of tiers) {
      const poses = rows.filter(r => r.tier === tier.tier);
      expect(poses).toHaveLength(9);
      expect(poses[0].action).toBe(man === "Vince" ? "call" : "push a bet");
      expect(poses[1].turn).toBeGreaterThan(.08);
      expect(poses[2].turn).toBeGreaterThan(.13);
      expect(poses.slice(5).every(r => r.turn < .001)).toBe(true);
      expect(poses.every(r => Math.abs(r.hitboxTurn - r.turn) < .000001)).toBe(true);
    }
  });
});
