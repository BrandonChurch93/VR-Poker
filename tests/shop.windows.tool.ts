// HIS ONE BODY AND THE LINE OF ORDERS, TICK BY TICK: A READ-ONLY INSTRUMENT (the lead's B9843 and B9856, Dec 16-17,
// 2026: "measure the undated windows and first commitments read-only"; "send your 3-night per-row table and the
// working instrumentation for verification ... the press-to-end distribution against unchanged 5400 on 1168, plus
// a normal spaced series of orders (one item at a time before the next)").
//
// A tool, not a test: it asserts nothing, changes no line of the game and wraps no function of it. It plays the
// night of the lead's 1168-gates (night.later, autoplay, the list read as on the page, the head turning every 704
// ticks, items[(n + seed) % 18]) and reads the world after every tick.
//   npx tsx tests/shop.windows.tool.ts 2 1 4                 the lead's series: a press every 300 ticks from 30
//   SERIES=spaced npx tsx tests/shop.windows.tool.ts 2 1 4   one at a time: the next press the tick the line is empty
//   SERIES=none ...                                          no press (the night the others are compared with)
//   TSV=/tmp/dir ...                                         also writes the per-tick log, one file a seed
// WHAT A TICK IS CALLED (his body, world.men.Sal):
//   take   his action "take the money", live          serve  his action "serve", live
//   must   a live action of kind "game" (the men's puppet/actions.ts): the game's own steps of his body
//   free   none of those; by the shop's gate on that tick (computeServeGate): talk (level1TalkActive), game
//          (tableWaitsOnSal, salDealing, dealImminent, salTakesMoney), take-off, or open (no flag)
// A WINDOW is a run of ticks with no must. A must is DATED n ticks ahead when the gate's gameStepDueInTicks was a
// number on each of the n ticks before it began (the shop's hold under the table reads only that).
// THE PLAYER'S TURN: the game's steps in order (world.game.stepNumber), the tick each wait began on; against the
// night with no press, step for step while the two nights wait for the same thing from the same seat: the ticks a
// wait for the player began later than it did there, counted from the wait before it.
// Ticks are the game's own; nothing here is a wall second. A headset: UNKNOWN.
import { mkdirSync, writeFileSync } from "node:fs";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { safeActionOf } from "../src/scenes/sal/puppet/actions";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { computeServeGate } from "../src/shop/system";
import { readTheList } from "../src/sound/testing/listread";

const SERVED_BY_TICKS = 5_400;
const FIRST = 30, EVERY = 300, MOST = 60_000;
const SLIDE = 79, REACH_AND_SLIDE = 228, TAKE_REACH_SLIDE = 528;
type Series = "every300" | "spaced" | "none";

interface Tick {
  t: number; action: string; live: boolean; kind: string; since: number;
  pending: string; step: number; waitSince: number; nextIn: number | null; due: number | null; flags: string;
  queue: { id: string; item: string; phase: string; paid: boolean }[]; ended: boolean;
}
interface Order { n: number; id: string; item: string; from: number; head: number; paid: number; reach: number; slide: number; end: number; last: string }

const headQ = (yaw: number, pitch: number): number[] => {
  const a = (yaw * Math.PI) / 360, b = (pitch * Math.PI) / 360;
  return [Math.cos(a) * Math.sin(b), Math.sin(a) * Math.cos(b), -Math.sin(a) * Math.sin(b), Math.cos(a) * Math.cos(b)];
};

/** The game's own counts of a due step held (src/game/system.ts): for the dealer's hands, and at the gate of the rows by his take. */
interface GameWaits { hands: { take: number; serve: number; swap: number; clear: number; longest: number; let: number; bySeat: Record<string, number> }; rowsByTake: number; rowsBySeat: Record<string, number> }
const play = (seed: number, series: Series): { rows: Tick[]; game: GameWaits } => {
  const night = startNight({ preset: "night.later", seed, autoplay: true });
  const world = night.engine.world, shop = night.set.shop.engine(), start = night.startTick;
  const items = SHOP_ITEMS.map((i) => i.id);
  let pressed = 0, lastPress = -10_000;
  night.setSource({ name: "scripted", at: (tick) => {
    const input = stillInputs(tick, config);
    const now = tick - start, t = now % 704;
    const yaw = t < 600 ? 0 : t < 622 ? Math.min(170, (t - 599) * 8) : t < 682 ? 170 : Math.max(0, 170 - (t - 681) * 8);
    input.head = { p: [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3], q: headQ(yaw, -35 * (1 - yaw / 170)) } as typeof input.head;
    if (series === "every300") {
      const n = (now - FIRST) / EVERY;
      if (n >= 0 && Number.isInteger(n)) input.presses.push("shop.buy:" + items[(n + seed) % items.length]);
    } else if (series === "spaced" && now >= FIRST && shop.buying.queue.length === 0 && (pressed === 0 || now - lastPress >= EVERY)) {
      // One at a time: pressed on the first tick the line is empty (no order ends under EVERY ticks: a take, a
      // reach and a slide are 528). A press that put nothing in the line is followed EVERY ticks later.
      input.presses.push("shop.buy:" + items[(pressed + seed) % items.length]);
      pressed += 1;
      lastPress = now;
    }
    return input;
  } });
  const out: Tick[] = [];
  while (!world.game.over && world.tick - start < MOST) {
    night.engine.step(1);
    const s = world.men.Sal, g = computeServeGate(world);
    const flags = (g.level1TalkActive ? "V" : "") + (g.tableWaitsOnSal ? "W" : "") + (g.salDealing ? "D" : "") + (g.dealImminent ? "I" : "") + (g.salTakesMoney ? "M" : "") + (world.shop.takeOff ? "T" : "") + (g.nightOver ? "N" : "");
    const p = world.game.pending;
    out.push({
      t: world.tick - start, action: s.action, live: s.action !== "idle" && world.tick < s.actionUntil, kind: safeActionOf(s.action).kind, since: s.actionSince - start,
      pending: p ? `${p.what}/${String(p.actor)}` : "-", step: world.game.stepNumber, waitSince: world.game.waitingSince - start,
      nextIn: typeof world.game.nextStepTick === "number" ? world.game.nextStepTick - world.tick : null,
      due: typeof g.gameStepDueInTicks === "number" ? g.gameStepDueInTicks : null, flags,
      queue: shop.buying.queue.map((o) => ({ id: o.orderId, item: o.itemId, phase: o.phase, paid: o.paid === true })),
      ended: (world.game.happenings as readonly { kind: string }[]).some((h) => h.kind === "hand_ended"),
    });
  }
  const hands = night.set.game.dealerHandsWaits();
  const gate = night.set.game.gateWaits();
  const rowsByTake = Object.entries(gate.rows).filter(([k]) => k.split("|")[1] === "take the money").reduce((n, [, v]) => n + v, 0);
  return { rows: out, game: { hands: { take: hands.take, serve: hands.serve, swap: hands.swap, clear: hands.clear, longest: hands.longest, let: hands.let, bySeat: { ...hands.bySeat } }, rowsByTake, rowsBySeat: { ...gate.bySeat } } };
};

const isTake = (r: Tick): boolean => r.live && r.action === "take the money";
const isServe = (r: Tick): boolean => r.live && r.action === "serve";
const isMust = (r: Tick): boolean => r.live && r.kind === "game";
const classOf = (r: Tick): "take" | "serve" | "must" | "talk" | "game" | "takeOff" | "open" =>
  isTake(r) ? "take" : isMust(r) ? "must" : isServe(r) ? "serve" : r.flags.includes("V") ? "talk" : /[WDIM]/.test(r.flags) ? "game" : r.flags.includes("T") ? "takeOff" : "open";

const ordersOf = (rows: readonly Tick[]): Order[] => {
  const by = new Map<string, Order>();
  for (const r of rows) {
    r.queue.forEach((q, i) => {
      let o = by.get(q.id);
      if (!o) { o = { n: by.size + 1, id: q.id, item: q.item, from: r.t, head: -1, paid: -1, reach: -1, slide: -1, end: -1, last: q.phase }; by.set(q.id, o); }
      if (i === 0 && o.head < 0) o.head = r.t;
      if (q.paid && o.paid < 0) o.paid = r.t;
      if (q.phase === "reaching_under" && o.reach < 0) o.reach = r.t;
      if (q.phase === "sliding" && o.slide < 0) o.slide = r.t;
      o.last = q.phase;
    });
    for (const o of by.values()) if (o.end < 0 && !r.queue.some((q) => q.id === o.id)) o.end = r.t;
  }
  return [...by.values()];
};

const spread = (xs: readonly number[]): string => {
  if (xs.length === 0) return "none";
  const s = [...xs].sort((a, b) => a - b);
  const at = (q: number): number => s[Math.min(s.length - 1, Math.floor(q * s.length))]!;
  return `n ${s.length}, least ${s[0]}, median ${at(0.5)}, 9 in 10 under ${at(0.9)}, most ${s[s.length - 1]}`;
};
const count = <K extends string>(into: Record<K, number>, k: K, n = 1): void => { into[k] = (into[k] ?? 0) + n; };

/** The game's waits in order: the step's number, what is waited for, the tick the wait began on. */
const waitsOf = (rows: readonly Tick[]): { step: number; pending: string; at: number }[] => {
  const out: { step: number; pending: string; at: number }[] = [];
  let last = -1;
  for (const r of rows) if (r.step !== last) { last = r.step; out.push({ step: r.step, pending: r.pending, at: r.waitSince }); }
  return out;
};

const report = (seed: number, series: Series, rows: readonly Tick[], game: GameWaits, bare: readonly Tick[] | null, bareGame: GameWaits | null): { waits: number[]; lateRows: number; served: number } => {
  const at = new Map(rows.map((r) => [r.t, r]));
  const orders = ordersOf(rows);
  console.log(`\nSEED ${seed}, series ${series}: the night ${rows[rows.length - 1]!.t} ticks, ${orders.length} orders in the line.`);
  // (1) the rows.
  console.log("  n item | press, head (+ticks from the press), debit, reach, slide, end | press to end | the whole stand by his body: take + serve + must = sum; free in talk, behind a game flag, in a take-off, open | the slide cut");
  const waits: number[] = [];
  const seg = { headToDebit: 0, debitToReach: 0, reachToSlide: 0, slide: 0 };
  let served = 0, late = 0, lateAtHead = 0, bodyOver = 0;
  for (const o of orders) {
    if (o.end < 0) { console.log(`  ${o.n} ${o.item} | pressed ${o.from - 1}: still in the line at the night's end (${o.last})`); continue; }
    const press = o.from - 1, wait = o.end - press;
    waits.push(wait);
    const c = { take: 0, serve: 0, must: 0, talk: 0, game: 0, takeOff: 0, open: 0 };
    for (let t = o.from; t < o.end; t++) { const r = at.get(t); if (r) count(c, classOf(r)); }
    let cut = "no";
    if (o.slide >= 0) {
      served += 1;
      seg.headToDebit += o.paid - o.head; seg.debitToReach += o.reach - o.paid; seg.reachToSlide += o.slide - o.reach; seg.slide += o.end - o.slide;
      for (let t = o.slide; t < o.slide + SLIDE; t++) { const r = at.get(t); if (r && isMust(r)) { cut = `by "${r.action}" ${t - o.slide} ticks in`; break; } }
    }
    const body = c.take + c.serve + c.must;
    const isLate = wait > SERVED_BY_TICKS;
    if (isLate) { late += 1; if (o.head - press > SERVED_BY_TICKS) lateAtHead += 1; if (body > SERVED_BY_TICKS) bodyOver += 1; }
    console.log(`  ${o.n} ${o.item} | ${press}, ${o.head} (+${o.head - press}), ${o.paid}, ${o.reach}, ${o.slide}, ${o.end} | ${wait}${isLate ? " LATE" : ""}${isLate && o.head - press > SERVED_BY_TICKS ? " (late at the head)" : ""}, ${o.slide >= 0 ? "served" : `left in "${o.last}"`} | ${c.take} + ${c.serve} + ${c.must} = ${body}; ${c.talk}, ${c.game}, ${c.takeOff}, ${c.open} | ${o.slide >= 0 ? cut : "-"}`);
  }
  console.log(`  PRESS TO END (ticks): ${spread(waits)}; over ${SERVED_BY_TICKS}: ${late} (late at the head ${lateAtHead}; take + serve + must alone over ${SERVED_BY_TICKS}: ${bodyOver}).`);
  if (served > 0) console.log(`  AT THE HEAD, mean of ${served} served: head to debit ${Math.round(seg.headToDebit / served)}, debit to reach ${Math.round(seg.debitToReach / served)}, reach to slide ${Math.round(seg.reachToSlide / served)}, slide ${Math.round(seg.slide / served)} (uncut: 2 + 300 + 149 + 79).`);
  // (2) the windows and the dates.
  const windows: number[] = [];
  let open = -1;
  let starts = 0, shortDated = 0;
  const shortBy: Record<string, number> = {};
  rows.forEach((r, i) => {
    const prev = i > 0 ? rows[i - 1]! : null;
    if (isMust(r)) {
      if (open >= 0) { windows.push(r.t - open); open = -1; }
      if (!prev || !isMust(prev) || prev.action !== r.action || prev.since !== r.since) {
        starts += 1;
        let ahead = 0;
        for (let k = i - 1; k >= 0 && rows[k]!.due !== null; k--) ahead += 1;
        if (ahead < SLIDE) { shortDated += 1; count(shortBy, r.action); }
      }
    } else if (open < 0) open = r.t;
  });
  console.log(`  WINDOWS between his musts: ${windows.length}; of ${SLIDE} ticks and more ${windows.filter((w) => w >= SLIDE).length}, of ${REACH_AND_SLIDE} and more ${windows.filter((w) => w >= REACH_AND_SLIDE).length}, of ${TAKE_REACH_SLIDE} and more ${windows.filter((w) => w >= TAKE_REACH_SLIDE).length}; ${spread(windows)}.`);
  console.log(`  MUSTS begun: ${starts}; dated under ${SLIDE} ticks ahead: ${shortDated} ${JSON.stringify(shortBy)}.`);
  // (3) a step of the game's past its tick under his take or his serve.
  const held = { take: 0, serve: 0 };
  for (const r of rows) if (r.nextIn !== null && r.nextIn <= 0) { if (isTake(r)) held.take += 1; else if (isServe(r)) held.serve += 1; }
  console.log(`  A STEP OF THE GAME'S PAST ITS TICK: ${held.take} ticks under his take, ${held.serve} under his serve.`);
  console.log(`  THE GAME'S OWN COUNTS of a due step held: for his hands ${JSON.stringify(game.hands)}; at the gate of the rows by his take ${game.rowsByTake} ticks, by seat ${JSON.stringify(game.rowsBySeat)}${bareGame ? `; with no press: for his hands ${JSON.stringify(bareGame.hands)}, by his take ${bareGame.rowsByTake}, by seat ${JSON.stringify(bareGame.rowsBySeat)}` : ""}.`);
  // (4) the player's turn against the night with no press.
  if (bare) {
    const a = waitsOf(bare), b = waitsOf(rows);
    let same = 0;
    while (same < a.length && same < b.length && a[same]!.pending === b[same]!.pending) same += 1;
    const later: number[] = [];
    let worst = { by: 0, at: -1, what: "", body: "" };
    for (let k = 1; k < same; k++) {
      if (!b[k]!.pending.endsWith("/You")) continue;
      const by = (b[k]!.at - b[k - 1]!.at) - (a[k]!.at - a[k - 1]!.at);
      later.push(by);
      if (by > worst.by) {
        const did: Record<string, number> = {};
        for (let t = b[k - 1]!.at; t < b[k]!.at; t++) { const r = at.get(t); if (r) count(did, classOf(r)); }
        worst = { by, at: b[k]!.at, what: `${b[k - 1]!.pending} then ${b[k]!.pending}`, body: JSON.stringify(did) };
      }
    }
    console.log(`  THE PLAYER'S TURN: the two nights wait for the same things for ${same} waits of ${a.length} (no press) and ${b.length}; in them ${later.length} waits for the player; begun later than with no press: ${later.filter((x) => x > 0).length}, earlier: ${later.filter((x) => x < 0).length}; ${spread(later)}${worst.by > 0 ? `; the most, ${worst.by} ticks, before tick ${worst.at} (${worst.what}), his body in it ${worst.body}` : ""}.`);
  }
  return { waits, lateRows: late, served };
};

const main = async (): Promise<void> => {
  const seeds = process.argv.slice(2).map(Number).filter((n) => Number.isFinite(n));
  const series = (process.env.SERIES ?? "every300") as Series;
  console.log((await readTheList()).said);
  const all: number[] = [];
  let late = 0, served = 0;
  for (const seed of seeds.length > 0 ? seeds : [2, 1, 4]) {
    const bare = series === "none" ? null : play(seed, "none");
    const { rows, game } = play(seed, series);
    if (process.env.TSV) {
      mkdirSync(process.env.TSV, { recursive: true });
      writeFileSync(`${process.env.TSV}/windows.${series}.${seed}.tsv`, rows.map((r) => [r.t, r.action, r.live ? 1 : 0, r.kind, r.since, r.pending, r.step, r.waitSince, r.nextIn ?? "-", r.due ?? "-", r.flags || "-", r.queue.map((q) => `${q.id}:${q.item}:${q.phase}:${q.paid ? 1 : 0}`).join("|") || "-", r.ended ? "hand_ended" : "-"].join("\t")).join("\n") + "\n");
    }
    const got = report(seed, series, rows, game, bare ? bare.rows : null, bare ? bare.game : null);
    all.push(...got.waits); late += got.lateRows; served += got.served;
  }
  console.log(`\nALL SEEDS, series ${series}: PRESS TO END (ticks): ${spread(all)}; over ${SERVED_BY_TICKS}: ${late} of ${all.length}; served ${served}.`);
};
void main();
