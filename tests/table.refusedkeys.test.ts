/**
 * THE REFUSED KEYS' WAY HOME COSTS NO TICK OVER 2.0 MS (the lead's B1972 (4), Dec 6, 2026: "the whole step of
 * 100 to 111 ms on one tick about 99 ticks after the button comes up with the keys. On a headset that would be
 * several frames; its true cost there is UNKNOWN. Read it yourself on your tree: which call, how often, by
 * parts of the step; a row: no tick over 2.0 ms in the 200 ticks after a button-up with the keys, seen
 * failing."). Headset: UNKNOWN; every ms here is this machine's.
 *
 * WHAT IT WAS, MEASURED on 1e041168 (seeds 1987, 2, 5, 9; the keys named at the let-go's answer for (0.44, 0)
 * and at (0.3, -0.33)): the keys come to rest 13 and 18 ticks after the button-up; the game refuses them
 * game.commitSeconds (72 ticks) later (index.ts calls sendRefusedHome on its `move_refused`); they lie
 * LET_GO.restTicks (6) more, and on that one tick, once, stepLetGoRest asks slideWay for their way home over
 * the felt: 93 to 117 ms of a step of 95 to 143 ms. There is no way over the felt (the keys' home, at
 * (-0.390, 0.200), is shut in by the player's own stacks for a thing 46 mm wide from its middle), so the
 * search asks every place of the grid it can reach before it says so: 3,653 to 3,679 places asked, 35,307 to
 * 36,478 outline gaps (gapBetween) for them, 9.2 a place. Beside it on the same tick: goalOf 0.62 to 1.38 ms
 * (the home's own place, read against every thing within 0.5 m), liftedWay 2.0 to 4.0 ms (the same asking at
 * each 5 mm of the line), standingOf twice. Then the keys go home by the lifted way.
 *
 * WHAT IS HELD: the keys let go with a place named, by the stroke of tests/table.namedplace; the refusal 72
 * ticks after they have come to rest, by the call the table's show makes; 200 ticks from the button-up, each
 * timed about the table's step. Each run is made three times from the start and the least of the three worst
 * ticks is held to 2.0 ms, all three printed, with a control of plain arithmetic (pieces of about 0.25 ms)
 * timed after every tick (the form the lead ruled for the hands' row, B1950 (2): "the least of the three
 * worsts is bound at 2.0 ms, all three printed. The control loop ... is read beside each run and printed").
 * And what does not move with the machine: the keys lie at their home at the end, on the table.
 *
 * THE WORD FOR "NOTHING HAS MOVED" (the lead's B2029 (3), Dec 6, 2026: "'Nothing has moved' by three sums: say
 * the cost in ms of reading every number instead, on tests/table.refusedkeys. Under 0.2 ms a tick, take the
 * exact reading."). What the keys worked out on the ticks before they leave is used only if the word for where
 * everything lies (letgo.ts, stampOf) is the same on the tick they leave. It was three sums of the other
 * things' numbers, each weighted by the thing's order in the list. MEASURED here on this file's eight runs, 72
 * calls, both readings timed in the same calls, twice: the three sums 0.035 ms a call, worst call 0.24 and 0.27
 * ms; every number bit for bit 0.066 and 0.075 ms a call, worst call 0.35 and 0.89 ms (a first call). One call
 * a tick, on three ticks of a let-go. The row: one thing moved 3d along x and -d along z, where the row's own
 * reading of the three sums of before is the same to the last bit after as before; the word is another.
 * SEEN FAILING on the sums (30cfd86e's letgo.ts with the one line that hands stampOf out): every such move
 * found gave the same word.
 *
 * WHICH READING THE BAR STANDS ON (the lead's B2570 (2), Dec 7, 2026: "a way of reading that holds beside other
 * work with the same bar"; B2659 (2): "yes"; B2320 (3): "say in that row which reading the bar stands on and
 * why"). The bar of 2.0 ms stands on each tick's ms by the clock on the wall LESS WHAT THIS THREAD STOOD
 * WAITING FOR A PROCESSOR inside the tick (Linux: /proc/thread-self/schedstat, its second number, read before
 * and after the tick), the least of three reads' worst ticks as before. Why: the row is to say what the
 * table's step costs. Beside other work a tick is put off the processor for a while and the clock on the wall
 * counts that while as the tick's; the machine says how long the thread stood so, and that is not the step's
 * work. What stays in the reading: everything the step does on this thread, its collections among them, and
 * any slowing by other work that is not waiting. The waiting is taken off only as far as it cannot have fallen
 * outside the tick: the two readings of it stand just outside the tick's two clock readings, and the time
 * between each pair is not taken off. Where the machine does not say the waiting, none is taken off and the
 * reading is the clock's. Both readings and the waiting are printed for every read. The bar is not moved.
 * Headset: UNKNOWN (what a headset's processor makes a tick wait is not read here).
 */
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import type { Card, SeatName } from "../src/game/events";
import * as table from "../src/scenes/table";
import { HAND, LET_GO, SEAT_NAMES, TABLE, cardOfThing, dealHands, deckCards, freePlaceNear, halfOf, hasKind, homeOf, letGoStampOf, sendRefusedHome, system, thingById } from "../src/scenes/table";

const clock = clockNumbers();
const SEEDS = [1987, 2, 5, 9];
/** The bar (B1972, 4): no tick over this, ms. */
const TICK_MS = 2.0;
const READS = 3;
const TICKS = 200;
// Outside the ring, exactly level with the centre is not past the player's line.
// Keep that original request as a control. The timed refusal needs a real crossing,
// even when the nearest free place respects the side requested (B11369, B11624).
const LEVEL: [number, number] = [0.44, 0];
const ASKED: [number, number][] = [[LEVEL[0], -0.001], [0.3, -0.33]];
const STROKE = { ticks: 5, stepM: 2.0 / 60, overM: 0.03 };
/** The keys' own home (layout.ts). */
const HOME: [number, number] = [-0.39, 0.2];

/** The machine's word on this thread's waiting, kept open; -1 where it has none. Read into the same bytes each time: nothing is made on a tick for it. */
let waitFile = -2;
const waitBytes = Buffer.alloc(96);
/** The ms this thread has stood waiting for a processor since it began; -1 where the machine does not say. */
const waitedMs = (): number => {
  if (waitFile === -2) {
    try {
      waitFile = fs.openSync("/proc/thread-self/schedstat", "r");
    } catch {
      waitFile = -1;
    }
  }
  if (waitFile < 0) return -1;
  const n = fs.readSync(waitFile, waitBytes, 0, waitBytes.length, 0);
  // Three numbers with a blank between: the second is the ns waited.
  let i = 0;
  while (i < n && waitBytes[i] !== 32) i++;
  let ns = 0;
  let digits = 0;
  for (i++; i < n && waitBytes[i]! >= 48 && waitBytes[i]! <= 57; i++, digits++) ns = ns * 10 + (waitBytes[i]! - 48);
  return digits > 0 ? ns / 1e6 : -1;
};

const work = (n: number) => {
  let x = 0;
  for (let i = 0; i < n; i++) x += Math.sin(i * 0.001) * Math.cos(x);
  return x;
};

const setUp = (seed: number) => {
  const world: World = emptyWorld(config, seed);
  const ctx: Ctx = { config, random: createRandom(seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
  };
  step(5);
  const deck = deckCards(world.things).reverse().map(cardOfThing);
  const hands = Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((k) => deck[k * SEAT_NAMES.length + s])])) as Record<SeatName, Card[]>;
  step(dealHands(world.things, hands, SEAT_NAMES, 0, clock, 1 / clock.tickHz) + 2);
  return { world, things: world.things, step, tick: () => tick };
};

/**
 * A read's ticks with the waiting taken off (the lead's B2659 (2), Dec 7, 2026): `worst` and `worstTick`, the
 * worst tick so read; `waited`, the ms this thread stood waiting for a processor inside the read's ticks, all
 * told; `inWorst`, the same inside the tick that was worst by the clock on the wall; `readable`, whether the
 * machine says the waiting at all.
 */
interface Off { worst: number; worstTick: number; waited: number; inWorst: number; readable: boolean }
interface Read { off?: Off; worst: number; worstTick: number; over: string[]; rested: number; refusedAt: number; leftAt: number; ends: [number, number]; where: string; ctl: { mid: number; worst: number; over: number }; named: [number, number] }
const releaseKeys = (seed: number, asked: [number, number]) => {
  const n = setUp(seed);
  const t = thingById(n.things, "keys")!;
  const y = TABLE.feltY + STROKE.overM + halfOf(t);
  const seat: [number, number] = [0, 0.3];
  const far = Math.hypot(asked[0] - seat[0], asked[1] - seat[1]);
  const u: [number, number] = [(asked[0] - seat[0]) / far, (asked[1] - seat[1]) / far];
  const at = (k: number): Vec3 => [seat[0] + u[0] * (0.02 + k * STROKE.stepM), y, seat[1] + u[1] * (0.02 + k * STROKE.stepM)];
  const grip = (p: Vec3) => {
    const o = HAND.gripOffset;
    n.world.hands.right.wrist = { p: [p[0] - o[0], p[1] - o[1], p[2] - o[2]], q: [0, 0, 0, 1] as Quat };
  };
  grip(at(0));
  n.world.hands.right.holds = "keys";
  n.step(12);
  expect(t.heldBy, "the keys are in his right hand").toBe("right");
  for (let k = 1; k < STROKE.ticks; k++) { grip(at(k)); n.step(); }
  const own = (table as unknown as { letGoPlace?: typeof freePlaceNear }).letGoPlace ?? freePlaceNear;
  const named = own(n.things, "keys", asked) ?? asked;
  // The button comes up: the place named for that one tick.
  grip(at(STROKE.ticks));
  n.world.hands.right.holds = null;
  const more = n.world.hands.more.right as unknown as { sentTo?: unknown };
  more.sentTo = { id: "keys", at: [named[0], named[1]], tick: n.tick() };
  return { n, t, more, named };
};

const oneRead = (seed: number, asked: [number, number]): Read => {
  const { n, t, more, named } = releaseKeys(seed, asked);
  expect(table.isPastLineOf("You", asked), "request is a stake").toBe(true);
  expect(table.isPastLineOf("You", named), "the free place is past the line too").toBe(true);
  const ms: number[] = [];
  /** Each tick's waiting that cannot have fallen outside it, and the tick's ms less that. */
  const waits: number[] = [];
  const less: number[] = [];
  let readable = true;
  const ctl: number[] = [];
  let rested = -1;
  let refusedAt = -1;
  let leftAt = -1;
  for (let k = 0; k < TICKS; k++) {
    if (k === 1) delete more.sentTo;
    if (rested < 0 && k > 0 && t.asleep && t.data.path !== true && t.where === "table") rested = k;
    if (rested >= 0 && k === rested + Math.round(config.game.commitSeconds * clock.tickHz)) {
      // The game refuses them (index.ts, show, on `move_refused` for stake_keys).
      expect(table.isPastLineOf("You", [t.p[0], t.p[2]]), "the keys came to rest past the line").toBe(true);
      expect(sendRefusedHome(n.things, "keys"), "the keys are marked as refused").toEqual(["keys"]);
      refusedAt = k;
    }
    const a0 = performance.now();
    const w0 = waitedMs();
    const t0 = performance.now();
    n.step();
    const t1 = performance.now();
    const w1 = waitedMs();
    const a1 = performance.now();
    ms.push(t1 - t0);
    if (w0 < 0 || w1 < 0) readable = false;
    const waited = w0 < 0 || w1 < 0 ? 0 : Math.min(t1 - t0, Math.max(0, w1 - w0 - (t0 - a0) - (a1 - t1)));
    waits.push(waited);
    less.push(t1 - t0 - waited);
    if (refusedAt >= 0 && leftAt < 0 && t.data.path === true) leftAt = k;
    const c0 = performance.now();
    work(12000);
    ctl.push(performance.now() - c0);
  }
  const worst = Math.max(...ms);
  const lessWorst = Math.max(...less);
  const sorted = [...ctl].sort((a, b) => a - b);
  return {
    off: { worst: lessWorst, worstTick: less.indexOf(lessWorst), waited: waits.reduce((a, b) => a + b, 0), inWorst: waits[ms.indexOf(worst)]!, readable },
    worst, worstTick: ms.indexOf(worst), over: ms.map((m, k) => `${k}: ${m.toFixed(2)}`).filter((_, k) => ms[k] > TICK_MS), rested, refusedAt, leftAt,
    ends: [t.p[0], t.p[2]], where: t.where, named,
    ctl: { mid: sorted[sorted.length >> 1], worst: sorted[sorted.length - 1], over: ctl.filter((m) => m > TICK_MS).length },
  };
};

describe("the refused keys' way home (letgo.ts, stepLetGoRest; the lead's B1972, 4)", () => {
  it.each(SEEDS)("at the centre line outside the ring the keys are not a stake, seed %i", (seed) => {
    const { n, t, more, named } = releaseKeys(seed, LEVEL);
    expect(table.isPastLineOf("You", LEVEL)).toBe(false);
    expect(table.isPastLineOf("You", named)).toBe(false);
    n.step();
    delete more.sentTo;
    const wait = Math.round(config.game.commitSeconds * clock.tickHz);
    let k = 1;
    for (; k + wait < TICKS && !(t.asleep && !t.data.path && t.where === "table"); k++) n.step();
    expect(k + wait, "rested in time to check the whole commitment window").toBeLessThan(TICKS);
    expect(t.heldBy).toBeNull();
    const rest = [...t.p];
    expect(table.isPastLineOf("You", [t.p[0], t.p[2]])).toBe(false);
    n.step(wait);
    expect(t.p).toEqual(rest);
    expect(sendRefusedHome(n.things, "keys")).toEqual([]);
    expect(t.data.letGoRefused).not.toBe(true);
    n.step(TICKS - k - wait);
    expect(t.where).toBe("table");
    expect(t.p).toEqual(rest);
  });

  it("no tick over 2.0 ms in the 200 ticks after a button-up with the keys, the game refusing them: the least of three reads' worst ticks, each tick less what the thread stood waiting for a processor, on four seeds and two places; the keys lie at their home at the end", { timeout: 120_000 }, () => {
    for (let i = 0; i < 300; i++) work(12000);
    const lines: string[] = [];
    const leasts: { said: string; ms: number }[] = [];
    const notHome: string[] = [];
    for (const seed of SEEDS) for (const asked of ASKED) {
      const reads: Read[] = [];
      for (let k = 0; k < READS; k++) reads.push(oneRead(seed, asked));
      for (const r of reads) {
        expect(r.rested).toBeGreaterThan(0);
        expect(r.refusedAt - r.rested).toBe(Math.round(config.game.commitSeconds * clock.tickHz));
        expect(r.leftAt).toBeGreaterThanOrEqual(r.refusedAt);
      }
      // The bar stands on the ticks with the waiting taken off (see the head); the clock's own least is printed beside it.
      const byClock = Math.min(...reads.map((r) => r.worst));
      const least = Math.min(...reads.map((r) => r.off!.worst));
      const said = `seed ${seed}, the keys named (${reads[0].named[0].toFixed(3)}, ${reads[0].named[1].toFixed(3)}) for (${asked[0]}, ${asked[1]})`;
      leasts.push({ said, ms: least });
      for (const r of reads) if (r.where !== "table" || Math.hypot(r.ends[0] - HOME[0], r.ends[1] - HOME[1]) > 1e-3) notHome.push(`${said}: at (${r.ends[0].toFixed(4)}, ${r.ends[1].toFixed(4)}), ${r.where}`);
      lines.push(`${said}: at rest ${reads[0].rested} ticks after the button-up, refused at ${reads[0].refusedAt}, on their way home from ${reads[0].leftAt}; the worst tick of each read ${reads.map((r) => `${r.worst.toFixed(2)} ms (tick ${r.worstTick})`).join(", ")}; the least ${byClock.toFixed(2)} ms; with the processor's waiting taken off ${reads.map((r) => `${r.off!.worst.toFixed(2)} ms (tick ${r.off!.worstTick}; ${r.off!.inWorst.toFixed(2)} ms waited inside the clock's worst tick, ${r.off!.waited.toFixed(2)} in the read's ticks)`).join(", ")}; the least of these, which the bar stands on, ${least.toFixed(2)} ms${reads.every((r) => r.off!.readable) ? "" : " (the machine does not say the waiting: the clock's)"}; ticks over 2.0 ms by the clock in each read: ${reads.map((r) => `[${r.over.join(", ")}]`).join(" ")}; the control's middle, worst and count over 2.0 ms: ${reads.map((r) => `${r.ctl.mid.toFixed(2)}, ${r.ctl.worst.toFixed(2)}, ${r.ctl.over}`).join("; ")}`);
    }
    const worst = leasts.reduce((a, b) => (b.ms > a.ms ? b : a));
    console.log(`MEASURED the refused keys' way home, the table's step on each of ${TICKS} ticks from the button-up (this machine; Headset: UNKNOWN):\n${lines.join("\n")}\nthe worst of the leasts with the waiting taken off: ${worst.ms.toFixed(2)} ms (${worst.said})`);
    expect(notHome, "the keys lie at their home at the end of every read").toEqual([]);
    expect(leasts.filter((l) => l.ms > TICK_MS).map((l) => `${l.said}: ${l.ms.toFixed(2)} ms`), `no run's least worst tick, the processor's waiting taken off, is over ${TICK_MS} ms`).toEqual([]);
  });

  it("every read says its ticks with the processor's waiting taken off: no worse than by the clock on the wall, the waiting no less than 0 (B2659, 2)", () => {
    const r = oneRead(SEEDS[1]!, ASKED[0]!);
    expect(r.off, "the read's ticks with the waiting taken off").toBeDefined();
    const off = r.off!;
    console.log(`MEASURED seed ${SEEDS[1]}, one read of ${TICKS} ticks (this machine; Headset: UNKNOWN): the worst tick by the clock on the wall ${r.worst.toFixed(2)} ms (tick ${r.worstTick}), ${off.inWorst.toFixed(2)} ms of it waiting for a processor; with the waiting taken off the worst tick ${off.worst.toFixed(2)} ms (tick ${off.worstTick}); the waiting inside the ${TICKS} ticks ${off.waited.toFixed(2)} ms in all; the machine ${off.readable ? "says" : "does not say"} the waiting.`);
    expect(off.worst, "the worst tick with the waiting taken off, ms").toBeGreaterThan(0);
    expect(off.worst, "the worst tick with the waiting taken off is no worse than the worst by the clock on the wall").toBeLessThanOrEqual(r.worst);
    expect(off.waited, "the waiting inside the read's ticks, ms").toBeGreaterThanOrEqual(0);
    expect(off.inWorst, "the waiting inside the worst tick, ms").toBeGreaterThanOrEqual(0);
    expect(off.inWorst, "the waiting inside the worst tick is no more than the tick").toBeLessThanOrEqual(r.worst);
    if (!off.readable) expect(off.worst, "where the machine does not say the waiting, the reading is the clock's").toBe(r.worst);
  });

  it("a thing moved so that the three sums of before are the same to the last bit: the word for where everything lies is another (B2029, 3)", () => {
    const n = setUp(2);
    const list = n.things.list;
    const keys = list.find((t) => t.kind === "keys")!;
    expect(keys, "the keys are on the table").toBeDefined();
    const home = homeOf(n.things, keys);
    /** The three sums as letgo.ts read them before (30cfd86e, stampOf), the row's own writing of them. */
    const sumsOfBefore = (): string => {
      let k = 0;
      let a = 0;
      let b = 0;
      let c = 0;
      for (const g of list) {
        if (!g || g === keys || !hasKind(g.kind)) continue;
        k++;
        a += k * (g.p[0] + 2 * g.p[1] + 3 * g.p[2]);
        b += k * (g.q[0] + 2 * g.q[1] + 3 * g.q[2] + 4 * g.q[3]);
        c += k * (halfOf(g) + (g.where === "table" ? 1 : 0) + (g.heldBy === null ? 2 : 0) + (g.data?.path ? 4 : 0) + (typeof g.data?.takeSince === "number" ? 8 : 0) + (g.data?.tip === true ? 16 : 0));
      }
      return `${k} ${a} ${b} ${c}`;
    };
    const sums = sumsOfBefore();
    const word = letGoStampOf(list, keys, home);
    expect(letGoStampOf(list, keys, home), "the word read twice with nothing moved").toBe(word);
    const same: string[] = [];
    let found = 0;
    const others: Thing[] = list.filter((g) => g && g !== keys && hasKind(g.kind) && g.where === "table");
    for (const g of others) {
      const [x, , z] = g.p;
      // d in steps of 1/4096 m, up to 16 mm: 3d along x and -d along z leave x + 2y + 3z the same in the reals.
      for (let i = 1; i <= 64 && found < 40; i++) {
        const d = i / 4096;
        g.p[0] = x + 3 * d;
        g.p[2] = z - d;
        if (sumsOfBefore() === sums) {
          found++;
          if (letGoStampOf(list, keys, home) === word) same.push(`${g.id} moved ${(3000 * d).toFixed(2)} mm along x and ${(-1000 * d).toFixed(2)} mm along z`);
        }
        g.p[0] = x;
        g.p[2] = z;
      }
    }
    console.log(`MEASURED seed 2, after the deal, ${others.length} other things on the table: ${found} moves of one thing (3d along x, -d along z) leave the three sums of before the same to the last bit; the word for where everything lies is the same after ${same.length} of them`);
    expect(found, "moves found that the three sums of before do not see (the count counts)").toBeGreaterThan(0);
    expect(same, "moves the word does not see").toEqual([]);
    expect(letGoStampOf(list, keys, home), "the word with everything put back").toBe(word);
  });
});
