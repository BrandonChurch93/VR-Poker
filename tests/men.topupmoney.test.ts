// THE MONEY OF A TOP UP IS IN HIS HAND ON THE PUSH'S WAY IN (the lead's B8024 (4)(ii) and B8039 (2), Dec 15, 2026:
// "the money comes into the hand on the push's way in after a top up; no stack is made in the air and none flies
// with no hand").
//
// What it reads: the nights of seeds 1987 and 3 played by the engine alone, the sound's list read, to Vince's and
// to Donnie's first top up; from that tick on, 130 ticks, every stack of the top up where the table draws it and
// the man drawn on the tick, by the reader of src/scenes/men/topupmoney.tool.ts (`readTopUp`), the men seated
// with the reach as on the page (rough).
//
// It fails before the mend (MEASURED on 1f1b72e01 by the same reader, 131 ticks each): the stacks were made at
// one place in the air before his chest and went from it on the world's own way with no hand:
//   Donnie, seed 1987, tick 38868: 1,375 stack ticks flying with no hand, 5,038 pair ticks through one another;
//   the other three as the rows print them from the same reader (the offer of the mend has the four).
//
// Held, by ticks and never by a wall clock, of the stacks that stay his (the table's kind "top_up"):
//  1. none is drawn flying with no hand, and none drawn standing where no hand is;
//  2. a stack that rides is under the middle of his palm (flat, within 1 mm);
//  3. no stack that rides is in a stack that rides, lies or has landed (the wad is whole and is over his piles);
//  4. his right wrist goes no further in a tick than the reach's most a step (REACH.stepMostM, 60 mm);
//  5. in the end every stack that stayed his lies.
// NOT HELD, printed as a measure: the push's OWN stacks of the top up (the table restamps them with the push's
// kind; 1 to 4 of the 20) are drawn as before the mend, by the table with no hand's steps (reach.ts,
// `BRING.pushOwn`: tests/men.reach.test.ts reads them at the pads of his fingers and from the place they were
// made in). Printed too: the pair ticks through one another that are left (those stacks, stacks on their way
// from the hand, and stacks the table lands on a pile before the world has laid the one under them).
import { describe, expect, it } from "vitest";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { REACH } from "../src/scenes/men/reach";
import { readTopUp, type TopUpMoney } from "../src/scenes/men/topupmoney.tool";
import { readTheList } from "../src/sound/testing/listread";

const CASES = [
  { man: "Donnie", seed: 1987 },
  { man: "Vince", seed: 1987 },
  { man: "Vince", seed: 3 },
  { man: "Donnie", seed: 3 },
] as const;
const TICKS = 130;

describe("the money of a top up, in his hand on the push's way in (B8024 (4)(ii), B8039 (2))", () => {
  let seated: SeatedMen | null = null;
  const read = new Map<string, TopUpMoney>();
  const get = async (man: "Vince" | "Donnie", seed: number): Promise<TopUpMoney> => {
    const key = `${man}.${seed}`;
    let r = read.get(key);
    if (!r) {
      await readTheList();
      seated ??= await seatThree("rough");
      const got = readTopUp(seated, man, seed, 1, TICKS);
      expect(got, `${man} tops up in the night of seed ${seed}`).not.toBeNull();
      r = got!;
      read.set(key, r);
    }
    return r;
  };

  for (const c of CASES) {
    it(`${c.man}, seed ${c.seed}: no stack that stays his flies with no hand, the wad is under his palm and in no other stack, the wrist's steps are whole`, async () => {
      const r = await get(c.man, c.seed);
      expect(r.brought, `${c.man}: stacks of the top up seen`).toBeGreaterThan(0);
      const sum = (f: (t: TopUpMoney["ticks"][number]) => number): number => r.ticks.reduce((a, t) => a + f(t), 0);
      const through = sum((t) => t.through);
      const ridden = sum((t) => t.rides);
      const wrist = Math.max(...r.ticks.map((t) => t.wristStepMm));
      const stack = Math.max(...r.ticks.map((t) => t.stackStepMm));
      // 1
      const own = sum((t) => t.fliesOwn);
      expect(sum((t) => t.flies) - own, `${c.man} seed ${c.seed}: stack ticks of the stacks that stay his drawn flying with no hand`).toBe(0);
      expect(sum((t) => t.stands), `${c.man} seed ${c.seed}: stack ticks drawn standing with no hand`).toBe(0);
      expect(ridden, `${c.man} seed ${c.seed}: stack ticks riding in his hand`).toBeGreaterThan(0);
      // With the first table's reader that has a stack of a top up AT the hold from the touch (`HandMove.fromHand`,
      // his 200123526c) none is drawn where the world made it. On a reader without it each is drawn there for
      // the one tick of its touch (the reader's own rule, the table's file): counted, said, and not this row's.
      const atMade = sum((t) => t.atMade);
      if (r.fromHand) expect(atMade, `${c.man} seed ${c.seed}: stack ticks drawn riding at the place the world made them in`).toBe(0);
      else expect(atMade, `${c.man} seed ${c.seed}: stack ticks drawn riding at the place the world made them in, a reader with no fromHand: one tick a stack at the most`).toBeLessThanOrEqual(r.brought);
      // 2, 3
      const off: string[] = [], inOther: string[] = [];
      for (const t of r.ticks) {
        if (t.offHandMm !== null && t.offHandMm > 1) off.push(`+${t.at} ${t.offHandMm.toFixed(1)} mm`);
        if (t.overPileMm !== null && t.overPileMm < -1e-3) inOther.push(`+${t.at} ${t.overPileMm.toFixed(1)} mm in a lying one`);
        for (const [pair, n] of Object.entries(t.pairs)) {
          const [a, b] = pair.split(" + ").map((x) => x.split("/")[0]!);
          const rides = a === "rides" || b === "rides";
          const other = a === "rides" ? b : a;
          if (rides && (other === "rides" || other === "lies" || other === "landed")) inOther.push(`+${t.at} ${n} ${pair}`);
          // A stack of the top up that has just left the wad is still under it: the wad does not come down on it.
          const kindOf = (x: string): string => x.split("/")[1] ?? "";
          const [ka, kb] = pair.split(" + ").map(kindOf);
          if (rides && other === "goes" && (a === "goes" ? ka : kb) === "top_up") inOther.push(`+${t.at} ${n} ${pair}`);
        }
      }
      expect(off, `${c.man} seed ${c.seed}: riding stacks off the middle of his palm`).toEqual([]);
      expect(inOther, `${c.man} seed ${c.seed}: riding stacks in another stack`).toEqual([]);
      // 4
      expect(wrist, `${c.man} seed ${c.seed}: the right wrist's longest step in a tick, mm`).toBeLessThanOrEqual(REACH.stepMostM * 1000 + 1e-3);
      // 5
      const last = r.ticks[r.ticks.length - 1]!;
      expect(last.hidden + last.rides + last.goes + last.flies + last.stands, `${c.man} seed ${c.seed}: stacks not lying on the last tick read`).toBe(0);
      expect(last.lies, `${c.man} seed ${c.seed}: stacks of the top up lying on the last tick read`).toBeGreaterThan(0);
      const first = r.ticks.find((t) => t.rides > 0)!;
      console.log(`MEASURED ${c.man} seed ${c.seed} tick ${r.tick}: ${r.brought} stacks; in his hand from +${first.at}; flying with no hand 0, standing 0 (stack ticks); riding at the place they were made in ${atMade} (the table's reader ${r.fromHand ? "has" : "has NOT"} fromHand); NOT MENDED, the push's own stacks flying with no hand ${own} stack ticks; pair ticks through one another left ${through} on ${r.ticks.filter((t) => t.through > 0).length} ticks; wrist's longest step ${wrist.toFixed(1)} mm; a stack's longest step ${stack.toFixed(1)} mm`);
    }, 600_000);
  }
});
