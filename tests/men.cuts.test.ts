// EVERY CUT EASED (the lead's ruling B237 and his word of 1:53 PM MT, Dec 2, 2026). A cut is an action started
// over one that had not run out, whoever starts it (the game, a reaction, a line of his own). Held here, over
// the whole nights of seeds 2, 1987 and 3:
// 1. At a cut no hand and no held thing moves further in one puppet step than the same man's largest move of
//    that thing inside an action that runs whole. The bound is measured here, in the same nights (the smallest
//    of the three seeds), never written down as a number.
// 2. No held thing leaves a hand without a move of its own: what a hand held at a cut is carried on his slice
//    (world.men.<man>.carried) and travels to its own place.
//    WHAT IS HELD AT A CUT (the lead's word of Dec 2, 2026, 6:59 PM MT; first seen with the room's street on,
//    seed 2, tick 40048: Sal's puff, variant 2, gives the cigar back to his teeth by its own last key on the
//    very step "call for the cards" cuts it). A thing the cut action's own pose no longer holds at the cut's
//    tick is not counted as held at the cut: the cut action let it go itself, and nothing is carried. For
//    every such thing the test asks that it stands, at the cut's tick, where the cut action's own pose at
//    that tick puts it (the same point, to 1e-9 m), and it prints, night by night, how many such steps it
//    left out, so a night that grows them is seen. The cut action's own pose is `poseOf` of his slice of
//    the step before, asked for at the cut's tick. A thing with no place of its own out of a hand (not the
//    cigar, not the glass: a peanut, a stack) is asked to be in no hand and not carried after the cut.
// 3. The game does not move with it: the same night stepped with the cuts as they were before (the test
//    switch `cutsForTest`) has the same game and the same talk on every tick.
// "One tick" is one puppet step: the men's pose changes only there (clock.puppetStepHz).
import { createHash } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { CHARACTERS, MEN } from "../src/scenes/sal/puppet/api";
import { CUT_MOVE_MOST_SECONDS, frameOf, pointOf, poseOf, sizesOf, trunkAtRest } from "../src/scenes/sal/puppet/pose";
import { BEFORES_STEPS, cutsForTest } from "../src/scenes/sal/puppet/system";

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
  men: Record<ManName, { whole: Row; cut: Row; cuts: number; held: number; notCarried: string[]; leftOut: string[]; leftOutWrong: string[]; saidWrong: string[]; starts: number; beforesMany: number; beforesMost: number }>;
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
  return { pose, glassHome, p: { handL: pose.handL as V, handR: pose.handR as V, glass: at("glass", glassHome), cigar: at("cigar", pose.mouth) } };
};

type Pose = ReturnType<typeof poseOf>;
/** Where a pose puts a thing: the hand that holds it, its way when a cut carries it, else its own place (the cigar his mouth, the glass its place on the felt); null for a thing with no place of its own. */
const thingIn = (pose: Pose, what: string, glassHome: V): V | null => {
  if (pose.holdsR === what) return pose.handR as V;
  if (pose.holdsL === what) return pose.handL as V;
  const carried = pose.carried.find((c) => c.what === what);
  if (carried) return carried.at as V;
  return what === "cigar" ? (pose.mouth as V) : what === "glass" ? glassHome : null;
};
/** The most two points may differ and still be the same point: 1e-9 m, in mm. */
const SAME_POINT_MM = 1e-6;

const play = (seed: number, eased: boolean): Read => {
  cutsForTest.eased = eased;
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const men = {} as Read["men"];
  const st = {} as Record<ManName, { slice: World["men"][ManName] | null; prev: Record<Name, V> | null; held: (string | null)[]; fan: boolean; action: string; since: number; variant: number; until: number; cutAt: number; cur: Row; afterCut: boolean; hist: { action: string; variant: number; since: number }[] }>;
  for (const m of MEN) {
    men[m] = { whole: zero(), cut: zero(), cuts: 0, held: 0, notCarried: [], leftOut: [], leftOutWrong: [], saidWrong: [], starts: 0, beforesMany: 0, beforesMost: 0 };
    st[m] = { slice: null, prev: null, held: [], fan: false, action: "", since: -1, variant: 0, until: -1, cutAt: -1e9, cur: zero(), afterCut: false, hist: [] };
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
        if (m.action !== "" && !wasCut && !m.afterCut) for (const n of NAMES) o.whole[n] = Math.max(o.whole[n], m.cur[n]);
        // His slice says so: `cut`, and in `cutOf` the action that was cut, its variant and the tick it began.
        const said = JSON.stringify({ cut: s.cut, of: s.cutOf ? { action: s.cutOf.action, variant: s.cutOf.variant, since: s.cutOf.since } : null });
        const wanted = JSON.stringify({ cut: wasCut && eased, of: wasCut && eased ? { action: m.action, variant: m.variant, since: m.since } : null });
        if (said !== wanted) o.saidWrong.push(`${man} at tick ${w.tick}: ${said}, not ${wanted}`);
        // And at every start, cut or not, an idle's too: `before` names what he was doing before.
        const saidBefore = JSON.stringify(s.before ? { action: s.before.action, variant: s.before.variant, since: s.before.since } : null);
        const wantedBefore = JSON.stringify({ action: m.action, variant: m.variant, since: m.since });
        if (m.action !== "" && saidBefore !== wantedBefore) o.saidWrong.push(`${man} at tick ${w.tick}: before is ${saidBefore}, not ${wantedBefore}`);
        // And `befores`, newest first: every start that began less than 9 puppet steps before this tick, and
        // the one before those, where the chain ends. Held against this file's own list of his starts.
        // At his first start this file has seen no start of his: the list is then the one entry `before`, his
        // rest from the first tick (held two lines below), and this file's list begins with it.
        if (m.action !== "") m.hist.unshift({ action: m.action, variant: m.variant, since: m.since });
        else {
          if (s.befores.length !== 1) o.saidWrong.push(`${man} at tick ${w.tick}: his first start has ${s.befores.length} entries in befores, not 1`);
          m.hist = s.befores.map((b) => ({ action: b.action, variant: b.variant, since: b.since }));
        }
        const wantedList: typeof m.hist = [];
        for (const b of m.hist) {
          wantedList.push(b);
          if (w.tick - b.since >= BEFORES_STEPS * k) break;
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
          // What a hand held a step ago (his fan at rest in his left hand stays there and is not counted).
          const held = [m.held[1], m.fan ? null : m.held[0]].filter((h): h is string => h !== null && h !== undefined);
          // The cut action's own pose at this tick: his slice of the step before, asked for now.
          const own = m.slice === null ? null : poseOf(m.slice, w.tick, w.seed, CHARACTERS[man], config);
          for (const what of held) {
            if (own !== null && own.holdsR !== what && own.holdsL !== what) {
              // The cut action's own keys let it go on this very step: not held at the cut. It stands where they put it.
              const where = `${man}'s ${what} at tick ${w.tick} (${m.action} cut by ${s.action})`;
              o.leftOut.push(where);
              const put = thingIn(own, what, now.glassHome);
              const stands = thingIn(now.pose, what, now.glassHome);
              if (put === null || stands === null) {
                if (put !== stands) o.leftOutWrong.push(`${where}: the cut action's own pose has it ${put === null ? "in no hand" : "on its way"}, the pose after the cut ${stands === null ? "in no hand" : "in a hand or on its way"}`);
              } else if (!(mm(put, stands) <= SAME_POINT_MM)) o.leftOutWrong.push(`${where}: it stands ${mm(put, stands).toFixed(6)} mm from where the cut action's own pose puts it`);
              continue;
            }
            o.held++;
            const goesOn = now.pose.carried.some((c) => c.what === what) || now.pose.holdsR === what || now.pose.holdsL === what;
            if (!goesOn) o.notCarried.push(`${man}'s ${what} at tick ${w.tick} (${m.action} cut by ${s.action})`);
          }
        }
        if (s.action !== "idle") {
          m.cur = zero();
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
      m.prev = now.p;
      m.held = [now.pose.holdsL, now.pose.holdsR];
      m.slice = JSON.parse(JSON.stringify(s)) as typeof s;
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
      // The bound: the smallest of the three seeds (the lead, 1:53 PM MT).
      const bound = zero();
      for (const n of NAMES) bound[n] = Math.min(...SEEDS.map((seed) => read(seed, true).men[man].whole[n]));
      lines.push(`${man}, the bound (inside whole actions, the smallest of the three seeds), mm: ${round(bound)}`);
      for (const seed of SEEDS) {
        const after = read(seed, true).men[man];
        const before = read(seed, false).men[man];
        lines.push(`  seed ${seed}: ${after.cuts} cuts. At a cut, before: ${round(before.cut)}; after: ${round(after.cut)}`);
        expect(after.cuts, `${man} has cuts in the night of seed ${seed}`).toBeGreaterThan(0);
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
        // A thing the cut action let go itself on the cut's step stands where that action's own pose puts it.
        expect(after.leftOutWrong, `seed ${seed}`).toEqual([]);
        lost += read(seed, false).men[man].notCarried.length;
      }
    }
    // The nights have such cuts, and the same count without the mend names them all: the test sees the fault it holds off.
    expect(held).toBeGreaterThan(0);
    expect(lost).toBe(held);
    console.log(`MEASURED over the three nights: ${held} cuts with a thing in a hand; carried after: ${held}, before: ${held - lost}`);
    for (const seed of SEEDS) {
      const left = MEN.flatMap((man) => read(seed, true).men[man].leftOut);
      const leftBefore = MEN.flatMap((man) => read(seed, false).men[man].leftOut);
      // The same steps are left out both ways: what the cut action's own pose holds does not hang on the mend.
      expect(leftBefore, `seed ${seed}`).toEqual(left);
      console.log(`MEASURED seed ${seed}: ${left.length} steps left out of the count (the cut action's own key let the thing go on the cut's step)${left.length ? `: ${left.join("; ")}` : ""}`);
    }
  }, 900_000);

  it("his slice says each cut: `cut` is true and `cutOf` names the action that was cut, its variant and its first tick; else false and null; and `before` names the action before at every start", () => {
    for (const seed of SEEDS) for (const man of MEN) for (const eased of [true, false]) expect(read(seed, eased).men[man].saidWrong, `seed ${seed}, eased ${eased}`).toEqual([]);
    // `befores` reaches as far back as the stand-in's longest eased move at a cut: 9 puppet steps.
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
});
