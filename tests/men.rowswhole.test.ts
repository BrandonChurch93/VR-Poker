// THE ROWS WHOLE (config.game.orderedRowsWhole; the lead's item 116, his rulings of Dec 2, 2026, 3:38 and
// 4:00 PM MT; the manager's M78). With the key true: an action the game orders of Sal runs its built row whole
// before his next ordered action starts (a new order waits in his queue, none is dropped), a man's step waits
// while Sal is inside an ordered row, and the player's step is never held. With the key false (today) the
// nights are the standing ones and nothing of this is written. Whole nights of seeds 2, 3 and 1987.
//
// The built rows' lengths are the scene's (src/scenes/sal/built/seconds.json, read through `drawnSeconds`):
// the numbers printed here move when that file moves. Six whole nights, about 2 minutes.
import { createHash } from "node:crypto";
import { describe, expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { actionOf, drawnSeconds } from "../src/scenes/sal/puppet/actions";
import { CHARACTERS } from "../src/scenes/sal/puppet/api";

const hz = config.clock.tickHz;
const k = hz / config.clock.puppetStepHz;
const SEEDS = [2, 3, 1987] as const;
const LONG = 600_000;
/** The standing readings: the chained sha256 of world.game and world.talk (tests/men.cuts.test.ts prints them). */
// RE-READ on the merge of the join's tip 5a52e082 into agent/rough-bodies (Dec 5, 2026, 7:06 AM MT): the chains
// were e2a102439332e890 / ce02366e72ee7eff / a62cb5907cf039ee (seeds 2 / 1987 / 3) and are the three below; the
// last ticks are the same. MEASURED apart: the chain of world.game alone is the same before and after the merge
// on all three seeds (ea2edb93d2ecbb64 / d1abd424e7e25f96 / e90043609c05ff53); the chain of world.talk alone is
// not (9b388a2f093dd50a / 34d9fd8844c18993 / 797b796a9e5fb894 after). So the game did not move and the talk
// did, with the join's own changes of src/talk (the faces' bd7f06a7 in it), none of them this branch's.
// RE-READ on the merge of agent/rough-bodies 339afd62 with the join's pushed tip ad6669fb (Dec 5, 2026, 12:15 PM
// MT; the lead's B965 (2)): the chains were 3908ea50de4f0f16 / 55e2397091923303 / 7d9f3c93f6967826 (seeds 2 /
// 1987 / 3) and are the three below; the last ticks are the same. MEASURED apart on both trees: the chain of
// world.game alone is the same (the three above); of world.talk the keys `coming` and `memory` chain the same,
// `started`, `speaking` and `said` do not. The mover is the faces' cb7d7f69 (src/talk/system.ts): in a
// silent-length Node night the wordless-row gate reads public/audio/manifest.json, so shipped laugh-cue rows
// are kept where they were skipped (the faces' owner's word, 12:32 PM MT: on seed 2 three rows more, 1,866 to
// 1,869, at ticks 4,066 F1.31 Donnie, 9,244 D1.r03 Sal, 55,576 D2.r04 Vince; nothing else). These three read so
// only on a tree that holds cb7d7f69: on agent/rough-bodies alone, which does not, this test reads the old three.
// SEED 3 WRITTEN ANEW (Dec 6, 2026, 6:49 PM MT; the lead's B1966, points 3 and 5), by the talk's builder: chain
// 27a62477907df844, last tick 96,388 became e29b0a4233f47c91, 96,413. The cause is the talk's c051e3fde: a story's
// needs are asked again each time an entry is about to begin, and the story waits between entries while one is
// untrue. On seed 3 Donnie's story D2.m02 no longer goes on with D2.34 at tick 73,441 while Donnie is bluffing; it
// goes on at 74,635, and the night runs 25 ticks longer. No line is added or lost. Seeds 2 and 1987 do not move.
// The same reading as tests/talk.siren.test.ts. MEASURED on the merge of agent/talk with the join's tip ac1509673.
// SEEDS 3 AND 1987 WRITTEN ANEW (Dec 8, 2026, 8:59 PM MT; the lead's B4486 (1), B4522), by the men's builder, from
// his own read on the join's link bfc8dcea (the unread line 4dde9326 with the sound's 2c8605bd): seed 3 chain
// e29b0a4233f47c91 became 8c4ef5b5d9933ec2, seed 1987 chain 17f7f3c7b2c59215 became ce02366e72ee7eff. The last ticks
// do not move (96,413 and 113,921) and seed 2 does not move. MEASURED on a scratch of bfc8dcea that holds every file of
// src, config, sound, tests and public/audio/manifest.json as the link names them (off the link: 38 files under
// pipeline, audio and three pictures of public/assets). The cause as the sound's owner states it (7:54 PM MT, not
// measured here): D2.r02's file, shipped by the sound's tip. On a tree without the sound's 2c8605bd this test reads
// the two chains written before.
// ALL THREE SEEDS WRITTEN ANEW (Dec 9, 2026; the lead's B4782 (2) and B4826 (1)), by the men's builder, from the
// joiner's two reads on the join's 7f344724 (the unread line with the sound's 8f01a5b0 laid as 963743b6), the two
// prints the same line for line (his mail of 2:16 AM MT): seed 2 chain e2a102439332e890 became fb006ade283c9afd, seed
// 1987 chain ce02366e72ee7eff became 2d18a5ba95b4984a, seed 3 chain 8c4ef5b5d9933ec2 became 0ff70a0a381a3c5d. The
// last ticks do not move (67,059, 113,921 and 96,413). The mover is the sound's 8f01a5b0; as its owner states it
// (1:47 AM MT, Dec 9; not measured here), only the sounds' starts under lines move in these nights. On a tree without
// 8f01a5b0 this test reads the three chains written before.
const STANDING: Record<number, { chain: string; lastTick: number }> = {
  2: { chain: "fb006ade283c9afd", lastTick: 67059 },
  1987: { chain: "2d18a5ba95b4984a", lastTick: 113921 },
  3: { chain: "0ff70a0a381a3c5d", lastTick: 96413 },
};
const ON = { ...config, game: { ...config.game, orderedRowsWhole: true } } as typeof config;
// The key false is named too, so that the nights of "today" stay today's when the join turns the key in the config.
const OFF = { ...config, game: { ...config.game, orderedRowsWhole: false } } as typeof config;

interface Row {
  action: string;
  variant: number;
  since: number;
  /** The ticks of his built row, or null where the action has none. */
  builtTicks: number | null;
  engineTicks: number | null;
  until: number;
  /** The tick his next action began, or null at the night's end. */
  next: number | null;
}
interface Read {
  lastTick: number;
  hands: number;
  handSeconds: number[];
  chain: string;
  rows: Row[];
  /** Each order that waited in Sal's queue: the tick it came, the tick it started (null: still waiting at the night's end). */
  waited: { action: string; to: string; came: number; started: number | null; behindRow: boolean }[];
  /** What left his queue without starting. Should be empty. */
  dropped: string[];
  gate: { rows: Record<string, number>; bySeat: Record<string, number> };
  /** Ticks on which a man's slice held `engineUntil`. */
  engineUntilSeen: number;
}

const play = (seed: number, on: boolean): Read => {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true, config: on ? ON : OFF });
  const w = night.engine.world as World;
  const unit = CHARACTERS.Sal.unit;
  const out: Read = { lastTick: 0, hands: 0, handSeconds: [], chain: createHash("sha256").update(String(seed)).digest("hex"), rows: [], waited: [], dropped: [], gate: { rows: {}, bySeat: {} }, engineUntilSeen: 0 };
  let was = { action: "", since: -1 };
  let queue: string[] = [];
  let handFrom = -1;
  while (!w.game.over && w.tick < 400_000) {
    night.engine.step(1);
    out.chain = createHash("sha256").update(out.chain).update(JSON.stringify(w.game)).update(JSON.stringify(w.talk)).digest("hex");
    for (const e of w.game.happenings)
      if (e.kind === "hand_started") {
        if (handFrom >= 0) out.handSeconds.push((w.tick - handFrom) / hz);
        handFrom = w.tick;
        out.hands++;
      }
    for (const m of ["Sal", "Vince", "Donnie"] as const) if (w.men[m].engineUntil !== undefined) out.engineUntilSeen++;
    const s = w.men.Sal;
    const started = s.actionSince === w.tick && (s.action !== was.action || s.actionSince !== was.since);
    if (started) {
      const last = out.rows[out.rows.length - 1];
      if (last && last.next === null) last.next = w.tick;
      if (actionOf(s.action).kind === "game") {
        const built = drawnSeconds(unit, s.action, s.variant);
        out.rows.push({ action: s.action, variant: s.variant, since: w.tick, builtTicks: built === null ? null : Math.max(k, Math.floor(Math.round(built * hz) / k) * k), engineTicks: s.engineUntil === undefined ? null : s.engineUntil - w.tick, until: s.actionUntil, next: null });
      }
      was = { action: s.action, since: s.actionSince };
    }
    // His queue, first in, first out: what leaves it starts on that tick; what comes is put behind.
    const now = s.queue.map((q) => JSON.stringify(q));
    const isPrefix = (a: string[], b: string[]) => a.length <= b.length && a.every((x, i) => x === b[i]);
    if (!isPrefix(queue, now)) {
      const head = queue[0];
      const order = JSON.parse(head) as { action: string };
      if (isPrefix(queue.slice(1), now) && started && s.action === order.action) {
        const waiting = out.waited.find((x) => x.started === null);
        if (waiting) waiting.started = w.tick;
        queue = queue.slice(1);
      } else out.dropped.push(`tick ${w.tick}: the queue was ${queue.join(" ")} and is ${now.join(" ")}; he is doing ${s.action} since ${s.actionSince}`);
    }
    // An order put behind a row that is still playing waits for the row (`behindRow`). One put behind an order
    // that starts on this very tick (two orders on one step) waits for that order, as it does today.
    for (const q of now.slice(queue.length)) {
      const order = JSON.parse(q) as { action: string; args: (string | number)[] };
      out.waited.push({ action: order.action, to: String(order.args[0] ?? ""), came: w.tick, started: null, behindRow: !started });
    }
    queue = now;
  }
  out.lastTick = w.tick;
  out.gate = night.set.game.gateWaits() as Read["gate"];
  return out;
};

const reads = new Map<string, Read>();
const read = (seed: number, on: boolean): Read => {
  const key = `${seed}|${on}`;
  if (!reads.has(key)) reads.set(key, play(seed, on));
  return reads.get(key) as Read;
};
const r1 = (v: number) => Math.round(v * 10) / 10;
const r2 = (v: number) => Math.round(v * 100) / 100;
const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

describe("the rows whole: config.game.orderedRowsWhole", () => {
  test("the key is false today", () => {
    expect(config.game.orderedRowsWhole).toBe(false);
  });

  test("with the key false the three nights are the standing ones, no step waits at the gate and nothing of it is written", { timeout: LONG }, () => {
    for (const seed of SEEDS) {
      const n = read(seed, false);
      expect(n.lastTick, `seed ${seed}, last tick`).toBe(STANDING[seed].lastTick);
      expect(n.chain.slice(0, 16), `seed ${seed}, the chained sha256 of world.game and world.talk`).toBe(STANDING[seed].chain);
      expect(n.gate, `seed ${seed}: the gate's count`).toEqual({ rows: {}, bySeat: {} });
      expect(n.engineUntilSeen, `seed ${seed}: engineUntil is not written`).toBe(0);
      console.log(`MEASURED key false, seed ${seed}: last tick ${n.lastTick}, chained sha256 ${n.chain.slice(0, 16)}…, the standing reading; ${n.hands} hands, ${r1(mean(n.handSeconds))} s a hand between starts (mean); steps held at the gate 0`);
    }
  });

  test("with the key true: Sal's ordered rows run whole, no order is dropped, the player's step is never held, and a row holds no step longer than its own length", { timeout: LONG }, () => {
    for (const seed of SEEDS) {
      const n = read(seed, true);
      const off = read(seed, false);
      // Rows whole: each ordered action of his that has a built row ran at least the row's length before his next action began.
      const built = n.rows.filter((r) => r.builtTicks !== null);
      expect(built.length, `seed ${seed}: ordered actions of Sal's with a built row`).toBeGreaterThan(0);
      const cut = built.filter((r) => r.next !== null && r.next - r.since < (r.builtTicks as number));
      expect(cut.map((r) => `${r.action} #${r.variant} at tick ${r.since}: ran ${(r.next as number) - r.since} of ${r.builtTicks} ticks`), `seed ${seed}: rows cut`).toEqual([]);
      // Where the built row is shorter, the engine's seconds stand; where it is longer, the row's.
      for (const r of built) expect(r.until - r.since, `seed ${seed}: ${r.action} #${r.variant} at tick ${r.since}`).toBe(Math.max(r.engineTicks as number, r.builtTicks as number));
      const longer = built.filter((r) => (r.builtTicks as number) > (r.engineTicks as number));
      // No order dropped: what left his queue started, in the order it came.
      expect(n.dropped, `seed ${seed}: orders dropped`).toEqual([]);
      const held = n.waited.filter((x) => x.behindRow && x.started !== null).map((x) => ({ ...x, ticks: (x.started as number) - x.came }));
      expect(n.waited.filter((x) => x.started === null).length, `seed ${seed}: orders still waiting at the night's end`).toBeLessThanOrEqual(1);
      // The player's step is never held; and only a row of a man whose rows gate holds a step.
      expect(n.gate.bySeat.You, `seed ${seed}: the player's step at the gate`).toBeUndefined();
      const lengthOf = new Map(n.rows.map((r) => [`Sal|${r.action}|${r.variant}|${r.since}`, r.until - r.since]));
      let longest = 0;
      let longestAt = "";
      let total = 0;
      for (const [row, ticks] of Object.entries(n.gate.rows)) {
        expect(lengthOf.has(row), `seed ${seed}: ${row} held a step and is an ordered row of Sal's`).toBe(true);
        expect(ticks, `seed ${seed}: ${row} held a step no longer than its own length`).toBeLessThanOrEqual(lengthOf.get(row) as number);
        total += ticks;
        if (ticks > longest) [longest, longestAt] = [ticks, row];
      }
      // The night still ends, with hands played.
      expect(n.hands, `seed ${seed}: hands`).toBeGreaterThan(0);
      const longestHeld = held.reduce((a, b) => Math.max(a, b.ticks), 0);
      console.log(
        `MEASURED key true, seed ${seed}: ${n.hands} hands (key false ${off.hands}), ${r1(mean(n.handSeconds))} s a hand between starts, mean (key false ${r1(mean(off.handSeconds))}), last tick ${n.lastTick} (${off.lastTick}); ` +
          `Sal's ordered actions with a built row ${built.length}, whole ${built.length - cut.length}, the row longer than the engine's seconds in ${longer.length}; ` +
          `rows that held a step ${Object.keys(n.gate.rows).length}, ${r1(total / hz)} s in all, the longest ${r2(longest / hz)} s at ${longestAt}; by seat ${JSON.stringify(n.gate.bySeat)}; ` +
          `orders that waited in his queue ${held.length}, ${r1(held.reduce((a, b) => a + b.ticks, 0) / hz)} s in all, the longest ${r2(longestHeld / hz)} s; for the player ${held.filter((x) => x.to === "You").length}, for a man ${held.filter((x) => x.to !== "You").map((x) => `${x.action} ${x.to}`).join(", ") || "none"}; dropped ${n.dropped.length}`,
      );
    }
  });
});
