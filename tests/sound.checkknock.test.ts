// A MAN'S CHECK IS HEARD WHERE THE HAND THAT IS DRAWN LANDS (the lead's B9125, B9142 and B9146, Dec 16, 2026: "use the
// visible hand not the puppet mark"; "Do not play sounds for an action that never reached contact").
//
// WHAT IS ASKED:
//   1. The landing step of each check of Vince and Donnie, counted here from the men's table guard itself
//      (src/scenes/men/tableguard.near.ts: the first step within its 12 mm of the top after a step further off), is
//      the one `landingStepOf` of src/sound/system.ts gives; Sal's, who has no row there, is the first step his
//      body's record holds the pose `rap_down` on (src/scenes/sal/built/record.seated.film.json), read here from disk.
//   2. One whole night through every system (startNight, night.first, seed 2, 24,000 ticks, autoplay). Every `knock`
//      of a man's: exactly one table.knock at his seat, on the first tick the performance drawn of him (his own
//      `performanceAt`) is his check on or past its landing step, and none before it. Before stepKnock the row was
//      written on the game's `move`, ahead of the hand, every check. The night's table.knock rows are what they
//      were but for the ante's rap (17; B9192), none doubled. (Sal's knock is cut after step 9 of 29: one rap is
//      drawn, and one row is written.)
//   3. The sound stepped alone on a man set by hand: a `knock` that runs to its landing step is one row on that tick;
//      one cut before it, and a check no `knock` takes up, is NO row.
//
// WHAT THIS DOES NOT SHOW: the page's picture of the knuckles (the step is the guard's, of the body's file); how it
// sounds; whether the piece's two raps fit a check drawn with one. Ticks are asserted; nothing is timed.
// MEASURED in Node; Headset: UNKNOWN.
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type SoundEvent, type World } from "../src/core/world";
import { FILE_NAMES as DONNIE_NAMES, performanceAt as donnieAt } from "../src/scenes/donnie/built/played";
import { TABLE_NEAR_ROWS } from "../src/scenes/men/tableguard.near";
import { performanceAt as salAt } from "../src/scenes/sal/built/played";
import salSeconds from "../src/scenes/sal/built/seconds.json";
import { FILE_NAMES as VINCE_NAMES, performanceAt as vinceAt } from "../src/scenes/vince/built/played";
import { CHECK_DRAWN, createSoundSystem, landingStepOf, SAL_RAP_DOWN, STEP_TICKS } from "../src/sound/system";

const clock = clockNumbers();
const K = Math.max(1, Math.round(clock.tickHz / clock.puppetStepHz));
const DRAWN = { Sal: { at: salAt, names: new Set(Object.keys(salSeconds.steps)) }, Vince: { at: vinceAt, names: VINCE_NAMES }, Donnie: { at: donnieAt, names: DONNIE_NAMES } } as const;
type Man = keyof typeof DRAWN;
const MEN = ["Sal", "Vince", "Donnie"] as const;
const isCheck = (name: string) => /^(sal|vince|donnie)\.action\.check\.\d+$/.test(name);
/** Sal's record of his body's file, read from disk: each performance's held steps and the names of the poses held. */
const salRecord = (JSON.parse(readFileSync(join(resolve(__dirname, ".."), "src/scenes/sal/built/record.seated.film.json"), "utf8")) as { actions: { performances: { name: string; steps: number; held: number[]; heldNames: string[] }[] } }).actions.performances;
/** Counted from the guard's rows and from Sal's record, not through the sound. */
const landsOn = (name: string): number | null => {
  const sal = salRecord.find((p) => p.name === name);
  if (sal) return sal.heldNames.includes("rap_down") ? sal.held[sal.heldNames.indexOf("rap_down")]! : null;
  const rows = (TABLE_NEAR_ROWS as Record<string, Record<string, (number[] | null)[]>>)[name];
  if (!rows) return null;
  const firsts = Object.values(rows).map((steps) => steps.findIndex((near, i) => i > 0 && near !== null && steps[i - 1] === null)).filter((i) => i > 0);
  return firsts.length ? Math.min(...firsts) : null;
};
const knocksOf = (w: World) => (w.sound.events as SoundEvent[]).filter((e) => e.action === "play" && e.id === "table.knock");

describe("a man's check sounds once, on the step the hand drawn of him comes down", () => {
  it("the landing steps are the table guard's: Donnie 6, 6, 7; Vince 4, 5; Sal's is his record's rap_down, 7", () => {
    const checks = Object.keys(TABLE_NEAR_ROWS).filter(isCheck).sort();
    expect(checks).toEqual(["donnie.action.check.1", "donnie.action.check.2", "donnie.action.check.3", "vince.action.check.1", "vince.action.check.2"]);
    expect(checks.map(landsOn)).toEqual([6, 6, 7, 4, 5]);
    expect(checks.map(landingStepOf)).toEqual(checks.map(landsOn));
    const salChecks = salRecord.filter((p) => isCheck(p.name));
    expect(salChecks.map((p) => [p.name, p.steps, p.held, p.heldNames])).toEqual([["sal.action.check.1", 29, [0, 4, 7, 10, 13, 21], ["home", "rap_up", "rap_down", "rap_up", "rap_down", "home"]]]);
    expect(SAL_RAP_DOWN).toEqual(Object.fromEntries(salChecks.map((p) => [p.name, landsOn(p.name)])));
    expect(landingStepOf("sal.action.check.1")).toBe(7);
    expect([landingStepOf("no.such.clip"), landingStepOf("toString"), landingStepOf("sal.action.fold.1")]).toEqual([null, null, null]);
    expect(Object.keys(CHECK_DRAWN).sort()).toEqual(["Donnie", "Sal", "Vince"]);
    expect(STEP_TICKS).toBe(K);
  });

  it("seed 2, 24,000 ticks: every check of the three men on the drawn hand's tick, none on the move", () => {
    const n = startNight({ preset: "night.first", seed: 2, mode: "live", autoplay: true });
    const w = n.engine.world as World;
    const checks: { man: Man; since: number; until: number; name: string; down: number | null; over: boolean }[] = [];
    const said: { seat: string; tick: number }[] = [];
    for (let i = 0; i < 24000; i++) {
      const tick = w.tick;
      n.engine.step(1);
      for (const e of w.game.happenings as { kind: string; move?: string; seat?: string }[]) if (e.kind === "move" && e.move === "check" && e.seat !== "You") said.push({ seat: e.seat!, tick });
      for (const man of MEN) {
        const s = w.men[man];
        if (s.action === "knock" && s.actionSince === tick) checks.push({ man, since: tick, until: s.actionUntil, name: "", down: null, over: false });
        const c = checks.filter((x) => x.man === man).at(-1);
        if (!c || c.over) continue;
        if (s.action !== "knock" || s.actionSince !== c.since) {
          c.over = true;
          continue;
        }
        const now = DRAWN[man].at(s, tick, K, DRAWN[man].names);
        if (!isCheck(now.name)) continue;
        c.name = now.name;
        if (c.down === null && now.step >= landsOn(now.name)!) c.down = tick;
      }
    }
    const knocks = knocksOf(w);
    expect(checks.length).toBeGreaterThan(5);
    for (const c of checks) {
      if (!c.over) continue;
      const his = knocks.filter((e) => e.source === `seat:${c.man}` && e.tick >= c.since - 2 * K && e.tick <= c.until).map((e) => e.tick);
      expect(his, `${c.man}'s check, action ${c.since}..${c.until}, ${c.name}`).toEqual(c.down === null ? [] : [c.down]);
      // The hand came down on its own step of the performance, counted from the tick the action began.
      if (c.down !== null) expect(c.down - c.since, `${c.man} ${c.name}`).toBe(landsOn(c.name)! * K);
    }
    expect(checks.filter((c) => c.over && c.down !== null).length).toBe(checks.filter((c) => c.over).length);
    expect(MEN.map((man) => checks.filter((c) => c.man === man).length).every((count) => count > 0)).toBe(true);
    // Every check the game said was taken up by a knock of his within a puppet step, and nothing sounds on the move.
    expect(said.length).toBe(checks.length);
    for (const m of said) {
      expect(checks.some((c) => c.man === m.seat && c.since >= m.tick - K && c.since <= m.tick + K), `${m.seat}'s check said in ${m.tick}`).toBe(true);
      expect(knocks.filter((e) => e.source === `seat:${m.seat}` && e.tick === m.tick).length, `${m.seat}'s check said in ${m.tick}`).toBe(0);
    }
    const seen = new Set<string>();
    for (const e of knocks) {
      const key = `${e.tick} ${e.source}`;
      expect(seen.has(key), `table.knock twice at ${key}`).toBe(false);
      seen.add(key);
    }
    // 17, not the 18 of 2eafc89b0: the one call of the ante's second way in these ticks (tick 8,428) had two rows, on
    // the puppet's mark and on the mark again, and has one, where the knuckles are drawn down (B9192; tests/sound.anterap).
    expect(knocks.length).toBe(17);
    console.log(`MEASURED seed 2: ${checks.length} checks of the three men, each one table.knock on the drawn hand's step: ${checks.map((c) => `${c.man} ${c.name.replace(/^.*action\./, "")} +${c.down === null ? "never" : c.down - c.since} (action from ${c.since} to ${c.until})`).join(", ")}; table.knock rows of the night: ${knocks.length}`);
  });

  it("the sound alone: a knock that runs to its landing step is one row on that tick; cut before it, or never taken up, none", () => {
    const run = (how: "whole" | "cut" | "never", man: Man, variant: number) => {
      const world: World = emptyWorld(config, config.seed);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock };
      const sound = createSoundSystem({ gameSounds: true });
      sound.init?.(world, ctx);
      const SAID = 40;
      let name = "";
      let lands: number | null = null;
      for (let tick = 0; tick < SAID + 160; tick++) {
        world.tick = tick;
        const s = world.men[man];
        // His knock begins the tick after the game says the check, as the men's engine takes it up.
        if (how !== "never" && tick === SAID + 1) Object.assign(s, { action: "knock", variant, actionSince: tick, actionUntil: tick + 20 * K });
        if (s.action === "knock" && !name) {
          name = DRAWN[man].at(s, tick, K, DRAWN[man].names).name;
          lands = landsOn(name);
        }
        // A cut one step before the hand is down; a whole one ends on its clock.
        if (s.action === "knock" && (tick === s.actionUntil || (how === "cut" && lands !== null && tick === s.actionSince + (lands - 1) * K))) Object.assign(s, { action: "idle", actionSince: tick, actionUntil: tick });
        world.game.happenings = (tick === SAID ? [{ kind: "move", seat: man, move: "check" }] : []) as never;
        sound.step(world, stillInputs(tick, config), tick, ctx);
        world.game.happenings = [];
      }
      return { name, lands, heard: knocksOf(world).map((e) => `${e.tick - (SAID + 1)} ${e.source}`) };
    };
    const said: string[] = [];
    for (const [man, variant] of [["Sal", 0], ["Sal", 1], ["Sal", 2], ["Vince", 1], ["Vince", 2], ["Donnie", 0], ["Donnie", 1], ["Donnie", 2]] as const) {
      const whole = run("whole", man, variant);
      expect(isCheck(whole.name), `${man} v${variant}: ${whole.name}`).toBe(true);
      expect(whole.lands).not.toBeNull();
      expect(whole.heard, `${man} v${variant} whole`).toEqual([`${whole.lands! * K} seat:${man}`]);
      expect(run("cut", man, variant).heard, `${man} v${variant} cut`).toEqual([]);
      expect(run("never", man, variant).heard, `${man} v${variant} never`).toEqual([]);
      said.push(`${man} v${variant} ${whole.name.replace(/^.*action\./, "")} +${whole.lands! * K}`);
    }
    console.log(`MEASURED the sound alone: whole, one row at ${said.join(", ")} ticks of the action; cut one step before, 0 rows; no knock taken up, 0 rows`);
  });
});
