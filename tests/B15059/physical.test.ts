import { beforeAll, expect, it } from "vitest";
import { readTheList } from "../../src/sound/testing/listread";
import { men, play } from "./physical";

beforeAll(async () => { await readTheList(); });
for (const phase of ["ante"] as const) for (const man of men)
  it("paid dice " + phase + " " + man, () => {
    const result = play(man, phase);
    console.log("B15059", JSON.stringify(result));
    expect(result).toMatchObject({ reaches: true, responds: true, finishes: true, skipped: [] });
  }, 120000);
