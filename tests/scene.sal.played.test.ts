// THE TABLE FROM THE GAME TO SAL'S BODY FILE (src/scenes/sal/built/PLAYED.md, made by `npm run sal:played`).
// Held here: the rule's two copies of parts.ts are equal to parts.ts; every thing the puppet's system can
// make Sal do is a row of the table, once; and, where the body's file is on this machine, every one of
// its performances is a row once and the two written files are what the tool gives for that file.
// With no body file the last part is SKIPPED and says so. A skip is not a pass: build the body first
// (bash pipeline/blender/sal/make_body.sh), or name its folder with FACES_BODY_DIR.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ACTIONS, LOOK_ACTIONS, LOOK_VARIANTS } from "../src/scenes/sal/puppet/actions";
import { ACT_OF_LINE, HOME_PERFORMANCE, PART_OF, SIDE_PARTS, performanceAt, playedFor } from "../src/scenes/sal/built/played";
import { readInput } from "../src/scenes/sal/built/played.tool";
import { fileRows, gameRows, tableText } from "../src/scenes/sal/built/table";
import { FINE, TAKE_ACTION } from "../src/scenes/sal/built/fine";
import { builtPaths } from "../src/scenes/sal/built/testing";
import { emptyWorld } from "../src/core/world";
import { clockNumbers, config } from "../src/core/config";

const TABLE = "src/scenes/sal/built/PLAYED.md";
const CIGAR = "src/scenes/sal/built/cigar.json";
const PUFF = "src/scenes/sal/built/puff.json";
const PATHS = builtPaths("film");
const BODY = PATHS.body;
const RECORD = PATHS.record;
const built = existsSync(BODY);
const table = readFileSync(TABLE, "utf8");
const sectionA = table.slice(table.indexOf("## A."), table.indexOf("## B."));
const sectionB = table.slice(table.indexOf("## B."), table.indexOf("## C."));
const firstCells = (text: string): string[] =>
  text
    .split("\n")
    .filter((l) => l.startsWith("| ") && !l.startsWith("| ---") && !l.startsWith("| Row of the game") && !l.startsWith("| Performance |"))
    .map((l) => l.split("|")[1]!.trim());
const parts = JSON.parse(readFileSync("parts/PARTS.json", "utf8")) as { rows: { id: string }[] };

describe("the table from the game to Sal's body file", () => {
  it("parts.ts has no standIn() calls for built Sal parts and ACT_OF_LINE matches parts.ts ACTS (B441 #3)", () => {
    const source = readFileSync("src/scenes/sal/parts.ts", "utf8");
    expect(source).not.toMatch(/standIn\s*\(/);
    expect(Object.keys(PART_OF).length).toBeGreaterThan(30);
    const acts: Record<string, string> = {};
    for (const m of source.matchAll(/^\s+"([A-Z]\d+\.\d+)": \{ action: "([^"]+)", flag: NOOP_STR \}/gm)) {
      acts[m[1]!] = m[2]!;
    }
    expect(Object.keys(acts).length).toBeGreaterThan(0);
    expect(ACT_OF_LINE).toEqual(acts);
  });

  it("every thing the puppet's system can make Sal do is a row of PLAYED.md, once: each action and variant, each look, the tell, each act and each answer", () => {
    const want: string[] = [];
    for (const [name, def] of Object.entries(ACTIONS)) for (let v = 0; v < def.variants; v++) want.push(`action ${name} #${v}`);
    const rows = firstCells(sectionA);
    for (const id of want) expect(rows.filter((r) => r === id), id).toHaveLength(1);
    // The looks: every look action and every variant of it.
    expect(LOOK_ACTIONS.length * LOOK_VARIANTS).toBeGreaterThan(0);
    expect(rows.filter((r) => r.startsWith("look ")).length).toBe(LOOK_ACTIONS.length * LOOK_VARIANTS);
    expect(rows.filter((r) => r.startsWith("tell "))).toHaveLength(1);
    for (const id of parts.rows.map((r) => r.id).filter((id) => id.startsWith("sal.act."))) expect(rows.filter((r) => r === `act ${id.slice("sal.act.".length)}`), id).toHaveLength(1);
    for (const id of parts.rows.map((r) => r.id).filter((id) => id.startsWith("sal.answer."))) expect(rows.filter((r) => r === `answer ${id.slice("sal.answer.".length)}`), id).toHaveLength(1);
    // and no row twice
    expect(new Set(rows).size).toBe(rows.length);
    console.log(`MEASURED ${rows.length} rows of the game in ${TABLE}: ${want.length} action rows, ${rows.filter((r) => r.startsWith("look ")).length} looks, 1 tell, ${rows.filter((r) => r.startsWith("act ")).length} acts, ${rows.filter((r) => r.startsWith("answer ")).length} answers`);
  });

  it.skipIf(!built)("the overbet and dealer's own draw are live moves, not extra clips or a request for cards", () => {
    const { input } = readInput(BODY, RECORD);
    const extra = gameRows(input).find((r) => r.id === "act B5.01");
    expect(extra).toMatchObject({ kind: "PLAYS", name: null, why: expect.stringContaining('"slide stacks back"') });
    const files = fileRows(input);
    expect(files.find((f) => f.name === "sal.act.B5.01.1")).toMatchObject({ state: "NEVER", playedBy: [] });
    expect(files.find((f) => f.name === "sal.action.swap-cards.1")?.playedBy).toEqual([]);
    const swap = SIDE_PARTS["sal.action.swap-cards"];
    expect(swap).toContain('"dealer draws"');
    expect(swap).not.toContain("ask for cards");
  });

  it.skipIf(!built)("the two fine lines and the event describe the same live reach, not three plays of obsolete clips", () => {
    const { input } = readInput(BODY, RECORD);
    const rows = gameRows(input);
    const files = fileRows(input);
    const seconds = FINE.ticks / clockNumbers(config).tickHz;
    for (const id of [`action ${TAKE_ACTION} #0`, "act H2.02", "act H2.03", "answer temper.sal.3"]) {
      expect(rows.find((r) => r.id === id), id).toMatchObject({ kind: "PLAYS", name: null, seconds });
      expect(sectionA).toContain(`| ${id} | PLAYS |  |  |  | ${seconds.toFixed(2)} |`);
    }
    for (const name of ["sal.act.H2.02.1", "sal.act.H2.03.1", "sal.answer.temper.sal.3.1"]) {
      expect(files.find((f) => f.name === name), name).toMatchObject({ state: "NEVER", playedBy: [] });
    }
  });

  it("nothing is guessed: a name the file does not hold is never given, and with no file every row holds the home pose", () => {
    const none = new Set<string>();
    for (const [name, def] of Object.entries(ACTIONS)) for (let v = 0; v < def.variants; v++) expect(playedFor(name, v, none).kind, name).not.toBe("PLAYS");
    const world = emptyWorld(config, 1);
    const s = { ...world.men.Sal, action: "shuffle", variant: 1, actionSince: 40, actionUntil: 400 };
    expect(performanceAt(s, 60, 4, none)).toEqual({ name: HOME_PERFORMANCE, step: 0, as: "HOLD" });
    // with the name there: one step of the file each puppet step, from the action's first tick, and the same on the ticks between
    const names = new Set([
      "sal.action.shuffle.1",
      "sal.action.shuffle.2",
      "sal.action.shuffle.3",
      "sal.action.idle-at-the-table.1",
      "sal.action.idle-at-the-table.2",
      "sal.action.idle-at-the-table.3",
      "sal.action.idle-at-the-table.4",
      "sal.action.idle-at-the-table.5",
      "sal.action.idle-at-the-table.6",
    ]);
    expect(performanceAt(s, 40, 4, names)).toEqual({ name: "sal.action.shuffle.2", step: 0, as: "PLAYS" });
    for (const tick of [60, 61, 62, 63]) expect(performanceAt(s, tick, 4, names)).toEqual({ name: "sal.action.shuffle.2", step: 5, as: "PLAYS" });
    expect(performanceAt(s, 64, 4, names).step).toBe(6);
    // puff his cigar: 3 variants explicitly mapped to the 3 actions.json `shows: ["puff his cigar"]` clips (.1, .4, .5)
    expect(playedFor("puff his cigar", 0, names)).toMatchObject({ kind: "PLAYS", name: "sal.action.idle-at-the-table.1" });
    expect(playedFor("puff his cigar", 1, names)).toMatchObject({ kind: "PLAYS", name: "sal.action.idle-at-the-table.4" });
    expect(playedFor("puff his cigar", 2, names)).toMatchObject({ kind: "PLAYS", name: "sal.action.idle-at-the-table.5" });
  });

  it.skipIf(!built)(`SKIPPED with no body file at ${BODY}. With it: each of the file's performances is a row once, and PLAYED.md, cigar.json, seconds.json, and puff.json are what the tool gives for this file`, () => {
    const { input, cigarText, secondsText, puffText } = readInput(BODY, RECORD);
    const rows = firstCells(sectionB).map((c) => c.replace(/`/g, ""));
    expect(input.performances.length).toBeGreaterThan(0);
    for (const p of input.performances) expect(rows.filter((r) => r === p.name), p.name).toHaveLength(1);
    expect(rows.length).toBe(input.performances.length);
    // the line numbers the table names move when another owner's file gains a line: they are found again at each run and not compared here
    const noLines = (text: string): string => text.replace(/(\.(?:ts|md)):\d+/g, "$1:n");
    expect(noLines(tableText(input)) === noLines(table), `${TABLE} is not what this body file gives: run npm run sal:built`).toBe(true);
    for (const [key, at] of Object.entries(input.where)) expect(at, `the line the table names for ${key}`).toMatch(/:\d+$/);
    expect(readFileSync("src/scenes/sal/built/seconds.json", "utf8") === secondsText, "src/scenes/sal/built/seconds.json is not what this body file gives: run npm run sal:built").toBe(true);
    expect(readFileSync(CIGAR, "utf8") === cigarText, `${CIGAR} is not what this body's record gives: run npm run sal:built`).toBe(true);
    expect(readFileSync(PUFF, "utf8") === puffText, `${PUFF} is not what this body's record gives: run npm run sal:built`).toBe(true);
    const game = gameRows(input);
    const count = (k: string) => game.filter((r) => r.kind === k).length;
    console.log(`MEASURED ${input.performances.length} performances in the file; ${game.length} rows of the game: ${count("PLAYS")} PLAYS, ${count("UNKNOWN")} UNKNOWN, ${count("NONE")} NONE; ${Object.keys(input.cigar).length} performance(s) move the cigar`);
  });
});

// THE ACTIONS' SECONDS (the lead, B191): an action he picks on his own takes the seconds of the performance
// that is drawn for it, read from the committed table seconds.json (never from the built file at run time).
import { drawnSeconds } from "../src/scenes/sal/puppet/actions";
import secondsTable from "../src/scenes/sal/built/seconds.json";

describe("the seconds of Sal's actions", () => {
  const stepsOf = secondsTable.steps as Readonly<Record<string, number>>;
  const names = new Set(Object.keys(stepsOf));
  const kinds = (kind: string) => Object.entries(ACTIONS).filter(([, def]) => def.kind === kind);

  it("the table's seconds of each action and variant are the steps of the performance played.ts names for it over the step rate, and null where it names none", () => {
    const drawn = secondsTable.drawn.sal as Readonly<Record<string, readonly (number | null)[]>>;
    expect(Object.keys(drawn).sort()).toEqual(Object.keys(ACTIONS).sort());
    for (const [name, def] of Object.entries(ACTIONS)) {
      expect(drawn[name]!.length, name).toBe(def.variants);
      for (let v = 0; v < def.variants; v++) {
        const performance = playedFor(name, v, names).name;
        if (performance === null) expect(drawn[name]![v], `${name} #${v}`).toBeNull();
        else expect(drawn[name]![v], `${name} #${v}`).toBeCloseTo(stepsOf[performance]! / secondsTable.stepHz, 5);
        expect(drawnSeconds("sal", name, v)).toBe(drawn[name]![v]);
      }
    }
  });

  it("an action he picks on his own takes the performance's seconds when the caller says it is Sal's and which variant; with no such word, and for Vince and for Donnie, it takes the stand-in's seconds as before", () => {
    const business = kinds("business");
    expect(business.length).toBeGreaterThan(0);
    const said: string[] = [];
    for (const [name, def] of business) {
      const plain = def.seconds([]);
      for (let v = 0; v < def.variants; v++) {
        const performance = playedFor(name, v, names).name;
        const want = performance === null ? plain : stepsOf[performance]! / secondsTable.stepHz;
        expect(def.seconds([], { unit: "sal", variant: v }), `${name} #${v}`).toBeCloseTo(want, 5);
        for (const unit of ["vince", "donnie"]) expect(def.seconds([], { unit, variant: v }), `${unit} ${name} #${v}`).toBe(plain);
        said.push(`${name} #${v} ${plain.toFixed(2)} s -> ${want.toFixed(2)} s`);
      }
    }
    console.log(`MEASURED the seconds of the ${business.length} actions he picks on his own, the stand-in's and then the drawn performance's: ${said.join("; ")}`);
  });

  it("an action of the game, a reaction and the rest keep their seconds whatever is said: the game's pace sets them", () => {
    for (const kind of ["game", "react", "rest"]) {
      const rows = kinds(kind);
      expect(rows.length, kind).toBeGreaterThan(0);
      for (const [name, def] of rows) for (let v = 0; v < def.variants; v++) expect(def.seconds(["You", 2], { unit: "sal", variant: v }), `${name} #${v}`).toBe(def.seconds(["You", 2]));
    }
  });
});
