// ROW (the joiner's, Dec 7, 2026, 3:39 AM MT): Sal's slice reads the same whether his places are written or not.
// A night nobody draws steps the men without their places (head, mouth, hands: the dear part of a step), and a
// reader that fills those four in must find the same man, key for key and in the same order, so that a text of
// the slice is one text (tests/men.test.ts, "put into the engine's own list of systems ...", compares the two
// texts). The key `homing` (the cut sip, named until its walk home is over, B2108) is first written when a sip
// of his is cut: with his places written it then stood after them, without them before where they are filled in.
// MEASURED by the joiner on his merge with ad408c12d: seed 3, 12,000 ticks, a text each 600 ticks: 19 of 20
// texts differ, every value the same, only the place of "homing" in Sal's slice.
import { describe, expect, it } from "vitest";
import { playMenNight } from "../src/scenes/sal/puppet/night";

const PLACES = ["head", "mouth", "handL", "handR"] as const;

/** Sal's slice each 600 ticks with his four places set to 0, as the men's row reads it: its keys in order, and its text. */
const read = (places: boolean): { keys: string[]; text: string; homing: boolean }[] => {
  const out: { keys: string[]; text: string; homing: boolean }[] = [];
  playMenNight({
    seed: 3,
    maxTicks: 12000,
    places,
    each: (w) => {
      if (w.tick % 600 !== 0) return;
      const slice = { ...w.men.Sal, head: 0, mouth: 0, handL: 0, handR: 0 };
      out.push({ keys: Object.keys(slice), text: JSON.stringify(slice), homing: "homing" in slice });
    },
  });
  return out;
};

describe("Sal's slice with and without his places written", () => {
  it("has the same keys in the same order, and the same text, at each of 20 readings of a night (seed 3, 12,000 ticks)", () => {
    const cheap = read(false);
    const whole = read(true);
    expect(cheap.length).toBe(20);
    expect(whole.length).toBe(20);
    // The row reads something: a sip of his is cut in these ticks, so the key is there.
    const named = cheap.filter((r) => r.homing).length;
    expect(named, "readings whose slice has the key homing").toBeGreaterThan(0);
    const keysDiffer: string[] = [];
    let textsDiffer = 0;
    for (let i = 0; i < 20; i++) {
      const a = cheap[i]!;
      const b = whole[i]!;
      if (a.keys.join(",") !== b.keys.join(",")) {
        keysDiffer.push(
          `reading ${i + 1}: without places ${a.keys.filter((k) => k === "homing" || (PLACES as readonly string[]).includes(k)).join(" ")}; with places ${b.keys.filter((k) => k === "homing" || (PLACES as readonly string[]).includes(k)).join(" ")}`,
        );
      }
      if (a.text !== b.text) textsDiffer++;
    }
    console.log(`MEASURED Sal's slice, seed 3, 12,000 ticks, 20 readings: ${named} with the key homing; the order of the keys differs with and without his places in ${keysDiffer.length}; the text differs in ${textsDiffer}`);
    expect(keysDiffer.length, keysDiffer.slice(0, 3).join(" | ")).toBe(0);
    expect(textsDiffer).toBe(0);
  }, 120_000);
});
