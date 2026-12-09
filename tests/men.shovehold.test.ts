// THE LAST STEP OF A STACK IN THE HAND, AT EITHER PILE AND ANY GRAB (the lead's B5051 (1), Dec 9, 2026).
// The reach (src/scenes/men/reach.ts) ends a push with a shove toward the pot: REACH.shoveM, 51 mm, "so the last
// step in the hand is a shove toward the pot and what the hand lets go leaves it no faster than the hand went".
// The stack rides the HOLD the giver names (the foot of the pad over the pile the stack lies in), so the stack's
// last step in the hand is the hold's. What is read here, with no drawing: the page's night (night.first, seed 2,
// the sound's list read first), the two built men of the rough tier seated with their givers registered, the
// engine stepped alone; for every stack of Vince's and of Donnie's on an ante, a bet, a call or a raise for which
// the giver has steps (the table's `stepsOnMove`, not a move that goes alone), read once, when the steps are first
// given: the giver's hold on every tick from its touch to its let go.
//   ROW 1 (the table's bar for a thing, STEPS.stepMostM, 60 mm; the lead's B843 (2)): no step of the hold from the
//     touch to the let go is over 60 mm.
//   ROW 2 (B5051 (1)): the hold's step onto the let-go tick, FLAT, is within 0.5 mm of REACH.shoveM.
// Neither bar is tuned: 60 mm is the table's, 0.5 mm of shoveM is the lead's wording. The row before them prints
// what they read, by man and by pile.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing, World } from "../src/core/world";
import { PUSH_KINDS, REACH } from "../src/scenes/men/reach";
import { STEPS } from "../src/scenes/table/handsteps";
import { stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { MEN, seatMen, type Man } from "./men.reach.helpers";

/** The lead's wording (B5051 (1)): "the last step in the hand flat within 0.5 mm of shoveM at any pile and any grab". Metres. */
const NEAR_M = 0.0005;

interface Ride {
  man: Man;
  id: string;
  kind: string;
  /** The pile of his the stack lay nearest, flat, and how far from its spot, metres. */
  pile: number;
  touch: number;
  letGo: number;
  /** The hold's step onto the let-go tick: flat, up, whole. Metres. */
  flatM: number;
  upM: number;
  lastM: number;
  /** The hold's largest step from the touch to the let go, and its tick. */
  mostM: number;
  mostAt: number;
}
let rides: Ride[] | null = null;
let said = "";
const mm = (m: number): string => (m * 1000).toFixed(2);
const line = (r: Ride): string => `${r.man} ${r.id} (${r.kind}, pile ${r.pile}) let go ${r.letGo}: last step ${mm(r.lastM)} mm = ${mm(r.flatM)} flat, ${mm(r.upM)} up; the largest ${mm(r.mostM)} mm onto tick ${r.mostAt}`;

describe("the stack's last step in the hand is the shove, at either pile and any grab (B5051 (1))", () => {
  it("the read is made: night.first seed 2, rough, the list read, every push of Vince's and Donnie's with a giver's steps", async () => {
    const seated = await seatMen("rough");
    try {
      const list = await readTheList();
      seated.enter();
      const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      const seen = new Set<string>();
      const out: Ride[] = [];
      for (let n = 0; n < 400000 && !world.game.over; n++) {
        night.engine.step(1);
        for (const t of world.things.list as Thing[]) {
          if (t.kind !== "stack" || !PUSH_KINDS.has(t.data.mvKind as never)) continue;
          const man = t.data.mvSeat as Man;
          if (!MEN.includes(man)) continue;
          const key = `${t.id} ${String(t.data.mvFirst)}`;
          if (seen.has(key)) continue;
          const on = stepsOnMove(world.things.list, t);
          if (!on || on.alone) continue;
          seen.add(key);
          const { touch, letGo, holdAt } = on.steps;
          if (!Number.isFinite(touch) || !Number.isFinite(letGo) || letGo <= touch) continue;
          let was = holdAt(touch);
          let mostM = 0;
          let mostAt = touch;
          let flatM = 0;
          let upM = 0;
          let lastM = 0;
          for (let k = touch + 1; k <= letGo; k++) {
            const at = holdAt(k);
            const step = Math.hypot(at[0] - was[0], at[1] - was[1], at[2] - was[2]);
            if (step > mostM) [mostM, mostAt] = [step, k];
            if (k === letGo) [flatM, upM, lastM] = [Math.hypot(at[0] - was[0], at[2] - was[2]), at[1] - was[1], step];
            was = at;
          }
          const piles = seated.reach[man].piles;
          const far = piles.map((p) => Math.hypot(on.move.from[0] - p[0], on.move.from[2] - p[1]));
          out.push({ man, id: t.id, kind: String(t.data.mvKind), pile: far[0]! <= far[1]! ? 0 : 1, touch, letGo, flatM, upM, lastM, mostM, mostAt });
        }
      }
      rides = out;
      const lines: string[] = [`MEASURED rough, night.first seed 2, ${list.timed}; the night ${world.game.over ? "over" : "NOT over"} at tick ${world.tick}; REACH.shoveM ${mm(REACH.shoveM)} mm; stacks read ${out.length}`];
      for (const man of MEN)
        for (const pile of [0, 1]) {
          const of = out.filter((r) => r.man === man && r.pile === pile);
          const span = (f: (r: Ride) => number): string => (of.length ? `${mm(Math.min(...of.map(f)))} to ${mm(Math.max(...of.map(f)))}` : "none");
          lines.push(` ${man}, pile ${pile} (spot ${seated.reach[man].piles[pile]!.map((x) => x.toFixed(4)).join(", ")}): ${of.length} stacks; last step flat ${span((r) => r.flatM)} mm, up ${span((r) => r.upM)} mm, whole ${span((r) => r.lastM)} mm; the largest step of a ride ${span((r) => r.mostM)} mm`);
        }
      said = lines.join("\n");
      console.log(said);
      expect(world.game.over, "the night is played to its end").toBe(true);
      for (const man of MEN) expect(out.filter((r) => r.man === man).length, `${man}: stacks with a giver's steps`).toBeGreaterThan(0);
    } finally {
      seated.leave();
    }
  }, 300_000);

  it("no step of the giver's hold from a touch to its let go is over 60 mm (the table's STEPS.stepMostM)", () => {
    expect(rides, "the row before made the read").not.toBeNull();
    const over = rides!.filter((r) => r.mostM > STEPS.stepMostM);
    expect(over.slice(0, 8).map(line), `${over.length} of ${rides!.length} rides with a step of the hold over 60 mm; the first 8`).toEqual([]);
  });

  it("the hold's step onto the let-go tick, flat, is within 0.5 mm of REACH.shoveM on every push", () => {
    expect(rides, "the first row made the read").not.toBeNull();
    const off = rides!.filter((r) => Math.abs(r.flatM - REACH.shoveM) > NEAR_M);
    expect(off.slice(0, 8).map(line), `${off.length} of ${rides!.length} rides whose last step flat is further than 0.5 mm from ${mm(REACH.shoveM)} mm; the first 8`).toEqual([]);
  });
});
