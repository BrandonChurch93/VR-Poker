// FIVE MORE OF THE MEN'S ACTIONS AND ONE OF THE GAME'S HAPPENINGS ARE HEARD, BY SOUNDS ALREADY SHIPPED (the lead's
// B8428 and B8433, Dec 16, 2026: "check whether any non-voice game sound already shipped can genuinely restore an
// uncovered trigger ... without spending or claiming a missing recording"; "finish the uncovered shop/men trigger
// checks").
//
// WHAT WAS: MEASURED in whole nights of seeds 2 and 5 (the made-up player), nothing sounded when a man took back the
// stacks nobody called, when the dealer broke the player's roll, when the dealer rapped the table to nudge the
// player, when he rapped his knuckles calling the ante, when Vince shot his cuffs, or when a man pushed his stacks
// against the keys.
//
// WHAT IS ASKED: by the rule alone, the five rows and the happening's row; and in two played nights (night.first,
// seeds 2 and 5, each to its end), tick by tick, each such mark of the men's own engine and each `keys_matched` of the
// game is one play of its sound on that tick at that man's seat, the nudge's second rap and the ante's other two ways
// start none (the ante's rap: on the step the knuckles are drawn down, not on the mark; B9192, tests/sound.anterap). Each of the six is reached in one of the two nights (seed 2 has no stacks taken back; seed 5 has).
//
// WHAT THIS DOES NOT SHOW: the page, a speaker, how it sounds. MEASURED in Node; a real headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { performanceAt } from "../src/scenes/sal/built/played";
import salSeconds from "../src/scenes/sal/built/seconds.json";
import { actionMarks, MEN } from "../src/scenes/sal/puppet/api";
import { MARK_SOUNDS, SAL_ANTE_RAP, soundOfHappening, STEP_TICKS } from "../src/sound/system";

const SAL_NAMES = new Set(Object.keys(salSeconds.steps));

const FIVE = [
  { action: "take stacks back", mark: "grab", id: "money.handle" },
  { action: "break a roll", mark: "grab", id: "money.handle" },
  { action: "nudge", mark: "knock", nth: 0, id: "table.knock" },
  { action: "call the ante", mark: "knock", variant: 1, id: "table.knock" },
  { action: "shoot his cuffs", at: 0.25, id: "cloth.leather", man: "Vince" },
];

describe("five more actions of the men and the keys matched", () => {
  it("by the rule: the five rows stand last in MARK_SOUNDS, each on a sound of the list; a man's stacks against the keys are money pushed at his seat", () => {
    expect(MARK_SOUNDS.slice(17, 22)).toEqual(FIVE); // the cigar drawn on again stands after them (tests/sound.telldraws.test.ts)
    for (const man of ["Sal", "Vince", "Donnie"]) {
      const s = soundOfHappening({ kind: "keys_matched", man, stacks: 2, dollars: 200 } as never);
      expect(s).toMatchObject({ id: "money.push", source: `seat:${man}` });
      expect(s!.force).toBeGreaterThan(0);
    }
  });

  it("in two played nights (seeds 2 and 5, to their ends) each such mark and each keys_matched is one play on its tick at its seat", { timeout: 300_000 }, () => {
    const got = { stacksBack: 0, roll: 0, nudge: 0, ante: 0, cuffs: 0, keys: 0 };
    for (const seed of [2, 5]) {
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true } as never);
      const world = night.engine.world as World;
      const want: { tick: number; id: string; source: string; why: string }[] = [];
      const none: { tick: number; id: string; source: string; why: string }[] = [];
      let anteHeard = -1;
      for (let n = 0; n < 130_000 && !world.game.over; n++) {
        const tick = world.tick;
        night.engine.step(1);
        for (const e of world.game.happenings) if (e.kind === "keys_matched") want.push({ tick, id: "money.push", source: `seat:${e.man}`, why: "keys matched" });
        for (const man of MEN) {
          const now = world.men[man];
          const source = `seat:${man}`;
          const marks = actionMarks(world, man).filter((m) => m.action === now.action);
          if (now.action === "take stacks back" || now.action === "break a roll") {
            for (const m of marks) if (m.mark === "grab" && m.tick === tick) want.push({ tick, id: "money.handle", source, why: now.action });
          } else if (now.action === "nudge") {
            const knocks = marks.filter((m) => m.mark === "knock");
            expect(knocks.length).toBe(2);
            if (knocks[0]!.tick === tick) want.push({ tick, id: "table.knock", source, why: "nudge" });
            if (knocks[1]!.tick === tick) none.push({ tick, id: "table.knock", source, why: "the nudge's second rap" });
          } else if (now.action === "call the ante") {
            // The ante's rap is heard where the knuckles are drawn down (B9192, Dec 16, 2026; stepAnteRap of
            // src/sound/system.ts): the first tick the performance drawn of him is the second way's on or past its
            // step 7, once a call. The puppet's `knock` mark starts none, in any of the three ways.
            for (const m of marks) if (m.mark === "knock" && m.tick === tick) none.push({ tick, id: "table.knock", source, why: `the ante's mark, way ${now.variant}` });
            const drawn = performanceAt(now, tick, STEP_TICKS, SAL_NAMES);
            if (now.variant === 1 && now.actionSince <= tick && anteHeard !== now.actionSince && drawn.name === SAL_ANTE_RAP.clip && drawn.step >= SAL_ANTE_RAP.step) {
              anteHeard = now.actionSince;
              expect(tick - now.actionSince, `seed ${seed}: the ante of tick ${now.actionSince}`).toBe(SAL_ANTE_RAP.step * STEP_TICKS);
              want.push({ tick, id: "table.knock", source, why: `call the ante, way ${now.variant}` });
            }
          } else if (now.action === "shoot his cuffs" && man === "Vince") {
            if (tick === now.actionSince + Math.round(0.25 * (now.actionUntil - now.actionSince))) want.push({ tick, id: "cloth.leather", source, why: "shoot his cuffs" });
          }
        }
      }
      expect(world.game.over).toBe(true);
      const plays = world.sound.events.filter((e) => e.action === "play");
      const at = (w: { tick: number; id: string; source: string }) => plays.filter((e) => e.tick === w.tick && e.id === w.id && e.source === w.source).length;
      for (const w of want) expect(at(w), `seed ${seed}: ${w.why} at tick ${w.tick}`).toBe(1);
      for (const w of none) expect(at(w), `seed ${seed}: ${w.why} at tick ${w.tick}`).toBe(0);
      const count = (why: RegExp) => want.filter((w) => why.test(w.why)).length;
      const here = { stacksBack: count(/^take stacks back/), roll: count(/^break a roll/), nudge: count(/^nudge/), ante: count(/^call the ante/), cuffs: count(/^shoot/), keys: count(/^keys matched/) };
      for (const k of Object.keys(got) as (keyof typeof got)[]) got[k] += here[k];
      console.log(`MEASURED: seed ${seed}, ended tick ${world.tick}: ${JSON.stringify(here)}; first ticks ${["take stacks back", "break a roll", "nudge", "call the ante", "shoot", "keys matched"].map((k) => `${k} ${want.find((w) => w.why.startsWith(k))?.tick ?? "none"}`).join(", ")}; held silent by the rule: ${none.length}; ${plays.length} plays in the night`);
    }
    // Each of the six is reached in a real night: none is proven by the rule alone.
    for (const [k, n] of Object.entries(got)) expect(n, k).toBeGreaterThan(0);
  });
});
