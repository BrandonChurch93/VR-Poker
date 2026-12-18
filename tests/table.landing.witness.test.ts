// THE LANDING WITNESS CAN FAIL (the lead's B11068, Dec 17, 2026: "each id, count, landing, no late or detached
// contact"). tests/table.landing.witness.ts is read by three nights that pass; here it is given, by hand, one
// stack that goes its way and lies on that way's end as the pot's, and the same stack with ONE thing wrong at a
// time. The one right stack has no fault; each wrong one has at least one, and names what it is.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { landingWitness } from "./table.landing.witness";

interface Fake { id: string; where: string; heldBy: string | null; data: Record<string, unknown> }
const ID = "stack.You.7";
/** One step of the men's bodies in ticks: the table's own wait for a man to begin (index.ts, stampMen's waitTicks). */
const STEP = config.clock.tickHz / config.clock.puppetStepHz;
/** One stack over ticks 10..40: on its way from tick 10 (fly 20, slide 5: its end is tick 35), then lying. */
const told = (wrong: (t: Fake, tick: number) => Fake | null): string[] => {
  const witness = landingWitness();
  for (let tick = 10; tick <= 40; tick++) {
    const going = tick < 35;
    const t: Fake = { id: ID, where: going ? "air" : "table", heldBy: null, data: { path: going, pathT0: 10, pathFly: 20, pathSlide: 5, spot: "pot" } };
    const shown = wrong(t, tick);
    witness.see(shown ? [undefined, shown] : [undefined], [ID], tick);
  }
  return witness.faults([ID]);
};

describe("the landing witness (B11068)", () => {
  it("a stack that goes its way and lies on its own way's end as the pot's has no fault; each wrong thing has one", () => {
    expect(told((t) => t)).toEqual([]);
    const hand = { mvKind: "change_out", mvAction: "break a roll", mvSince: 4 };
    expect(told((t) => ({ ...t, data: { ...t.data, ...hand } })), "a piece his hand takes, its way after his action: right").toEqual([]);
    expect(told((t) => ({ ...t, data: { ...t.data, ...hand, mvSince: 10 + STEP } })), "his action written one step of the men's bodies after its way began: the table's own wait").toEqual([]);
    expect(told((t) => ({ ...t, data: { ...t.data, ...hand, mvSince: 11 + STEP, mvAlone: true } })), "written alone, no hand at it: no action to be before").toEqual([]);
    const wrongs: [string, (t: Fake, tick: number) => Fake | null, RegExp][] = [
      ["lies 2 ticks late", (t, tick) => (tick === 35 || tick === 36 ? { ...t, where: "air", data: { ...t.data, path: true } } : t), /\+2 of its own way's end 35 \(late\)/],
      ["lies 1 tick early", (t, tick) => (tick === 34 ? { ...t, where: "table", data: { ...t.data, path: false } } : t), /-1 of its own way's end 35 \(early\)/],
      ["at its way's end it is in a man's hand", (t, tick) => (tick >= 35 ? { ...t, where: "man" } : t), /"man" \/ "pot", not on the table/],
      ["at its way's end it is a pile's", (t, tick) => (tick >= 35 ? { ...t, data: { ...t.data, spot: "pile" } } : t), /"table" \/ "pile", not on the table as the pot's/],
      ["at its way's end it is in the player's hand", (t, tick) => (tick >= 35 ? { ...t, heldBy: "left" } : t), /in a hand/],
      ["gone on its way", (t, tick) => (tick >= 20 ? null : t), /gone from the table's things on tick 20, on its way/],
      ["lies from the first with no way", (t) => ({ ...t, where: "table", data: { ...t.data, path: false } }), /with no way seen \(detached\)/],
      ["never lies", (t) => ({ ...t, where: "air", data: { ...t.data, path: true } }), /still going at the end/],
      ["its way begins more than a step before the action it is written with", (t) => ({ ...t, data: { ...t.data, ...hand, mvSince: 11 + STEP } }), /begins on tick 10, more than a step of \d+ before the action it is written with \("break a roll", tick \d+\)/],
    ];
    const missed: string[] = [];
    for (const [name, wrong, says] of wrongs) {
      const faults = told(wrong);
      console.log(`B11068 witness, ${name}: ${faults.length} fault(s): ${faults.join("; ")}`);
      if (faults.length === 0 || !faults.some((f) => says.test(f))) missed.push(name);
    }
    expect(wrongs.length).toBe(9);
    expect(missed, "wrong things the witness did not name").toEqual([]);
  });

  it("the rows say each stack's action and way from the payment's own tick, and carry no night tick", () => {
    const witness = landingWitness();
    for (const base of [1000, 5000]) {
      const id = `stack.You.${base}`;
      for (let tick = base + 1; tick <= base + 40; tick++) {
        const going = tick < base + 34;
        witness.see([{ id, where: going ? "man" : "table", heldBy: null, data: { path: going, pathT0: base + 4, pathFly: 25, pathSlide: 5, spot: "pot", mvKind: "change_out", mvAction: "break a roll", mvSince: base + 1 } }], [id], tick);
      }
    }
    const a = witness.rows(["stack.You.1000"], 1000)[0]!.replace("You.1000", "X"), b = witness.rows(["stack.You.5000"], 5000)[0]!.replace("You.5000", "X");
    console.log(`B11091 witness row: ${a}`);
    expect(a).toBe(b);
    expect(a).toBe('X: change_out with "break a roll" of +1, the way +3 of it; way +4 to +34 (30 ticks); lies +34 table/pot');
    expect(witness.faults(["stack.You.1000", "stack.You.5000"])).toEqual([]);
  });
});
