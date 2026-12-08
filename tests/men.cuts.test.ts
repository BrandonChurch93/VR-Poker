// EVERY CUT EASED (the lead's ruling B237 and his word of 1:53 PM MT, Dec 2, 2026). A cut is an action started
// over one that had not run out, whoever starts it (the game, a reaction, a line of his own). Held here, over
// the whole nights of seeds 2, 1987 and 3:
// 1. At a cut no hand and no held thing moves further in one puppet step than the same man's largest move of
//    that thing inside an action that runs whole. The bound is measured here, in the same nights (the smallest
//    of the three seeds), never written down as a number.
// 2. No held thing leaves a hand without a move of its own: what a hand held at a cut is carried on his slice
//    (world.men.<man>.carried) and travels to its own place.
// 3. The game does not move with it: the same night stepped with the cuts as they were before (the test
//    switch `cutsForTest`) has the same game and the same talk on every tick.
// "One tick" is one puppet step: the men's pose changes only there (clock.puppetStepHz).
import { createHash } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ManState, World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { CHARACTERS, MEN } from "../src/scenes/sal/puppet/api";
import { CUT_MOVE_MOST_SECONDS, frameOf, pointOf, poseOf, sizesOf, toldAt, trunkAtRest } from "../src/scenes/sal/puppet/pose";
import { BEFORES_MOST, BEFORES_STEPS, cutsForTest } from "../src/scenes/sal/puppet/system";
import { readTheList } from "../src/sound/testing/listread";

type V = readonly [number, number, number];
const k = config.clock.tickHz / config.clock.puppetStepHz;
const NAMES = ["handL", "handR", "glass", "cigar"] as const;
type Name = (typeof NAMES)[number];
type Row = Record<Name, number>;
const zero = (): Row => ({ handL: 0, handR: 0, glass: 0, cigar: 0 });
const mm = (a: V, b: V): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 1000;
/** How many ticks from a cut count as "at the cut": the sixth owner's window, one second. */
const CUT_WINDOW_TICKS = 60;

interface Read {
  seed: number;
  lastTick: number;
  /** A hash of the game's and the talk's slices, chained tick by tick. */
  game: string;
  men: Record<ManName, { whole: Row; wholeHeld: Record<Name, boolean>; cut: Row; cuts: number; held: number; notCarried: string[]; saidWrong: string[]; starts: number; beforesMany: number; beforesMost: number }>;
}

/** Where his hands and his two own things are: a thing is in the hand that holds it, on its way when a cut took it out, and else at its own place. */
const placesOf = (man: ManName, w: World) => {
  const ch = CHARACTERS[man];
  const pose = poseOf(w.men[man], w.tick, w.seed, ch, config);
  const glassHome = pointOf("glass", ch, frameOf(man, config), sizesOf(ch, config), trunkAtRest(ch, config)) as V;
  const at = (what: string, home: V): V => {
    if (pose.holdsR === what) return pose.handR;
    if (pose.holdsL === what) return pose.handL;
    return pose.carried.find((c) => c.what === what)?.at ?? home;
  };
  return { pose, p: { handL: pose.handL as V, handR: pose.handR as V, glass: at("glass", glassHome), cigar: at("cigar", pose.mouth) } };
};

const play = (seed: number, eased: boolean): Read => {
  cutsForTest.eased = eased;
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const men = {} as Read["men"];
  const st = {} as Record<ManName, { prev: Record<Name, V> | null; prevSlice: ManState | null; held: (string | null)[]; fan: boolean; action: string; since: number; variant: number; until: number; cutAt: number; cur: Row; curHeld: Record<Name, boolean>; afterCut: boolean; hist: { action: string; variant: number; since: number }[] }>;
  for (const m of MEN) {
    men[m] = { whole: zero(), wholeHeld: { handL: true, handR: true, glass: false, cigar: false }, cut: zero(), cuts: 0, held: 0, notCarried: [], saidWrong: [], starts: 0, beforesMany: 0, beforesMost: 0 };
    st[m] = { prev: null, prevSlice: null, held: [], fan: false, action: "", since: -1, variant: 0, until: -1, cutAt: -1e9, cur: zero(), curHeld: { handL: true, handR: true, glass: false, cigar: false }, afterCut: false, hist: [] };
  }
  let chain = createHash("sha256").update(String(seed)).digest("hex");
  let last = 0;
  while (!(night.engine.world as World).game.over && (night.engine.world as World).tick < 200_000) {
    night.engine.step(1);
    const w = night.engine.world as World;
    chain = createHash("sha256").update(chain).update(JSON.stringify(w.game)).update(JSON.stringify(w.talk)).digest("hex");
    last = w.tick;
    if (w.tick % k !== 0) continue;
    for (const man of MEN) {
      const s = w.men[man];
      const m = st[man];
      const o = men[man];
      const now = placesOf(man, w);
      if (s.actionSince === w.tick && (s.action !== m.action || s.actionSince !== m.since)) {
        const wasCut = m.action !== "" && m.action !== "idle" && w.tick < m.until;
        // The action before ran whole (and did not itself begin at a cut): its moves, and those of the way back to rest after it, are the bound's ground.
        if (m.action !== "" && !wasCut && !m.afterCut) {
          for (const n of NAMES) {
            o.whole[n] = Math.max(o.whole[n], m.cur[n]);
            if (m.curHeld[n]) o.wholeHeld[n] = true;
          }
        }
        // His slice says so: `cut`, and in `cutOf` the action that was cut, its variant and the tick it began.
        const said = JSON.stringify({ cut: s.cut, of: s.cutOf ? { action: s.cutOf.action, variant: s.cutOf.variant, since: s.cutOf.since } : null });
        const wanted = JSON.stringify({ cut: wasCut && eased, of: wasCut && eased ? { action: m.action, variant: m.variant, since: m.since } : null });
        if (said !== wanted) o.saidWrong.push(`${man} at tick ${w.tick}: ${said}, not ${wanted}`);
        // And at every start, cut or not, an idle's too: `before` names what he was doing before.
        const saidBefore = JSON.stringify(s.before ? { action: s.before.action, variant: s.before.variant, since: s.before.since } : null);
        const wantedBefore = JSON.stringify({ action: m.action, variant: m.variant, since: m.since });
        if (m.action !== "" && saidBefore !== wantedBefore) o.saidWrong.push(`${man} at tick ${w.tick}: before is ${saidBefore}, not ${wantedBefore}`);
        // And `befores`, newest first: a start stays in the list for as long as the start over it was cut
        // before its own mix was whole. So the list goes down from the newest until a start that had run 9
        // puppet steps or more when the next one began (the newest: by this tick); that one is kept, and
        // there the chain ends. Held against this file's own list of his starts.
        // The count is the man's own where his character names one (`beforesKeepSteps`, the lead's B2709 (1),
        // Dec 7, 2026: src/scenes/sal/puppet/system.ts, `beforesAfterStart`), else the 9; the newest 16 at
        // the most (BEFORES_MOST).
        // THE OLD NUMBER, kept by the lead's B2990 (2): this row read 9 steps kept (BEFORES_STEPS) for every
        // man; with that 9 against the code since B2709 (1) this file stood at 1 failed of 5 (MEASURED on the
        // trial 7fcdf94a's tree, Dec 7, 2026). The count is read where system.ts reads it (the character's own
        // count, the cap of 16), not written here a second time; the row prints each man's count.
        // At his first start this file has seen no start of his: the list is then the one entry `before`, his
        // rest from the first tick (held two lines below), and this file's list begins with it.
        if (m.action !== "") m.hist.unshift({ action: m.action, variant: m.variant, since: m.since });
        else {
          if (s.befores.length !== 1) o.saidWrong.push(`${man} at tick ${w.tick}: his first start has ${s.befores.length} entries in befores, not 1`);
          m.hist = s.befores.map((b) => ({ action: b.action, variant: b.variant, since: b.since }));
        }
        const wantedList: typeof m.hist = [];
        let nextBegan = w.tick;
        const keepSteps = CHARACTERS[man].beforesKeepSteps ?? BEFORES_STEPS;
        for (const b of m.hist) {
          if (wantedList.length >= BEFORES_MOST) break;
          wantedList.push(b);
          if (nextBegan - b.since >= keepSteps * k) break;
          nextBegan = b.since;
        }
        const saidList = JSON.stringify(s.befores.map((b) => ({ action: b.action, variant: b.variant, since: b.since })));
        if (saidList !== JSON.stringify(wantedList)) o.saidWrong.push(`${man} at tick ${w.tick}: befores is ${saidList}, not ${JSON.stringify(wantedList)}`);
        if (s.befores.length > 0 && JSON.stringify(s.befores[0]) !== JSON.stringify(s.before)) o.saidWrong.push(`${man} at tick ${w.tick}: befores[0] is not before`);
        o.starts++;
        if (s.befores.length > 1) o.beforesMany++;
        o.beforesMost = Math.max(o.beforesMost, s.befores.length);
        if (wasCut) {
          o.cuts++;
          m.cutAt = w.tick;
          // What his hands held on BOTH the puppet step before (m.held) AND the cut's own tick (atCut):
          // per CONTRACT.md section K, a thing the cut action's own release key already put down on the
          // cut's tick (`hold: null`) was not interrupted mid-hold and is not carried (his fan at rest in
          // his left hand stays there and is not counted).
          const atCut = m.prevSlice ? toldAt(m.prevSlice, w.tick, CHARACTERS[man], config) : null;
          const heldR = m.held[1] !== null && m.held[1] !== undefined && atCut?.holdR === m.held[1] ? m.held[1] : null;
          const heldL = !m.fan && m.held[0] !== null && m.held[0] !== undefined && atCut?.holdL === m.held[0] ? m.held[0] : null;
          const held = [heldR, heldL].filter((h): h is string => h !== null);
          for (const what of held) {
            o.held++;
            const goesOn = now.pose.carried.some((c) => c.what === what) || now.pose.holdsR === what || now.pose.holdsL === what;
            if (!goesOn) o.notCarried.push(`${man}'s ${what} at tick ${w.tick} (${m.action} cut by ${s.action})`);
          }
        }
        if (s.action !== "idle") {
          m.cur = zero();
          m.curHeld = { handL: true, handR: true, glass: false, cigar: false };
          m.afterCut = wasCut;
        } else if (wasCut) m.afterCut = true;
        m.action = s.action;
        m.since = s.actionSince;
        m.variant = s.variant;
        m.until = s.actionUntil;
      }
      if (m.prev) {
        for (const n of NAMES) {
          const move = mm(now.p[n], m.prev[n]);
          m.cur[n] = Math.max(m.cur[n], move);
          if (w.tick - m.cutAt < CUT_WINDOW_TICKS) o.cut[n] = Math.max(o.cut[n], move);
        }
      }
      if (now.pose.holdsL === "glass" || now.pose.holdsR === "glass") m.curHeld.glass = true;
      if (now.pose.holdsL === "cigar" || now.pose.holdsR === "cigar") m.curHeld.cigar = true;
      m.prev = now.p;
      m.prevSlice = { ...s };
      m.held = [now.pose.holdsL, now.pose.holdsR];
      m.fan = now.pose.holdsL === "cards" && s.cards === "held";
    }
  }
  cutsForTest.eased = true;
  return { seed, lastTick: last, game: chain, men };
};

const SEEDS = [2, 1987, 3] as const;
const reads = new Map<string, Read>();
const read = (seed: number, eased: boolean): Read => {
  const id = `${seed}.${eased}`;
  if (!reads.has(id)) reads.set(id, play(seed, eased));
  return reads.get(id) as Read;
};
const round = (r: Row): string => NAMES.map((n) => `${n} ${Math.round(r[n])}`).join(", ");

describe("every cut eased (B237): whole nights of seeds 2, 1987 and 3", () => {
  afterAll(() => {
    cutsForTest.eased = true;
  });

  it("at a cut no hand and no held thing moves further in one puppet step than the same man's largest move of it inside a whole action", () => {
    const lines: string[] = [];
    for (const man of MEN) {
      // The bound: the smallest of the seeds where this man completed a whole action holding that item
      // (the lead, 1:53 PM MT; excludes seeds with 0 whole actions holding glass/cigar, e.g. Sal seed 2 under Pass 24 seconds.json).
      const bound = zero();
      for (const n of NAMES) {
        const withHold = SEEDS.filter((seed) => read(seed, true).men[man].wholeHeld[n]);
        const pool = withHold.length > 0 ? withHold : SEEDS;
        bound[n] = Math.min(...pool.map((seed) => read(seed, true).men[man].whole[n]));
      }
      lines.push(`${man}, the bound (inside whole actions, the smallest of the three seeds), mm: ${round(bound)}`);
      // The nights have cuts of his. Until Dec 5, 2026 this was held on every night; since the lead's ruling
      // B520 (2) of that day (an action of Vince's or Donnie's lasts the performance drawn for it; a business
      // of theirs begins only if it can end before their next known action) Vince's are few: MEASURED on code
      // commit 72d7d99b, seeds 2 / 1987 / 3: Sal 48 / 85 / 78, Vince 0 / 2 / 2, Donnie 6 / 8 / 11. So it is
      // held over the three nights together, and every cut there is is held to the bound below.
      expect(SEEDS.reduce((sum, seed) => sum + read(seed, true).men[man].cuts, 0), `${man} has cuts in the three nights`).toBeGreaterThan(0);
      for (const seed of SEEDS) {
        const after = read(seed, true).men[man];
        const before = read(seed, false).men[man];
        lines.push(`  seed ${seed}: ${after.cuts} cuts. At a cut, before: ${round(before.cut)}; after: ${round(after.cut)}`);
        for (const n of NAMES) {
          // The cigar is Sal's; for the others that name is only their mouth point.
          if (n === "cigar" && man !== "Sal") continue;
          expect(after.cut[n], `${man}'s ${n} at a cut, seed ${seed}, mm in one puppet step (the bound ${bound[n].toFixed(1)})`).toBeLessThanOrEqual(bound[n]);
        }
      }
    }
    console.log(`MEASURED, the largest move in one puppet step, mm:\n${lines.join("\n")}`);
  }, 900_000);

  it("no held thing leaves a hand without a move of its own: what a hand held at a cut is carried", () => {
    let held = 0;
    let lost = 0;
    for (const seed of SEEDS) {
      for (const man of MEN) {
        const after = read(seed, true).men[man];
        held += after.held;
        expect(after.notCarried, `seed ${seed}`).toEqual([]);
        lost += read(seed, false).men[man].notCarried.length;
      }
    }
    // The nights have such cuts, and the same count without the mend names them all: the test sees the fault it holds off.
    expect(held).toBeGreaterThan(0);
    expect(lost).toBe(held);
    console.log(`MEASURED over the three nights: ${held} cuts with a thing in a hand; carried after: ${held}, before: ${held - lost}`);
  }, 900_000);

  it("his slice says each cut: `cut` is true and `cutOf` names the action that was cut, its variant and its first tick; else false and null; and `before` names the action before at every start", () => {
    for (const seed of SEEDS) for (const man of MEN) for (const eased of [true, false]) expect(read(seed, eased).men[man].saidWrong, `seed ${seed}, eased ${eased}`).toEqual([]);
    // `befores` reaches as far back as the stand-in's longest eased move at a cut: 9 puppet steps (a man whose
    // character names his own count: that count, printed below).
    console.log(`STATED by the characters' files: the steps a start is kept in befores: ${MEN.map((man) => `${man} ${CHARACTERS[man].beforesKeepSteps ?? BEFORES_STEPS}`).join(", ")}; the list's most ${BEFORES_MOST}`);
    expect(BEFORES_STEPS).toBe(Math.round(CUT_MOVE_MOST_SECONDS * config.clock.puppetStepHz));
    for (const seed of SEEDS) {
      const men = read(seed, true).men;
      for (const man of MEN) expect(men[man].starts, `seed ${seed}, ${man}: starts read`).toBeGreaterThan(0);
      console.log(`MEASURED befores, seed ${seed}: ${MEN.map((man) => `${man} ${men[man].starts} starts, ${men[man].beforesMany} with more than one entry, the longest list ${men[man].beforesMost}`).join("; ")}`);
    }
  }, 900_000);

  it("the game and the talk are the same on every tick with the cuts eased and as they were before", () => {
    for (const seed of SEEDS) {
      const after = read(seed, true);
      const before = read(seed, false);
      expect(after.lastTick, `the last tick of seed ${seed}`).toBe(before.lastTick);
      expect(after.game, `the chained hash of world.game and world.talk, seed ${seed}`).toBe(before.game);
      console.log(`MEASURED seed ${seed}: last tick ${after.lastTick}; the chained sha256 of world.game and world.talk over every tick ${after.game.slice(0, 16)}… both ways`);
    }
  }, 900_000);

  // THE NIGHT THIS IS READ ON IS FOUND HERE, NOT WRITTEN DOWN (the lead's ruling B1080 of Dec 5, 2026; asked by
  // the joiner at 2:50 PM MT). It was written down twice and fell twice with a change of a performance: seed 27,
  // Vince, tick 3896 until B520 (2) made Vince's and Donnie's actions last the performance drawn for them; then
  // seed 26, Sal, tick 1260, until Sal's scene's b5a45067 moved his sip ("expected 'glass' to be null" on the
  // joiner's batch 474ca190). The case is a cut of a sip on the exact puppet step the sip's own release key
  // fires: on the puppet step before the sip still held the glass and had not run out, and on the cut's own tick
  // its keys have let the glass go. The test looks for the first such cut in the openings of the nights below,
  // WITH THE LIST READ (B810), in this order, and holds section K on it. It fails when none is found, saying
  // what it searched: then the case is to be built by hand or the list of nights widened.
  // MEASURED by sweeps of 8,000 ticks a seed, the list read, Dec 5, 2026, 2:54 to 3:00 PM MT, where the first
  // nights of this list have such a cut (all Sal's, each cut by his rest, `carried` empty):
  //   156098f8 (agent/rough-bodies alone), seeds 1 to 19: seed 3 tick 1072; seed 4 tick 4944.
  //   5a41ef15 (156098f8 on the joined ad6669fb, a scratch not for joining), seeds 1 to 15: seed 3 tick 1072.
  //   ad13e4d7 (that scratch + Sal's scene's b5a45067), seeds 1 to 75: seed 14 tick 2676; seed 16 tick 2676.
  //   5ce781ce (that scratch + Sal's scene's 34a1a580), seeds 1 to 18: seed 16 tick 2676 (seed 14: none).
  // With silent lengths the nights are other nights (seed 26 tick 1260 on 5a41ef15; none on ad13e4d7 in seed 26).
  const SEARCH = { seeds: [16, 3, 14, 26, 4, 1], ticks: 5000 } as const;
  interface Found { seed: number; man: ManName; tick: number; prevSlice: ManState; now: ManState; glassMm: number }
  const findTheCase = (): { found: Found | null; stepped: number } => {
    cutsForTest.eased = true;
    let stepped = 0;
    for (const seed of SEARCH.seeds) {
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const prev = {} as Record<ManName, { slice: ManState; glass: V }>;
      for (let n = 0; n < SEARCH.ticks; n++) {
        night.engine.step(1);
        stepped++;
        const w = night.engine.world as World;
        if (w.game.over) break;
        if (w.tick % k !== 0) continue;
        for (const man of MEN) {
          const s = w.men[man];
          const p = prev[man];
          if (p && s.cut && s.cutOf?.action === "sip" && s.actionSince === w.tick && p.slice.action === "sip" && p.slice.actionUntil > w.tick) {
            const heldBefore = toldAt(p.slice, w.tick - k, CHARACTERS[man], config).holdR;
            const heldAtTheCut = toldAt(p.slice, w.tick, CHARACTERS[man], config).holdR;
            if (heldBefore === "glass" && heldAtTheCut === null) {
              return { found: { seed, man, tick: w.tick, prevSlice: p.slice, now: { ...s }, glassMm: mm(placesOf(man, w).p.glass, p.glass) }, stepped };
            }
          }
          prev[man] = { slice: { ...s }, glass: placesOf(man, w).p.glass };
        }
      }
    }
    return { found: null, stepped };
  };
  it("a cut on the exact puppet step the cut action's own release key fires does not spuriously carry the released thing (CONTRACT.md section K; the case found by a search of the nights' openings, the list read)", async () => {
    const list = await readTheList();
    console.log(list.said);
    const { found, stepped } = findTheCase();
    const searched = `seeds ${SEARCH.seeds.join(", ")}, the first ${SEARCH.ticks} ticks of each, ${list.timed}`;
    expect(found, `no cut of a sip on its own release key's puppet step in ${searched} (${stepped} ticks stepped): build the case by hand or widen the list`).not.toBeNull();
    const c = found!;
    const before = c.tick - k;
    // On the puppet step before, his sip still held the glass, and it had not run out.
    expect(c.prevSlice.action).toBe("sip");
    expect(c.prevSlice.actionUntil).toBeGreaterThan(c.tick);
    expect(toldAt(c.prevSlice, before, CHARACTERS[c.man], config).holdR).toBe("glass");
    // On the cut's own tick the sip's release key has already released the glass (holdR: null).
    expect(toldAt(c.prevSlice, c.tick, CHARACTERS[c.man], config).holdR).toBeNull();
    // The sip is cut on that tick: cut is true, cutOf is the sip, and the glass is not carried.
    expect(c.now.cut).toBe(true);
    expect(c.now.cutOf?.action).toBe("sip");
    expect(c.now.cutOf?.since).toBe(c.prevSlice.actionSince);
    expect(c.now.actionSince).toBe(c.tick);
    expect(c.now.carried.filter((x) => x.what === "glass"), `seed ${c.seed}, ${c.man}, tick ${c.tick}: the glass among the carried things`).toEqual([]);
    // The glass moves only the normal release offset from his hand on the step before to its own place, not a teleport.
    console.log(`MEASURED (${searched}; ${stepped} ticks stepped to the first case): seed ${c.seed}, ${c.man}, tick ${c.tick}: sip #${c.prevSlice.variant} begun on tick ${c.prevSlice.actionSince}, cut to ${c.now.action}; carried ${JSON.stringify(c.now.carried)}; the glass moves ${c.glassMm.toFixed(1)} mm in that puppet step`);
    expect(c.glassMm).toBeLessThan(60);
  });
});
