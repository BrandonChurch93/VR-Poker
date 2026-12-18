// A BUSINESS'S MARK STARTS A THING'S SOUND. The lead's mail B4173 (7), Dec 8, 2026: "The line in
// src/sound/system.ts that starts a sound on a business's mark is yours, on your branch, a row seen red first";
// "For F1.44 my default: one tap of 0.5 s played on each of the six knock marks, its level by a fixed list, in
// place of one take of six taps." The men's engine gives every key of an action that names a mark its tick
// (`actionMarks`, src/scenes/sal/puppet/api.ts); the sound system plays the row its table names on that very
// tick, at the man's seat (`MARK_SOUNDS`, `soundsOfMarks`, src/sound/system.ts). sound/sounds.json is the lead's
// alone: until it holds the table's id the game asks for it and nothing starts (kit/12-SOUND.md, section 3: "A
// sound the game turns out to need that is not on the list is asked for from the manager, who writes its row.
// Until then the event is silent."). Nobody has heard a tap; this file holds ticks, places and levels only.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { SoundEvent, System, World } from "../src/core/world";
import { actionMarks } from "../src/scenes/sal/puppet/api";
import { SOUND } from "../src/sound/book";
import { gainOfForce, unknownSoundIds } from "../src/sound/log";
import { MARK_SOUNDS, createSoundSystem, soundsOfMarks, type MarkSound } from "../src/sound/system";
import { TUNING } from "../src/sound/tuning";

const BUSINESS = "drum the rail";
const TICKS = 6000;
const SEED = 3;
const dbOf = (gain: number) => 20 * Math.log10(gain);
/** A row of the list that nothing in a night plays at Donnie's seat: the keys are staked at the player's alone. */
const STAND_IN = "keys.drop";
const FORCES = [1, 0.8, 0.6, 0.45, 0.3, 0.2];
// The lead's six levels for the six knocks of one drumming (B4285 (3), Dec 8, 2026), in the order of the marks.
const LEVELS = [0.4, 0.5, 0.45, 0.55, 0.45, 0.35];

/** A night with the sound system given, and every start of the business as the men's engine holds it on its first tick. */
const night = (sound: System, ticks: number = TICKS) => {
  const starts: { man: string; since: number; marks: number[] }[] = [];
  const rec: System = {
    name: "test.rec",
    slot: "room",
    init() {},
    step(world, _inputs, tick) {
      for (const man of ["Sal", "Vince", "Donnie"] as const) {
        const s = world.men[man];
        if (s.action === BUSINESS && s.actionSince === tick) starts.push({ man, since: tick, marks: actionMarks(world, man).filter((m) => m.mark === "knock").map((m) => m.tick) });
      }
    },
  };
  const systems = makeSystems().systems.flatMap((s) => (s.slot === "sound" ? [sound] : s.slot === "room" ? [rec, s] : [s]));
  const world = createEngine({ seed: SEED, mode: "capture", preset: "night.first", config, systems, autoplay: true }).step(ticks);
  return { world, starts, rows: world.sound.events as SoundEvent[] };
};

describe("a business's mark starts a thing's sound (B4173 (7))", () => {
  // Until the lead's B4285 (3) (Dec 8, 2026) the id was not on sound/sounds.json, and this row held that the game
  // asked for it and nothing started. He took the row and named the six levels "before any take exists".
  it("the table names the drumming's six knocks with the lead's six levels (B4285 (3)), and its id is on the list: a night gains one tap on each knock at Donnie's seat, each at its level, and no other row moves", () => {
    // The drumming's row is the table's first; four more stand behind it since Dec 15, 2026 (the row below).
    expect(MARK_SOUNDS[0]).toEqual({ action: BUSINESS, mark: "knock", id: "table.fingertap", forces: LEVELS });
    expect(LEVELS).toEqual([0.4, 0.5, 0.45, 0.55, 0.45, 0.35]);
    expect(SOUND.has("table.fingertap")).toBe(true);
    const plain = night(createSoundSystem({ markSounds: [] }));
    const mine = night(createSoundSystem({ markSounds: [MARK_SOUNDS[0]] }));
    const taps = mine.rows.filter((e) => e.id === "table.fingertap");
    expect(plain.rows.filter((e) => e.id === "table.fingertap")).toEqual([]);
    expect(mine.starts.length).toBeGreaterThanOrEqual(2);
    expect(mine.starts.every((s) => s.man === "Donnie" && s.marks.length === 6)).toBe(true);
    expect(taps.map((e) => e.tick)).toEqual(mine.starts.flatMap((s) => s.marks));
    expect(taps.every((e) => e.source === "seat:Donnie" && e.action === "play" && e.kind === "sound")).toBe(true);
    taps.forEach((e, i) => {
      const over = dbOf(e.gain) - dbOf(gainOfForce(LEVELS[i % 6]));
      expect(Math.abs(over), `tap ${i} at tick ${e.tick}`).toBeLessThanOrEqual(TUNING.levelSpreadDb + 1e-4);
    });
    expect(JSON.stringify(mine.rows.filter((e) => e.id !== "table.fingertap"))).toBe(JSON.stringify(plain.rows));
    expect(unknownSoundIds()).not.toContain("table.fingertap");
  }, 30000);

  it("with a row that is on the list: one start on the tick of each knock, at the man's seat, each at its own level by the fixed list", () => {
    const table: MarkSound[] = [{ action: BUSINESS, mark: "knock", id: STAND_IN, forces: FORCES }];
    const plain = night(createSoundSystem({ markSounds: [] }));
    const mine = night(createSoundSystem({ markSounds: table }));
    const taps = mine.rows.filter((e) => e.id === STAND_IN && e.source === "seat:Donnie");
    expect(plain.rows.filter((e) => e.id === STAND_IN && e.source === "seat:Donnie")).toEqual([]);
    expect(mine.starts.length).toBeGreaterThanOrEqual(2);
    expect(taps.map((e) => e.tick)).toEqual(mine.starts.flatMap((s) => s.marks));
    expect(taps.every((e) => e.action === "play" && e.kind === "sound")).toBe(true);
    taps.forEach((e, i) => {
      const over = dbOf(e.gain) - dbOf(gainOfForce(FORCES[i % 6]));
      expect(Math.abs(over), `tap ${i} at tick ${e.tick}`).toBeLessThanOrEqual(TUNING.levelSpreadDb + 1e-4);
    });
    // every other row of the night is the night's own: the taps are added and nothing else moves
    expect(JSON.stringify(mine.rows.filter((e) => !taps.includes(e)))).toBe(JSON.stringify(plain.rows));
    // the men's night is not timed by the sound
    expect(mine.starts).toEqual(plain.starts);
  }, 30000);

  // The fourth of Dec 15, 2026, the ash knocked off on the `knock` of "puff his cigar", is out since Dec 16, 2026 (the
  // lead's B8468): the body the page draws taps no ash there (tests/sound.ashseen.test.ts). No way of the puff plays cigar.ash.
  it("three more takes that were bought and that nothing played (Dec 15, 2026): the roll out of the jacket, the keys picked up, the stack picked up; each on a mark the man's action carries, at his seat, at the plain force; no ash on any way of the puff; a night gains those rows alone and the men's night is not timed by them", () => {
    const FOUR: MarkSound[] = [
      { action: "top up", mark: "grab", id: "money.jacket" },
      { action: "take the keys", mark: "grab", id: "keys.handle" },
      { action: "take the money", mark: "grab", id: "money.handle", unlessOwedKept: true },
    ];
    expect(MARK_SOUNDS.slice(1, 4)).toEqual(FOUR);
    for (const row of FOUR) expect(SOUND.has(row.id), row.id).toBe(true);
    // The reading alone: each action as the men's engine holds it, on the tick of its mark and a tick off.
    const still = { action: "idle", variant: 0, args: [], actionSince: 0, actionUntil: 0 };
    const men = (sal: object, tick: number) => ({ tick, men: { Sal: sal, Vince: still, Donnie: still } }) as unknown as World;
    for (const row of FOUR) {
      const doing = { action: row.action, variant: 0, args: [], actionSince: 1000, actionUntil: 1120 };
      const marks = actionMarks(men(doing, 1000), "Sal").filter((m) => m.mark === row.mark).map((m) => m.tick);
      expect(marks.length, row.action).toBe(1);
      // Asked of the four's own rows (the table holds two more since, at a point of an action; their test is the next).
      expect(soundsOfMarks(men(doing, marks[0]), FOUR)).toEqual([{ id: row.id, source: "seat:Sal", force: TUNING.plainForce }]);
      expect(soundsOfMarks(men(doing, marks[0]))).toEqual([{ id: row.id, source: "seat:Sal", force: TUNING.plainForce }]);
      expect(soundsOfMarks(men(doing, marks[0] + 1))).toEqual([]);
      expect(soundsOfMarks(men(doing, marks[0] - 1))).toEqual([]);
    }
    // The puppet's third way (variant 2) still carries its one `knock`; no row of the table reads it.
    expect(actionMarks(men({ action: "puff his cigar", variant: 2, args: [], actionSince: 1000, actionUntil: 1120 }, 1000), "Sal").filter((m) => m.mark === "knock").length).toBe(1);
    expect(MARK_SOUNDS.filter((r) => r.id === "cigar.ash")).toEqual([]);
    for (const variant of [0, 1, 2, 3]) {
      const puff = { action: "puff his cigar", variant, args: [], actionSince: 1000, actionUntil: 1120 };
      // No ash is knocked off: by the whole table no row of cigar.ash, by the four's own rows nothing.
      for (let tick = 1000; tick <= 1120; tick++) {
        expect(soundsOfMarks(men(puff, tick)).filter((e) => e.id === "cigar.ash"), `variant ${variant}, tick ${tick}`).toEqual([]);
        expect(soundsOfMarks(men(puff, tick), FOUR), `variant ${variant}, tick ${tick}`).toEqual([]);
      }
    }
    // A night: the rows gained are rows of the three alone, each at a man's seat; every other row stands as it stood.
    // 27,000 ticks, not the file's 6,000, since the ash is out: the three stand on rarer actions, and the first of
    // them in this night is a man's top up (MEASURED Dec 16, 2026: money.jacket at Vince's seat, tick 26,630).
    const LONG = 27000;
    const before = night(createSoundSystem({ markSounds: [MARK_SOUNDS[0]] }), LONG);
    const after = night(createSoundSystem({ markSounds: MARK_SOUNDS.slice(0, 4) }), LONG);
    const ids = FOUR.map((r) => r.id);
    const gained = after.rows.filter((e) => ids.includes(e.id));
    expect(before.rows.filter((e) => ids.includes(e.id))).toEqual([]);
    expect(gained.length).toBeGreaterThan(0);
    expect(gained.every((e) => e.action === "play" && e.kind === "sound" && /^seat:(Sal|Vince|Donnie)$/.test(String(e.source)))).toBe(true);
    expect(JSON.stringify(after.rows.filter((e) => !ids.includes(e.id)))).toBe(JSON.stringify(before.rows));
    expect(after.starts).toEqual(before.starts);
    // A measure, printed: how many of each the first 450 seconds of seed 3 hold.
    console.log(`MEASURED, night.first seed ${SEED}, ${LONG} ticks: ${ids.map((id) => `${id} ${gained.filter((e) => e.id === id).length}`).join(", ")}`);
  }, 240000);

  it("two more at a point of an action that carries no mark there (Dec 15, 2026): a chair creaks at 0.1 of \"lean back\", the tobacco sounds at 0.05 of \"puff his cigar\"; one start on that tick alone, at the man's seat, at the plain force; a night gains those rows alone and the men's night is not timed by them", () => {
    const TWO: MarkSound[] = [
      { action: "lean back", at: 0.1, id: "chair.creak" },
      { action: "puff his cigar", at: 0.05, id: "cigar.draw" },
    ];
    expect(MARK_SOUNDS.slice(4, 6)).toEqual(TWO);
    for (const row of TWO) expect(SOUND.has(row.id), row.id).toBe(true);
    const still = { action: "idle", variant: 0, args: [], actionSince: 0, actionUntil: 0 };
    const men = (man: "Sal" | "Vince" | "Donnie", doing: object, tick: number) => ({ tick, men: { Sal: still, Vince: still, Donnie: still, [man]: doing } }) as unknown as World;
    // The reading alone, on made-up ticks: the action runs from tick 1,000 to 1,090 (lean back) or 1,120 (the cigar).
    // 1,000 + round(0.1 * 90) = 1,009; 1,000 + round(0.05 * 120) = 1,006. Every variant, every tick of the action.
    for (const [row, until, due, variants] of [[TWO[0], 1090, 1009, 3], [TWO[1], 1120, 1006, 3]] as const) {
      for (let variant = 0; variant < variants; variant++) {
        const doing = { action: row.action, variant, args: [], actionSince: 1000, actionUntil: until };
        const heard: number[] = [];
        for (let tick = 1000; tick <= until; tick++) {
          const got = soundsOfMarks(men("Vince", doing, tick), TWO);
          if (got.length) heard.push(tick);
          if (tick === due) expect(got).toEqual([{ id: row.id, source: "seat:Vince", force: TUNING.plainForce }]);
        }
        expect(heard, `${row.action}, variant ${variant}`).toEqual([due]);
      }
    }
    // An idle man, another action, a row with neither a mark nor a point: nothing.
    expect(soundsOfMarks(men("Sal", still, 0), TWO)).toEqual([]);
    expect(soundsOfMarks(men("Sal", { action: "lean in", variant: 0, args: [], actionSince: 1000, actionUntil: 1090 }, 1009), TWO)).toEqual([]);
    expect(soundsOfMarks(men("Sal", { action: "lean back", variant: 0, args: [], actionSince: 1000, actionUntil: 1090 }, 1009), [{ action: "lean back", id: "chair.creak" }])).toEqual([]);
    // A night: the rows gained are rows of the two alone, each at a man's seat; every other row stands as it stood.
    const before = night(createSoundSystem({ markSounds: MARK_SOUNDS.slice(0, 4) }));
    const after = night(createSoundSystem({ markSounds: MARK_SOUNDS.slice(0, 6) }));
    const ids = TWO.map((r) => r.id);
    const gained = after.rows.filter((e) => ids.includes(e.id));
    expect(before.rows.filter((e) => ids.includes(e.id))).toEqual([]);
    expect(gained.length).toBeGreaterThan(0);
    expect(gained.every((e) => e.action === "play" && e.kind === "sound" && /^seat:(Sal|Vince|Donnie)$/.test(String(e.source)))).toBe(true);
    // The tobacco is Sal's alone: no other man has the business.
    expect(gained.filter((e) => e.id === "cigar.draw").every((e) => e.source === "seat:Sal")).toBe(true);
    expect(JSON.stringify(after.rows.filter((e) => !ids.includes(e.id)))).toBe(JSON.stringify(before.rows));
    expect(after.starts).toEqual(before.starts);
    console.log(`MEASURED, night.first seed ${SEED}, ${TICKS} ticks: ${ids.map((id) => `${id} ${gained.filter((e) => e.id === id).length}`).join(", ")}`);
  }, 60000);

  it("the three cloths (Dec 15, 2026): each man sounds his own cloth and no other's when he leans in (at 0.1) or back (at 0.05, ahead of the chair's creak at 0.1), and Vince's leather when he smooths his jacket (at 0.3); a night gains those rows alone and the men's night is not timed by them", () => {
    const CLOTH = { Sal: "cloth.wool", Vince: "cloth.leather", Donnie: "cloth.satin" } as const;
    const MEN3 = ["Sal", "Vince", "Donnie"] as const;
    const CLOTHS: MarkSound[] = [
      ...MEN3.map((man) => ({ action: "lean in", at: 0.1, id: CLOTH[man], man })),
      ...MEN3.map((man) => ({ action: "lean back", at: 0.05, id: CLOTH[man], man })),
      { action: "smooth his jacket", at: 0.3, id: "cloth.leather", man: "Vince" },
    ];
    expect(MARK_SOUNDS.slice(6, 13)).toEqual(CLOTHS);
    for (const row of CLOTHS) expect(SOUND.has(row.id), row.id).toBe(true);
    const still = { action: "idle", variant: 0, args: [], actionSince: 0, actionUntil: 0 };
    const men = (man: "Sal" | "Vince" | "Donnie", doing: object, tick: number) => ({ tick, men: { Sal: still, Vince: still, Donnie: still, [man]: doing } }) as unknown as World;
    const heardIn = (man: "Sal" | "Vince" | "Donnie", action: string, until: number, table: readonly MarkSound[] = MARK_SOUNDS) => {
      const out: string[] = [];
      for (let tick = 1000; tick <= until; tick++) for (const s of soundsOfMarks(men(man, { action, variant: 0, args: [], actionSince: 1000, actionUntil: until }, tick), table)) out.push(`${tick} ${s.id} ${s.source} ${s.force}`);
      return out;
    };
    const f = TUNING.plainForce;
    for (const man of MEN3) {
      // "lean in", 60 ticks: 1,000 + round(0.1 * 60) = 1,006, his own cloth alone.
      expect(heardIn(man, "lean in", 1060), man).toEqual([`1006 ${CLOTH[man]} seat:${man} ${f}`]);
      // "lean back", 90 ticks: his cloth at 1,000 + round(0.05 * 90) = 1,005 (4.5 rounds up), the chair at 1,009.
      expect(heardIn(man, "lean back", 1090), man).toEqual([`1005 ${CLOTH[man]} seat:${man} ${f}`, `1009 chair.creak seat:${man} ${f}`]);
    }
    // "smooth his jacket", 96 ticks: 1,000 + round(0.3 * 96) = 1,029. Vince's alone: another man in the same action sounds nothing.
    expect(heardIn("Vince", "smooth his jacket", 1096)).toEqual([`1029 cloth.leather seat:Vince ${f}`]);
    expect(heardIn("Sal", "smooth his jacket", 1096)).toEqual([]);
    expect(heardIn("Donnie", "smooth his jacket", 1096)).toEqual([]);
    // The man of a row holds for a row on a mark as well: Donnie's knock is not Sal's.
    const drum = { action: BUSINESS, variant: 0, args: [], actionSince: 100, actionUntil: 172 };
    expect(soundsOfMarks(men("Donnie", drum, 127), [{ action: BUSINESS, mark: "knock", id: STAND_IN, man: "Sal" }])).toEqual([]);
    expect(soundsOfMarks(men("Donnie", drum, 127), [{ action: BUSINESS, mark: "knock", id: STAND_IN, man: "Donnie" }]).length).toBe(1);
    // A night: the rows gained are the three cloths alone, each at its own man's seat; every other row stands as it stood.
    const before = night(createSoundSystem({ markSounds: MARK_SOUNDS.slice(0, 6) }));
    const after = night(createSoundSystem({ markSounds: MARK_SOUNDS.slice(0, 13) }));
    const ids: string[] = Object.values(CLOTH);
    const gained = after.rows.filter((e) => ids.includes(e.id));
    expect(before.rows.filter((e) => ids.includes(e.id))).toEqual([]);
    expect(gained.length).toBeGreaterThan(0);
    for (const e of gained) expect(`${e.action} ${e.kind} ${e.id}`).toBe(`play sound ${CLOTH[String(e.source).slice(5) as keyof typeof CLOTH]}`);
    expect(JSON.stringify(after.rows.filter((e) => !ids.includes(e.id)))).toBe(JSON.stringify(before.rows));
    expect(after.starts).toEqual(before.starts);
    console.log(`MEASURED, night.first seed ${SEED}, ${TICKS} ticks: ${ids.map((id) => `${id} ${gained.filter((e) => e.id === id).length}`).join(", ")}`);
  }, 60000);

  it("the glass set down (Dec 15, 2026): a man's sip ends with his glass let go on the felt, and glass.down_felt starts on that mark's tick, once, at his seat, in each of the sip's three variants; a sip cut short before the mark sounds nothing; a night gains that row alone and the men's night is not timed by it", () => {
    const GLASS: MarkSound = { action: "sip", mark: "release", id: "glass.down_felt" };
    expect(MARK_SOUNDS.slice(13, 14)).toEqual([GLASS]);
    expect(SOUND.has(GLASS.id)).toBe(true);
    const still = { action: "idle", variant: 0, args: [], actionSince: 0, actionUntil: 0 };
    const men = (man: "Sal" | "Vince" | "Donnie", doing: object, tick: number) => ({ tick, men: { Sal: still, Vince: still, Donnie: still, [man]: doing } }) as unknown as World;
    // A sip of 132 ticks from tick 1,000: the release is its key at 0.85, 0.8 or 0.62 (variants 0, 1, 2).
    for (const [variant, due] of [[0, 1112], [1, 1106], [2, 1082]] as const) {
      for (const man of ["Sal", "Vince", "Donnie"] as const) {
        const sip = { action: "sip", variant, args: [], actionSince: 1000, actionUntil: 1132 };
        expect(actionMarks(men(man, sip, 1000), man).filter((m) => m.mark === "release").map((m) => m.tick)).toEqual([due]);
        const heard: string[] = [];
        for (let tick = 1000; tick <= 1132; tick++) for (const s of soundsOfMarks(men(man, sip, tick))) heard.push(`${tick} ${s.id} ${s.source} ${s.force}`);
        expect(heard, `${man}, variant ${variant}`).toEqual([`${due} glass.down_felt seat:${man} ${TUNING.plainForce}`]);
        // Cut short (his own line cuts a sip; the men's engine sets him idle): on the mark's tick he is not in the sip.
        expect(soundsOfMarks(men(man, still, due))).toEqual([]);
      }
    }
    // A night: the rows gained are the glass's alone, each at a man's seat; every other row stands as it stood.
    const before = night(createSoundSystem({ markSounds: MARK_SOUNDS.slice(0, 13) }));
    const after = night(createSoundSystem({ markSounds: MARK_SOUNDS.slice(0, 14) }));
    const gained = after.rows.filter((e) => e.id === GLASS.id);
    expect(before.rows.filter((e) => e.id === GLASS.id)).toEqual([]);
    expect(gained.length).toBeGreaterThan(0);
    expect(gained.every((e) => e.action === "play" && e.kind === "sound" && /^seat:(Sal|Vince|Donnie)$/.test(String(e.source)))).toBe(true);
    expect(JSON.stringify(after.rows.filter((e) => e.id !== GLASS.id))).toBe(JSON.stringify(before.rows));
    expect(after.starts).toEqual(before.starts);
    console.log(`MEASURED, night.first seed ${SEED}, ${TICKS} ticks: ${GLASS.id} ${gained.length}`);
  }, 60000);

  it("the cards picked up and the roll set down (Dec 15, 2026): cards.pickup starts on the grab of a man's \"look at his cards\", once, in each of its three variants; money.roll starts at 0.55 of \"top up\", after money.jacket on its grab, and not on the action's second release; a top up cut before that point lays no roll; a night gains those rows alone", () => {
    const TWO: MarkSound[] = [
      { action: "look at his cards", mark: "grab", id: "cards.pickup" },
      { action: "top up", at: 0.55, id: "money.roll" },
    ];
    expect(MARK_SOUNDS.slice(14, 16)).toEqual(TWO);
    for (const row of TWO) expect(SOUND.has(row.id), row.id).toBe(true);
    const still = { action: "idle", variant: 0, args: [], actionSince: 0, actionUntil: 0 };
    const men = (man: "Sal" | "Vince" | "Donnie", doing: object, tick: number) => ({ tick, men: { Sal: still, Vince: still, Donnie: still, [man]: doing } }) as unknown as World;
    const heardIn = (man: "Sal" | "Vince" | "Donnie", action: string, variant: number, until: number) => {
      const out: string[] = [];
      for (let tick = 1000; tick <= until; tick++) for (const s of soundsOfMarks(men(man, { action, variant, args: [], actionSince: 1000, actionUntil: until }, tick))) out.push(`${tick} ${s.id} ${s.source} ${s.force}`);
      return out;
    };
    const f = TUNING.plainForce;
    // "look at his cards" over 100 ticks: the grab is its key at 0.2, 0.25 or 0.2 (variants 0, 1, 2).
    for (const [variant, due] of [[0, 1020], [1, 1025], [2, 1020]] as const) expect(heardIn("Vince", "look at his cards", variant, 1100), `variant ${variant}`).toEqual([`${due} cards.pickup seat:Vince ${f}`]);
    // "top up" over 100 ticks: the roll out of the jacket on the grab (0.25), laid at his money at 0.55; nothing at 0.85.
    expect(heardIn("Donnie", "top up", 0, 1100)).toEqual([`1025 money.jacket seat:Donnie ${f}`, `1055 money.roll seat:Donnie ${f}`]);
    // Cut before the point (the men's engine sets another action): no roll is laid, so none sounds.
    expect(soundsOfMarks(men("Donnie", still, 1055))).toEqual([]);
    // A night: the rows gained are the two's alone, each at a man's seat; every other row stands as it stood.
    const before = night(createSoundSystem({ markSounds: MARK_SOUNDS.slice(0, 14) }));
    const after = night(createSoundSystem({ markSounds: MARK_SOUNDS.slice(0, 16) }));
    const ids = TWO.map((r) => r.id);
    const gained = after.rows.filter((e) => ids.includes(e.id));
    expect(before.rows.filter((e) => ids.includes(e.id))).toEqual([]);
    expect(gained.filter((e) => e.id === "cards.pickup").length).toBeGreaterThan(0);
    expect(gained.every((e) => e.action === "play" && e.kind === "sound" && /^seat:(Sal|Vince|Donnie)$/.test(String(e.source)))).toBe(true);
    expect(JSON.stringify(after.rows.filter((e) => !ids.includes(e.id)))).toBe(JSON.stringify(before.rows));
    expect(after.starts).toEqual(before.starts);
    console.log(`MEASURED, night.first seed ${SEED}, ${TICKS} ticks: ${ids.map((id) => `${id} ${gained.filter((e) => e.id === id).length}`).join(", ")}`);
  }, 60000);

  it("the palm on the table (Dec 15, 2026): table.slap starts on the knock of a man's laugh, once, at his seat, in the one variant that brings his hand down on the felt; the two other laughs, a laugh cut before the knock and another action's knock sound none; a night gains that row alone", () => {
    const ONE: MarkSound[] = [{ action: "laugh", mark: "knock", id: "table.slap" }];
    expect(MARK_SOUNDS.slice(16, 17)).toEqual(ONE); // five more stand after it since Dec 16, 2026 (tests/sound.moremarks.test.ts)
    expect(SOUND.has("table.slap")).toBe(true);
    const still = { action: "idle", variant: 0, args: [], actionSince: 0, actionUntil: 0 };
    const men = (man: "Sal" | "Vince" | "Donnie", doing: object, tick: number) => ({ tick, men: { Sal: still, Vince: still, Donnie: still, [man]: doing } }) as unknown as World;
    const heardIn = (man: "Sal" | "Vince" | "Donnie", action: string, variant: number, until: number) => {
      const out: string[] = [];
      for (let tick = 1000; tick <= until; tick++) for (const s of soundsOfMarks(men(man, { action, variant, args: [], actionSince: 1000, actionUntil: until }, tick), ONE)) out.push(`${tick} ${s.id} ${s.source} ${s.force}`);
      return out;
    };
    const f = TUNING.plainForce;
    // The laugh over 100 ticks: variant 1 ("forward, a slap on the felt") knocks at its key 0.35; variants 0 and 2 never.
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      expect(heardIn(man, "laugh", 1, 1100), man).toEqual([`1035 table.slap seat:${man} ${f}`]);
      expect(heardIn(man, "laugh", 0, 1100), man).toEqual([]);
      expect(heardIn(man, "laugh", 2, 1100), man).toEqual([]);
    }
    // As the men's engine times it (1.6 s, 96 ticks): the 34th tick of the laugh.
    expect(heardIn("Sal", "laugh", 1, 1096)).toEqual([`1034 table.slap seat:Sal ${f}`]);
    // Cut before the knock (MEASURED, seed 1987: Sal's laugh of tick 38,076 is left for idle 32 ticks in, 2 short of it):
    // the hand never comes down, so nothing sounds.
    expect(soundsOfMarks(men("Sal", still, 1034), ONE)).toEqual([]);
    // Another action's knock (the drumming's) is not a slap.
    expect(heardIn("Donnie", BUSINESS, 0, 1072)).toEqual([]);
    // A night: no row but table.slap's moves, and the men's night is not timed by it. In these 6,000 ticks of seed 3
    // no man laughs that way, so the count printed is 0 (MEASURED in 60,000 ticks: seed 2 one, Donnie at tick 55,583,
    // gain 0.371; seeds 3 and 1987 none).
    const before = night(createSoundSystem({ markSounds: MARK_SOUNDS.slice(0, 16) }));
    const after = night(createSoundSystem({ markSounds: MARK_SOUNDS.slice(0, 17) }));
    const gained = after.rows.filter((e) => e.id === "table.slap");
    expect(before.rows.filter((e) => e.id === "table.slap")).toEqual([]);
    expect(gained.every((e) => e.action === "play" && e.kind === "sound" && /^seat:(Sal|Vince|Donnie)$/.test(String(e.source)))).toBe(true);
    expect(JSON.stringify(after.rows.filter((e) => e.id !== "table.slap"))).toBe(JSON.stringify(before.rows));
    expect(after.starts).toEqual(before.starts);
    console.log(`MEASURED, night.first seed ${SEED}, ${TICKS} ticks: table.slap ${gained.length}`);
  }, 60000);

  // Until the joiner's stage 72b62091351e (Dec 15, 2026) this was seed 2: Donnie laughed forward at tick 55,549 and
  // table.slap started on tick 55,583. The night moved (STATED by the joiner: the dealer pushes the pot on
  // `pot_pushed`): MEASURED on the stage, seed 2 has no laugh forward in 72,000 ticks, nor seeds 3, 1987 and 1 in
  // 60,000; seed 4 has one, Sal's. The same on the bare stage: the sound listens and moves no tick.
  it("the palm on the table in a played night (seed 4): one slap at Sal's seat on the knock of his forward laugh", () => {
    const engine = createEngine({ seed: 4, mode: "capture", preset: "night.first", config, systems: makeSystems().systems, autoplay: true });
    const world = engine.world;
    // An earlier poker move can move the whole laugh. Check the palm against its
    // own 96-tick motion as well as against the action mark, not the old night clock.
    const strikes: number[] = [];
    while (world.tick < 33000) {
      const tick = world.tick;
      engine.step(1);
      const sal = world.men.Sal;
      if (sal.action !== "laugh" || sal.variant !== 1 || tick !== sal.actionSince + 34) continue;
      expect(sal.actionUntil - sal.actionSince).toBe(96);
      expect(actionMarks(world, "Sal").filter((m) => m.mark === "knock").map((m) => m.tick)).toEqual([tick]);
      strikes.push(tick);
    }
    expect(strikes).toHaveLength(1);
    const slaps = (world.sound.events as SoundEvent[]).filter((e) => e.id === "table.slap");
    expect(slaps.map((e) => [e.tick, e.source, e.action, e.kind])).toEqual([[strikes[0], "seat:Sal", "play", "sound"]]);
    console.log(`MEASURED, night.first seed 4, 33,000 ticks: table.slap ${slaps.length}, gain ${slaps[0].gain.toFixed(3)} (${dbOf(slaps[0].gain).toFixed(1)} dB), take ${slaps[0].take}`);
  }, 120000);

  it("the reading alone: a man in the business on the tick of its third knock gives one sound; a tick off, an idle man, another action's knock, a list too short: by rule", () => {
    const still = { action: "idle", variant: 0, args: [], actionSince: 0, actionUntil: 0 };
    const drum = { action: BUSINESS, variant: 0, args: [], actionSince: 100, actionUntil: 172 };
    const men = (donnie: object, tick: number) => ({ tick, men: { Sal: still, Vince: still, Donnie: donnie } }) as unknown as World;
    const marks = actionMarks(men(drum, 100), "Donnie").map((m) => m.tick);
    expect(marks).toEqual([109, 118, 127, 137, 146, 155]);
    const table: MarkSound[] = [{ action: BUSINESS, mark: "knock", id: STAND_IN, forces: [0.9, 0.7] }];
    expect(soundsOfMarks(men(drum, 127), table)).toEqual([{ id: STAND_IN, source: "seat:Donnie", force: TUNING.plainForce }]);
    expect(soundsOfMarks(men(drum, 118), table)).toEqual([{ id: STAND_IN, source: "seat:Donnie", force: 0.7 }]);
    expect(soundsOfMarks(men(drum, 128), table)).toEqual([]);
    expect(soundsOfMarks(men(still, 127), table)).toEqual([]);
    expect(soundsOfMarks(men(drum, 127), [{ action: "play with his chain", mark: "knock", id: STAND_IN }])).toEqual([]);
    expect(soundsOfMarks(men(drum, 127), [{ action: BUSINESS, mark: "grab", id: STAND_IN }])).toEqual([]);
    expect(soundsOfMarks(men(drum, 127), [])).toEqual([]);
  });
});
