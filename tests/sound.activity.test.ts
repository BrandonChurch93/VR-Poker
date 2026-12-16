// THE TABLE'S ACTIONS HEARD (src/sound/things.ts: stepActivities; the sound builder, Dec 15, 2026, on the lead's
// B8051), AND THE CHAIR AS THE PLAYER LEAVES (soundOfHappening of src/sound/system.ts; the lead's B8050).
//
// The table may write `{ what: "activity", cue, id, at, on, speed }` to world.things.happened at the instant of an
// action. The sound listens only: here a row is laid on the table's list as the table would write it, and the log
// is read. Every sound is an existing take of the list; a cue the list has no take for is silent and named
// (ACTIVITY_SILENT). No take is bought, none is borrowed. Asserted by ticks; MEASURED in Node. How any of it
// sounds, and a headset: UNKNOWN.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type SoundEvent, type Thing, type Vec3, type World } from "../src/core/world";
import { TABLE, kindOf, makeThing, system as tableSystem } from "../src/scenes/table";
import { SOUND } from "../src/sound/book";
import { PLAYED_AHEAD, PLAYED_BY_A_LOOSE_THING } from "../src/sound/loader";
import { forceOfSpeed, rankedOf } from "../src/sound/log";
import { createSoundSystem, soundOfHappening } from "../src/sound/system";
import { ACTIVITY_SILENT, ACTIVITY_SOUNDS, POURING_KINDS, cueOf, soundOfActivity, stepActivities, stepThings, unheardActivities } from "../src/sound/things";
// @ts-expect-error a plain script of node, with no types of its own
import { activityRoad, gameRows, playedTable, readPapers, readPlan, readTree } from "../src/sound/testing/played.mjs";

const clock = clockNumbers();
const hz = clock.tickHz;
const Y = TABLE.feltY;
const AT: Vec3 = [0.1, Y + 0.09, 0.3];

/** The table alone, stepped in Node. `say` lays a row on this tick's list as the table would, then the sound reads the tick. */
const room = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  tableSystem.init(world, ctx);
  let tick = 0;
  const step = (rows: readonly object[] = []) => {
    world.tick = tick;
    tableSystem.step(world, stillInputs(tick, config), tick, ctx);
    for (const r of rows) (world.things.happened as unknown as object[]).push(r);
    stepThings(world, ctx);
    const written = stepActivities(world, ctx);
    tick++;
    return written;
  };
  for (let i = 0; i < 3; i++) step();
  const made = (kind: string, data: Thing["data"] = {}): Thing => makeThing(world.things, kind, [0.05, Y + kindOf(kind).size[1] / 2, 0.2], { data });
  const any = (kind: string): Thing => world.things.list.find((t) => t.kind === kind && t.where !== "away") ?? made(kind);
  return { world, ctx, step, made, any, tick: () => tick };
};
const act = (cue: string, id: string, extra: object = {}) => ({ what: "activity", cue, id, at: AT, on: "You", speed: 0, ...extra });
const said = (rows: readonly SoundEvent[]): string[] => rows.map((e) => `${e.tick} ${e.action} ${e.id}`);

describe("the list of what an action sounds like", () => {
  it("every line names a sound of the list with pieces on the site, and no cue is both sounded and named silent", () => {
    for (const line of ACTIVITY_SOUNDS) {
      expect(SOUND.get(line.id), line.id).toBeDefined();
      expect(rankedOf(line.id).length, line.id).toBeGreaterThan(0);
      expect(line.cue in ACTIVITY_SILENT, line.cue).toBe(false);
    }
    // The cues the lead and the two tables named, Dec 15, 2026: each is sounded or named silent with its reason.
    const named = ["pour.own", "pour.for", "pour.overfill", "sip", "drink.bottle", "beer.drink", "glass.up", "glass.clink", "glass.smash", "bottle.smash", "beer.take", "beer.struggle", "beer.pop", "bottle.pickup", "cigar.cut", "cigar.light"];
    for (const cue of named) expect(ACTIVITY_SOUNDS.some((l) => l.cue === cue) || cue in ACTIVITY_SILENT, cue).toBe(true);
    // The list holds no row of drinking at all: the three drinking cues are silent, not lent another row's file.
    const ids = [...SOUND.keys()];
    expect(ids.filter((id) => /sip|swallow|drink|gulp/.test(id))).toEqual([]);
    for (const cue of ["sip", "drink.bottle", "beer.drink"]) expect(ACTIVITY_SILENT[cue], cue).toMatch(/no row/);
    // A thrown die come to lie (the table's cue die.rest, src/scenes/table/dice.ts): named silent, its roll is the landing's.
    expect(ACTIVITY_SILENT["die.rest"]).toMatch(/dice\.roll/);
    expect(ACTIVITY_SOUNDS.some((l) => l.cue === "die.rest")).toBe(false);
  });

  it("a row is an action only with what `activity` and a cue; the line is the first whose cue and kind fit", () => {
    expect(cueOf(act("pour.own", "x"))).toBe("pour.own");
    expect(cueOf({ what: "spill", cue: "pour.own" })).toBeNull();
    expect(cueOf({ what: "activity" })).toBeNull();
    expect(cueOf({ what: "activity", cue: "" })).toBeNull();
    expect(cueOf(null)).toBeNull();
    for (const kind of POURING_KINDS) expect(soundOfActivity("pour.own", kind)?.id).toBe("pour.glug");
    // A glass poured into a glass has no neck to glug.
    expect(soundOfActivity("pour.own", "glass")).toBeNull();
    expect(soundOfActivity("pour.for", "whiskey_bottle")?.id).toBe("pour.glug");
    expect(soundOfActivity("bottle.smash", "beer_bottle")?.id).toBe("beer.smash");
    expect(soundOfActivity("bottle.smash", "whiskey_bottle")?.id).toBe("bottle.smash");
    expect(soundOfActivity("bottle.smash", undefined)?.id).toBe("bottle.smash");
    expect(soundOfActivity("beer.pop", "beer_bottle")?.id).toBe("beer.cap");
    expect(soundOfActivity("sip", "glass")).toBeNull();
  });
});

describe("an action said by the table sounds once, on its tick, at its place", () => {
  it.each([
    ["pour.own", "whiskey_bottle", "pour.glug"],
    ["pour.for", "whiskey_bottle", "pour.glug"],
    ["pour.own", "beer_bottle", "pour.glug"],
    ["pour.overfill", "whiskey_bottle", "pour.overflow"],
    ["glass.smash", "glass", "glass.smash"],
    ["bottle.smash", "whiskey_bottle", "bottle.smash"],
    ["bottle.smash", "beer_bottle", "beer.smash"],
    ["beer.pop", "beer_bottle", "beer.cap"],
    ["beer.take", "beer_bottle", "beer.crate"],
    ["cigar.cut", "cigar_cutter", "cigar.cut"],
    ["cigar.light", "lighter", "cigar.light"],
    ["peanut.crack", "peanut", "peanut.crack"],
    ["chair.scrape", "glass", "chair.scrape"],
    // Vince's own bowl pushed to the player (the table's row, STATED by its builder Dec 15, 2026: cue "shop.slide", id "bowl.Vince"; the lead's B8226).
    ["shop.slide", "peanut_bowl", "shop.slide"],
  ])("%s of a %s: one row of %s", (cue, kind, id) => {
    const r = room();
    const thing = r.made(kind, kind.endsWith("bottle") || kind === "glass" ? { fill: 0.5 } : {});
    const tick = r.tick();
    const written = r.step([act(cue, thing.id, { on: "Sal", speed: 0.06 })]);
    expect(said(written)).toEqual([`${tick} play ${id}`]);
    const row = written[0]!;
    expect(row.at).toEqual(AT);
    expect(row.loop).toBe(false);
    expect(row.gain).toBeGreaterThan(0);
    expect(row.gain).toBeLessThanOrEqual(1);
    expect(row.take).toBeLessThan(rankedOf(id).length);
    // One row an action: the ticks after it, with no row of the table's, write nothing.
    for (let i = 0; i < 30; i++) expect(r.step()).toEqual([]);
    expect(r.world.sound.events.filter((e) => e.id === id).length).toBe(1);
  });

  it("the cues the list has no take for write nothing and are not counted as strange; a cue nobody named is counted", () => {
    const r = room();
    const glass = r.made("glass", { fill: 0.5 });
    const before = r.world.sound.events.length;
    for (const cue of Object.keys(ACTIVITY_SILENT)) expect(r.step([act(cue, glass.id)]), cue).toEqual([]);
    // A glass poured into a glass: said, and silent (no neck).
    expect(r.step([act("pour.own", glass.id)])).toEqual([]);
    expect(r.world.sound.events.length).toBe(before);
    expect([...unheardActivities(r.world)]).toEqual([["pour.own", 1]]);
    r.step([act("dance", glass.id)]);
    r.step([act("dance", glass.id)]);
    expect([...unheardActivities(r.world)]).toEqual([["pour.own", 1], ["dance", 2]]);
    expect(r.world.sound.events.length).toBe(before);
  });

  it("two glasses that touch: the table's `hit` and its action of one touch are one clink; the action's force is read from its closing speed", () => {
    const r = room();
    const a = r.made("glass", { fill: 0.5 });
    const b = r.made("glass", { fill: 0.5 });
    const tick = r.tick();
    const both = r.step([{ what: "hit", id: a.id, at: AT, speed: 0.8, on: b.id }, act("glass.clink", a.id, { on: b.id, speed: 0.8 })]);
    // stepThings wrote the one of the `hit`; the action's is held by `once`.
    expect(both).toEqual([]);
    expect(said(r.world.sound.events.filter((e) => e.id === "glass.clink"))).toEqual([`${tick} play glass.clink`]);
    // The action alone (a bottle on a glass: the table's rule of two glasses says nothing), after the 0.3 s.
    for (let i = 0; i < Math.round(0.3 * hz); i++) r.step();
    const bottle = r.any("whiskey_bottle");
    const alone = r.tick();
    const soft = r.step([act("glass.clink", bottle.id, { on: a.id, speed: 0.2 })]);
    expect(said(soft)).toEqual([`${alone} play glass.clink`]);
    for (let i = 0; i < Math.round(0.3 * hz); i++) r.step();
    const hard = r.step([act("glass.clink", bottle.id, { on: a.id, speed: 2 })]);
    expect(hard.length).toBe(1);
    expect(forceOfSpeed("glass.clink", 2)).toBeGreaterThan(forceOfSpeed("glass.clink", 0.2));
    expect(hard[0]!.gain).toBeGreaterThan(soft[0]!.gain);
    console.log(`MEASURED: glass.clink at 0.2 m/s gain ${soft[0]!.gain}, at 2 m/s gain ${hard[0]!.gain}`);
  });

  it("a glass that breaks where it lands sounds its break alone: not also \"a tumbler lands without breaking\"", () => {
    const r = room();
    const glass = r.made("glass", { fill: 0.5 });
    const floor: Vec3 = [0.6, 0.04, 0.9];
    const landed = { what: "landed", id: glass.id, at: floor, speed: 4, on: "floor" };
    // Landed and not broken: the bounce.
    const t0 = r.tick();
    r.step([landed]);
    expect(said(r.world.sound.events.filter((e) => e.tick === t0))).toEqual([`${t0} play glass.bounce`]);
    for (let i = 0; i < 3 * hz; i++) r.step();
    // Landed and broken on one tick: the break, and no bounce.
    const t1 = r.tick();
    const written = r.step([landed, act("glass.smash", glass.id, { at: floor, on: "floor", speed: 4 })]);
    expect(said(written)).toEqual([`${t1} play glass.smash`]);
    expect(said(r.world.sound.events.filter((e) => e.tick === t1))).toEqual([`${t1} play glass.smash`]);
    expect(written[0]!.at).toEqual(floor);
  });

  it("the whole sound system reads the table's actions: a row laid on the table's list is in the night's log on its tick", () => {
    const world: World = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    const sound = createSoundSystem({ gameSounds: false });
    tableSystem.init(world, ctx);
    sound.init?.(world, ctx);
    let tick = 0;
    const step = (rows: readonly object[] = []) => {
      world.tick = tick;
      const inputs = stillInputs(tick, config);
      tableSystem.step(world, inputs, tick, ctx);
      for (const r of rows) (world.things.happened as unknown as object[]).push(r);
      sound.step(world, inputs, tick, ctx);
      tick++;
    };
    for (let i = 0; i < 5; i++) step();
    const bottle = world.things.list.find((t) => t.kind === "whiskey_bottle") ?? makeThing(world.things, "whiskey_bottle", AT, { data: { fill: 0.5 } });
    step([act("pour.overfill", bottle.id, { on: "Vince", speed: 0.06 })]);
    step();
    expect(said(world.sound.events.filter((e) => e.id === "pour.overflow"))).toEqual(["5 play pour.overflow"]);
  });
});

describe("the chair as the player gets up", () => {
  it("chair.scrape is on the list with its pieces, has left the plan, and waits with what a loose thing plays: not ahead of the lines", () => {
    expect(rankedOf("chair.scrape").length).toBeGreaterThan(0);
    const plan = JSON.parse(readFileSync("src/sound/plan.json", "utf8")) as { entries: { id: string }[] };
    expect(plan.entries.some((e) => e.id === "chair.scrape")).toBe(false);
    expect(PLAYED_BY_A_LOOSE_THING).toContain("chair.scrape");
    expect(PLAYED_AHEAD).not.toContain("chair.scrape");
    // The game's own table of sounds says nothing of the leave: the row is written by stepLeft alone, once.
    expect(soundOfHappening({ kind: "player_left", dollars: 100, midHand: false } as never)).toBeNull();
  });

  it("a night in which the player presses \"Leave the table\": one row of chair.scrape on the tick the game says he left, and none in a night he stays", () => {
    const leaveAt = 900;
    const night = startNight({ preset: "night.first", seed: 1987, script: [{ tick: leaveAt, moves: [{ do: "leave" }] }] });
    let left = -1;
    for (let t = 0; t < leaveAt + 120; t++) {
      const tick = night.engine.world.tick;
      night.engine.step(1);
      if (left < 0 && (night.engine.world.game.happenings as readonly { kind: string }[]).some((e) => e.kind === "player_left")) left = tick;
    }
    expect(left).toBeGreaterThanOrEqual(leaveAt);
    const rows = night.engine.world.sound.events.filter((e) => e.id === "chair.scrape");
    expect(said(rows)).toEqual([`${left} play chair.scrape`]);
    expect(rows[0]!.source).toBe("seat:You");
    console.log(`MEASURED: the leave pressed on tick ${leaveAt}; player_left and chair.scrape on tick ${left}, gain ${rows[0]!.gain}`);
    const stay = startNight({ preset: "night.first", seed: 1987 });
    stay.engine.step(leaveAt + 120);
    expect(stay.engine.world.sound.events.filter((e) => e.id === "chair.scrape")).toEqual([]);
  }, 120000);
});

describe("built is \"the page reaches it\": the tool counts a line as a play only where a unit says its cue", () => {
  it("in a made-up tree: a cue said by a file outside src/sound plays its sound; a cue nobody says plays nothing and is listed", () => {
    const things = 'export const ACTIVITY_SOUNDS = [\n  { cue: "pour.own", id: "pour.glug" },\n  { cue: "pour.overfill", id: "pour.overflow", once: 1 },\n];\nexport const stepActivities = () => sounding(world, ctx, { id: line.id });\n';
    const rows = [{ id: "pour.glug", group: "drinks", source: "the bottle mouth", when: "" }, { id: "pour.overflow", group: "drinks", source: "the glass", when: "" }];
    const pour = 'things.happened.push({ what: "activity", cue: isMan(on) ? "pour.for" : "pour.own", id: t.id });\n';
    const none = playedTable(rows, [["src/sound/things.ts", things]]);
    expect(none.played).toEqual([]);
    expect(none.listens.map((a: { cue: string; said: unknown[] }) => `${a.cue} ${a.said.length}`)).toEqual(["pour.own 0", "pour.overfill 0"]);
    const some = playedTable(rows, [["src/sound/things.ts", things], ["src/scenes/table/pour.ts", pour]]);
    expect(some.played).toEqual(["pour.glug"]);
    expect(some.rows[0].plays[0].how).toContain("src/scenes/table/pour.ts:1");
    // A file of the sound's own that names the cue says nothing; nor does a comment; nor a line without the word `cue`.
    const own = playedTable(rows, [["src/sound/things.ts", things], ["src/sound/other.ts", pour], ["src/scenes/table/a.ts", '// cue: "pour.overfill"\nconst x = "pour.overfill";\n']]);
    expect(own.played).toEqual([]);
    // The core's reader of the cues says none (the lead's B8147): a line there with `cue` and the cue's string is not a sayer.
    const reader = playedTable(rows, [["src/sound/things.ts", things], ["src/core/activity.ts", 'if (row.cue === "pour.own") spend();\n']]);
    expect(reader.played).toEqual([]);
    expect(reader.listens.map((a: { said: unknown[] }) => a.said.length)).toEqual([0, 0]);
    // A table of cues by kind, named in capitals and ending _CUE, says them (BREAK_CUE of src/scenes/table/things.ts);
    // a name that only holds the letters does not (rescue, CUES, MY_CUE_X).
    const byKind = playedTable(rows, [["src/sound/things.ts", things], ["src/scenes/table/b.ts", 'const POUR_CUE = { own: "pour.own", over: "pour.overfill" };\n']]);
    expect(byKind.played).toEqual(["pour.glug", "pour.overflow"]);
    const notATable = playedTable(rows, [["src/sound/things.ts", things], ["src/scenes/table/b.ts", 'const rescue = "pour.own";\nconst CUES = "pour.own";\nconst MY_CUE_X = "pour.own";\nconst aB_CUE = "pour.own";\n']]);
    expect(notATable.played).toEqual([]);
    // The shop's own writer of the row called with the cue first says it (ShopEngine.activity); a call of another name does not.
    const called = playedTable(rows, [["src/sound/things.ts", things], ["src/shop/e.ts", 'this.activity("pour.own", t.id, t.p);\nsayActivity("pour.overfill");\nmyactivity("pour.overfill");\n']]);
    expect(called.played).toEqual(["pour.glug"]);
    // The caller without the list is a road that went missing, not a silence.
    expect(activityRoad([["src/sound/things.ts", "stepActivities(world, ctx);"]], new Set(["pour.glug"])).broken).toBe(true);
    expect(playedTable(rows, [["src/sound/things.ts", "const x = stepActivities(world, ctx);"]]).missingRoads.map((m: { file: string }) => m.file)).toContain("src/sound/things.ts");
  });

  it("in this tree: every line of ACTIVITY_SOUNDS is read; a sound whose cue a unit says is played and out of the plan, one nobody says is planned or played by another line", () => {
    const t = playedTable(gameRows(), readTree(), readPapers(), readPlan());
    expect(t.faults).toEqual([]);
    // Every line whose sound is a row of the game's own table is read. One line names a row of the shop's group
    // (`shop.slide`, Vince's bowl pushed across the felt; the lead's B8226): the shop's table reads that row
    // (src/sound/PLAYED-SHOP-MUSIC.md, played by the shop's own hook), and this table leaves it out.
    const games = new Set(t.rows.map((r: { id: string }) => r.id));
    expect(ACTIVITY_SOUNDS.filter((l) => !games.has(l.id)).map((l) => `${l.cue} ${l.id}`)).toEqual(["shop.slide shop.slide"]);
    expect(t.listens.length).toBe(ACTIVITY_SOUNDS.length - 1);
    const plan = JSON.parse(readFileSync("src/sound/plan.json", "utf8")) as { entries: { id: string }[] };
    const saidCues = t.listens.filter((a: { said: unknown[] }) => a.said.length > 0);
    for (const a of t.listens as { cue: string; id: string; said: unknown[] }[]) {
      const row = t.rows.find((r: { id: string }) => r.id === a.id);
      const planned = plan.entries.some((e) => e.id === a.id);
      if (a.said.length) expect(planned, `${a.cue}: said and still planned`).toBe(false);
      else expect(planned || row.plays.length > 0, `${a.cue}: neither planned nor played`).toBe(true);
    }
    console.log(`MEASURED in this tree: ${t.listens.length} lines of ACTIVITY_SOUNDS; cues said by a unit: ${saidCues.length} (${saidCues.map((a: { cue: string }) => a.cue).join(", ") || "none"}); listening only: ${t.listens.length - saidCues.length}`);
  });
});
