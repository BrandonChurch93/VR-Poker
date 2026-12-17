// The player of tests/shop.collection.test.ts: one Buy in a whole autoplayed night, every stage of its price read
// from the men's bodies and the talk alone (nothing of the shop's gate is asked). See that file's head.
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { TAKE_ACTION } from "../src/scenes/sal/built/fine";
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
}

/** One Buy of `item` on `pressTick` (ticks of the night) in seed's autoplayed night, stepped until the thing is his or the bound is past. */
export const oneBuy = (seed: number, item: ShopItemId, pressTick: number): Stages => {
  const night = startNight({ preset: "night.later", seed, autoplay: true });
  const w = night.engine.world;
  const shop = night.set.shop.engine();
  night.setSource({ name: "scripted", at: (tick) => { const inputs = stillInputs(tick, config); if (tick - night.startTick === pressTick) inputs.presses.push(`shop.buy:${item}`); return inputs; } });
  const s: Stages = { pressed: pressTick, ordered: -1, spent: [], reach: -1, slide: -1, bought: -1, takes: [], takeTicks: 0, hisSteps: {}, lines: [], dealTicks: 0, residual: [], ordersBefore: 0, debits: 0, residualWhy: {}, handAway: 0, ownLines: [], comes: 0, away: {}, awayTicks: 0, awayIdle: [], awayRuns: 0, stepHeld: 0, slideNotHis: [], slideBy: {} };
  let wasAway = false;
  while (s.bought < 0 && w.tick - night.startTick < pressTick + SERVED_BY_TICKS + 2 && !w.game.over) {
    night.engine.step(1);
    const now = w.tick - night.startTick;
    const o = shop.buying.queue.find((q) => q.itemId === item);
    if (now <= pressTick) s.ordersBefore += shop.buying.queue.length + w.shop.bought.length;
    if (s.ordered < 0 && o) s.ordered = now;
    for (const h of w.game.happenings) if (h.kind === "money_spent") { s.debits += 1; if (h.what === item) s.spent.push(now); }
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
  return s;
};
