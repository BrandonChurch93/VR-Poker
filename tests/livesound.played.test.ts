// WHAT PLAYS EACH SOUND OF THE GAME'S OWN (the manager's call M49, job 3): src/sound/PLAYED.md is made
// by `npm run sound:played` (src/sound/testing/played.mjs), never by hand. Every row of the list that
// is not the shop's is in it once, and the rows it marks as played are those the code plays now.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import soundsRaw from "../sound/sounds.json";
// @ts-expect-error a plain script of node, with no types of its own
import { gameRows, holdsWhere, noteFaults, NOTES_HEADING, KIT_TABLE, kitTable, kitWordsOf, MARKS, notRuled, phaseOfUnits, planCell, planCounts, planFaults, planHolds, playedTable, playedText, readPapers, readPlan, readTree, ROADS, statedOf, statedText, unitsOf, willOf } from "../src/sound/testing/played.mjs";

const own = (soundsRaw as { sounds: { id: string; group: string }[] }).sounds.filter((r) => r.group !== "shop");
const file = readFileSync("src/sound/PLAYED.md", "utf8");
/** The table's rows: [id, group, plays, will, named, words]. */
const tableRows = file.split("\n").filter((l) => l.startsWith("| ") && !l.startsWith("| sound |")).map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));

// B234: the lead ruled every row nothing plays, so the cell of such a row is his ruling (unit or units, phase, the decision) and none says UNKNOWN.
const SEVEN = "(?:sal|room|table|hands|vince|donnie|shop)";
const RULING = new RegExp(`^(?:${SEVEN}(?:, ${SEVEN})*, Phase \\d|${SEVEN} Phase \\d(?:, ${SEVEN} Phase \\d)+) \\(RULED B\\d+\\)$`);

describe("src/sound/PLAYED.md", () => {
  // 89 since the lead's B4285 (3), Dec 8, 2026: the row table.fingertap (one tap of Donnie's drumming). 88 before.
  it("the game's own is 89 rows of the list, and every one of them is in the table once", () => {
    expect(own.length).toBe(89);
    expect(gameRows().map((r: { id: string }) => r.id)).toEqual(own.map((r) => r.id));
    for (const r of own) expect(tableRows.filter((row) => row[0] === r.id).length, r.id).toBe(1);
    expect(tableRows.length).toBe(89);
    // The tap is played by a road: its id stands in MARK_SOUNDS of src/sound/system.ts, and stepMarks hands it to `sounding`.
    expect(tableRows.find((r) => r[0] === "table.fingertap")![2]).toMatch(/^src\/sound\/system\.ts:\d+ \(a row of MARK_SOUNDS; stepMarks hands it to `sounding` on each mark, or at the row's point, of the man's action\)$/);
    expect(tableRows.find((r) => r[0] === "table.fingertap")![3]).toBe("plays today");
    // No row of the shop's, and no row that is not on the list.
    const ids = new Set(own.map((r) => r.id));
    for (const row of tableRows) expect(ids.has(row[0]), row[0]).toBe(true);
  });

  it("a row either names the line that plays it or the unit and phase the lead ruled for it; none is left empty, none says both and none says UNKNOWN", () => {
    for (const [id, , plays, will] of tableRows) {
      if (plays === "nothing") expect(will, id).toMatch(RULING);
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
    // The rows nothing plays are the rows the tool finds no line for; since B234 each has a ruling and none says UNKNOWN.
    expect(tableRows.filter((row) => row[2] === "nothing").map((row) => row[0])).toEqual(now.unknown);
    expect(tableRows.filter((row) => row[3] === "UNKNOWN").map((row) => row[0])).toEqual([]);
    expect(file).toContain(`Rows: 89. Played today by a line of the code: ${now.played.length}. UNKNOWN: 0. Planned (nothing plays it today; the lead ruled its unit and phase): ${now.unknown.length}.`);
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
    ["src/sound/system.ts", 'const BEDS: x = [\n  ["a.six", "room"],\n];\nexport const soundOfHappening = (e) => {\n  return null;\n};\nexport const MARK_SOUNDS: x = [\n];\n'],
    ["src/sound/things.ts", 'export const THING_SOUNDS: x = [\n];\n'],
    ["src/sound/gesture.ts", 'export const GESTURE_CLOTH = {} as const;\n'],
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

  it("what the kit and the script state of a row: the lines that name it, and a phase only where a page gives one", () => {
    const order = ["kit/08-BUILD-ORDER.md", "# Order\n\n## Phase 5 · Sound\n\nRead first: `kit/12-SOUND.md`.\n\n## Phase 6 · The menu and the g of things (build team)\n\nRead first: `kit/13-SHOP.md`; every file in `kit/addenda/`.\n"];
    const papers = {
      kit: [
        ["kit/12-SOUND.md", "no id here\n"],
        ["kit/13-SHOP.md", "a slap is `a.four`.\nnot a.fourth and not xa.four\n"],
      ],
      order,
      script: [["script/moments.json", '{\n "x": "the sound a.five passes"\n}\n']],
      groups: { g: "The g of things", h: "Elsewhere" },
    };
    const st = statedOf([...rows, { id: "b.one", group: "h" }], papers);
    // a.four: named on one line only (a longer id and a longer word are not it); the file is read first in Phase 6, and its group's name stands in that heading.
    expect(st.get("a.four").kit).toEqual([{ file: "kit/13-SHOP.md", line: 1 }]);
    expect(st.get("a.four").phases.map((p: { n: number }) => p.n)).toEqual([6]);
    expect(st.get("a.four").phases[0].why).toHaveLength(2);
    // a.five: named by the script; its group gives Phase 6 by the heading alone.
    expect(st.get("a.five").script).toEqual([{ file: "script/moments.json", line: 2 }]);
    expect(st.get("a.five").phases[0].why).toEqual(['the name of its group, "The g of things", stands in that heading (kit/08-BUILD-ORDER.md:7)']);
    // b.one: nothing names it and no heading holds its group's name: nothing is made up.
    expect(st.get("b.one")).toEqual({ kit: [], script: [], phases: [] });
    expect(statedText(st.get("b.one"))).toBe("nothing found");
    expect(statedText(st.get("a.four"))).toContain("Unit: named nowhere");
    // In the table the cell of the code stays UNKNOWN; what the pages state stands beside it, and only for a row nothing plays.
    const text = playedText(playedTable(rows, files, papers));
    expect(text).toContain("| a.four | g | nothing | UNKNOWN |");
    expect(text).toContain("Of the 2 UNKNOWN rows: 2 are named by a page of the kit or the script; 2 have a phase STATED that way; 0 have none.");
    expect(text.split("\n").find((l: string) => l.startsWith("| a.one |"))).toMatch(/\| {2}\|$/);
  });

  it("every line of the kit or the script that PLAYED.md names for a row holds that row's id (run npm run sound:played when this fails)", () => {
    const papers = readPapers();
    const pages = new Map([...papers.kit, papers.order, ...papers.script] as [string, string][]);
    let seen = 0;
    for (const row of tableRows) {
      const stated = row[6] ?? "";
      for (const m of stated.matchAll(/((?:kit|script)\/[\w./-]+\.(?:md|json)):(\d+)/g)) {
        if (m[1] === "kit/08-BUILD-ORDER.md") continue; // the phase's own lines: they name the file or the group, not the id
        expect(pages.get(m[1])?.split("\n")[Number(m[2]) - 1] ?? "", `${row[0]} at ${m[1]}:${m[2]}`).toContain(row[0]);
        seen++;
      }
    }
    // Greater than 0 until the room played the street (the lead's B8100, Dec 15, 2026): the only planned rows a line
    // of the kit or the script named were the street's three, and a played row has no such cell. Pinned at what is
    // read now; the loop above still holds any row that gets such a line, and the made-up tree above reads one.
    expect(seen).toBe(0);
    // The rows with a phase in the file are the rows the tool gives a phase now.
    const now = playedTable(gameRows(), readTree(), papers);
    const withPhase = now.rows.filter((r: { plays: unknown[]; stated: { phases: unknown[] } }) => !r.plays.length && r.stated.phases.length).map((r: { id: string }) => r.id);
    expect(tableRows.filter((row) => /Phase \d/.test(row[6] ?? "")).map((row) => row[0])).toEqual(withPhase);
  });

  it("B206, the plan: every row of the game's own is played today (file and line) or has one entry of src/sound/plan.json, and none has both", () => {
    const plan = readPlan();
    const t = playedTable(gameRows(), readTree(), readPapers(), plan);
    expect(t.faults).toEqual([]);
    const ids = plan.entries.map((e: { id: string }) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const r of t.rows) {
      const entry = ids.includes(r.id);
      expect(r.plays.length > 0 || entry, `${r.id}: neither played nor planned`).toBe(true);
      expect(r.plays.length > 0 && entry, `${r.id}: both played and planned`).toBe(false);
      if (r.plays.length) expect(r.plays[0].file.length > 0 && r.plays[0].line > 0, r.id).toBe(true);
    }
    expect(ids.length).toBe(t.unknown.length);
    // The seven are the config's own, and each entry's unit is one of them (since B234 none is the word UNKNOWN).
    expect(Object.keys(plan.units)).toEqual(["sal", "room", "table", "hands", "vince", "donnie", "shop"]);
    expect(plan.phaseOf).toEqual({ sal: 3, room: 4, table: 4, hands: 4, vince: 4, donnie: 4, shop: 6 });
    for (const e of plan.entries) {
      // B234: the lead ruled every entry, so each is RULED and names a decision; PROPOSED and UNKNOWN are faults.
      expect(e.mark, e.id).toBe("RULED");
      expect(e.ruling, e.id).toMatch(/^B\d+$/);
      // B215: an entry names one unit (`unit`) or, for "the man", two or more (`units`). Every name is one of the seven.
      for (const u of unitsOf(e)) expect(Object.keys(plan.units), e.id).toContain(u);
      if (e.units !== undefined) {
        expect(e.unit, e.id).toBeUndefined();
        expect(e.units.length, e.id).toBeGreaterThan(1);
        for (const u of e.units) expect(Object.keys(plan.units), e.id).toContain(u);
      }
    }
    // The file on disk is what the tool writes with the plan, and no plan entry is printed as "plays today".
    expect(playedText(t)).toBe(file);
    for (const row of tableRows) if (row[7]) expect(row[3], row[0]).toMatch(RULING);
    for (const row of tableRows) if (row[3] === "plays today") expect(row[7] ?? "", row[0]).toBe("");
  });

  it("B206: a plan with a unit that is not one of the seven fails, and so does a row with both, with neither, or with words that are not its own", () => {
    const units = { sal: { lookSample: true, what: "Sal: cigar, clothes" }, table: { lookSample: false, what: "felt, cards" }, shop: { lookSample: false, what: "the buy menu" } };
    const phaseOf = phaseOfUnits(units, "## Phase 3 · The look sample (quality team)\n## Phase 4 · The remaining units (build team)\n## Phase 6 · The buy menu and hands on the men (build team)\n");
    expect(phaseOf).toEqual({ sal: 3, table: 4, shop: 6 });
    const table = playedTable(rows, files).rows; // a.one is played; a.four and a.five are not
    const unplayed = table.filter((r: { plays: unknown[] }) => !r.plays.length);
    expect(unplayed.length).toBeGreaterThan(0);
    const good = unplayed.map((r: { id: string; source: string }) => ({ id: r.id, thing: r.source, mark: "PROPOSED", unit: "table", phase: 4, says: r.source, holds: "felt", why: "made up" }));
    const faults = (entries: unknown[]) => planFaults(table, { entries, units, phaseOf });
    expect(faults(good)).toEqual([]);
    const first = good[0];
    expect(faults([{ ...first, unit: "piano" }, ...good.slice(1)]).join("\n")).toContain(`${first.id}: the unit "piano" is not one of the seven`);
    expect(faults(good.slice(1)).join("\n")).toContain(`${first.id}: nothing plays it today and it has no entry in the plan`);
    const played = table.find((r: { plays: unknown[] }) => r.plays.length);
    expect(faults([...good, { ...first, id: played.id, thing: played.source }]).join("\n")).toContain(`${played.id}: played today`);
    expect(faults([{ ...first, phase: 3 }, ...good.slice(1)]).join("\n")).toContain("is not the phase that builds table (4)");
    expect(faults([{ ...first, says: "words of another row" }, ...good.slice(1)]).join("\n")).toContain("is not in the row's own words");
    expect(faults([{ ...first, holds: "piano keys" }, ...good.slice(1)]).join("\n")).toContain("is not in the words of the unit table");
    expect(faults([{ ...first, thing: "typed by hand" }, ...good.slice(1)]).join("\n")).toContain("is not the row's own source");
    expect(faults([{ id: first.id, thing: first.thing, mark: "UNKNOWN", unit: "UNKNOWN", phase: "UNKNOWN" }, ...good.slice(1)]).join("\n")).toContain("does not say what is missing");
    expect(faults([{ id: first.id, thing: first.thing, mark: "UNKNOWN", unit: "UNKNOWN", phase: 6, missing: "which man" }, ...good.slice(1)]).join("\n")).toContain("is stated for it by no page of the kit");
    expect(faults([{ ...first, mark: "DONE" }, ...good.slice(1)]).join("\n")).toContain('the mark "DONE" is not one of RULED, PROPOSED, UNKNOWN');
  });

  // B215: the kit's own table of parts, the words that may stand in it, and more than one unit for "the man".
  const kitText = [
    "Words before the table.",
    "",
    "| Part or group | Unit | Method section |",
    "| --- | --- | --- |",
    "| The lamp's light, the smoke | `sal`, then `room` | The room |",
    "| Sal: body, head, cigar, every action | `sal` | The three men |",
    "| Vince and Donnie, the same | `vince`, `donnie` | The three men |",
    "| Table, felt, chairs | `table` | The table |",
    "| The rules of the game | none (code) | The game |",
    "| Every sound and voice file, the mix | none (sound) | Sound |",
    "",
    "| Another table | Unit | x |",
    "| Piano | `table` | x |",
  ].join("\n");
  const kitUnits = {
    sal: { lookSample: true, what: "Sal: cigar, clothes, acting" },
    room: { lookSample: false, what: "walls, floor" },
    table: { lookSample: false, what: "felt, cards" },
    vince: { lookSample: false, what: "Vince: toothpick, clothes, acting" },
    donnie: { lookSample: false, what: "Donnie: mustache, clothes, acting" },
    shop: { lookSample: false, what: "the buy menu" },
  };
  const kitPhaseOf = { sal: 3, room: 4, table: 4, vince: 4, donnie: 4, shop: 6 };

  it("B215 (a): the kit's table is read row by row: the first cell, the units in backticks, the line; \"the same\" takes the row above with it", () => {
    const table = kitTable(kitText);
    expect(table.map((r: { line: number }) => r.line)).toEqual([5, 6, 7, 8, 9, 10]); // the table ends at the first line that is not a row
    expect(table[0]).toEqual({ words: "The lamp's light, the smoke", units: ["sal", "room"], line: 5 });
    expect(table[4].units).toEqual([]); // "none (code)" names no unit
    expect(table[5].units).toEqual([]); // "none (sound)": no unit builds a sound
    const words = kitWordsOf(table);
    expect(Object.keys(words).sort()).toEqual(["donnie", "room", "sal", "table", "vince"]);
    expect(words.sal).toEqual([{ words: "The lamp's light, the smoke", line: 5, by: null }, { words: "Sal: body, head, cigar, every action", line: 6, by: null }]);
    expect(words.vince).toEqual([{ words: "Vince and Donnie, the same", line: 7, by: null }, { words: "Sal: body, head, cigar, every action", line: 6, by: 7 }]);
    expect(words.donnie).toEqual(words.vince);
    expect(words.table).toEqual([{ words: "Table, felt, chairs", line: 8, by: null }]); // "Piano" is a row of another table
    expect(kitTable("no table here")).toEqual([]);
    // The kit itself: the seven are all named by the table, and the lines are the lines of the file.
    const plan = readPlan();
    const lines = readFileSync(KIT_TABLE, "utf8").split("\n");
    expect(Object.keys(plan.kitWords).sort()).toEqual(Object.keys(plan.units).sort());
    for (const [unit, rowsOf] of Object.entries(plan.kitWords as Record<string, { words: string; line: number; by: number | null }[]>))
      for (const w of rowsOf) {
        expect(lines[w.line - 1], `${unit} at ${w.line}`).toContain(`| ${w.words} |`);
        expect(lines[(w.by ?? w.line) - 1], `${unit} at ${w.by ?? w.line}`).toContain(`\`${unit}\``);
        if (w.by) expect(lines[w.by - 1]).toContain("the same");
      }
    expect(plan.kitWords.table.map((w: { words: string }) => w.words)).toContain("Table, felt, rail, chairs, the two side spots");
    expect(plan.kitWords.vince.some((w: { words: string; by: number | null }) => w.by && w.words.startsWith("Sal: body, head"))).toBe(true);
  });

  it("B215 (b): the words an entry holds may stand in the kit's row for the unit first, in the config's words second; the cell says which; in neither is a fault", () => {
    const plan = { entries: [], units: kitUnits, phaseOf: kitPhaseOf, kitWords: kitWordsOf(kitTable(kitText)) };
    expect(holdsWhere("chairs", "table", plan)).toEqual({ unit: "table", from: "kit", line: 8, by: null });
    expect(holdsWhere("table, felt", "table", plan)).toMatchObject({ from: "kit", line: 8 }); // a cell's first word has a capital
    expect(holdsWhere("felt", "table", plan)).toMatchObject({ from: "kit" }); // in both: the kit's first
    expect(holdsWhere("cards", "table", plan)).toEqual({ unit: "table", from: "config" });
    expect(holdsWhere("Cards", "table", plan)).toBeNull(); // the config's words are read as they are
    expect(holdsWhere("every action", "vince", plan)).toEqual({ unit: "vince", from: "kit", line: 6, by: 7 });
    expect(holdsWhere("toothpick", "vince", plan)).toEqual({ unit: "vince", from: "config" });
    expect(holdsWhere("chairs", "room", plan)).toBeNull(); // the words of another unit's row do not count
    expect(holdsWhere("piano", "table", plan)).toBeNull();
    expect(holdsWhere("", "table", plan)).toBeNull();
    const table = playedTable(rows, files).rows;
    const unplayed = table.filter((r: { plays: unknown[] }) => !r.plays.length);
    const entry = (holds: string) => unplayed.map((r: { id: string; source: string }) => ({ id: r.id, thing: r.source, mark: "PROPOSED", unit: "table", phase: 4, says: r.source, holds, why: "made up" }));
    const faults = (entries: unknown[]) => planFaults(table, { ...plan, entries });
    expect(faults(entry("chairs"))).toEqual([]);
    expect(faults(entry("cards"))).toEqual([]);
    const bad = faults(entry("piano")).join("\n");
    expect(bad).toContain(`"piano" is not in a row of the kit's table for the unit table (${KIT_TABLE}) and is not in the words of the unit table`);
    // Without the kit's table the config's words alone decide, as before B215.
    expect(planFaults(table, { entries: entry("chairs"), units: kitUnits, phaseOf: kitPhaseOf }).join("\n")).toContain("is not in the words of the unit table");
    // The cell names the place.
    const e = entry("chairs")[0];
    expect(planCell(e, planHolds(e, plan))).toContain(`Unit: table. Phase: 4. Holds "chairs": the kit's table (${KIT_TABLE}:8). Why: made up`);
    const c = entry("cards")[0];
    expect(planCell(c, planHolds(c, plan))).toContain(`Holds "cards": the unit's words (config/showcase.json, not the kit's table).`);
    const v = { ...e, unit: "vince", holds: "every action" };
    expect(planCell(v, planHolds(v, plan))).toContain(`Holds "every action": the kit's table (${KIT_TABLE}:6, by "the same" of line 7).`);
    expect(planCell(e)).toBe("PROPOSED. Thing: s. Unit: table. Phase: 4. Why: made up"); // with no places handed in, the cell is as it was
    expect(planHolds({ id: "x", mark: "UNKNOWN", unit: "UNKNOWN" }, plan)).toBeNull();
  });

  it("B215 (c): an entry may name two or more units where the row's thing is \"the man\", each one of the seven, with a phase for each or the one the kit states", () => {
    const plan = { entries: [], units: kitUnits, phaseOf: kitPhaseOf, kitWords: kitWordsOf(kitTable(kitText)) };
    const men = rows.map((r) => ({ ...r, source: "the man's hand" }));
    const table = playedTable(men, files).rows;
    const unplayed = table.filter((r: { plays: unknown[] }) => !r.plays.length);
    const first = { id: unplayed[0].id, thing: "the man's hand", mark: "PROPOSED", units: ["sal", "vince", "donnie"], phase: { sal: 3, vince: 4, donnie: 4 }, says: "the man's hand", holds: "every action", why: "made up" };
    const rest = unplayed.slice(1).map((r: { id: string; source: string }) => ({ id: r.id, thing: r.source, mark: "PROPOSED", unit: "table", phase: 4, says: r.source, holds: "felt", why: "made up" }));
    const stated = new Map([[first.id, { kit: [], script: [], phases: [{ n: 6, title: "The buy menu and hands on the men", why: [] }] }]]);
    const faults = (e: unknown, st: unknown = null) => planFaults(table, { ...plan, entries: [e, ...rest] }, st).join("\n");
    expect(faults(first)).toBe("");
    expect(faults({ ...first, units: ["vince", "donnie"], phase: 4 })).toBe(""); // one number, when it is the phase of every unit
    expect(faults({ ...first, phase: 6 }, stated)).toBe(""); // the phase the kit states for the row
    expect(faults({ ...first, phase: 6 })).toContain("the phase 6 is not the phase that builds every one of sal, vince, donnie (sal 3, vince 4, donnie 4) and no page of the kit states it for the row");
    expect(faults({ ...first, phase: 4 })).toContain("is not the phase that builds every one of sal, vince, donnie");
    expect(faults({ ...first, phase: { sal: 3, vince: 4 } })).toContain("are not each unit's own");
    expect(faults({ ...first, phase: { sal: 4, vince: 4, donnie: 4 } })).toContain("are not each unit's own (sal 3, vince 4, donnie 4)");
    expect(faults({ ...first, units: ["sal", "piano"], phase: 3 })).toContain(`${first.id}: the unit "piano" is not one of the seven`);
    expect(faults({ ...first, units: ["sal"], phase: 3 })).toContain("`units` is a list of two or more different units");
    expect(faults({ ...first, units: ["sal", "sal"], phase: 3 })).toContain("`units` is a list of two or more different units");
    expect(faults({ ...first, units: "sal", phase: 3 })).toContain("`units` is a list of two or more different units");
    expect(faults({ ...first, unit: "sal" })).toContain("names both `unit` and `units`");
    // The words must stand for every unit named: "cigar" is in Sal's words and, by "the same", in Vince's; the room has neither.
    expect(faults({ ...first, holds: "cigar" })).toBe("");
    expect(faults({ ...first, units: ["sal", "room"], phase: { sal: 3, room: 4 }, holds: "cigar" })).toContain(`"cigar" is not in a row of the kit's table for the unit room`);
    expect(faults({ ...first, says: "words of another row" })).toContain("is not in the row's own words");
    expect(faults({ ...first, why: "" })).toContain("PROPOSED with no line of why");
    expect(faults({ ...first, mark: "UNKNOWN", missing: "which man" })).toContain("marked UNKNOWN and names units");
    expect(faults({ ...first, mark: "DONE" })).toContain('the mark "DONE" is not one of RULED, PROPOSED, UNKNOWN');
    // An entry with one unit takes no list of phases; and a thing that is not "the man" takes no list of units.
    expect(planFaults(table, { ...plan, entries: [first, { ...rest[0], phase: { table: 4 } }, ...rest.slice(1)] }).join("\n")).toContain("a phase for each unit is for an entry with `units`");
    const plain = playedTable(rows, files).rows; // the thing of each row is "s"
    expect(planFaults(plain, { ...plan, entries: [{ ...first, thing: "s", says: "s" }, ...rest.map((e: { thing: string }) => ({ ...e, thing: "s", says: "s" }))] }).join("\n")).toContain('names `units` and its thing "s" is not "the man"');
    // The cell prints every unit and every phase.
    expect(planCell(first, planHolds(first, plan))).toBe(`PROPOSED. Thing: the man's hand. Units: sal, vince, donnie. Phase: sal 3, vince 4, donnie 4. Holds "every action": the kit's table (sal: ${KIT_TABLE}:6; vince: ${KIT_TABLE}:6, by "the same" of line 7; donnie: ${KIT_TABLE}:6, by "the same" of line 7). Why: made up`);
    const two = { ...first, units: ["vince", "donnie"], phase: 6 };
    expect(planCell(two, planHolds(two, plan))).toBe(`PROPOSED. Thing: the man's hand. Units: vince, donnie. Phase: 6. Holds "every action": the kit's table (every unit: ${KIT_TABLE}:6, by "the same" of line 7). Why: made up`);
    expect(unitsOf(first)).toEqual(["sal", "vince", "donnie"]);
    expect(unitsOf(rest[0])).toEqual(["table"]);
  });

  it("B234: the lead's mark is RULED with the decision's number; a RULED entry is checked as a PROPOSED one was; PROPOSED and UNKNOWN are faults of the tool's own plan", () => {
    expect(MARKS).toEqual(["RULED", "PROPOSED", "UNKNOWN"]);
    const plan = { entries: [], units: kitUnits, phaseOf: kitPhaseOf, kitWords: kitWordsOf(kitTable(kitText)) };
    const men = rows.map((r) => ({ ...r, source: "the man's hand" }));
    const table = playedTable(men, files).rows;
    const unplayed = table.filter((r: { plays: unknown[] }) => !r.plays.length);
    expect(unplayed.length).toBe(2);
    const one = { id: unplayed[0].id, thing: "the man's hand", mark: "RULED", ruling: "B234", units: ["sal", "vince", "donnie"], phase: { sal: 3, vince: 4, donnie: 4 }, says: "the man's hand", holds: "every action", why: "made up", lead: "all three men." };
    const two = { id: unplayed[1].id, thing: "the man's hand", mark: "RULED", ruling: "B234", unit: "table", phase: 4, says: "the man's hand", holds: "felt", why: "made up." };
    const faults = (a: unknown, b: unknown = two) => planFaults(table, { ...plan, entries: [a, b] }).join("\n");
    expect(faults(one)).toBe("");
    // The decision is named, and only by a RULED entry.
    expect(faults({ ...one, ruling: undefined })).toContain("marked RULED and names no decision of the lead");
    expect(faults({ ...one, ruling: "the lead said so" })).toContain("marked RULED and names no decision of the lead");
    expect(faults({ ...one, mark: "PROPOSED" })).toContain("names the decision B234 and is not marked RULED");
    // A ruling does not lift a check: the unit, the phase, the row's words, the unit's words and the why are held as before.
    expect(faults({ ...one, units: ["sal", "piano"], phase: 3 })).toContain('the unit "piano" is not one of the seven');
    expect(faults({ ...one, phase: 4 })).toContain("is not the phase that builds every one of sal, vince, donnie");
    expect(faults({ ...one, says: "words of another row" })).toContain("is not in the row's own words");
    expect(faults({ ...one, holds: "piano keys" })).toContain('"piano keys" is not in a row of the kit\'s table for the unit sal');
    expect(faults({ ...one, why: "" })).toContain("RULED with no line of why");
    expect(faults(one, { ...two, phase: 6 })).toContain("the phase 6 is not the phase that builds table (4)");
    // Entries that are not ruled: each is told, by its id and its mark.
    expect(notRuled([one, two])).toEqual([]);
    const open = notRuled([one, { ...two, mark: "PROPOSED" }, { id: "x.y", mark: "UNKNOWN" }]);
    expect(open).toHaveLength(2);
    expect(open[0]).toContain(`${two.id}: marked PROPOSED`);
    expect(open[1]).toContain("x.y: marked UNKNOWN");
    // The table made with a plan carries those faults, and a row that is not ruled still says UNKNOWN.
    const good = playedTable(men, files, null, { ...plan, entries: [one, two] });
    expect(good.faults).toEqual([]);
    expect(good.ruled).toEqual([one.id, two.id]);
    expect(good.open).toEqual([]);
    expect(good.unknown).toEqual([one.id, two.id]); // the rows nothing plays, as before
    const half = playedTable(men, files, null, { ...plan, entries: [one, { ...two, mark: "PROPOSED", ruling: undefined }] });
    expect(half.faults).toEqual([`${two.id}: marked PROPOSED; since the lead's ruling B234 every entry is RULED, and one that is not is a fault`]);
    expect(half.ruled).toEqual([one.id]);
    expect(half.open).toEqual([two.id]);
    // The cell "the unit and phase that will": the ruling, or UNKNOWN where there is none.
    expect(willOf(one)).toBe("sal Phase 3, vince Phase 4, donnie Phase 4 (RULED B234)");
    expect(willOf(two)).toBe("table, Phase 4 (RULED B234)");
    expect(willOf({ ...one, units: ["vince", "donnie"], phase: 6 })).toBe("vince, donnie, Phase 6 (RULED B234)");
    expect(willOf({ ...two, mark: "PROPOSED" })).toBe("UNKNOWN");
    expect(willOf(null)).toBe("UNKNOWN");
    // The plan's cell names the decision and ends with the lead's own words where he gave some.
    expect(planCell(one, planHolds(one, plan))).toBe(`RULED (B234). Thing: the man's hand. Units: sal, vince, donnie. Phase: sal 3, vince 4, donnie 4. Holds "every action": the kit's table (sal: ${KIT_TABLE}:6; vince: ${KIT_TABLE}:6, by "the same" of line 7; donnie: ${KIT_TABLE}:6, by "the same" of line 7). Why: made up. The lead's words (B234): all three men.`);
    expect(planCell(two)).toBe("RULED (B234). Thing: the man's hand. Unit: table. Phase: 4. Why: made up.");
    // The counts and the file's text.
    const c = planCounts(good);
    expect(c).toMatchObject({ entries: 2, ruled: 2, proposed: 0, unknown: 0, many: 1, kitHeld: 2 });
    expect(c.byKey).toEqual([["sal and vince and donnie", 1], ["table", 1]]);
    expect(c.byUnit).toEqual([["donnie", 1], ["sal", 1], ["table", 1], ["vince", 1]]);
    expect(c.byPhase).toEqual([["Phase 4", 1], ["sal Phase 3, vince Phase 4, donnie Phase 4", 1]]);
    expect(planCounts(half)).toMatchObject({ entries: 2, ruled: 1, proposed: 1, unknown: 0 });
    const text = playedText(good);
    expect(text).toContain("Rows: 6. Played today by a line of the code: 4. UNKNOWN: 0. Planned (nothing plays it today; the lead ruled its unit and phase): 2.");
    expect(text).toContain(`| ${two.id} | g | nothing | table, Phase 4 (RULED B234) |`);
    expect(text).toContain("Rows played today: 4. Rows planned: 2. Planned rows by unit, each unit counted in every row that names it: donnie 1, sal 1, table 1, vince 1 (1 rows name more than one unit, so the sum is 4). Planned rows by phase: Phase 4: 1; sal Phase 3, vince Phase 4, donnie Phase 4: 1.");
    expect(text).toContain("## The rows that say UNKNOWN\n\nnone\n");
    expect(playedText(half)).toContain(`## The rows that say UNKNOWN\n\n${two.id}\n`);
  });

  it("B234, the file: the 1 entry left is RULED by B234 (peanut.head, ruled by B267 on the manager's call M60, is played and left the plan), the three of the street left the plan when the room played them, and the counts in PLAYED.md are the tool's", () => {
    const plan = readPlan();
    const t = playedTable(gameRows(), readTree(), readPapers(), plan);
    expect(t.faults).toEqual([]);
    expect(notRuled(plan.entries)).toEqual([]);
    // 69 until the table played money.drop (src/scenes/table/moneydrop.ts, the lead's B3724 (3)): its entry left the plan.
    // 68 until Dec 15, 2026: the tool reads the shop's hooks (src/sound/testing/shophooks.mjs; the lead's B8034 (b), "the page
    // reaches it: a line of code ... names the id"), and seven rows the shop plays left the plan: peanut.land, hit.slap,
    // hit.pat, hit.head_pat, hit.body, hair.ruffle, catch.palm.
    // 61 until later that day: four rows the men's marks play (MARK_SOUNDS of src/sound/system.ts, the lead's B4173 (7))
    // left the plan: cigar.ash, money.jacket, money.handle, keys.handle.
    // 57 until later still: two rows played at a point of a man's action (the same table) left the plan: chair.creak, cigar.draw.
    // 55 until the three cloths (each man's own when he leans; the same table) left the plan: cloth.wool, cloth.leather, cloth.satin.
    // 52 until a man's glass set down after his sip (the same table) left the plan: glass.down_felt.
    // 51 until a man's cards picked up and his roll laid at his money (the same table) left the plan: cards.pickup, money.roll.
    // 49 until a loose thing sounded where it lands (THING_SOUNDS of src/sound/things.ts, read from the table's own rows
    // of world.things.happened): sixteen rows left the plan, NAMED below.
    // 33 until the beer case bumped, fingers in the peanut bowl (both src/sound/things.ts) and the watch's own button
    // (src/sound/watch.ts) left the plan: beer.crate, peanut.bowl, watch.button.
    // 30 until a man's palm on the table as he laughs (MARK_SOUNDS of src/sound/system.ts) left the plan: table.slap.
    // 29 until the shuffle sounded as Sal's hands do it (stepShuffle of src/sound/system.ts) left the plan: cards.overhand.
    // 28 until the lighter's wheel sounded on the tick the shop's row of the flame turns true (stepLighter of
    // src/sound/things.ts) left the plan: lighter.strike.
    // 27 until the player's sleeve on the felt (stepBrush of src/sound/brush.ts, read from the hands' own slice of the
    // world) left the plan: felt.brush.
    // 26 until a drink on a man was asked for by the shop's own hooks (src/shop/items.ts; the shop builder's 4cf6f290) and
    // left the plan: liquid.thrown, liquid.poured.
    for (const id of ["liquid.thrown", "liquid.poured"]) {
      expect(plan.entries.some((e: { id: string }) => e.id === id), id).toBe(false);
      expect(t.rows.find((r: { id: string }) => r.id === id).plays.every((p: { file: string }) => p.file.startsWith("src/shop/")), id).toBe(true);
    }
    // 24 until a peanut on a man's head or jacket (stepPeanutsOnMen of src/sound/peanutman.ts, read from the table's own
    // "hit" rows of world.things.happened, the man's drawn head and the shop's row of his hair) left the plan:
    // peanut.head, peanut.leather. The shop's builder passed the caller back, Dec 15, 2026, 8:00 AM.
    // 22 until the lighter's flame and its lid shut (stepLighter of src/sound/things.ts, off the shop's row
    // world.shop.lighterLit, which the shop turns false when the lit lighter is let go) left the plan: lighter.flame, lighter.close.
    // 20 until the bottle poured from the player's hand (stepPour of src/sound/things.ts, off the table's "spill" rows),
    // the ranking card taken up or put down and the dice shaken in his hand (stepTaken, the same
    // file) left the plan, Dec 15, 2026: pour.stream, pour.end, card.ranking, dice.shake.
    // 16 until the player's chair as he gets up from the table (stepLeft of src/sound/things.ts, off the game's
    // `player_left`; the lead's B8050) left the plan, Dec 15, 2026: chair.scrape. The table's actions the sound listens
    // for (ACTIVITY_SOUNDS, the lead's B8051) leave the plan only where a unit says their cue.
    // 15 until the table said the pour (src/scenes/table/pour.ts: cues pour.own, pour.for, pour.overfill; the lead's
    // B8073), Dec 15, 2026: pour.glug and pour.overflow left the plan. pour.short stays: no cue of a short pour is said.
    // 13 until the room played the street (src/scenes/room/street.ts, the room's 4487e5f286e0; the lead's B8100),
    // Dec 15, 2026: street.car_pass, street.horn_far and street.siren_pass left the plan. One owner each: the room's lines.
    // 10 until the tables said the breaks, the cap, the shell and the short pour (src/scenes/table/things.ts, beer.ts,
    // crack.ts, pour.ts; the lead's B8126), Dec 15, 2026: glass.smash, bottle.smash, beer.smash, beer.cap, peanut.crack
    // and pour.short left the plan. What stays: the shop's three (lighter.open, cigar.cut, cigar.light) and lighter.miss.
    // 4 until the shop said the player's cigar cut and lit and the lighter's lid opened (src/shop/cigar.ts,
    // src/shop/engine.ts; the shop's 3f2f50467933, the lead's B8127), Dec 15, 2026: cigar.cut, cigar.light and
    // lighter.open left the plan. What stayed: lighter.miss, open by the lead's B8126 until a real failed strike was possible.
    // 1 until the shop said a flick in the extinguisher's blast (src/shop/items.ts, src/shop/engine.ts; the lead's
    // B8267), Dec 16, 2026: lighter.miss left the plan (tests/sound.lightermiss.test.ts). Nothing stays.
    expect(plan.entries.map((e: { id: string }) => e.id)).toEqual([]);
    for (const id of ["cigar.cut", "cigar.light", "lighter.open", "lighter.miss"]) {
      expect(plan.entries.some((e: { id: string }) => e.id === id), id).toBe(false);
      const row = t.rows.find((r: { id: string }) => r.id === id);
      expect([...new Set(row.plays.map((p: { file: string }) => p.file))], id).toEqual(["src/sound/things.ts"]);
      expect(row.plays.every((p: { how: string }) => p.how.includes("src/shop/")), `${id}: a file of the shop's says its cue`).toBe(true);
    }
    for (const id of ["glass.smash", "bottle.smash", "beer.smash", "beer.cap", "peanut.crack", "pour.short"]) {
      expect(plan.entries.some((e: { id: string }) => e.id === id), id).toBe(false);
      const row = t.rows.find((r: { id: string }) => r.id === id);
      expect([...new Set(row.plays.map((p: { file: string }) => p.file))], id).toEqual(["src/sound/things.ts"]);
      expect(row.plays.every((p: { how: string }) => p.how.includes("src/scenes/table/")), `${id}: a file of the table's says its cue`).toBe(true);
    }
    for (const id of ["pour.glug", "pour.overflow"]) {
      expect(plan.entries.some((e: { id: string }) => e.id === id), id).toBe(false);
      expect([...new Set(t.rows.find((r: { id: string }) => r.id === id).plays.map((p: { file: string }) => p.file))], id).toEqual(["src/sound/things.ts"]);
    }
    expect(plan.entries.some((e: { id: string }) => e.id === "chair.scrape")).toBe(false);
    expect(t.rows.find((r: { id: string }) => r.id === "chair.scrape").plays.map((p: { file: string }) => p.file)).toEqual(["src/sound/things.ts"]);
    for (const id of ["pour.stream", "pour.end", "card.ranking", "dice.shake"]) {
      expect(plan.entries.some((e: { id: string }) => e.id === id), id).toBe(false);
      expect(t.rows.find((r: { id: string }) => r.id === id).plays.every((p: { file: string }) => p.file === "src/sound/things.ts"), id).toBe(true);
    }
    for (const id of ["lighter.flame", "lighter.close"]) {
      expect(plan.entries.some((e: { id: string }) => e.id === id), id).toBe(false);
      expect(t.rows.find((r: { id: string }) => r.id === id).plays.map((p: { file: string }) => p.file), id).toEqual(["src/sound/things.ts"]);
    }
    for (const id of ["peanut.head", "peanut.leather"]) {
      expect(plan.entries.some((e: { id: string }) => e.id === id), id).toBe(false);
      expect(t.rows.find((r: { id: string }) => r.id === id).plays.map((p: { file: string }) => p.file).every((f: string) => f === "src/sound/peanut.ts" || f === "src/sound/peanutman.ts"), id).toBe(true);
    }
    expect(t.rows.find((r: { id: string }) => r.id === "peanut.leather").plays.some((p: { file: string }) => p.file === "src/sound/peanutman.ts")).toBe(true);
    expect(t.waiting).toEqual([]);
    expect(plan.entries.some((e: { id: string }) => e.id === "felt.brush")).toBe(false);
    expect(t.rows.find((r: { id: string }) => r.id === "felt.brush").plays.map((p: { file: string }) => p.file)).toEqual(["src/sound/brush.ts"]);
    // cigar.ash left the men's marks on Dec 16, 2026 (the lead's B8468: the drawn body taps no ash on that mark); it
    // plays where the player's own lit cigar is pressed out in the ashtray (stepCigarOut, src/sound/things.ts).
    expect(plan.entries.some((e: { id: string }) => e.id === "cigar.ash")).toBe(false);
    expect(t.rows.find((r: { id: string }) => r.id === "cigar.ash").plays.map((p: { file: string }) => p.file)).toEqual(["src/sound/things.ts"]);
    for (const id of ["money.jacket", "money.handle", "keys.handle", "chair.creak", "cigar.draw", "cloth.wool", "cloth.leather", "cloth.satin", "glass.down_felt", "cards.pickup", "money.roll", "table.slap", "cards.overhand"]) {
      expect(plan.entries.some((e: { id: string }) => e.id === id), id).toBe(false);
      expect(t.rows.find((r: { id: string }) => r.id === id).plays.some((p: { file: string }) => p.file === "src/sound/system.ts"), id).toBe(true);
    }
    for (const id of ["hit.slap", "hit.pat", "hit.head_pat", "hit.body", "hair.ruffle", "catch.palm"]) {
      expect(plan.entries.some((e: { id: string }) => e.id === id), id).toBe(false);
      expect(t.rows.find((r: { id: string }) => r.id === id).plays.every((p: { file: string }) => p.file.startsWith("src/shop/")), id).toBe(true);
    }
    // peanut.land: the shop's hooks play it at a man, and a peanut that lands on the felt or the floor plays it there.
    for (const id of ["peanut.land", "peanut.crunch", "peanut.plop", "peanut.ashtray", "dice.roll", "dice.floor", "cards.floor", "glass.down_wood", "glass.bounce", "glass.clink", "glass.tip", "bottle.down", "beer.down", "drop.felt", "drop.metal_floor", "drop.plastic_floor", "drop.wall"]) {
      expect(plan.entries.some((e: { id: string }) => e.id === id), id).toBe(false);
      expect(t.rows.find((r: { id: string }) => r.id === id).plays.some((p: { file: string }) => p.file === "src/sound/things.ts"), id).toBe(true);
    }
    for (const [id, file] of [["beer.crate", "src/sound/things.ts"], ["peanut.bowl", "src/sound/things.ts"], ["lighter.strike", "src/sound/things.ts"], ["watch.button", "src/sound/watch.ts"]] as const) {
      expect(plan.entries.some((e: { id: string }) => e.id === id), id).toBe(false);
      expect(t.rows.find((r: { id: string }) => r.id === id).plays.every((p: { file: string }) => p.file === file), id).toBe(true);
    }
    expect(t.rows.find((r: { id: string }) => r.id === "peanut.land").plays.some((p: { file: string }) => p.file.startsWith("src/shop/"))).toBe(true);
    // B267 ruled the words of the peanut.head entry (M60, a peanut on a head with hair: "the row peanut.leather ... played
    // at the head's place 6 dB under the row's level"; bare scalp: peanut.head). The entry left the plan when the row was
    // played, Dec 15, 2026; the ruling is held by tests/livesound.peanut.test.ts and tests/sound.peanutman.test.ts.
    for (const e of plan.entries) expect(`${e.id} ${e.mark} ${e.ruling}`).toBe(`${e.id} RULED B234`);
    expect(t.open).toEqual([]);
    expect(t.ruled).toEqual(t.unknown);
    const at = (id: string) => plan.entries.find((e: { id: string }) => e.id === id);
    // The three of the street were here ({ unit: "room", phase: 4, holds: "walls", says: "the street beyond the wall" },
    // the lead's B234) until the room played them: each is played by the room's own file and by no other.
    for (const id of ["street.car_pass", "street.horn_far", "street.siren_pass"]) {
      expect(at(id), id).toBeUndefined();
      expect([...new Set(t.rows.find((r: { id: string }) => r.id === id).plays.map((p: { file: string }) => p.file))], id).toEqual(["src/scenes/room/street.ts"]);
      expect(tableRows.find((r) => r[0] === id)![3], id).toBe("plays today");
    }
    expect(holdsWhere("walls", "room", plan)).toMatchObject({ from: "kit" });
    expect(at("peanut.head")).toBeUndefined(); // it was { units: ["sal", "vince", "donnie"], phase: { sal: 3, vince: 4, donnie: 4 } } until it was played
    for (const id of ["cigar.cut", "cigar.light"]) expect(at(id), id).toBeUndefined(); // each was { unit: "table", phase: 4 } until the shop said it
    expect(at("lighter.miss")).toBeUndefined(); // it was { unit: "table", phase: 4 } until the shop said it
    // felt.brush was here ({ unit: "hands", phase: 4 }, the lead's words of B234) until it was played, Dec 15, 2026.
    // The lead's own words stand in the entries he gave words for, and in each one's cell (ten until peanut.crunch
    // was played, Dec 15, 2026: his words for it were "`table`, phase 4, as proposed (the peanut is the table's; the kit's
    // table names no mouth)"; the table says the peanut eaten as a row of world.things.happened, his B2860 (3), and the
    // sound system writes the sound from that row).
    const worded = plan.entries.filter((e: { lead?: string }) => e.lead).map((e: { id: string }) => e.id).sort();
    expect(worded).toEqual([]); // cigar.cut and cigar.light until the shop said them, and the three of the street until the room played them
    for (const id of worded) expect(tableRows.find((r) => r[0] === id)![7], id).toContain("The lead's words (B234): ");
    // The counts: every planned row is counted once by phase, and once for each unit it names.
    const c = planCounts(t);
    expect(c).toMatchObject({ entries: 0, ruled: 0, proposed: 0, unknown: 0 }); // 1 and 1 until lighter.miss was said (Dec 16, 2026)
    expect(c.byPhase.reduce((a: number, [, n]: [string, number]) => a + n, 0)).toBe(0);
    expect(c.byUnit.reduce((a: number, [, n]: [string, number]) => a + n, 0)).toBe(plan.entries.reduce((a: number, e: unknown) => a + unitsOf(e).length, 0));
    expect(file).toContain(`Rows played today: ${t.played.length}. Rows planned: 0.`);
    expect(t.played.length + c.ruled).toBe(89);
    expect(file).toContain("PROPOSED: 0. UNKNOWN unit: 0. Faults of the plan: 0.");
  });

  it("B225: the count of files read is not in the file, so one more file that plays nothing leaves the file's text as it was", () => {
    const one = playedTable(rows, files);
    const more = playedTable(rows, [...files, ["src/z/new.ts", "export const nothing = 1;\n"]]);
    expect(more.files).toBe(one.files + 1);
    expect(playedText(more)).toBe(playedText(one));
    expect(file).not.toContain("Files read");
  });

  it("B2384 (3): the lines the lead ruled into the file are kept in src/sound/plan.json and printed by the tool under a heading of their own; a line that does not end on its ruling is a fault", () => {
    // The lead's mail B2384 (3), Dec 7, 2026, 3:14 AM MT: "The ruled notes go into src/sound/plan.json and the tool
    // prints them under a heading of their own ... The two lines as you word them stand."
    const notes = [
      { ruling: "B2359 (3)", line: "C1.03 (Vince, \"Pace yourself.\"): the game's list holds no voice file for it; when it plays no file sounds, it lasts its silent length and its caption is shared out over that time by characters (B2359 (3))." },
      { ruling: "B2359 (7)", line: "A line whose file is not on the site: a wait on it costs its whole bound once a press (B2359 (7))." },
    ];
    const plan = readPlan();
    expect(plan.notes).toEqual(notes);
    expect(noteFaults(plan.notes)).toEqual([]);
    const t = playedTable(gameRows(), readTree(), readPapers(), plan);
    expect(t.notes).toEqual(notes);
    expect(t.faults).toEqual([]);
    // In the file: the heading once, after every other heading, and each line once, as it stands in the plan.
    expect(NOTES_HEADING).toBe("## What the lead ruled to be written in this file");
    expect(file.split("\n").filter((l) => l === NOTES_HEADING).length).toBe(1);
    const headings = file.split("\n").filter((l) => l.startsWith("## "));
    expect(headings[headings.length - 1]).toBe(NOTES_HEADING);
    for (const n of notes) expect(file.split("\n").filter((l) => l === `- ${n.line}`).length, n.ruling).toBe(1);
    expect(file.indexOf(`- ${notes[0].line}`)).toBeGreaterThan(file.indexOf(NOTES_HEADING));
    expect(file.indexOf(`- ${notes[1].line}`)).toBeGreaterThan(file.indexOf(`- ${notes[0].line}`));
    // On the made-up tree: no note, no heading; a note, the heading and its line.
    const bare = playedTable(rows, files);
    expect(bare.notes).toEqual([]);
    expect(playedText(bare)).not.toContain(NOTES_HEADING);
    const made = playedText({ ...bare, notes: [{ ruling: "B1 (2)", line: "A made-up thing is silent (B1 (2))." }] });
    expect(made).toContain(`${NOTES_HEADING}\n`);
    expect(made.endsWith("- A made-up thing is silent (B1 (2)).\n")).toBe(true);
    // Faults: no ruling, a ruling that is not a decision's number, a line that does not end on its ruling, the same line twice.
    expect(noteFaults([{ ruling: "B1 (2)", line: "A made-up thing is silent (B1 (2))." }])).toEqual([]);
    expect(noteFaults([{ line: "A made-up thing is silent." }]).length).toBe(1);
    expect(noteFaults([{ ruling: "the lead", line: "A made-up thing is silent (the lead)." }]).length).toBe(1);
    expect(noteFaults([{ ruling: "B1 (2)", line: "A made-up thing is silent (B3)." }]).length).toBe(1);
    expect(noteFaults([{ ruling: "B1", line: "" }]).length).toBe(1);
    expect(noteFaults([{ ruling: "B1", line: "It is so (B1)." }, { ruling: "B1", line: "It is so (B1)." }]).length).toBe(1);
    expect(noteFaults("x").length).toBe(1);
  });

  it("a road that is no longer in the code is a failure of the tool, not a silence", () => {
    // The roads stand in three files (src/sound/system.ts: three; src/sound/things.ts: one, since Dec 15, 2026;
    // src/sound/gesture.ts: one, since Dec 16, 2026).
    const t = playedTable(rows, files.filter(([p]) => p !== "src/sound/system.ts" && p !== "src/sound/things.ts" && p !== "src/sound/gesture.ts"));
    expect(t.missingRoads.length).toBe(ROADS.length);
    expect(ROADS.length).toBe(5);
    const one = playedTable(rows, files.filter(([p]) => p !== "src/sound/things.ts"));
    expect(one.missingRoads.map((r: { file: string }) => r.file)).toEqual(["src/sound/things.ts"]);
    const two = playedTable(rows, files.filter(([p]) => p !== "src/sound/gesture.ts"));
    expect(two.missingRoads.map((r: { file: string }) => r.file)).toEqual(["src/sound/gesture.ts"]);
  });
});
