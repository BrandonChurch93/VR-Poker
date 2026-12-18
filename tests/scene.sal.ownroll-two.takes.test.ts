// SAL'S RAISE OF TWO WITH ONE LYING: THE ONE SHAPE LET IN, AND NO OTHER (the lead's B10937 and B11007, Dec 17, 2026:
// "Verify that Sal's B10937 special shape checks worth === 5, stacks === 2, lying/loose 1, no other denomination and
// no changes to four/five"). `salOwnRaiseLyingTakes` asked for every shape of worth 2..10, stacks 0..11, lying 0..2,
// loose 0..2, at the places MEASURED for it on tests/table.awardride SEED=22 (the roll at (-155, 767, -340) mm, his
// stack that lies at (-259.5, 743, -281.9) mm). Taken: what was taken before B10937 (one lying, one loose, all but
// one or two of the roll's stacks), and worth 5 with stacks 2. Nothing else; nothing of before lost.
import { describe, expect, it } from "vitest";
import { salOwnRaiseLyingTakes } from "../src/scenes/sal/built/ownroll";

type V = [number, number, number];
const ROLL: V = [-0.155, 0.767, -0.34];
const LIES: V = [-0.2595, 0.743, -0.2819];
const shapeOf = (worth: number, stacks: number, lying: number, loose: number, lyingAt?: V[]) => ({
  stacks, worth, lying, loose, rollAt: ROLL, lyingAt: lyingAt ?? Array.from({ length: lying }, (): V => LIES),
});
const before = (worth: number, stacks: number, lying: number, loose: number): boolean => lying === 1 && loose === 1 && stacks >= worth - 1 && stacks <= worth;

describe("Sal's raise of two with one lying: the one shape let in", () => {
  it("worth 5, stacks 2, one lying, one loose is taken; every other shape is as before B10937", () => {
    const added: string[] = [], lost: string[] = [], wrong: string[] = [];
    let asked = 0, taken = 0;
    for (let worth = 2; worth <= 10; worth++)
      for (let stacks = 0; stacks <= 11; stacks++)
        for (let lying = 0; lying <= 2; lying++)
          for (let loose = 0; loose <= 2; loose++) {
            const name = `worth ${worth} stacks ${stacks} lying ${lying} loose ${loose}`;
            const was = before(worth, stacks, lying, loose);
            const want = was || (worth === 5 && stacks === 2 && lying === 1 && loose === 1);
            const is = salOwnRaiseLyingTakes(shapeOf(worth, stacks, lying, loose));
            asked++;
            if (is) taken++;
            if (is && !was) added.push(name);
            if (!is && was) lost.push(name);
            if (is !== want) wrong.push(`${name}: taken ${is}, wanted ${want}`);
          }
    // The one shape, put wrong one way at a time: none taken.
    const off: [string, boolean][] = [
      ["worth 4 (another roll)", salOwnRaiseLyingTakes(shapeOf(4, 2, 1, 1))],
      ["worth 6 (another roll)", salOwnRaiseLyingTakes(shapeOf(6, 2, 1, 1))],
      ["worth 10 (another roll)", salOwnRaiseLyingTakes(shapeOf(10, 2, 1, 1))],
      ["stacks 3 (three of change)", salOwnRaiseLyingTakes(shapeOf(5, 3, 1, 1))],
      ["stacks 1", salOwnRaiseLyingTakes(shapeOf(5, 1, 1, 1))],
      ["none lying", salOwnRaiseLyingTakes(shapeOf(5, 2, 0, 1))],
      ["two lying", salOwnRaiseLyingTakes(shapeOf(5, 2, 2, 1))],
      ["none loose", salOwnRaiseLyingTakes(shapeOf(5, 2, 1, 0))],
      ["two loose", salOwnRaiseLyingTakes(shapeOf(5, 2, 1, 2))],
      ["his stack that lies a metre off", salOwnRaiseLyingTakes(shapeOf(5, 2, 1, 1, [[LIES[0] + 1, LIES[1], LIES[2]]]))],
      ["no place for his stack that lies", salOwnRaiseLyingTakes(shapeOf(5, 2, 1, 1, []))],
      ["a place that is no number", salOwnRaiseLyingTakes(shapeOf(5, 2, 1, 1, [[Number.NaN, LIES[1], LIES[2]]]))],
    ];
    const four = salOwnRaiseLyingTakes(shapeOf(5, 4, 1, 1)), five = salOwnRaiseLyingTakes(shapeOf(5, 5, 1, 1));
    console.log(`B11007 SAL TWO TAKES: asked ${asked}; taken ${taken}; taken and not before B10937 ${added.length}: ${added.join("; ") || "-"}; taken before and not now ${lost.length}: ${lost.join("; ") || "-"}; not as wanted ${wrong.length}: ${wrong.join("; ") || "-"}`);
    console.log(`B11007 SAL TWO TAKES, PUT WRONG: ${off.map(([n, t]) => `${n}: taken ${t}`).join("; ")}; worth 5 stacks 4: taken ${four}; worth 5 stacks 5: taken ${five}`);
    expect(wrong, "shapes not as wanted").toEqual([]);
    expect(added, "taken and not before").toEqual(["worth 5 stacks 2 lying 1 loose 1"]);
    expect(lost, "taken before and not now").toEqual([]);
    expect(off.filter(([, t]) => t).map(([n]) => n), "the one shape put wrong, taken").toEqual([]);
    expect([four, five], "his raise of four and of five").toEqual([true, true]);
  });
});
