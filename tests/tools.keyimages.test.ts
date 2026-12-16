// tools/keyimages.mjs: the plan of one comparison image for every key of `keys` (kit/07-QUALITY-BAR.md).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of the tools
import { keyImagePlan, keyImageLine, keyImagesLast, keptName, KEY_VIEWS } from "../tools/lib/keyimages-plan.mjs";
// @ts-expect-error a plain module of the tools
import { comparisonLine } from "../tools/lib/gate3.mjs";

const top = join(__dirname, "..");
const cfg = JSON.parse(readFileSync(join(top, "config", "showcase.json"), "utf8"));
const kit = readFileSync(join(top, "kit", "07-QUALITY-BAR.md"), "utf8");

describe("the plan of the key images", () => {
  it("has one row for every key of the config, in the config's order", () => {
    const rows = keyImagePlan(cfg);
    expect(rows.map((r: { key: string }) => r.key)).toEqual(Object.keys(cfg.keys));
    expect(Object.keys(KEY_VIEWS).sort()).toEqual(Object.keys(cfg.keys).sort());
  });
  it("sets beside each picture the view the kit sets beside it", () => {
    const table = kit.split("\n").filter((l) => /^\| `[a-z]+` \|/.test(l));
    for (const [key, view] of Object.entries(KEY_VIEWS as Record<string, string>)) {
      if (key === "L") {
        const line = kit.split("\n").find((l) => l.includes("`men.lineup`"))!;
        expect(line).toContain("It is the comparison image for picture L");
        continue;
      }
      // The cell that names the view says "beside <key>"; a cell that only names the view takes it from the
      // row of `sal`, which words the first of each kind in full ("`vince.sheet`; beside P2").
      const cell = table.flatMap((l) => l.split("|")).find((c) => c.includes(`\`${view}\``));
      expect(cell, `${view} is in the kit's table`).toBeTruthy();
      expect(cell!).toMatch(new RegExp(`beside ${key}\\b`));
    }
  });
  it("sizes each still from its picture: the file's own size first, the name's size without it", () => {
    const rows = keyImagePlan(cfg);
    expect(rows.find((r: { key: string }) => r.key === "V1").format).toBe("2720x1530");
    expect(rows.find((r: { key: string }) => r.key === "H3").format).toBe("2752x1536");
    expect(keyImagePlan(cfg, { sizeOf: () => ({ width: 100, height: 50 }), only: ["T"] })[0].format).toBe("100x50");
  });
  it("refuses a key no approved picture has", () => {
    expect(() => keyImagePlan(cfg, { only: ["V9"] })).toThrow(/No approved picture has the key V9/);
    expect(keyImagePlan(cfg, { only: ["T", "V2"] }).map((r: { key: string }) => r.key)).toEqual(["V2", "T"]);
  });
  it("prints MADE or NOT MADE and never PASS", () => {
    const row = keyImagePlan(cfg, { only: ["V1"] })[0];
    const made = keyImageLine(row, { made: true, file: "out/work/keyimages/a.png", kept: "out/gates/compare/V1.room.v1.beside.V1.jpg", seconds: 386.04 });
    expect(made).toMatch(/^MADE {2}key V1, room\.v1 beside V1/);
    expect(made).toContain("out/gates/compare/V1.room.v1.beside.V1.jpg; 386.0 s");
    expect(made).not.toMatch(/PASS/);
    const not = keyImageLine(keyImagePlan(cfg, { only: ["P1"] })[0], { made: false, why: "Still failed: no view is named sal.sheet", seconds: 1 });
    expect(not).toMatch(/^NOT MADE {2}key P1, sal\.sheet beside P1/);
    expect(not).toContain("no view is named sal.sheet");
    expect(keyImagesLast([{ key: "V1", made: true }, { key: "P1", made: false }, { key: "L", made: false }])).toBe("Key images: 1 of 3 made; not made: P1, L.");
    expect(keyImagesLast([{ key: "V1", made: true }])).toBe("Key images: 1 of 1 made.");
  });
  it("keeps a sheet under a name and a record the gate's own line reads", () => {
    const row = keyImagePlan(cfg, { only: ["T"] })[0];
    const file = `out/gates/compare/${keptName(row)}`;
    expect(file).toBe("out/gates/compare/T.table.top.beside.T.jpg");
    const records = [{ file: `${file}.record.json`, json: { what: "compare", key: "T", view: "table.top" } }];
    const line = comparisonLine(["T", "V1"], records, [file, `${file}.record.json`]);
    expect(line.detail).toContain("1 of 2 keys have a committed comparison image; none for V1");
    // the record alone, with no picture tracked beside it, does not count
    expect(comparisonLine(["T"], records, [`${file}.record.json`]).detail).toContain("0 of 1 keys");
  });
});
