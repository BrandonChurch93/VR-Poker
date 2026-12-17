// The player of tests/shop.collection.test.ts: one Buy in a whole autoplayed night, every stage of its price read
// from the men's bodies and the talk alone (nothing of the shop's gate is asked). See that file's head.
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { TAKE_ACTION } from "../src/scenes/sal/built/fine";
import { serveWayOf } from "../src/scenes/table/bought";
import { SERVE_HAND_COMES_TICKS } from "../src/shop/buying";
import type { ShopItemId } from "../src/shop/catalog";
import { computeServeGate } from "../src/shop/system";
import { MOMENT } from "../src/talk/data";

/** The shop's bound for a served order, from the press (tests/shop.takeoff-table.test.ts WAIT_BOUND). */
export const SERVED_BY_TICKS = 5_400;

export interface Stages {
  pressed: number; ordered: number; spent: number[]; reach: number; slide: number; bought: number;
  takes: number[]; takeTicks: number; /** Ticks his body is in another action of his own (a step of the game's: the ante called, an ante taken, a deal), by its name. */ hisSteps: Record<string, number>; lines: { id: string; from: number; to: number; ticks: number; outside: number[] }[]; dealTicks: number; residual: number[];
  ordersBefore: number; debits: number;
  /** PRINTED ONLY, never asserted: the gate's own word for each residual tick, and for the reach, the ticks his hand was not at the order and the ticks the shop counted as held for a dated step. */
  residualWhy: Record<string, number>; handAway: number;
  /** Before the reach: lines of his OWN mouth (any level) said while a step of the game's is his to do: a man does not move while he says a line, so his step and the reach behind it wait for the line's end. Each with its own life. */
  ownLines: { id: string; from: number; to: number; ticks: number; outside: number[] }[];
  /** THE REACH, from his body alone (B9767). His hand is at the order while his action is "serve" for it. `comes`: ticks not at it in the reach's first SERVE_HAND_COMES_TICKS (the clock counts them). `away`: later ticks not at it, by the live action his body is in; `awayIdle`: those with his body idle or its action over; `awayRuns`: how many times it left. `stepHeld`: the shop's own count of ticks held for a dated step. `slideNotHis`: ticks of the slide with his hand not at the order. */
  comes: number; away: Record<string, number>; awayTicks: number; awayIdle: number[]; awayRuns: number; stepHeld: number; slideNotHis: number[]; /** What his body does on those ticks, by its action. */ slideBy: Record<string, number>;
  /**
   * THE THING ON THE SLIDE (the lead's B9798 a, B9810), from the table's own way of it (serveWayOf, read on the tick
   * it is made, before any cut). `release`: the tick it comes down on the felt and is let go to its push (the way's
   * downTick), -1 with none seen. `side`: the hand that carries it, 1 his left, -1 his right, 0 by the floor.
   * `restPlanned`: where that way ends. Of the slide's ticks with his hand not at the order: `carryNotHis` those
   * before `release` or with the thing still above the felt (the table lays it a tick after the way's own tick: on
   * `release` it is read 6 mm up), `coastNotHis` those after, the thing on the felt; `coastOff` the coast ticks on which the thing is not on the felt
   * at its own resting height, is in a hand or is gone; `coastSteps` what it moved on each coast tick, in metres.
   * `restAt`, `restWhere`: where it is two ticks after it is his (the table reads the shop a tick late).
   */
  release: number; side: number; restPlanned: [number, number] | null; carryNotHis: number[]; coastNotHis: number[]; coastOff: number[]; coastSteps: number[]; restAt: [number, number] | null; restWhere: string;
  /** Of `debits`, those of the Buys pressed `before` this one (oneBuy's fourth argument); 0 on a night of one Buy. */
  debitsBefore: number;
  /** Every tick of the slide as read after the step: is his hand at the order, his body's action, the thing's place (metres; null with none yet), its height over its resting height, where it is, the hand it is in. PRINTED around a cut (the lead's B9820: "results exactly at cut +/- 1"). */
  slideTrace: { tick: number; his: boolean; action: string; at: [number, number, number] | null; up: number; where: string; heldBy: string | null }[];
}

/** One Buy of `item` on `pressTick` (ticks of the night) in seed's autoplayed night, stepped until the thing is his or the bound is past. `before`: other Buys pressed in the same night (other items, each on its own tick), so that this one is served to a later place. */
export const oneBuy = (seed: number, item: ShopItemId, pressTick: number, before: readonly { item: ShopItemId; press: number }[] = []): Stages => {
  const night = startNight({ preset: "night.later", seed, autoplay: true });
  const w = night.engine.world;
  const shop = night.set.shop.engine();
  night.setSource({ name: "scripted", at: (tick) => { const inputs = stillInputs(tick, config); if (tick - night.startTick === pressTick) inputs.presses.push(`shop.buy:${item}`); for (const b of before) if (tick - night.startTick === b.press) inputs.presses.push(`shop.buy:${b.item}`); return inputs; } });
  const s: Stages = { pressed: pressTick, ordered: -1, spent: [], reach: -1, slide: -1, bought: -1, takes: [], takeTicks: 0, hisSteps: {}, lines: [], dealTicks: 0, residual: [], ordersBefore: 0, debits: 0, residualWhy: {}, handAway: 0, ownLines: [], comes: 0, away: {}, awayTicks: 0, awayIdle: [], awayRuns: 0, stepHeld: 0, slideNotHis: [], slideBy: {}, release: -1, side: 0, restPlanned: null, carryNotHis: [], coastNotHis: [], coastOff: [], coastSteps: [], restAt: null, restWhere: "", debitsBefore: 0, slideTrace: [] };
  let uid = "";
  let restY = 0;
  let thingWas: readonly number[] | null = null;
  let wasAway = false;
  while (s.bought < 0 && w.tick - night.startTick < pressTick + SERVED_BY_TICKS + 2 && !w.game.over) {
    night.engine.step(1);
    const now = w.tick - night.startTick;
    const o = shop.buying.queue.find((q) => q.itemId === item);
    if (now <= pressTick) s.ordersBefore += shop.buying.queue.length + w.shop.bought.length;
    if (s.ordered < 0 && o) s.ordered = now;
    for (const h of w.game.happenings) if (h.kind === "money_spent") { s.debits += 1; if (h.what === item) s.spent.push(now); else if (before.some((b) => b.item === h.what)) s.debitsBefore += 1; }
    if (s.reach < 0 && o?.phase === "reaching_under") s.reach = now;
    if (o?.phase === "reaching_under") {
      const g = computeServeGate(w);
      if (g.salServes !== undefined && g.salServes !== o.uid) s.handAway += 1;
      s.stepHeld = (o as { stepHeldTicks?: number }).stepHeldTicks ?? 0;
      const body = w.men.Sal;
      const atIt = body.action === "serve" && body.args[0] === o.uid;
      if (!atIt && now - s.reach < SERVE_HAND_COMES_TICKS) s.comes += 1;
      else if (!atIt) {
        s.awayTicks += 1;
        if (!wasAway) s.awayRuns += 1;
        if (body.action === "idle" || w.tick >= body.actionUntil) s.awayIdle.push(now);
        else s.away[body.action] = (s.away[body.action] ?? 0) + 1;
      }
      wasAway = !atIt && now - s.reach >= SERVE_HAND_COMES_TICKS;
    }
    if (s.slide < 0 && o?.phase === "sliding") s.slide = now;
    if (o?.phase === "sliding" && !(w.men.Sal.action === "serve" && w.men.Sal.args[0] === o.uid)) { s.slideNotHis.push(now); s.slideBy[w.men.Sal.action] = (s.slideBy[w.men.Sal.action] ?? 0) + 1; }
    if (o?.phase === "sliding") {
      uid = o.uid;
      const thing = w.things.list.find((t) => t && (t.id === o.uid || t.data?.bought === o.uid));
      const way = thing ? serveWayOf(w.things.list, thing) : null;
      if (way && s.release < 0) { s.release = way.downTick - night.startTick; s.side = way.side; s.restPlanned = [way.rest[0], way.rest[2]]; restY = way.down[1]; }
      const at = thing ? [thing.p[0], thing.p[1], thing.p[2]] : null;
      if (!(w.men.Sal.action === "serve" && w.men.Sal.args[0] === o.uid)) {
        if (s.release < 0 || now < s.release || !thing || thing.p[1] - restY > 1e-9) s.carryNotHis.push(now);
        else {
          s.coastNotHis.push(now);
          s.coastSteps.push(at && thingWas ? Math.hypot(at[0] - thingWas[0], at[1] - thingWas[1], at[2] - thingWas[2]) : Number.NaN);
          if (!thing || thing.heldBy !== null || thing.where === "away" || Math.abs(thing.p[1] - restY) > 1e-9) s.coastOff.push(now);
        }
      }
      s.slideTrace.push({ tick: now, his: w.men.Sal.action === "serve" && w.men.Sal.args[0] === o.uid, action: w.men.Sal.action, at: at as [number, number, number] | null, up: thing && s.release >= 0 ? thing.p[1] - restY : Number.NaN, where: thing?.where ?? "", heldBy: thing ? (thing.heldBy as string | null) : null });
      thingWas = at;
    }
    if (w.shop.bought.some((b) => b.item === item)) s.bought = now;
    if (s.spent.length > 0 && s.reach < 0) {
      const sal = w.men.Sal;
      const line = w.talk.speaking.find((l) => l.momentId !== null && MOMENT.get(l.momentId)?.level === 1);
      if (sal.action === TAKE_ACTION && sal.args[0] === "purchase" && w.tick < sal.actionUntil) {
        s.takeTicks += 1;
        if (!s.takes.includes(sal.actionSince - night.startTick)) s.takes.push(sal.actionSince - night.startTick);
      } else if (line) {
        const from = line.startTick - night.startTick;
        let row = s.lines.find((r) => r.id === line.lineId && r.from === from);
        if (!row) { row = { id: line.lineId, from, to: (line.cutTick ?? line.endTick) - night.startTick, ticks: 0, outside: [] }; s.lines.push(row); }
        row.to = (line.cutTick ?? line.endTick) - night.startTick;
        row.ticks += 1;
        if (now < row.from || now > row.to) row.outside.push(now);
      } else if (sal.action === "deal" || w.game.view?.stage === "deal") s.dealTicks += 1;
      else if (sal.action !== "idle" && w.tick < sal.actionUntil) s.hisSteps[`${sal.action}${sal.action === TAKE_ACTION ? ` (${String(sal.args[0])})` : ""}`] = (s.hisSteps[`${sal.action}${sal.action === TAKE_ACTION ? ` (${String(sal.args[0])})` : ""}`] ?? 0) + 1;
      else if (w.game.pending?.actor === "Sal" && w.talk.speaking.some((l) => l.speaker === "Sal" && l.what === "line")) {
        const own = w.talk.speaking.find((l) => l.speaker === "Sal" && l.what === "line")!;
        const from = own.startTick - night.startTick;
        let row = s.ownLines.find((r) => r.id === own.lineId && r.from === from);
        if (!row) { row = { id: own.lineId, from, to: (own.cutTick ?? own.endTick) - night.startTick, ticks: 0, outside: [] }; s.ownLines.push(row); }
        row.to = (own.cutTick ?? own.endTick) - night.startTick;
        row.ticks += 1;
        if (now < row.from || now > row.to) row.outside.push(now);
      } else {
        s.residual.push(now);
        const g = computeServeGate(w);
        const why = g.handTakes?.priceOwed ? "a stack of the price not yet his" : g.handTakes?.busy ? "his hand in a take or a break" : g.salTakesMoney ? "money owed him lies free" : g.tableWaitsOnSal ? "the table waits on him" : g.salDealing ? "he deals" : g.level1TalkActive ? "a level 1 line" : "no word of the gate's";
        s.residualWhy[why] = (s.residualWhy[why] ?? 0) + 1;
      }
    }
  }
  if (s.bought >= 0 && uid) {
    // Every number above is taken; the table lays the thing a tick after the shop calls it his.
    night.engine.step(2);
    const thing = w.things.list.find((t) => t && (t.id === uid || t.data?.bought === uid));
    if (thing) { s.restAt = [thing.p[0], thing.p[2]]; s.restWhere = `${thing.where}${thing.data.path === true ? ", on a way" : ""}${thing.heldBy !== null ? ", in a hand" : ""}`; }
  }
  return s;
};
