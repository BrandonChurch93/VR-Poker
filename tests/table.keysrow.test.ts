// K8'S NEW ROW: A NIGHT WITH STAKED KEYS, THE LINE AGAINST THIS TREE (the lead's B5542 (3), B5635 (3) and
// B5667, Dec 9, 2026). The words, written before the row and taken half by half by B5667:
// stills/table_builder_twenty/b5635.K8.row.words.txt. K8's FIRST words stand beside it and stay NOT MET by name.
//
// Read for a night on which the keys are staked, the line's code (0f22bc1a) against this tree, the world alone:
//   (1) the game is not touched: the night's happenings, every one, are the same to the byte on both (count,
//       sha256, the night's ticks);
//   (2) before keys_staked is shown no thing's row differs on any tick;
//   (3) from keys_staked on, the things whose rows differ are the keys, pieces of money (stack, roll) and
//       cards, and no thing of any other kind (the count per kind is printed);
//   (4) the seats' dollars at every hand's end are the same on both, and the game's own;
//   (5a) on EVERY tick a card's row differs, the money under its middle (the pieces whose own outline holds the
//        card's middle seen from above, and their tops) differs between the two;
//   (5b) every run of ticks one after another on which a card's row differs BEGINS on a tick on which the money
//        under its middle differs, and on every tick of the run the card's place seen from above and its turn
//        are the same on both (its height and where alone differ).
// (5c) is not written (B5667). No half is weakened and none is added to make a miss pass.
// "A tick a row differs" is a tick on which the thing's row changes on either tree and the two trees' rows of
// that tick are not the same.
//
// THE LINE'S READS are files, tests/table.keysrow.line.seed<N>.json.gz, made on the line's own tree by
// tests/table.keysrow.read.ts (the same reader this row uses) and never edited: each names its tree. A row is a
// thing's where, holder, owner, spot, pile, place in mm to 3 places, turn to 4 places, on a way or not, as the
// words' own tool wrote it.
//
// A whole night is read once for each seed, by the first row of the seed that runs, and kept for its other rows.
// No time bar is set here: a row has the group's own limit. No browser, nothing rendered, no man built.
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { compare, readNight, type NightRead, type RowRead } from "./table.keysrow.read";

/** The line the reads were made on. */
const LINE = "0f22bc1a2";
const kept = new Map<number, Promise<{ row: RowRead; seconds: number }>>();
const rowOf = (seed: number) => {
  let r = kept.get(seed);
  if (!r) {
    r = (async () => {
      const line = JSON.parse(gunzipSync(readFileSync(new URL(`./table.keysrow.line.seed${seed}.json.gz`, import.meta.url))).toString()) as NightRead & { tree: string };
      expect(line.tree.startsWith(LINE), "the line's read names the line's tree").toBe(true);
      const t0 = performance.now();
      const tree = await readNight(seed);
      const seconds = (performance.now() - t0) / 1000;
      const row = compare(line, tree);
      console.log(`KEYSROW seed ${seed}, the line ${LINE} against this tree, the night read in ${seconds.toFixed(2)} s:\n  (1) ${row.one.met ? "MET" : "NOT MET"}: ${row.one.text}\n  (2) ${row.two.met ? "MET" : "NOT MET"}: ${row.two.text}\n  (3) ${row.three.met ? "MET" : "NOT MET"}: ${row.three.text}\n  (4) ${row.four.met ? "MET" : "NOT MET"}: ${row.four.text}\n  (5a) ${row.fiveA.sameMoney === 0 ? "MET" : "NOT MET"}: ${row.fiveA.text}\n  (5b) ${row.fiveB.badRuns === 0 && row.fiveB.moved === 0 ? "MET" : "NOT MET"}: ${row.fiveB.text}`);
      return { row, seconds };
    })();
    kept.set(seed, r);
  }
  return r;
};

describe.each([3, 5, 8])("K8's new row, night.first, seed %i, the keys staked, the line against this tree", (seed) => {
  it("(1) the night's happenings, every one, are the same to the byte", async () => {
    const { row } = await rowOf(seed);
    expect(row.one.met, row.one.text).toBe(true);
  });
  it("(2) before keys_staked is shown no thing's row differs on any tick", async () => {
    const { row } = await rowOf(seed);
    expect(row.two.met, row.two.text).toBe(true);
  });
  it("(3) from keys_staked on the things whose rows differ are the keys, money and cards, and no thing of any other kind", async () => {
    const { row } = await rowOf(seed);
    expect(row.three.other, row.three.text).toEqual([]);
  });
  it("(4) the seats' dollars at every hand's end are the same, and the game's own", async () => {
    const { row } = await rowOf(seed);
    expect(row.four.met, row.four.text).toBe(true);
  });
  it("(5a) on every tick a card's row differs, the money under its middle differs", async () => {
    const { row } = await rowOf(seed);
    expect(row.fiveA.sameMoney, row.fiveA.text).toBe(0);
  });
  it("(5b) every run of ticks a card's row differs begins over money that differs, and on every tick of it the card's place seen from above and its turn are the same", async () => {
    const { row } = await rowOf(seed);
    expect(row.fiveB.badRuns, row.fiveB.text).toBe(0);
    expect(row.fiveB.moved, row.fiveB.text).toBe(0);
  });
});
