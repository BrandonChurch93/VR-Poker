// VINCE'S BODY READS THE TURN BEFORE A JOINED STEP AS HIS SUM READS IT (the lead's B4834, Dec 9, 2026: "a sum
// that holds where the body does not is no twin of the body").
//
// WHAT STOOD. When an action is joined on a later step of his body, the pace of the look's turn begins from the
// shoulders' yaw of the tick before that step (`joinedPaceOf` in src/scenes/vince/built/man.ts, the tick is
// `lookTickBefore`, src/scenes/men/reach.ts). Joined smooth, that tick lies between two steps of his body, where
// his shoulders are drawn at his face's yaw of his body's last whole step (the lead's B2864). Donnie's read and
// the sum's (src/scenes/men/headsum.ts, one line for both men) were held to that step by B4799 (3)
// (tests/men.pacejoin says what was MEASURED). Vince's was left: so his sum asked his face for the step's tick
// and his body for the tick itself.
//
// THE ROWS. The nights of night.first at seeds 3, 2 and 1987 in capture with autoplay, the sound's list read
// first (as the page plays it), Vince rough, EVERY tick of the whole night. `faceAt` and `turnAt`
// (src/faces/face.ts) are wrapped for this file alone and pass through: the wrap writes down the tick of every ask
// for his face or for his turn alone.
//   1. On every tick the ticks his body's draw (joined smooth) asks his face for and the ticks his sum
//      (`headDrawnAt`, smooth) asks for are the same ticks. A night on which the wrap saw no ask on some tick, by
//      his body or by his sum, fails by saying so; and nights with no tick on which his body makes the
//      join's read fail by saying so (the read is told by its ask of `lookTickBefore`, wrapped here too: the
//      tick before a step that lies after his action's first tick). Till B5978 (3)(a) that was held on seed 3
//      alone, in its row; it is now the fourth row's, over the three nights together (the last paragraph).
//   2. The shoulders' yaw of the face `drawAt` returns is the same joined in steps and joined smooth (to 1e-9
//      rad) on every tick.
// What the rows cannot read: `pace.before`, which `drawAt` does not return and which is not told out of the draw
// for tests (B4799 (3)); and the read's own answer. Those were read by scratch hooks (numbers below).
//
// MEASURED Dec 9, 2026 (Node, rough).
// SEEN RED on e965d5e7, before the hold in his man.ts (this file as a scratch copy, the row of seed 3 alone:
// 1 failed, 161 s): on 102,170 ticks his body and his sum ask his face for different ticks on 92, one run, 81,528
// to 81,619. The first: tick 81,528, "lean back" since 81,524: his body asks for 81,511, 81,527 and 81,528, his
// sum for 81,511, 81,524 and 81,528. The join's read is made by his body on 92 ticks of that night: those 92.
// With the hold (the same row, 1 passed, 155 s): 0 ticks; the join's read on 92 ticks, 0 of them apart.
// Seeds 2 and 1987 (an earlier form of this file with the same bar on the asks, whole nights of 71,632 and
// 122,309 ticks): 0 ticks before the hold and 0 with it. The shoulders' yaw between the joins: 0 ticks on the
// three nights, before the hold and with it.
// NO NUMBER OF HIS MOVED BY THE HOLD. The shoulders' yaw `drawAt` returns joined smooth, every tick of the three
// whole nights written out as 64-bit numbers on e965d5e7 and with the hold (a scratch probe): the same bytes
// (102,170, 71,632 and 122,309 ticks). By scratch hooks on cf3cf59d (his man.ts is that commit's file up to
// this hold): the read's own answer and `pace.before` stood the same between his joins and with the hold on
// every tick of the three nights.
// UNKNOWN: that older hook counted the read on 224 ticks of seed 3 "on the join in steps"; this file's wrap
// counts 92 on the smooth join and prints the count joined in steps beside it with no bar. The film tier. Any
// night but the three. Counts of three nights, not a proof.
//
// THE NIGHTS MOVED AND THE JOIN'S READ WENT TO ANOTHER SEED (a trial by the lead's B5978 (3)(a), Dec 10, 2026; red
// by name until the lead rules on its print). MEASURED on bc9d55e3: the night of seed 3 is 101,814 ticks and his
// body makes the join's read on 0 of them; on 92 ticks of seed 2 (71,492 ticks); on 0 of seed 1987 (122,309). The
// line of row 1 above that held seed 3 alone to "a join's read on some tick" failed on the moved night though the
// fault's bars read 0. THE ROWS NOW: the three seed rows keep the fault's bars alone, no bar or title of them
// changed; one row more asks that over the three nights together his body makes the join's read on at least one
// tick, and fails by name when it is made on none (the rows then read no join and show nothing). The nights are
// read once each and the fourth row reads their counts.
//
// FOUR NIGHTS MORE, EACH HOLDING THE JOIN'S READ BY ITSELF (the lead's B6016 (7), Dec 10, 2026; scratch). Counted
// first with no row written (a scratch copy of this file with the seeds changed, removed after; MEASURED on
// f4ddf42f, 8:39 to 8:49 PM MT): his body makes the join's read on 112 ticks of seed 1 (101,286 ticks), 376 of seed
// 5 (97,596), 124 of seed 7 (73,166) and 420 of seed 1988 (93,660); the fault's bars read 0 on all four. A seed
// whose count is 0 gets no row. The rows (`SEEDS_MORE`, a loop of its own after the four that stand, none of which
// is touched) ask what the three seed rows ask and ONE LINE MORE: the join's read is made on more than 0 ticks of
// that night, so a night that moves to 0 fails by name and does not stand as a pass that reads no join.
// SEEN RED WITH THE HOLD OUT (the lead's B6029 (5) and B6036 (2), Dec 10, 2026; MEASURED 9:19 to 9:28 PM MT on
// 1e3f3b1f, the four rows alone by name, the hold's line in his man.ts made `heldJoinTick = joinTick` in the
// working tree alone and put back byte for byte after; never committed): 4 failed. His body makes the join's read
// on the same 112, 376, 124 and 420 ticks; on 112, 228, 124 and 324 of them his body and his sum ask his face for
// different ticks (0 with the hold), and that line fails each row. Ticks apart on the whole night: 112 in 1 run
// (seed 1), 228 in 3 (seed 5), 124 in 1 (seed 7), 384 in 5 (seed 1988). The shoulders' yaw between the joins: 0.
// NOT READ with the hold out: the rows of seeds 3, 2 and 1987 and the row of the three together (skipped by name
// in that read; the seed-3 row was seen red on e965d5e7, above).
// UNKNOWN, not traced: why 60 of seed 1988's 384 ticks apart are not ticks the wrap counts as the join's read; why
// on seeds 5 and 1988 his body and his sum ask alike on 148 and 96 ticks of the join's read with the hold out.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { headDrawnAt } from "../src/scenes/vince/built/headdrawn";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

/** The ticks his face or his turn alone is asked for, written down while a list stands here; the ask itself passes through. */
const spied = globalThis as { __joinreadAsked?: number[] | null; __joinreadLook?: { since: number; joins: number } | null };
vi.mock("../src/faces/face", async (orig) => {
  const real = await orig<typeof import("../src/faces/face")>();
  return {
    ...real,
    faceAt: (a: Parameters<typeof real.faceAt>[0]) => {
      if (a.man === "Vince") (globalThis as { __joinreadAsked?: number[] | null }).__joinreadAsked?.push(a.tick);
      return real.faceAt(a);
    },
    turnAt: (a: Parameters<typeof real.turnAt>[0]) => {
      if (a.man === "Vince") (globalThis as { __joinreadAsked?: number[] | null }).__joinreadAsked?.push(a.tick);
      return real.turnAt(a);
    },
  };
});

// `lookTickBefore` (src/scenes/men/reach.ts) is wrapped too and passes through: the wrap counts the asks for the
// tick before a step that lies AFTER his action's first tick, which is how the join's read names its tick.
vi.mock("../src/scenes/men/reach", async (orig) => {
  const real = await orig<typeof import("../src/scenes/men/reach")>();
  return {
    ...real,
    lookTickBefore: (s: Parameters<typeof real.lookTickBefore>[0]) => {
      const look = (globalThis as { __joinreadLook?: { since: number; joins: number } | null }).__joinreadLook;
      if (look && s.actionSince > look.since) look.joins++;
      return real.lookTickBefore(s);
    },
  };
});

/** Two yaws nearer than this are the same yaw (radians). */
const SAME_RAD = 1e-9;
const ticksOf = (asked: number[]): number[] => [...new Set(asked)].sort((x, y) => x - y);

const read = async (seed: number): Promise<{ ticks: number; unseen: number; differ: number; joined: number; joinedDiffer: number; yaw: number }> => {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const make = async (stepped: boolean) => {
    const b = await parseGlb(repoPath("public", "assets", "men", "vince-body.rough.glb"));
    const h = await parseGlb(repoPath("public", "assets", "men", "vince-head.rough.glb"));
    const man = joinVince({ config, body: b.scene, animations: b.animations, tier: "rough", head: headOf("Vince", "rough", h.scene), lines, stepped } as never);
    seatVince(man as never, config);
    expect(man.stepped).toBe(stepped);
    return (tick: number): number => (man.drawAt(world as never, tick) as unknown as { face: { shoulders: { yaw: number } } }).face.shoulders.yaw;
  };
  const steps = await make(true), smooth = await make(false);
  let ticks = 0, unseen = 0, differ = 0, runs = 0, last = -9, from = -1, joined = 0, joinedSteps = 0, joinedDiffer = 0, yaw = 0, yawMost = 0, bodyAsks = 0, sumAsks = 0;
  const ran: string[] = [];
  let first = "";
  for (; !world.game.over; night.engine.step(1)) {
    const tick = world.tick;
    const since = world.men.Vince.actionSince;
    const lookSteps = { since, joins: 0 }, look = { since, joins: 0 };
    spied.__joinreadLook = lookSteps;
    const a = steps(tick);
    spied.__joinreadAsked = [];
    spied.__joinreadLook = look;
    const b = smooth(tick);
    spied.__joinreadLook = null;
    const body = ticksOf(spied.__joinreadAsked);
    bodyAsks += spied.__joinreadAsked.length;
    spied.__joinreadAsked = [];
    headDrawnAt(world as never, tick, config, { stepped: false, lines } as never);
    const sum = ticksOf(spied.__joinreadAsked);
    sumAsks += spied.__joinreadAsked.length;
    spied.__joinreadAsked = null;
    ticks++;
    if (!body.length || !sum.length) unseen++;
    if (look.joins) joined++;
    if (lookSteps.joins) joinedSteps++;
    if (body.length !== sum.length || body.some((t, i) => t !== sum[i])) {
      differ++;
      if (look.joins) joinedDiffer++;
      if (tick !== last + 1) { if (from >= 0) ran.push(`${from} to ${last}`); from = tick; runs++; }
      last = tick;
      if (!first) first = `tick ${tick}, "${world.men.Vince.action}" since ${since}: his body asks for ${body.join(", ")}; his sum for ${sum.join(", ")}`;
    }
    const d = Math.abs(a - b);
    if (d > SAME_RAD) { yaw++; yawMost = Math.max(yawMost, d); }
  }
  if (from >= 0) ran.push(`${from} to ${last}`);
  console.log(
    `JOINREAD seed ${seed}, Vince, the list read first: ${ticks} ticks drawn; his face asked for ${bodyAsks} times by his body (smooth) and ${sumAsks} by his sum; no ask seen on ${unseen} ticks; ` +
      `the ticks his body asks for and the ticks his sum asks for differ on ${differ} ticks` + (differ ? ` in ${runs} runs (${ran.slice(0, 6).join("; ")}; the first: ${first})` : "") +
      `; the join's read is made by his body on ${joined} ticks (joined in steps on ${joinedSteps}, no bar), and on ${joinedDiffer} of them his body and his sum ask for different ticks; ` +
      `the shoulders' yaw differs between the join in steps and the smooth join on ${yaw} ticks` + (yaw ? ` (most ${yawMost.toFixed(6)} rad)` : ""),
  );
  return { ticks, unseen, differ, joined, joinedDiffer, yaw };
};

/** Each night is read once; the fourth row reads the three counts. */
const nights = new Map<number, ReturnType<typeof read>>();
const readOnce = (seed: number): ReturnType<typeof read> => {
  let got = nights.get(seed);
  if (!got) { got = read(seed); nights.set(seed, got); }
  return got;
};
const SEEDS = [3, 2, 1987] as const;
/** B6016 (7): nights on which his body makes the join's read, each counted before its row was written. */
const SEEDS_MORE = [1, 5, 7, 1988] as const;

describe("Vince's body reads the turn before a joined step as his sum reads it (B4834)", () => {
  beforeAll(async () => { await readTheList(); });
  for (const seed of SEEDS) {
    it(`seed ${seed}, his whole night: his body and his sum ask his face for the same ticks on every tick, and both joins draw the same shoulders' yaw`, async () => {
      const got = await readOnce(seed);
      expect(got.ticks, "ticks drawn").toBeGreaterThan(50_000);
      expect(got.unseen, "ticks on which the wrap saw no ask of his face, by his body or by his sum: the row read nothing").toBe(0);
      expect(got.joinedDiffer, "ticks of the join's read on which his body and his sum ask his face for different ticks").toBe(0);
      expect(got.differ, "ticks on which his body and his sum ask his face for different ticks").toBe(0);
      expect(got.yaw, "ticks on which the shoulders' yaw differs between the joins").toBe(0);
    }, 900_000);
  }
  it(`seeds ${SEEDS.join(", ")} together: his body makes the join's read on at least one tick of the three nights (with none the rows above read no join and show nothing)`, async () => {
    const joined: string[] = [];
    let sum = 0;
    for (const seed of SEEDS) {
      const got = await readOnce(seed);
      joined.push(`seed ${seed}: ${got.joined}`);
      sum += got.joined;
    }
    console.log(`JOINREAD the three nights together: the join's read is made by his body on ${sum} ticks (${joined.join("; ")})`);
    expect(sum, `ticks on which his body makes the join's read over the three nights (${joined.join("; ")}): 0, the rows read no join and show nothing`).toBeGreaterThan(0);
  }, 2_700_000);
  for (const seed of SEEDS_MORE) {
    it(`seed ${seed}, his whole night: his body and his sum ask his face for the same ticks on every tick, both joins draw the same shoulders' yaw, and his body makes the join's read on at least one tick of this night`, async () => {
      const got = await readOnce(seed);
      expect(got.ticks, "ticks drawn").toBeGreaterThan(50_000);
      expect(got.unseen, "ticks on which the wrap saw no ask of his face, by his body or by his sum: the row read nothing").toBe(0);
      expect(got.joinedDiffer, "ticks of the join's read on which his body and his sum ask his face for different ticks").toBe(0);
      expect(got.differ, "ticks on which his body and his sum ask his face for different ticks").toBe(0);
      expect(got.yaw, "ticks on which the shoulders' yaw differs between the joins").toBe(0);
      expect(got.joined, "ticks on which his body makes the join's read on this night: 0, the row reads no join and shows nothing").toBeGreaterThan(0);
    }, 900_000);
  }
});
