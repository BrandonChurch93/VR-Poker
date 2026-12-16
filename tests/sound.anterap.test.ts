// THE DEALER'S KNUCKLES CALLING THE ANTE ARE HEARD WHERE THEY ARE DRAWN DOWN (the lead's B9192, Dec 16, 2026, after
// B9142: "use the visible hand not the puppet mark"; "Do not play sounds for an action that never reached contact").
//
// WHAT IS ASKED:
//   1. The step is his body's own record's (src/scenes/sal/built/record.seated.film.json, read here from disk): of the
//      three performances that call the ante only the second holds the pose `rap_down`, first on step 7.
//   2. A whole night through every system (startNight, night.first, seed 2, 24,000 ticks, autoplay): each second way
//      of "call the ante" is exactly one table.knock at Sal's seat, on the first tick the performance drawn of him
//      (his own `performanceAt`) is that one on or past step 7, and none on the puppet's `knock` mark; the other two
//      ways are silent. MEASURED before this: two rows a call, 13 and 88 ticks into the action (the one mark, due on
//      the action's first length and again on the length the men stretch it to), on steps 3 and 22: no rap drawn there.
//   3. The sound stepped alone on Sal set by hand: the performance drawn to step 7 is one row on that tick; another
//      action begun before it, none; the marks' table without the row, none.
//
// WHAT THIS DOES NOT SHOW: the page's picture of the knuckles (the step is the record's); how it sounds.
// Ticks are asserted; nothing is timed. MEASURED in Node; Headset: UNKNOWN.
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type SoundEvent, type World } from "../src/core/world";
import { performanceAt } from "../src/scenes/sal/built/played";
import salSeconds from "../src/scenes/sal/built/seconds.json";
import { actionMarks } from "../src/scenes/sal/puppet/api";
import { createSoundSystem, MARK_SOUNDS, SAL_ANTE_RAP } from "../src/sound/system";

const clock = clockNumbers();
const K = Math.max(1, Math.round(clock.tickHz / clock.puppetStepHz));
const NAMES = new Set(Object.keys(salSeconds.steps));
const record = (JSON.parse(readFileSync(join(resolve(__dirname, ".."), "src/scenes/sal/built/record.seated.film.json"), "utf8")) as { actions: { performances: { name: string; steps: number; held: number[]; heldNames: string[] }[] } }).actions.performances;
const knocks = (w: World) => (w.sound.events as SoundEvent[]).filter((e) => e.action === "play" && e.id === "table.knock" && e.source === "seat:Sal");

describe("Sal's rap calling the ante sounds once, on the step his knuckles are drawn down", () => {
  it("the step is his record's: of the ante's three performances the second alone raps, first down on step 7", () => {
    const antes = record.filter((p) => /^sal\.action\.call-the-ante\.\d+$/.test(p.name));
    expect(antes.map((p) => [p.name, p.heldNames.includes("rap_down") ? p.held[p.heldNames.indexOf("rap_down")] : null])).toEqual([["sal.action.call-the-ante.1", null], ["sal.action.call-the-ante.2", 7], ["sal.action.call-the-ante.3", null]]);
    expect(antes[1]!.heldNames).toEqual(["home", "rap_up", "rap_down", "rap_up", "rap_down", "toward_player_palm", "home"]);
    expect(SAL_ANTE_RAP).toEqual({ action: "call the ante", variant: 1, clip: "sal.action.call-the-ante.2", step: 7, id: "table.knock" });
    expect(MARK_SOUNDS.filter((row) => row.action === "call the ante")).toEqual([{ action: "call the ante", mark: "knock", variant: 1, id: "table.knock" }]);
  });

  it("seed 2, 24,000 ticks: each second way of the ante is one table.knock on the tick step 7 is drawn, none on the mark; the other ways are silent", () => {
    const n = startNight({ preset: "night.first", seed: 2, mode: "live", autoplay: true });
    const w = n.engine.world as World;
    const antes: { since: number; way: number; mark: number | null; name: string; down: number | null }[] = [];
    for (let i = 0; i < 24000; i++) {
      const tick = w.tick;
      n.engine.step(1);
      const s = w.men.Sal;
      if (s.action === "call the ante" && s.actionSince <= tick && antes.at(-1)?.since !== s.actionSince) antes.push({ since: s.actionSince, way: s.variant, mark: actionMarks(w, "Sal").find((m) => m.mark === "knock")?.tick ?? null, name: "", down: null });
      const a = antes.at(-1);
      if (!a || tick > a.since + 40 * K || s.actionSince > tick) continue;
      const now = performanceAt(s, tick, K, NAMES);
      if (!/call-the-ante/.test(now.name)) continue;
      a.name = now.name;
      if (a.down === null && now.name === "sal.action.call-the-ante.2" && now.step >= 7) a.down = tick;
    }
    const heard = knocks(w);
    expect(antes.map((a) => a.way)).toEqual([0, 1, 2, 0]);
    for (const a of antes) {
      const his = heard.filter((e) => e.tick >= a.since && e.tick <= a.since + 40 * K).map((e) => e.tick - a.since);
      expect(a.name, `the ante of tick ${a.since}`).toBe(`sal.action.call-the-ante.${a.way + 1}`);
      expect(his, `the ante of tick ${a.since}, way ${a.way}`).toEqual(a.way === 1 ? [7 * K] : []);
      expect(a.down === null ? null : a.down - a.since, `the ante of tick ${a.since}`).toBe(a.way === 1 ? 7 * K : null);
      // The puppet's mark stands where it stood, ahead of the hand (and falls due again at +88 once the action is
      // stretched to the performance's length); nothing sounds on either: `his` above is the whole 160 ticks.
      expect(a.mark! - a.since).toBe(13);
    }
    console.log(`MEASURED seed 2, 24,000 ticks: ${antes.length} antes called, ways ${antes.map((a) => a.way).join(" ")}; the second way of tick ${antes[1]!.since}: table.knock at +${antes[1]!.down! - antes[1]!.since} ticks (step 7 drawn), the mark at +13 and at +88 silent`);
  }, 60_000);

  it("the sound alone: drawn to step 7, one row on that tick; another action begun before it, none; no row in the table, none", () => {
    const T = 40;
    const run = (how: "whole" | "cut" | "no row", variant: number) => {
      const world: World = emptyWorld(config, config.seed);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock };
      const sound = createSoundSystem(how === "no row" ? { markSounds: MARK_SOUNDS.filter((row) => row.action !== "call the ante") } : {});
      sound.init?.(world, ctx);
      let name = "";
      for (let tick = 0; tick < T + 200; tick++) {
        world.tick = tick;
        const s = world.men.Sal;
        // The hand it opens picks the way (the men's `byArgs`): the state carries it as the variant. The action lasts
        // the performance's own length, as the men stretch it in a night (MEASURED there: until +160 ticks, 40 steps).
        if (tick === T) Object.assign(s, { action: "call the ante", variant, args: [variant + 1], actionSince: tick, actionUntil: tick + record.find((p) => p.name === `sal.action.call-the-ante.${variant + 1}`)!.steps * K });
        if (how === "cut" && tick === T + 5 * K) Object.assign(s, { action: "lean back", variant: 0, args: [], actionSince: tick, actionUntil: tick + 30 * K });
        if (tick === T + 2 * K) name = performanceAt(s, tick, K, NAMES).name;
        sound.step(world, stillInputs(tick, config), tick, ctx);
      }
      return { name, heard: knocks(world).map((e) => e.tick - T) };
    };
    for (const variant of [0, 1, 2]) {
      const whole = run("whole", variant);
      expect(whole.name).toBe(`sal.action.call-the-ante.${variant + 1}`);
      expect(whole.heard, `way ${variant} whole`).toEqual(variant === 1 ? [7 * K] : []);
      expect(run("cut", variant).heard, `way ${variant} cut`).toEqual([]);
      expect(run("no row", variant).heard, `way ${variant} no row`).toEqual([]);
    }
    console.log(`MEASURED the sound alone: the second way whole, one row at +${7 * K} ticks; cut at +${5 * K}, 0 rows; ways 1 and 3, 0 rows`);
  });
});
