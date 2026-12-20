// A MAN'S GLASS IS HEARD SET DOWN WHERE THE GLASS THAT IS DRAWN COMES BACK TO THE FELT, WHOLE SIP OR CUT (the lead's
// B9125, B9142, B9191 and B9192, Dec 16, 2026: "use the visible hand not the puppet mark"; "Do not play sounds for an
// action that never reached contact").
//
// WHAT IS ASKED:
//   1. The rows read are the bodies' own (src/scenes/<man>/built/glass.json, read here from disk): the glass is in
//      his hand on the steps between `grab` and `back` of the sip that is drawn of him.
//   2. Whole nights through every system (startNight, night.first, autoplay; seed 2 for 32,000 ticks, seed 1987 for
//      6,000). What is drawn of each man is read here tick by tick with his own reader (Vince's and Donnie's
//      `ownDrawnAt`, Sal's `headPlanAt`), not through the table's port and not through the sound: every time his
//      glass comes back to the felt, exactly one glass.down_felt at his seat on that tick, and no other such row at a
//      man's seat. A whole sip: on the step `back` of its performance, counted from the tick it began. A sip cut with
//      the glass in the hand: one row where he has walked it home. A sip cut before its
//      `grab`: none. A cut after the return cannot defer or repeat the sound.
//   3. Cuts during the lift for every man and variant, even when the night no longer picks those interruptions.
//      Compare the sound with the first unheld tick as read from the body, not the original scheduled return.
//   4. The sound stepped alone on a man set by hand, his glass a copy of the night's own: a whole sip is one row on
//      its `back` step; a sip cut before `grab` none; a glass taken from his hand none; a world with no glass of his
//      hears the puppet's mark as it did; the marks' table without the row hears nothing.
//
// WHAT THIS DOES NOT SHOW: the page's picture of the glass (the steps are the body file's); how it sounds.
// Ticks are asserted; nothing is timed. MEASURED in Node; Headset: UNKNOWN.
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type ManState, type SoundEvent, type Thing, type World } from "../src/core/world";
import { ownDrawnAt as donnieAt } from "../src/scenes/donnie/built/played";
import { headPlanAt } from "../src/scenes/sal/built/headdrawn";
import { actionMarks } from "../src/scenes/sal/puppet/api";
import { GLASS_ID } from "../src/scenes/table/glasshold";
import { ownDrawnAt as vinceAt } from "../src/scenes/vince/built/played";
import { createSoundSystem, glassDrawnFor, MARK_SOUNDS, STEP_TICKS } from "../src/sound/system";

const clock = clockNumbers();
const K = Math.max(1, Math.round(clock.tickHz / clock.puppetStepHz));
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
const root = resolve(__dirname, "..");
type Row = { grab: number; back: number; steps: number };
/** Each body's own rows, read from disk. */
const ROWS = Object.fromEntries(MEN.map((man) => [man, (JSON.parse(readFileSync(join(root, `src/scenes/${man.toLowerCase()}/built/glass.json`), "utf8")) as { performances: Record<string, Row> }).performances])) as Record<Man, Record<string, Row>>;
/** What is drawn of a man on a tick, by his own reader: the performance played and its step (Sal's may be a fraction on a cut sip's way home). */
const drawnOf = (man: Man, s: Readonly<ManState>, tick: number): { name: string; step: number; plays: boolean } => {
  if (man === "Sal") {
    const now = headPlanAt(s, tick, config).now;
    return { name: now.name, step: now.step, plays: now.as === "PLAYS" };
  }
  const d = (man === "Vince" ? vinceAt : donnieAt)(s, tick, K);
  return { name: d.name, step: d.step, plays: d.as === "PLAYS" };
};
/** The sip whose glass is in his hand on this tick, or null: counted from the body's rows, not through the table or the sound. */
const inHand = (man: Man, s: Readonly<ManState>, tick: number): string | null => {
  const d = drawnOf(man, s, tick);
  const row = d.plays && Object.hasOwn(ROWS[man], d.name) ? ROWS[man][d.name]! : null;
  return row && d.step > row.grab && d.step < row.back ? d.name : null;
};
const downs = (w: World) => (w.sound.events as SoundEvent[]).filter((e) => e.action === "play" && e.id === "glass.down_felt" && /^seat:(Sal|Vince|Donnie)$/.test(String(e.source)));

interface Sip { man: Man; since: number; until: number; cutAt: number | null; name: string; up: number | null; down: number | null }
/** One night: every sip of the three men, when its glass was up and down as drawn, and the rows heard. */
const nightOf = (seed: number, ticks: number) => {
  const n = startNight({ preset: "night.first", seed, mode: "live", autoplay: true });
  const w = n.engine.world as World;
  const sips: Sip[] = [];
  const up: Record<Man, Sip | null> = { Sal: null, Vince: null, Donnie: null };
  for (let i = 0; i < ticks; i++) {
    const tick = w.tick;
    n.engine.step(1);
    for (const man of MEN) {
      const s = w.men[man];
      const last = sips.filter((x) => x.man === man).at(-1);
      if (s.action === "sip" && last?.since !== s.actionSince) sips.push({ man, since: s.actionSince, until: s.actionUntil, cutAt: null, name: "", up: null, down: null });
      else if (last && last.cutAt === null && s.action !== "sip" && tick < last.until - 1) last.cutAt = tick;
      // A start the men name for the next tick is not yet what is drawn on this one.
      if (s.actionSince > tick) continue;
      const name = inHand(man, s, tick);
      if (name) {
        if (!up[man]) {
          const sip = sips.filter((x) => x.man === man).at(-1)!;
          Object.assign(sip, { name, up: tick });
          up[man] = sip;
        }
      } else if (up[man]) {
        up[man]!.down = tick;
        up[man] = null;
      }
    }
  }
  return { w, sips, heard: downs(w) };
};
const short = (name: string) => name.replace(/^.*action\./, "");

describe("a man's glass set down sounds once, on the tick the glass drawn of him is back on the felt", () => {
  it("the rows are the three bodies' own: nine sips, each with its grab under its back; every man's glass is asked for by its id", () => {
    expect(MEN.map((man) => Object.keys(ROWS[man]).sort())).toEqual(MEN.map((man) => [1, 2, 3].map((v) => `${man.toLowerCase()}.action.sip.${v}`)));
    expect(MEN.map((man) => Object.values(ROWS[man]).map((r) => [r.grab, r.back, r.steps]))).toEqual([
      [[12, 45, 63], [14, 58, 75], [13, 44, 58]],
      [[12, 39, 51], [12, 39, 54], [12, 39, 51]],
      [[6, 29, 36], [5, 28, 34], [6, 31, 38]],
    ]);
    expect(GLASS_ID).toEqual({ Sal: "glass.Sal", Vince: "glass.Vince", Donnie: "glass.Donnie" });
    expect(MARK_SOUNDS.filter((row) => row.id === "glass.down_felt")).toEqual([{ action: "sip", mark: "release", id: "glass.down_felt" }]);
    expect(STEP_TICKS).toBe(K);
  });

  it("seed 2, 32,000 ticks: every glass back on the felt is one row on that tick; whole sips on their `back` step; Sal's interrupted returns; no sound before a grab", () => {
    const { w, sips, heard } = nightOf(2, 32000);
    // B14368: hand 3's draw wait (17354–18907) now gets B6.01 at 18074 and B6.06 at 18854.
    // Withholding just those two reminders reproduced ca5717a48's 12 sips and 11 returns.
    // The pot moves at 20594 instead of 20670; the first six sips agree, then Sal starts 76 ticks earlier.
    const timeline = sips.map(({ man, since, until, name, up, down, cutAt }) => [man, since, until, name, up, down, cutAt]);
    expect(timeline).toStrictEqual([
      ["Sal", 5268, 5568, "sal.action.sip.2", 5328, 5380, 5355],
      ["Donnie", 6760, 6912, "donnie.action.sip.3", 6788, 6884, null],
      ["Donnie", 10168, 10312, "donnie.action.sip.1", 10196, 10284, null],
      ["Sal", 10628, 10880, "sal.action.sip.1", 10680, 10808, 10751],
      ["Donnie", 11564, 11700, "donnie.action.sip.2", 11588, 11676, null],
      ["Vince", 17712, 17916, "vince.action.sip.3", 17764, 17868, null],
      ["Sal", 20844, 21144, "", null, null, 20855],
      ["Donnie", 21424, 21568, "donnie.action.sip.1", 21452, 21540, null],
      ["Donnie", 22688, 22824, "donnie.action.sip.2", 22712, 22800, null],
      ["Sal", 24440, 24672, "", null, null, 24447],
      ["Vince", 24732, 24936, "vince.action.sip.1", 24784, 24888, 24931],
      ["Donnie", 26464, 26608, "donnie.action.sip.1", 26492, 26580, null],
      ["Sal", 27764, 28016, "sal.action.sip.1", 27816, 27820, 27819],
      ["Donnie", 30544, 30680, "donnie.action.sip.2", 30568, 30656, null],
      ["Vince", 31392, 31608, "vince.action.sip.2", 31444, 31548, null],
    ]);
    // Check all plays first: filtering by the three seats must not hide a misrouted row.
    const plays = (w.sound.events as SoundEvent[]).filter((e) => e.action === "play" && e.id === "glass.down_felt");
    expect(plays).toStrictEqual(heard);
    const returns = heard.map((e) => [e.source, e.tick]);
    const expected = [
      ["seat:Sal", 5380], ["seat:Donnie", 6884], ["seat:Donnie", 10284], ["seat:Sal", 10808],
      ["seat:Donnie", 11676], ["seat:Vince", 17868], ["seat:Donnie", 21540], ["seat:Donnie", 22800],
      ["seat:Vince", 24888], ["seat:Donnie", 26580], ["seat:Sal", 27820], ["seat:Donnie", 30656], ["seat:Vince", 31548],
    ];
    expect(returns).toStrictEqual(expected);
    expect(returns).toStrictEqual(sips.filter((x) => x.down !== null).map((x) => [`seat:${x.man}`, x.down]));
    // Same number of rows: delay Vince's return, give it to Sal, or replace Donnie's next
    // return with a second copy of Vince's at the interruption. None is the measured sequence.
    for (const [tick, owner, replacement] of [[24888, "seat:Vince", 24931], [24888, "seat:Sal", 24888], [26580, "seat:Vince", 24931]] as const) {
      const changed = returns.map((row) => row[1] === tick ? [owner, replacement] : row);
      expect(changed).toHaveLength(13);
      expect(changed).not.toStrictEqual(expected);
    }
    const done = sips.filter((x) => x.up === null || x.down !== null);
    for (const man of MEN) expect(heard.filter((e) => e.source === `seat:${man}`).map((e) => e.tick), man).toEqual(done.filter((x) => x.man === man && x.down !== null).map((x) => x.down));
    const whole = done.filter((x) => x.cutAt === null && x.down !== null);
    const cutInHand = done.filter((x) => x.cutAt !== null && x.down !== null && x.cutAt < x.down);
    const cutBefore = done.filter((x) => x.cutAt !== null && x.up === null && x.down === null);
    const cutAfter = done.filter((x) => x.cutAt !== null && x.down !== null && x.down < x.cutAt);
    // A whole sip: the glass is back on the step `back` of its performance, counted from the tick the action began.
    for (const x of whole) expect(x.down! - x.since, `${x.man} ${x.name} of tick ${x.since}`).toBe(ROWS[x.man][x.name]!.back * K);
    expect(whole.map((x) => [x.man, x.since])).toEqual([
      ["Donnie", 6760], ["Donnie", 10168], ["Donnie", 11564], ["Vince", 17712],
      ["Donnie", 21424], ["Donnie", 22688], ["Donnie", 26464], ["Donnie", 30544], ["Vince", 31392],
    ]);
    // Only a cut BEFORE the glass comes down can change its return tick.
    for (const x of cutInHand) expect(x.down! > x.cutAt! && x.up! <= x.cutAt!, `${x.man} of tick ${x.since}`).toBe(true);
    expect(cutInHand.map((x) => [x.man, x.since, x.cutAt, x.down])).toEqual([
      ["Sal", 5268, 5355, 5380], ["Sal", 10628, 10751, 10808],
      ["Sal", 27764, 27819, 27820],
    ]);
    // Cut before the grab: the glass never left the felt, and no row of his is heard until his next sip.
    expect(cutBefore.map((x) => [x.man, x.since, x.cutAt])).toEqual([["Sal", 20844, 20855], ["Sal", 24440, 24447]]);
    expect(whole.length + cutInHand.length + cutBefore.length + cutAfter.length).toBe(sips.length);
    expect(new Set([...whole, ...cutInHand, ...cutBefore, ...cutAfter]).size).toBe(15);
    for (const x of cutBefore) {
      const next = sips.find((y) => y.man === x.man && y.since > x.since)?.since ?? Infinity;
      expect(heard.filter((e) => e.source === `seat:${x.man}` && e.tick >= x.since && e.tick < next), `${x.man} of tick ${x.since}`).toEqual([]);
    }
    // A cut strictly after the drawn return cannot cause a second set-down or move the first.
    expect(cutAfter.map((x) => [x.man, x.since, x.down, x.cutAt])).toStrictEqual([["Vince", 24732, 24888, 24931]]);
    for (const x of cutAfter) {
      const row = ROWS[x.man][x.name]!;
      expect(x.up).toBe(x.since + (row.grab + 1) * K);
      expect(x.down).toBe(x.since + row.back * K);
      expect(x.up! < x.down! && x.down! < x.cutAt! && x.cutAt! < x.until).toBe(true);
      const next = sips.find((y) => y.man === x.man && y.since > x.since)?.since ?? Infinity;
      expect(heard.filter((e) => e.source === `seat:${x.man}` && e.tick >= x.since && e.tick < next).map((e) => e.tick)).toStrictEqual([x.down]);
    }
    console.log("MEASURED seed 2 [seat name, since, until, performance, up, down, cut] and [source, tick]", JSON.stringify({ timeline, returns }));
    console.log(`MEASURED seed 2, 32,000 ticks: ${sips.length} sips; ${heard.length} glass.down_felt rows, each on the tick the drawn glass is back. Whole: ${whole.map((x) => `${x.man} ${short(x.name)} +${x.down! - x.since}`).join(", ")}. Cut in the hand: ${cutInHand.map((x) => `${x.man} ${short(x.name)} of ${x.since}, cut ${x.cutAt}, down ${x.down}`).join("; ")}. Cut before the grab, silent: ${cutBefore.map((x) => `${x.man} ${x.since} cut ${x.cutAt}`).join(", ")}`);
  }, 120_000);

  it("seed 1987, 6,000 ticks: Sal's two sips cut with the glass in his hand are each heard once, where it is home", () => {
    const { sips, heard } = nightOf(1987, 6000);
    const done = sips.filter((x) => x.up === null || x.down !== null);
    for (const man of MEN) expect(heard.filter((e) => e.source === `seat:${man}`).map((e) => e.tick), man).toEqual(done.filter((x) => x.man === man && x.down !== null).map((x) => x.down));
    const sal = done.filter((x) => x.man === "Sal" && x.cutAt !== null);
    expect(sal.map((x) => [x.since, x.cutAt, x.down])).toEqual([[3476, 3643, 3708], [5344, 5443, 5484]]);
    for (const x of sal) expect(x.down !== null && x.down > x.cutAt!, `Sal of tick ${x.since}`).toBe(true);
    console.log(`MEASURED seed 1987, 6,000 ticks: ${heard.length} glass.down_felt rows; Sal's cut sips: ${sal.map((x) => `${short(x.name)} of ${x.since}, cut ${x.cutAt}, down ${x.down}`).join("; ")}`);
  }, 60_000);

  it("the sound alone: a whole sip is one row on its `back` step; cut before the grab none; the glass taken from his hand none; no glass of his, the mark as before; no row in the table, nothing", () => {
    const start = startNight({ preset: "night.first", seed: 2, mode: "live", autoplay: true }).engine.world as World;
    const glassOf = (man: Man): Thing => JSON.parse(JSON.stringify(start.things.list.find((t) => t.id === GLASS_ID[man]))) as Thing;
    for (const man of MEN) expect([glassOf(man).kind, glassOf(man).where, glassOf(man).heldBy, glassOf(man).data.on], man).toEqual(["glass", "table", null, "felt"]);
    const T = 40;
    const run = (how: "whole" | "cut" | "interrupted" | "taken" | "no glass" | "no row", man: Man, variant: number) => {
      const world: World = emptyWorld(config, config.seed);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock };
      const sound = createSoundSystem(how === "no row" ? { markSounds: MARK_SOUNDS.filter((row) => row.id !== "glass.down_felt") } : {});
      sound.init?.(world, ctx);
      if (how !== "no glass") world.things.list.push(glassOf(man));
      const name = `${man.toLowerCase()}.action.sip.${variant + 1}`;
      const row = ROWS[man][name]!;
      let mark: number | null = null;
      const interrupt = T + (row.grab + 6) * K;
      let returned: number | null = null;
      for (let tick = 0; tick < T + row.steps * K + 40; tick++) {
        world.tick = tick;
        const s = world.men[man];
        if (tick === T) Object.assign(s, { action: "sip", variant, args: [], actionSince: tick, actionUntil: tick + row.steps * K });
        if (tick === T) mark = actionMarks(world, man).find((m) => m.mark === "release")?.tick ?? null;
        if (how === "interrupted" && tick === interrupt) {
          expect(inHand(man, s, tick - 1), name).toBe(name);
          const before = { action: "sip", variant, since: T, line: null, lineSince: 0, span: row.steps * K };
          Object.assign(s, {
            action: "call", variant: 0, actionSince: tick, actionUntil: tick + 52,
            cut: true, cutOf: before, before, befores: [before], beforesLong: [before],
          });
          if (man === "Sal") s.homing = { ...before, cutAt: tick };
        }
        if (how === "interrupted" && tick >= interrupt && returned === null && !inHand(man, s, tick)) returned = tick;
        if (s.action === "sip" && (tick === s.actionUntil || (how === "cut" && tick === T + (row.grab - 1) * K))) Object.assign(s, { action: "idle", variant: 0, actionSince: tick, actionUntil: tick });
        if (how === "taken" && tick === T + (row.grab + 3) * K) Object.assign(world.things.list[0]!, { where: "hand", heldBy: "left" });
        if (tick === T + 1) expect(glassDrawnFor(world, ctx, man), `${man} ${how}`).toBe(how !== "no glass");
        if (tick === T + (row.grab + 2) * K && how !== "cut") expect(inHand(man, s, tick), `${man} v${variant} ${how}`).toBe(name);
        sound.step(world, stillInputs(tick, config), tick, ctx);
      }
      if (how === "interrupted") {
        expect(returned, name).not.toBeNull();
        expect(returned!, name).toBeGreaterThan(interrupt);
        expect(returned!, name).toBeLessThan(T + row.back * K);
        expect(downs(world).map((e) => [e.tick, e.source]), name).toEqual([[returned, `seat:${man}`]]);
      }
      return { row, mark, heard: downs(world).map((e) => `${e.tick - T} ${e.source}`) };
    };
    const said: string[] = [];
    for (const man of MEN) {
      for (const variant of [0, 1, 2]) {
        const whole = run("whole", man, variant);
        expect(whole.heard, `${man} v${variant} whole`).toEqual([`${whole.row.back * K} seat:${man}`]);
        expect(run("cut", man, variant).heard, `${man} v${variant} cut before the grab`).toEqual([]);
        run("interrupted", man, variant);
        expect(run("taken", man, variant).heard, `${man} v${variant} glass taken`).toEqual([]);
        const bare = run("no glass", man, variant);
        expect(bare.mark).not.toBeNull();
        expect(bare.heard, `${man} v${variant} no glass of his`).toEqual([`${bare.mark! - T} seat:${man}`]);
        expect(run("no row", man, variant).heard, `${man} v${variant} no row`).toEqual([]);
        said.push(`${man} sip.${variant + 1} +${whole.row.back * K} (the mark was +${bare.mark! - T})`);
      }
    }
    console.log(`MEASURED the sound alone, ticks of the sip: ${said.join(", ")}; cut before the grab 0 rows; glass taken from the hand 0 rows`);
  }, 60_000);
});
