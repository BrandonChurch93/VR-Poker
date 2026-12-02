// THE DEAL (the manager's call M49; the lead's B170 and B174): every card dealt, at the deal and at
// the draw, sounds once, where the card comes to rest, timed to its landing (src/sound/deal.ts).
//
// The rows of the table are WRITTEN BY THIS TEST, in the shape the engine's owner gave on Dec 2, 2026,
// 10:42 AM MT: `{ what: "dealt", id, at, speed: 0, on: "felt", seat, slot, leaveTick, restTick, draw }`,
// a row a card, once, living one tick. Nothing here is the engine's own table.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, SYSTEM_ORDER, type Ctx, type Inputs, type System, type Vec3, type World } from "../src/core/world";
import { DEAL_ID, dealCounts, markTicksOf, planCard, takeDealt, type DealtRow } from "../src/sound/deal";
import { gainOfForce, pieceOfForce, poolOfForce, rankedOf, sounding } from "../src/sound/log";
import { createSoundSystem, soundOfHappening } from "../src/sound/system";
import { TUNING } from "../src/sound/tuning";
// @ts-expect-error a plain script of node, with no types of its own
import { dealTable, offValues, summaryText, tableText } from "../src/sound/testing/dealtable.mjs";

const HZ = clockNumbers(config).tickHz;
const ctxOf = (seed: number): Ctx => ({ config, random: createRandom(seed), clock: clockNumbers(config) });
const SEATS = ["Donnie", "You", "Vince", "Sal"] as const;
const placeOfCard = (seat: number, slot: number): Vec3 => [Math.round((0.3 * Math.cos(seat * 1.57) + 0.06 * (slot - 2)) * 1e4) / 1e4, config.seat.tableHeightM, Math.round(0.3 * Math.sin(seat * 1.57) * 1e4) / 1e4];
const dealt = (n: number, seat: number, slot: number, leaveTick: number, restTick: number, draw = false, speed = 0): DealtRow => ({ what: "dealt", id: `card.${n}`, at: placeOfCard(seat, slot), speed, on: "felt", seat: SEATS[seat], slot, leaveTick, restTick, draw });

/** A made-up table in the engine's shape: the list is emptied at the start of its step, and a row is written on one tick only. */
const madeUpTable = (plan: Map<number, DealtRow[]>): System => ({
  name: "made-up table",
  slot: "things",
  init() {},
  step(world: World, _i: Inputs, tick: number) {
    world.things.happened = [];
    for (const row of plan.get(tick) ?? []) (world.things.happened as unknown[]).push(row);
  },
});

/**
 * A whole made-up hand in the engine's shape. The deal: twenty rows on one tick, the first card leaves
 * 30 ticks later, one card every `gap` ticks, flights of 30 to 45 ticks. The draw: a seat's rows on
 * one tick, the first new card leaves 12 ticks later, the next ones 6 apart.
 */
const handPlan = (dealTick: number, gap = 13, speed = 0) => {
  const plan = new Map<number, DealtRow[]>();
  const rows: DealtRow[] = [];
  const deal: DealtRow[] = [];
  let n = 0;
  for (let slot = 0; slot < 5; slot++)
    for (let seat = 0; seat < 4; seat++) {
      const leave = dealTick + 30 + n * gap;
      deal.push(dealt(n, seat, slot, leave, leave + 30 + ((n * 7) % 16), false, speed));
      n++;
    }
  plan.set(dealTick, deal);
  rows.push(...deal);
  // The draw: Donnie takes two, the player three, Vince none, Sal one.
  let told = dealTick + 30 + 20 * gap + 400;
  for (const [seat, slots] of [[0, [1, 3]], [1, [0, 2, 4]], [3, [2]]] as const) {
    const draw = slots.map((slot, k) => dealt(n++, seat, slot, told + 12 + 6 * k, told + 12 + 6 * k + 30 + k, true, speed));
    plan.set(told, draw);
    rows.push(...draw);
    told += 150;
  }
  return { plan, rows, lastTick: told + 200 };
};

/** Steps the made-up table and the sound system in the game's own order (SYSTEM_ORDER), tick by tick. */
const playHand = (seed: number, hand: ReturnType<typeof handPlan>, seen?: (world: World, tick: number) => void) => {
  const ctx = ctxOf(seed);
  const world = emptyWorld(config, seed, "capture");
  const systems = [createSoundSystem(), madeUpTable(hand.plan)].sort((a, b) => SYSTEM_ORDER.indexOf(a.slot as never) - SYSTEM_ORDER.indexOf(b.slot as never));
  expect(systems.map((s) => s.slot)).toEqual(["things", "sound"]);
  for (const s of systems) s.init?.(world, ctx);
  for (let tick = 1; tick <= hand.lastTick; tick++) {
    world.tick = tick;
    for (const s of systems) s.step(world, stillInputs(tick, config), tick, ctx);
    seen?.(world, tick);
  }
  return { world, deals: world.sound.events.filter((e) => e.id === DEAL_ID && e.action === "play") };
};

const same = (a: Vec3 | null, b: Vec3) => a !== null && a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
/** The sound of a card: at the card's place, started inside its flight. */
const soundOf = (deals: ReturnType<typeof playHand>["deals"], row: DealtRow) => deals.filter((e) => same(e.at, row.at) && e.tick >= row.leaveTick && e.tick <= row.restTick);

describe("the deal: a whole hand at the game's own tick order", () => {
  for (const seed of [2, 27]) {
    it(`seed ${seed}: as many sounds as cards, each at its card's place, its mark within half a tick of the rest`, () => {
      const hand = handPlan(4068);
      const { world, deals } = playHand(seed, hand);
      expect(hand.rows.length).toBe(26);
      expect(deals.length).toBe(hand.rows.length);
      expect(dealCounts(world)).toEqual({ cards: 26, sounds: 26, shutOut: expect.any(Number), noneLeft: 0, waiting: 0 });
      for (const row of hand.rows) {
        const mine = soundOf(deals, row);
        expect(mine.length, row.id).toBe(1);
        const e = mine[0];
        expect(e.source).toBe(`seat:${row.seat}`);
        expect(e.key).toBeNull();
        // The start is never before the card leaves; the mark is within half a tick of the rest.
        expect(e.tick).toBeGreaterThanOrEqual(row.leaveTick);
        const offMs = (e.tick / HZ + TUNING.dealMarkSeconds[e.take] - row.restTick / HZ) * 1000;
        expect(Math.abs(offMs), `${row.id} piece ${e.take}`).toBeLessThanOrEqual(500 / HZ + 1e-6);
      }
    });

    it(`seed ${seed}: no card takes the piece of the card that rested before it`, () => {
      const hand = handPlan(4068);
      const { deals } = playHand(seed, hand);
      const inRest = [...hand.rows].sort((a, b) => a.restTick - b.restTick).map((row) => soundOf(deals, row)[0].take);
      for (let i = 1; i < inRest.length; i++) expect(inRest[i], `card ${i} by rest`).not.toBe(inRest[i - 1]);
    });
  }

  it("the reader sees every row though a row lives one tick: the list is empty again on the next tick and nothing is lost or doubled", () => {
    const hand = handPlan(100);
    let ticksWithRows = 0;
    const { world, deals } = playHand(5, hand, (w) => {
      if (w.things.happened.length) ticksWithRows++;
    });
    expect(ticksWithRows).toBe(4);
    expect(deals.length).toBe(26);
    expect(dealCounts(world).waiting).toBe(0);
  });

  it("a row left in the list for a second tick is still one card and one sound", () => {
    const ctx = ctxOf(3);
    const world = emptyWorld(config, 3, "capture");
    world.sound = { events: [] };
    const row = dealt(0, 1, 0, 40, 80);
    (world.things.happened as unknown[]).push(row);
    for (let tick = 1; tick <= 120; tick++) {
      world.tick = tick;
      takeDealt(world, ctx);
    }
    expect(dealCounts(world)).toMatchObject({ cards: 1, sounds: 1, waiting: 0 });
  });

  it("two hands on one seed give the very same rows, and the deal as a whole has no sound of its own", () => {
    const a = playHand(27, handPlan(4068)).deals;
    const b = playHand(27, handPlan(4068)).deals;
    expect(a).toEqual(b);
    expect(soundOfHappening({ kind: "deal_started" } as never)).toBeNull();
    expect(soundOfHappening({ kind: "deal_done" } as never)).toBeNull();
  });
});

describe("the deal: the table of the proof (npm run sound:dealtable)", () => {
  const pieceSeconds = [0.94, 0.62, 0.52, 0.69, 0.29];
  it("counts the cards against the sounds of the log, card by card", () => {
    const hand = handPlan(4068);
    const { world, deals } = playHand(2, hand);
    const t = dealTable({ cards: hand.rows, sound: world.sound.events, hz: HZ, markSeconds: TUNING.dealMarkSeconds, pieceSeconds });
    expect(t.counts).toMatchObject({ cards: 26, sounds: 26, cardsWithOneSound: 26, soundsOfNoCard: 0, sameAsBeforeByRest: 0, startBeforeLeaving: 0 });
    expect(t.counts.worstOffMs).toBeLessThanOrEqual(8.4);
    expect(t.rows.length).toBe(26);
    for (const r of t.rows) expect(deals.some((e) => e.tick === r.startTick && e.take === r.piece)).toBe(true);
    const text = tableText("a made-up hand", t, dealCounts(world));
    expect(text).toContain("Cards: 26. Sounds of cards.deal in the log: 26. EQUAL.");
    expect(text.split("\n").filter((l: string) => l.startsWith("| card."))).toHaveLength(26);
  });
  it("the counts of every kept take stand in one place, one line a take, made from the records (the lead, 11:18 AM MT)", () => {
    const hand = handPlan(4068);
    const { world } = playHand(2, hand);
    const t = dealTable({ cards: hand.rows, sound: world.sound.events, hz: HZ, markSeconds: TUNING.dealMarkSeconds, pieceSeconds });
    const plan = dealCounts(world);
    const record = { preset: "made.up", seed: 2, tree: "abc1234", made: "now", counts: t.counts, plan, rows: t.rows, text: tableText("a made-up hand", t, plan) };
    const short = { ...record, preset: "made.short", counts: { ...t.counts, sounds: 25 } };
    const text = summaryText([record, short]);
    const lines = text.split("\n").filter((l: string) => l.startsWith("| made."));
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain(`| made.up, seed 2 | abc1234 | 26 | 26 | yes, one a card | 0, ${t.counts.sameAsBeforeInLog} | 0 | `);
    expect(lines[0]).toContain(`| ${plan.shutOut} | ${plan.noneLeft} |`);
    expect(lines[1]).toContain("| 26 | 25 | NO |");
    // Every value the marks take is named with its count, and the counts add up to the cards.
    const values = offValues(t.rows);
    expect([...values.matchAll(/\((\d+)\)/g)].reduce((n, m) => n + Number(m[1]), 0)).toBe(26);
    expect(text.split("\n").filter((l: string) => l.startsWith("## The cards dealt"))).toHaveLength(2);
  });

  it("says so when a card has no sound, when a sound has no card, and when two cards in a row share a piece", () => {
    const hand = handPlan(4068);
    const { world } = playHand(2, hand);
    const deals = world.sound.events.filter((e) => e.id === DEAL_ID);
    const without = world.sound.events.filter((e) => e !== deals[3]);
    const a = dealTable({ cards: hand.rows, sound: without, hz: HZ, markSeconds: TUNING.dealMarkSeconds, pieceSeconds });
    expect(a.counts).toMatchObject({ cards: 26, sounds: 25, cardsWithOneSound: 25 });
    expect(tableText("x", a, null)).toContain("NOT EQUAL.");
    expect(tableText("x", a, null)).toContain("NO SOUND");
    const stray = [...world.sound.events, { ...deals[0], tick: 9, at: [9, 9, 9] }];
    expect(dealTable({ cards: hand.rows, sound: stray, hz: HZ, markSeconds: TUNING.dealMarkSeconds, pieceSeconds }).counts).toMatchObject({ sounds: 27, soundsOfNoCard: 1 });
    const flat = world.sound.events.map((e) => (e.id === DEAL_ID ? { ...e, take: 2 } : e));
    expect(dealTable({ cards: hand.rows, sound: flat, hz: HZ, markSeconds: TUNING.dealMarkSeconds, pieceSeconds }).counts.sameAsBeforeByRest).toBe(25);
  });
});

describe("the deal: the force (B174, point 1)", () => {
  it("a `dealt` row sounds at plain force whatever its `speed` says", () => {
    const still = playHand(2, handPlan(500, 13, 0)).deals;
    for (const speed of [0.6, 5, -3, Number.NaN]) {
      const fast = playHand(2, handPlan(500, 13, speed)).deals;
      expect(fast, `speed ${speed}`).toEqual(still);
    }
    // Plain force: the level of force 0.5, moved by the seeded spread and by nothing else.
    const plain = gainOfForce(TUNING.plainForce);
    const spread = Math.pow(10, TUNING.levelSpreadDb / 20);
    for (const e of still) {
      expect(e.gain).toBeGreaterThanOrEqual(plain / spread - 1e-6);
      expect(e.gain).toBeLessThanOrEqual(plain * spread + 1e-6);
    }
    // And the piece is one of the three that plain force draws among.
    const own = new Set(poolOfForce(rankedOf(DEAL_ID), TUNING.plainForce, undefined));
    for (const e of still) expect(own.has(e.take)).toBe(true);
  });
});

describe("the deal: the draw (B174, point 3)", () => {
  it("where no piece is shut out the draw is today's own: the same stream, the same number of reads, the same piece", () => {
    for (let seed = 1; seed <= 40; seed++) {
      // Today's way: `sounding` on the tick of each event.
      const ctxA = ctxOf(seed);
      const a = emptyWorld(config, seed, "capture");
      a.sound = { events: [] };
      const today: number[] = [];
      for (let i = 0; i < 30; i++) {
        a.tick = 10 + i;
        today.push(sounding(a, ctxA, { id: DEAL_ID, force: TUNING.plainForce })!.take);
      }
      // The deal's way: thirty cards with long flights, so that nothing is shut out.
      const ctxB = ctxOf(seed);
      const b = emptyWorld(config, seed, "capture");
      b.sound = { events: [] };
      for (let i = 0; i < 30; i++) (b.things.happened as unknown[]).push(dealt(i, i % 4, i % 5, 10 + i * 50, 10 + i * 50 + 45));
      for (let tick = 1; tick <= 1600; tick++) {
        b.tick = tick;
        takeDealt(b, ctxB);
        if (tick === 1) b.things.happened = [];
      }
      expect(dealCounts(b)).toEqual({ cards: 30, sounds: 30, shutOut: 0, noneLeft: 0, waiting: 0 });
      expect(b.sound.events.map((e) => e.take), `seed ${seed}`).toEqual(today);
      // The same number of reads: both streams stand at the same place after it.
      for (const stream of [`sound.piece.${DEAL_ID}`, `sound.level.${DEAL_ID}`]) expect(ctxB.random.stream(stream).next(), stream).toBe(ctxA.random.stream(stream).next());
      // And the same levels, read for read.
      expect(b.sound.events.map((e) => e.gain)).toEqual(a.sound.events.map((e) => e.gain));
    }
  });

  it("a piece that would start before the card leaves the hand is not in the draw", () => {
    const ranked = rankedOf(DEAL_ID);
    const pool = [...new Set(poolOfForce(ranked, TUNING.plainForce, undefined))];
    const longest = Math.max(...pool.map((p) => markTicksOf(p, HZ)));
    const shortest = Math.min(...pool.map((p) => markTicksOf(p, HZ)));
    expect(longest).toBeGreaterThan(shortest);
    // A flight one tick shorter than the longest mark: that piece is shut out, the others are drawn.
    const flight = longest - 1;
    const shut = pool.filter((p) => markTicksOf(p, HZ) > flight);
    let last: number | undefined;
    const draws = createRandom(11).stream("t");
    for (let i = 0; i < 400; i++) {
      const c = planCard(dealt(i, 0, 0, 1000, 1000 + flight), 900, last, ranked, HZ, () => draws.next());
      expect(c.startTick).toBeGreaterThanOrEqual(c.leaveTick);
      expect(shut).not.toContain(c.take);
      expect(c.take).not.toBe(last);
      if (!c.noneLeft) expect(c.startTick).toBe(c.restTick - markTicksOf(c.take, HZ));
      // Shut out is counted only where the piece was in this card's draw (it is not when it played last).
      expect(c.shutOut).toEqual(shut.filter((p) => p !== last));
      last = c.take;
    }
  });

  it("a card with no piece left: today's draw, started on the leaving tick, and counted", () => {
    const ranked = rankedOf(DEAL_ID);
    const draws = createRandom(12).stream("t");
    const reads = { n: 0 };
    const c = planCard(dealt(0, 0, 0, 1000, 1003), 900, undefined, ranked, HZ, () => (reads.n++, draws.next()));
    expect(c.noneLeft).toBe(true);
    expect(c.startTick).toBe(1000);
    expect(reads.n).toBe(1);
    const again = createRandom(12).stream("t");
    expect(c.take).toBe(pieceOfForce(ranked, TUNING.plainForce, undefined, () => again.next()));
    // Through the system: it sounds once, on the leaving tick, and is counted.
    const ctx = ctxOf(4);
    const world = emptyWorld(config, 4, "capture");
    world.sound = { events: [] };
    (world.things.happened as unknown[]).push(dealt(0, 2, 1, 50, 53));
    for (let tick = 1; tick <= 80; tick++) {
      world.tick = tick;
      takeDealt(world, ctx);
    }
    expect(dealCounts(world)).toEqual({ cards: 1, sounds: 1, shutOut: 1, noneLeft: 1, waiting: 0 });
    expect(world.sound.events[0].tick).toBe(50);
  });

  it("`sounding` with a piece given reads no piece from the stream; without one it draws as before", () => {
    const ctx = ctxOf(9);
    const world = emptyWorld(config, 9, "capture");
    world.sound = { events: [] };
    const before = createRandom(9).stream(`sound.piece.${DEAL_ID}`).next();
    expect(sounding(world, ctx, { id: DEAL_ID, take: 4 })!.take).toBe(4);
    expect(ctx.random.stream(`sound.piece.${DEAL_ID}`).next()).toBe(before);
    // A piece the sound does not have is not taken on trust.
    expect(rankedOf(DEAL_ID)).toContain(sounding(world, ctx, { id: DEAL_ID, take: 99 })!.take);
  });
});

describe("the deal: the mark of each piece, measured once on the cut (RULE A; B174, point 2; M52, step 1)", () => {
  const R = 48000;
  const decode = (file: string) => {
    const b = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-f", "f32le", "-ac", "1", "-ar", String(R), "-"], { maxBuffer: 1 << 26 });
    return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length - (b.length % 4)));
  };
  const marks = (x: Float32Array) => {
    let top = 0;
    let at = 0;
    for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > top) (top = Math.abs(x[i])), (at = i);
    let last = at;
    for (let i = x.length - 1; i > at; i--) if (Math.abs(x[i]) >= top * Math.pow(10, -20 / 20)) { last = i; break; }
    return { loudest: at / R, lastWithin20Db: last / R, seconds: x.length / R };
  };
  const list = JSON.parse(readFileSync("public/audio/manifest.json", "utf8")) as { sets: Record<string, { dir: string; ext: string }>; items: Record<string, { pieces: { file: string; seconds: number; source?: string }[] }> };
  const pieces = list.items[DEAL_ID].pieces;
  const cutOf = (i: number) => `audio/sfx/cuts/${DEAL_ID}.piece${i + 1}.wav`;
  const cuts = pieces.map((_, i) => marks(decode(cutOf(i))));

  it("the numbers of src/sound/tuning.ts are the cuts' own loudest samples, piece by piece, to 0.00005 s", () => {
    expect(pieces.map((p) => p.file)).toEqual([1, 2, 3, 4, 5].map((n) => `sfx/cards.deal.${n}`));
    expect(TUNING.dealMarkSeconds.length).toBe(pieces.length);
    pieces.forEach((p, i) => {
      expect(existsSync(cutOf(i)), cutOf(i)).toBe(true);
      // The shipped list names the same cut as the piece's source.
      expect(p.source, p.file).toBe(cutOf(i));
      // The number is written to four places: it is the cut's, rounded, and nothing else.
      expect(TUNING.dealMarkSeconds[i], `${cutOf(i)} loudest at ${cuts[i].loudest}`).toBe(Math.round(cuts[i].loudest * 1e4) / 1e4);
      // The mark lies inside the piece, and the cut is as long as the list says the piece is.
      expect(cuts[i].loudest).toBeLessThan(p.seconds);
      expect(Math.abs(cuts[i].seconds - p.seconds)).toBeLessThan(0.02);
    });
    // MEASURED Dec 2, 2026: the five marks and their ticks.
    expect([...TUNING.dealMarkSeconds]).toEqual([0.4831, 0.5393, 0.3966, 0.4371, 0.1877]);
    expect(pieces.map((_, i) => markTicksOf(i, HZ))).toEqual([29, 32, 24, 26, 11]);
  });

  it("each shipped set's own loudest sample, opus and mp3, is within one tick of the cut's, for every piece", () => {
    expect(Object.keys(list.sets).sort()).toEqual(["first", "second"]);
    expect([list.sets.first.dir, list.sets.second.dir]).toEqual(["opus", "mp3"]);
    const off: Record<string, number[]> = {};
    for (const [name, set] of Object.entries(list.sets)) {
      off[name] = pieces.map((p, i) => {
        const file = `public/audio/${set.dir}/${p.file}.${set.ext}`;
        expect(existsSync(file), file).toBe(true);
        const m = marks(decode(file));
        expect(Math.abs(m.loudest - cuts[i].loudest), `${file} loudest at ${m.loudest}, the cut's at ${cuts[i].loudest}`).toBeLessThan(1 / HZ);
        expect(Math.abs(m.seconds - p.seconds), file).toBeLessThan(0.02);
        return Math.round((m.loudest - cuts[i].loudest) * HZ * 100) / 100;
      });
    }
    // MEASURED Dec 2, 2026, in ticks from the cut: one file stands off, the first set's piece 0.
    expect(off.first).toEqual([0.64, 0, 0, 0, 0]);
    expect(off.second).toEqual([0, 0, 0, 0, 0]);
  });

  it("the other number of the record (used by nothing) is still the first set's: the last sample within 20 dB of the loudest", () => {
    expect(TUNING.dealLastWithin20DbSeconds.length).toBe(pieces.length);
    const set = list.sets.first;
    pieces.forEach((p, i) => {
      const m = marks(decode(`public/audio/${set.dir}/${p.file}.${set.ext}`));
      expect(Math.abs(m.lastWithin20Db - TUNING.dealLastWithin20DbSeconds[i]), `${p.file} last within 20 dB at ${m.lastWithin20Db}`).toBeLessThan(0.001);
    });
  });

  it("the script that measures the marks (npm run sound:dealmark) gives the same numbers and faults none", async () => {
    const t = (await import("../src/sound/testing/dealmark.mjs" as string)) as {
      dealMarks(): { piece: number; cut: string; seconds: number; tick: number; sets: Record<string, { ticksFromCut: number }> }[];
      tuningMarks(): number[];
      markFaults(rows: unknown[], tuning: number[]): string[];
    };
    const rows = t.dealMarks();
    expect(rows.map((r) => r.cut)).toEqual(pieces.map((_, i) => cutOf(i)));
    expect(rows.map((r) => Math.round(r.seconds * 1e4) / 1e4)).toEqual([...TUNING.dealMarkSeconds]);
    expect(rows.map((r) => r.tick)).toEqual(pieces.map((_, i) => markTicksOf(i, HZ)));
    expect(t.tuningMarks()).toEqual([...TUNING.dealMarkSeconds]);
    expect(t.markFaults(rows, t.tuningMarks())).toEqual([]);
    // A number that is not the cut's is faulted, and so is a set that stands a tick away.
    expect(t.markFaults(rows, [0.4938, 0.5393, 0.3966, 0.4371, 0.1877]).length).toBe(1);
    const moved = rows.map((r, i) => (i === 2 ? { ...r, sets: { ...r.sets, second: { ...r.sets.second, ticksFromCut: 1 } } } : r));
    expect(t.markFaults(moved, t.tuningMarks()).length).toBe(1);
  });
});
