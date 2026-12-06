// The whole-game join: each man's caption portrait is drawn from the head the join carries (the lead's ruling
// B498 (3), Dec 4, 2026). `tools/render-portraits.mjs` (the words' tool) writes into
// `public/assets/ui/portraits.json`, for each man, the sha256 of the film head file his portrait was drawn
// from. Held here, with no browser, by the files' bytes alone:
//   - every man of the game has a row and his portrait's picture is in the folder;
//   - a man whose film head is under `public/assets/men/` has in his row the sha256 of exactly that file;
//   - a man whose film head is NOT on the join is named in NO_HEAD_ON_THE_JOIN below, and nobody else is.
//     The list is the join's own note of who still wears a plain ball: the day a head file lands for a man,
//     this test fails until his name leaves the list, and from then his portrait's sha256 is held like Sal's.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** The men whose built head is not under public/assets/men/ on the join. None since the men's heads joined (merge 28d62745, Dec 5, 2026). */
const NO_HEAD_ON_THE_JOIN: string[] = [];

const MEN = ["sal", "vince", "donnie"] as const;
const headFile = (man: string): string => `public/assets/men/${man}-head.film.glb`;
const sha256Of = (file: string): string => createHash("sha256").update(readFileSync(file)).digest("hex");

interface Row { file: string; sha256: string; commit?: string; renderedAt?: string }
const rows = (JSON.parse(readFileSync("public/assets/ui/portraits.json", "utf8")) as { heads: Record<string, Row> }).heads;

/** The men whose portrait is not of the head file under public/, each with what the row says and what the file is. */
export const portraitsNotOfTheJoinsHeads = (table: Record<string, Row>, shaOf: (man: string) => string | null): string[] => {
  const out: string[] = [];
  for (const man of MEN) {
    const row = table[man];
    const have = shaOf(man);
    if (!row) out.push(`${man}: no row in portraits.json`);
    else if (have !== null && row.sha256 !== have) out.push(`${man}: portraits.json says ${row.sha256.slice(0, 12)}, ${headFile(man)} is ${have.slice(0, 12)}`);
  }
  return out;
};

const shaOnTheJoin = (man: string): string | null => (existsSync(headFile(man)) ? sha256Of(headFile(man)) : null);

describe("the join: the portraits are of the heads the join carries", () => {
  it("every man has a row with a sha256 of 64 hex letters, and his portrait's picture is there", () => {
    expect(Object.keys(rows).sort()).toEqual([...MEN].sort());
    for (const man of MEN) {
      expect(rows[man].sha256, man).toMatch(/^[0-9a-f]{64}$/);
      expect(existsSync(`public/assets/ui/${rows[man].file}`), rows[man].file).toBe(true);
    }
  });

  it("a portrait's sha256 is that of the film head file under public/assets/men/", () => {
    expect(portraitsNotOfTheJoinsHeads(rows, shaOnTheJoin)).toEqual([]);
  });

  it("the men with no head file on the join are exactly the ones this test names", () => {
    expect(MEN.filter((man) => !existsSync(headFile(man))).sort()).toEqual(NO_HEAD_ON_THE_JOIN);
  });

  it("the check does find a portrait drawn from another head, and a man with no row", () => {
    const other = { ...rows, sal: { ...rows.sal, sha256: "0".repeat(64) } };
    expect(portraitsNotOfTheJoinsHeads(other, shaOnTheJoin)).toEqual([`sal: portraits.json says 000000000000, ${headFile("sal")} is ${sha256Of(headFile("sal")).slice(0, 12)}`]);
    const { sal: _gone, ...less } = rows;
    expect(portraitsNotOfTheJoinsHeads(less, shaOnTheJoin)).toContain("sal: no row in portraits.json");
  });
});
