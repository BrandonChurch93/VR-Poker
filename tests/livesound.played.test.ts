// WHAT PLAYS EACH SOUND OF THE GAME'S OWN (the manager's call M49, job 3): src/sound/PLAYED.md is made
// by `npm run sound:played` (src/sound/testing/played.mjs), never by hand. Every row of the list that
// is not the shop's is in it once, and the rows it marks as played are those the code plays now.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import soundsRaw from "../sound/sounds.json";
// @ts-expect-error a plain script of node, with no types of its own
import { gameRows, playedTable, playedText, readTree, ROADS } from "../src/sound/testing/played.mjs";

const own = (soundsRaw as { sounds: { id: string; group: string }[] }).sounds.filter((r) => r.group !== "shop");
const file = readFileSync("src/sound/PLAYED.md", "utf8");
/** The table's rows: [id, group, plays, will, named, words]. */
const tableRows = file.split("\n").filter((l) => l.startsWith("| ") && !l.startsWith("| sound |")).map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));

describe("src/sound/PLAYED.md", () => {
  it("the game's own is 88 rows of the list, and every one of them is in the table once", () => {
    expect(own.length).toBe(88);
    expect(gameRows().map((r: { id: string }) => r.id)).toEqual(own.map((r) => r.id));
    for (const r of own) expect(tableRows.filter((row) => row[0] === r.id).length, r.id).toBe(1);
    expect(tableRows.length).toBe(88);
    // No row of the shop's, and no row that is not on the list.
    const ids = new Set(own.map((r) => r.id));
    for (const row of tableRows) expect(ids.has(row[0]), row[0]).toBe(true);
  });

  it("a row either names the line that plays it or says UNKNOWN; none is left empty and none says both", () => {
    for (const [id, , plays, will] of tableRows) {
      if (plays === "nothing") expect(will, id).toBe("UNKNOWN");
      else {
        expect(will, id).toBe("plays today");
        expect(plays, id).toMatch(/^src\/[\w./-]+\.ts:\d+ \(/);
      }
    }
  });

  it("the rows it marks as played are the rows the code plays now (run npm run sound:played when this fails)", () => {
    const now = playedTable(gameRows(), readTree());
    expect(now.missingRoads).toEqual([]);
    const marked = tableRows.filter((row) => row[3] === "plays today").map((row) => row[0]);
    expect(marked).toEqual(now.played);
    expect(tableRows.filter((row) => row[3] === "UNKNOWN").map((row) => row[0])).toEqual(now.unknown);
    expect(file).toContain(`Rows: 88. Played today by a line of the code: ${now.played.length}. UNKNOWN: ${now.unknown.length}.`);
    // Every line it names is in a file of the tree, and that line is there.
    const tree = new Map(readTree() as [string, string][]);
    for (const [id, , plays] of tableRows)
      for (const m of plays.matchAll(/(src\/[\w./-]+\.ts):(\d+)/g)) {
        expect(tree.has(m[1]), `${id}: ${m[1]}`).toBe(true);
        expect(tree.get(m[1])!.split("\n").length, `${id}: ${m[1]}:${m[2]}`).toBeGreaterThanOrEqual(Number(m[2]));
      }
  });

  it("the cards dealt: cards.deal is played by the line of src/sound/deal.ts that sounds each card", () => {
    const row = tableRows.find((r) => r[0] === "cards.deal")!;
    expect(row[2]).toMatch(/src\/sound\/deal\.ts:\d+ \(`sounding`\)/);
  });
});

describe("the tool, on a made-up tree", () => {
  const rows = [
    { id: "a.one", group: "g", source: "s", when: "w" },
    { id: "a.two", group: "g", source: "s", when: "w" },
    { id: "a.three", group: "g", source: "s", when: "w" },
    { id: "a.four", group: "g", source: "s", when: "w" },
    { id: "a.five", group: "g", source: "s", when: "w" },
    { id: "a.six", group: "g", source: "s", when: "w" },
  ];
  const files: [string, string][] = [
    ["src/x/ids.ts", 'export const IDS = {\n  two: "a.two",\n  five: "a.five",\n} as const;\nexport const THREE = "a.three";\n'],
    [
      "src/x/play.ts",
      [
        'import { IDS, THREE } from "./ids";',
        'sounding(world, ctx, { id: "a.one" });',
        "addSound(world, {",
        "  id: IDS.two,",
        "});",
        "if (x) sounding(world, ctx, { id: THREE });",
        'const fact = "a.four"; // sounding(world, ctx, { id: "a.four" }) in a comment is no play',
        "const five = IDS.five;",
        "sounding(world, ctx, s);",
      ].join("\n"),
    ],
    ["src/y/other.ts", 'const IDS = { two: "nothing.of.the.list" };\nsounding(world, ctx, { id: IDS.five });\n'],
    ["src/sound/system.ts", 'const BEDS: x = [\n  ["a.six", "room"],\n];\nexport const soundOfHappening = (e) => {\n  return null;\n};\n'],
  ];

  it("a string in a writer's call, a name that stands for it, and a road are plays; a mention and a comment are not", () => {
    const t = playedTable(rows, files);
    expect(t.missingRoads).toEqual([]);
    expect(t.played).toEqual(["a.one", "a.two", "a.three", "a.six"]);
    expect(t.unknown).toEqual(["a.four", "a.five"]);
    const at = (id: string) => t.rows.find((r: { id: string }) => r.id === id);
    expect(at("a.one").plays).toEqual([{ file: "src/x/play.ts", line: 2, how: "`sounding`" }]);
    expect(at("a.two").plays).toEqual([{ file: "src/x/play.ts", line: 4, how: "`addSound`" }]);
    expect(at("a.three").plays[0].line).toBe(6);
    expect(at("a.six").plays[0]).toMatchObject({ file: "src/sound/system.ts", line: 2 });
    // The mention of a.four is listed apart; a.five is named and never handed to a writer by a name the file can see.
    expect(at("a.four").named).toEqual([{ file: "src/x/play.ts", line: 7 }]);
    expect(at("a.five").will).toBe("UNKNOWN");
    // The call with no id to read is told, not hidden.
    expect(t.unread.map((u: { file: string; line: number }) => `${u.file}:${u.line}`)).toContain("src/x/play.ts:9");
    const text = playedText(t);
    expect(text).toContain("| a.four | g | nothing | UNKNOWN |");
    expect(text).toContain("Rows: 6. Played today by a line of the code: 4. UNKNOWN: 2.");
  });

  it("a road that is no longer in the code is a failure of the tool, not a silence", () => {
    const t = playedTable(rows, files.filter(([p]) => p !== "src/sound/system.ts"));
    expect(t.missingRoads.length).toBe(ROADS.length);
  });
});
