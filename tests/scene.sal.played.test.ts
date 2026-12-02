// THE TABLE FROM THE GAME TO SAL'S BODY FILE (src/scenes/sal/built/PLAYED.md, made by `npm run sal:played`).
// Held here: the rule's two copies of parts.ts are equal to parts.ts; every thing the puppet's system can
// make Sal do is a row of the table, once; and, where the body's file is on this machine, every one of
// its performances is a row once and the two written files are what the tool gives for that file.
// With no body file the last part is SKIPPED and says so. A skip is not a pass: build the body first
// (bash pipeline/blender/sal/make_body.sh), or name its folder with FACES_BODY_DIR.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ACTIONS, LOOK_ACTIONS, LOOK_VARIANTS } from "../src/scenes/sal/puppet/actions";
import { ACT_OF_LINE, BUSINESS, HOME_PERFORMANCE, IDLE_ROWS_DRAWN, idleAt, idleRows, PART_OF, performanceAt, playedFor, type Shows } from "../src/scenes/sal/built/played";
import { cigarOf, readInput, showsOf } from "../src/scenes/sal/built/played.tool";
import { SAL } from "../src/scenes/sal/character";
import { gameRows, tableText } from "../src/scenes/sal/built/table";
import { emptyWorld } from "../src/core/world";
import { config } from "../src/core/config";

const TABLE = "src/scenes/sal/built/PLAYED.md";
const CIGAR = "src/scenes/sal/built/cigar.json";
const SHOWS = "src/scenes/sal/built/shows.json";
const DIR = process.env.FACES_BODY_DIR ?? "out/work/sal";
const BODY = `${DIR}/sal-body.film.glb`;
const RECORD = `${DIR}/record.seated.film.json`;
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
  it("the copies of parts.ts in played.ts are equal to parts.ts, read from its source", () => {
    const source = readFileSync("src/scenes/sal/parts.ts", "utf8");
    const action: Record<string, string> = {};
    for (const m of source.matchAll(/^\s+"?([a-z][a-z ]*?)"?: \(\) => standIn\("([^"]+)"\),/gm)) action[m[1]!] = m[2]!;
    expect(Object.keys(action).length).toBeGreaterThan(30);
    expect(PART_OF).toEqual(action);
    const acts: Record<string, string> = {};
    for (const m of source.matchAll(/^\s+"([A-Z]\d+\.\d+)": \{ action: "([^"]+)", flag: \(\) => standIn\("sal\.act\.([A-Z]\d+\.\d+)"\) \}/gm)) {
      expect(m[3]).toBe(m[1]);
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

  it("nothing is guessed: a name the file does not hold is never given, and with no file every row holds the home pose", () => {
    const none = new Set<string>();
    for (const [name, def] of Object.entries(ACTIONS)) for (let v = 0; v < def.variants; v++) expect(playedFor(name, v, none).kind, name).not.toBe("PLAYS");
    const world = emptyWorld(config, 1);
    const s = { ...world.men.Sal, action: "shuffle", variant: 1, actionSince: 40, actionUntil: 400 };
    expect(performanceAt(s, 60, 4, none)).toEqual({ name: HOME_PERFORMANCE, step: 0, as: "HOLD" });
    // with the name there: one step of the file each puppet step, from the action's first tick, and the same on the ticks between
    const names = new Set(["sal.action.shuffle.1", "sal.action.shuffle.2", "sal.action.shuffle.3"]);
    expect(performanceAt(s, 40, 4, names)).toEqual({ name: "sal.action.shuffle.2", step: 0, as: "PLAYS" });
    for (const tick of [60, 61, 62, 63]) expect(performanceAt(s, tick, 4, names)).toEqual({ name: "sal.action.shuffle.2", step: 5, as: "PLAYS" });
    expect(performanceAt(s, 64, 4, names).step).toBe(6);
  });

  it("the idle's own rows: the file's idle performances that show no asked action, in the order of their numbers, never the tell's row; the row the engine's draw names is played whole, once, from the idle's first tick, and only when it is asked for", () => {
    const shows = (JSON.parse(readFileSync("src/scenes/sal/built/shows.json", "utf8")) as { shows: Shows }).shows;
    const names = new Set(["sal.action.his-tell.1", "sal.action.sip.1", ...[6, 5, 4, 3, 2, 1].map((n) => `sal.action.idle-at-the-table.${n}`)]);
    const rows = idleRows(names, shows);
    expect(rows).toEqual(["sal.action.idle-at-the-table.2", "sal.action.idle-at-the-table.3"]);
    for (const r of rows) expect(Object.values(shows).flat(), r).not.toContain(r);
    expect(idleRows(names, {}), "with no `shows` nothing is known of the rows").toEqual([]);
    const stepsOf = (n: string): number | undefined => (n === rows[0] ? 71 : n === rows[1] ? 53 : undefined);
    const s = { ...emptyWorld(config, 1).men.Sal, action: "idle", variant: 0, actionSince: 400, actionUntil: Number.POSITIVE_INFINITY, idlePick: 7 };
    const hold = { name: HOME_PERFORMANCE, step: 0, as: "HOLD" };
    // not asked for (the game today): the home pose
    expect(IDLE_ROWS_DRAWN, "the idle's rows are off in the game until the check of the ease holds with them on").toBe(false);
    expect(performanceAt(s, 420, 4, names, shows, stepsOf)).toEqual(hold);
    // asked for: row 7 % 2 = 1 from the idle's first tick, a step each puppet step, the home pose after its last step
    expect(performanceAt(s, 400, 4, names, shows, stepsOf, true)).toEqual({ name: rows[1], step: 0, as: "PLAYS" });
    for (const tick of [420, 421, 422, 423]) expect(performanceAt(s, tick, 4, names, shows, stepsOf, true)).toEqual({ name: rows[1], step: 5, as: "PLAYS" });
    expect(performanceAt(s, 400 + 52 * 4 + 3, 4, names, shows, stepsOf, true)).toEqual({ name: rows[1], step: 52, as: "PLAYS" });
    expect(performanceAt(s, 400 + 53 * 4, 4, names, shows, stepsOf, true)).toEqual(hold);
    expect(performanceAt({ ...s, idlePick: 720718 }, 404, 4, names, shows, stepsOf, true)).toEqual({ name: rows[0], step: 1, as: "PLAYS" });
    // nothing is guessed: no steps known, no draw on the slice, or no `shows`: the home pose
    expect(performanceAt(s, 420, 4, names, shows, undefined, true)).toEqual(hold);
    expect(performanceAt({ ...s, idlePick: undefined } as unknown as typeof s, 420, 4, names, shows, stepsOf, true)).toEqual(hold);
    expect(performanceAt(s, 420, 4, names, {}, stepsOf, true)).toEqual(hold);
    expect(idleAt(7, 400, 399, 4, names, shows, stepsOf)).toBeNull();
  });

  it.skipIf(!built)(`SKIPPED with no body file at ${BODY}. With it: each of the file's performances is a row once, and PLAYED.md, cigar.json, shows.json and seconds.json are what the tool gives for this file`, () => {
    const { input, cigarText, showsText, secondsText } = readInput(BODY, RECORD);
    const rows = firstCells(sectionB).map((c) => c.replace(/`/g, ""));
    expect(input.performances.length).toBeGreaterThan(0);
    for (const p of input.performances) expect(rows.filter((r) => r === p.name), p.name).toHaveLength(1);
    expect(rows.length).toBe(input.performances.length);
    // the line numbers the table names move when another owner's file gains a line: they are found again at each run and not compared here
    const noLines = (text: string): string => text.replace(/(\.(?:ts|md)):\d+/g, "$1:n");
    expect(noLines(tableText(input)) === noLines(table), `${TABLE} is not what this body file gives: run npm run sal:played`).toBe(true);
    for (const [key, at] of Object.entries(input.where)) expect(at, `the line the table names for ${key}`).toMatch(/:\d+$/);
    expect(readFileSync("src/scenes/sal/built/seconds.json", "utf8") === secondsText, "src/scenes/sal/built/seconds.json is not what this body file gives: run npm run sal:played").toBe(true);
    expect(readFileSync(CIGAR, "utf8") === cigarText, `${CIGAR} is not what this body's record gives: run npm run sal:played`).toBe(true);
    expect(readFileSync(SHOWS, "utf8") === showsText, `${SHOWS} is not what this body's record gives: run npm run sal:played`).toBe(true);
    const game = gameRows(input);
    const count = (k: string) => game.filter((r) => r.kind === k).length;
    console.log(`MEASURED ${input.performances.length} performances in the file; ${game.length} rows of the game: ${count("PLAYS")} PLAYS, ${count("UNKNOWN")} UNKNOWN, ${count("NONE")} NONE; ${Object.keys(input.cigar).length} performance(s) move the cigar`);
  });
});

// THE RECORD'S TWO KEYS (the body's builder and the lead, Dec 2, 2026, B218, B228, B232). `cigar`: the hold node
// the cigar hangs on, the step the fingers close on it and the step it is back in his mouth, written by the
// body's code. `shows`: which asked action a performance shows. Held here on made-up records, always; and on
// the body's own record where it is on this machine (SKIPPED without it, and a skip is not a pass).
describe("the record's keys `cigar` and `shows`", () => {
  const step = (n: number) => ({ step: n, seconds: n / 15, pose: "any" });
  const row = (name: string, steps: number, shows: string[], cigar?: [string, number, number, number, number]) => ({
    name,
    steps,
    shows,
    ...(cigar ? { cigar: { node: cigar[0], close: step(cigar[1]), away: step(cigar[2]), back: step(cigar[3]), leaves: step(cigar[4]) } } : {}),
  });
  // a made-up record in the shape the body's builder gave; the numbers in the names are scrambled on purpose
  const record = [
    row("sal.action.idle-at-the-table.1", 44, ["puff his cigar"]),
    row("sal.action.idle-at-the-table.2", 68, [], ["sal_hold_R", 5, 12, 49, 58]),
    row("sal.action.idle-at-the-table.3", 53, []),
    row("sal.action.idle-at-the-table.9", 54, ["puff his cigar"]),
    row("sal.action.other-name.7", 46, ["puff his cigar"]),
    row("sal.action.idle-at-the-table.6", 58, ["square the deck"]),
    row("sal.action.sip.1", 55, ["sip"], ["sal_hold_R", 9, 16, 37, 44]),
    row("sal.action.sip.2", 72, ["sip"], ["sal_hold_R", 9, 14, 54, 61]),
    row("sal.action.sip.3", 41, ["sip"], ["sal_hold_L", 9, 14, 24, 30]),
    row("sal.action.his-tell.1", 40, []),
    row("sal.action.raise.1", 30, []),
    row("sal.action.raise.2", 30, []),
    row("sal.action.raise.3", 30, []),
    row("sal.action.thing.1", 30, [], ["some_other_node", 3, 4, 5, 6]),
  ];
  const order = record.map((r) => r.name);
  const names = new Set(order);

  it("cigarOf reads the key `cigar`: the hand of its node, `close.step` as the step it leaves his mouth, `back.step` as the step it is back; a row without the key keeps the cigar in his mouth", () => {
    expect(cigarOf(record)).toEqual({
      "sal.action.idle-at-the-table.2": { hand: "R", out: 5, back: 49, steps: 68 },
      "sal.action.sip.1": { hand: "R", out: 9, back: 37, steps: 55 },
      "sal.action.sip.2": { hand: "R", out: 9, back: 54, steps: 72 },
      "sal.action.sip.3": { hand: "L", out: 9, back: 24, steps: 41 },
    });
    // an older record, with the key in no row, is still read by its poses' names
    const older = [{ name: "a.1", steps: 68, held: [0, 5, 12, 49, 58], heldNames: ["home", "puff_reach", "cigar_out", "puff_reach", "home"], handBeforeFaceSteps: { L: [], R: [5, 6, 49] } }];
    expect(cigarOf(older)).toEqual({ "a.1": { hand: "R", out: 5, back: 49, steps: 68 } });
    // and once any row has the key, a pose's name gives nothing
    expect(cigarOf([...older, record[1]!])).toEqual({ "sal.action.idle-at-the-table.2": { hand: "R", out: 5, back: 49, steps: 68 } });
  });

  it("a business is drawn by `shows` and never by a number: variant v draws the v-th performance that shows its word, in the file's order", () => {
    const shows = showsOf(record, order);
    expect(shows).toEqual({
      "puff his cigar": ["sal.action.idle-at-the-table.1", "sal.action.idle-at-the-table.9", "sal.action.other-name.7"],
      "square the deck": ["sal.action.idle-at-the-table.6"],
      sip: ["sal.action.sip.1", "sal.action.sip.2", "sal.action.sip.3"],
    });
    expect([0, 1, 2].map((v) => playedFor("puff his cigar", v, names, shows))).toMatchObject([
      { kind: "PLAYS", name: "sal.action.idle-at-the-table.1" },
      { kind: "PLAYS", name: "sal.action.idle-at-the-table.9" },
      { kind: "PLAYS", name: "sal.action.other-name.7" },
    ]);
    expect(playedFor("square the deck", 0, names, shows)).toMatchObject({ kind: "PLAYS", name: "sal.action.idle-at-the-table.6" });
    // the same rows in another order of the file: the order of the file decides, not the names' numbers
    const turned = showsOf(record, [...order].reverse());
    expect(playedFor("puff his cigar", 0, names, turned).name).toBe("sal.action.other-name.7");
    // fewer rows than the puppet has variants: v modulo the count, and the row says the counts differ
    const two: Shows = { "puff his cigar": ["sal.action.idle-at-the-table.1", "sal.action.idle-at-the-table.9"] };
    expect([0, 1, 2].map((v) => playedFor("puff his cigar", v, names, two).name)).toEqual(["sal.action.idle-at-the-table.1", "sal.action.idle-at-the-table.9", "sal.action.idle-at-the-table.1"]);
    expect(playedFor("puff his cigar", 2, names, two).why).toContain("the counts differ");
    // a name the file does not hold is never given
    expect(playedFor("puff his cigar", 0, new Set(["sal.action.idle-at-the-table.9"]), shows).name).toBe("sal.action.idle-at-the-table.9");
  });

  it("a row whose `shows` is empty is never drawn for a business, and a business with no row that shows it draws nothing (he holds the home pose)", () => {
    const shows = showsOf(record, order);
    expect(BUSINESS()).toEqual(SAL.business.map((b) => b.action));
    const empty = record.filter((r) => r.shows.length === 0).map((r) => r.name);
    expect(empty).toContain("sal.action.idle-at-the-table.2");
    expect(empty).toContain("sal.action.idle-at-the-table.3");
    for (const word of BUSINESS()) for (let v = 0; v < (ACTIONS[word]?.variants ?? 1); v++) expect(empty, `${word} #${v}`).not.toContain(playedFor(word, v, names, shows).name);
    // "lean back" is a business of his and this made-up record has no row that shows it, though rows named for it could stand in the file
    const withLean = new Set([...names, "sal.action.lean-back.1", "sal.action.lean-back.2", "sal.action.lean-back.3"]);
    for (let v = 0; v < ACTIONS["lean back"]!.variants; v++) expect(playedFor("lean back", v, withLean, shows)).toMatchObject({ kind: "NONE", name: null });
    // with no `shows` at all (an older record) no business is drawn: nothing is picked by a number
    for (const word of BUSINESS()) for (let v = 0; v < (ACTIONS[word]?.variants ?? 1); v++) expect(playedFor(word, v, withLean, {}).name, `${word} #${v}`).toBeNull();
    const world = emptyWorld(config, 1);
    const s = { ...world.men.Sal, action: "lean back", variant: 0, actionSince: 40, actionUntil: 400 };
    expect(performanceAt(s, 60, 4, withLean, shows)).toEqual({ name: HOME_PERFORMANCE, step: 0, as: "HOLD" });
    expect(performanceAt({ ...s, action: "puff his cigar", variant: 1 }, 60, 4, names, shows)).toEqual({ name: "sal.action.idle-at-the-table.9", step: 5, as: "PLAYS" });
    // an action that is no business of his and that no row shows keeps the rule of the part and its number
    expect(playedFor("raise", 1, names, shows)).toMatchObject({ kind: "PLAYS", name: "sal.action.raise.2" });
  });

  it("no performance drawn for \"puff his cigar\" takes the cigar out of his mouth: the cigar's rows and the puff's rows share nothing (kit/14-FACES.md: a puff is a face and chest action)", () => {
    const shows = showsOf(record, order);
    const cigar = cigarOf(record);
    for (let v = 0; v < ACTIONS["puff his cigar"]!.variants; v++) expect(cigar[playedFor("puff his cigar", v, names, shows).name!], `variant ${v}`).toBeUndefined();
    // by the number, as it was until today, variant 1 drew idle 2, where his hand takes the cigar
    expect(cigar[`${PART_OF["puff his cigar"]}.2`]).toBeDefined();
  });

  it.skipIf(!built)(`SKIPPED with no body file at ${BODY}. With it, on the body's own record: the cigar's rows, the rows each business draws, and the two written files`, () => {
    const { input } = readInput(BODY, RECORD);
    const rows = (JSON.parse(readFileSync(RECORD, "utf8")) as { actions: { performances: { name: string; steps: number; shows?: string[]; cigar?: { node: string; close: { step: number }; back: { step: number } } }[] } }).actions.performances;
    const fileNames = new Set(input.performances.map((p) => p.name));
    // every row has the key `shows`, a list, and every word in it is an action of the puppet
    for (const r of rows) {
      expect(Array.isArray(r.shows), `${r.name} has the key shows`).toBe(true);
      for (const word of r.shows!) expect(ACTIONS[word], `${r.name} shows "${word}"`).toBeDefined();
    }
    // the cigar: exactly the rows that have the key, with the key's own steps, inside the performance
    const keyed = rows.filter((r) => r.cigar);
    expect(Object.keys(input.cigar).sort()).toEqual(keyed.map((r) => r.name).sort());
    for (const r of keyed) {
      const c = input.cigar[r.name]!;
      expect([c.out, c.back, c.steps], r.name).toEqual([r.cigar!.close.step, r.cigar!.back.step, r.steps]);
      expect(c.out).toBeGreaterThan(0);
      expect(c.back).toBeGreaterThan(c.out);
      expect(c.back).toBeLessThan(c.steps);
    }
    // each business of his: as many rows show it as the puppet has variants, each variant draws a row of its own, and each drawn row shows the word
    const said: string[] = [];
    for (const word of BUSINESS()) {
      const variants = ACTIONS[word]!.variants;
      const drawn = Array.from({ length: variants }, (_x, v) => playedFor(word, v, fileNames, input.shows));
      for (const d of drawn) {
        expect(d.kind, word).toBe("PLAYS");
        expect(rows.find((r) => r.name === d.name)!.shows, `${d.name} for ${word}`).toContain(word);
      }
      expect(new Set(drawn.map((d) => d.name)).size, `${word}: a row for each variant`).toBe(variants);
      said.push(`${word}: ${drawn.map((d) => d.name!.replace("sal.action.", "")).join(", ")}`);
    }
    // a puff never takes the cigar out of his mouth; the three sips do
    for (let v = 0; v < ACTIONS["puff his cigar"]!.variants; v++) expect(input.cigar[playedFor("puff his cigar", v, fileNames, input.shows).name!]).toBeUndefined();
    for (let v = 0; v < ACTIONS.sip!.variants; v++) expect(input.cigar[playedFor("sip", v, fileNames, input.shows).name!], `sip #${v}`).toBeDefined();
    console.log(`MEASURED on ${RECORD}: ${rows.length} rows, ${rows.filter((r) => r.shows!.length === 0).length} with an empty shows; the cigar moves in ${keyed.map((r) => `${r.name.replace("sal.action.", "")} (${r.cigar!.close.step} to ${r.cigar!.back.step})`).join(", ")}; drawn: ${said.join("; ")}`);
  });
});

// THE ACTIONS' SECONDS (the lead, B191): an action he picks on his own takes the seconds of the performance
// that is drawn for it, read from the committed table seconds.json (never from the built file at run time).
import { drawnSeconds } from "../src/scenes/sal/puppet/actions";
import secondsTable from "../src/scenes/sal/built/seconds.json";
import showsTable from "../src/scenes/sal/built/shows.json";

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
        const performance = playedFor(name, v, names, showsTable.shows as Shows).name;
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
        const performance = playedFor(name, v, names, showsTable.shows as Shows).name;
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
