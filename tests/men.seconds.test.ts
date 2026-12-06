// THE SECONDS OF AN ACTION A MAN PICKS ON HIS OWN (the lead's ruling B191 and his word of 11:56 AM MT, Dec 2,
// 2026): the puppet's one caller (src/scenes/sal/puppet/system.ts, `start`) says whose action it is and which
// variant was picked, so Sal's own-picked actions last the seconds of the performance drawn for them, read
// from the scene's committed table src/scenes/sal/built/seconds.json (never from a built file). The game's
// actions, the reactions and the rest are not looked at here (the scene's tests/scene.sal.played.test.ts holds
// that they never read the table).
//
// VINCE'S AND DONNIE'S (the lead's ruling B520 (2), Dec 5, 2026, "what is drawn decides the length"): until
// that ruling theirs kept the stand-in's seconds, and this file held that. Since it each of theirs lasts the
// puppet steps of the performance drawn for it, read from the man's own committed table
// (src/scenes/<man>/built/seconds.json through his played.ts, `clipSteps`), and the stand-in's seconds only
// where his file draws nothing for it. They still have no row in Sal's table. MEASURED on the whole test of
// Dec 5, 2026 (4:04 to 4:55 AM MT) before this file was changed: "Donnie drum the rail #0 at tick 4896:
// expected 68 to be 72" (17 steps drawn, 18 the stand-in's).
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { ACTIONS, drawnSeconds } from "../src/scenes/sal/puppet/actions";
import { CHARACTERS, MEN } from "../src/scenes/sal/puppet/api";
import secondsTable from "../src/scenes/sal/built/seconds.json";
import { clipSteps as donnieSteps } from "../src/scenes/donnie/built/played";
import { clipSteps as vinceSteps } from "../src/scenes/vince/built/played";

const tickHz = config.clock.tickHz;
/** Ticks between two puppet steps: an action ends on a puppet step. */
const k = tickHz / config.clock.puppetStepHz;
/** The ticks an action of that many seconds lasts in the puppet (system.ts, `start`). */
const ticksFor = (seconds: number): number => Math.max(k, Math.floor(Math.max(1, Math.round(seconds * tickHz)) / k) * k);
const table = secondsTable.drawn as Readonly<Record<string, Readonly<Record<string, readonly (number | null)[]>>>>;
/** The puppet steps of the performance a built man's file draws for the action on his slice (B520 (2)); null for Sal here, whose seconds are the table's. */
const stepsOfHisOwn = { Sal: () => null, Vince: vinceSteps, Donnie: donnieSteps } as const;

describe("the ticks of an action a man picks on his own, against the scene's seconds.json (B191)", () => {
  it("in a night each of Sal's lasts the ticks of the performance drawn for its variant; Vince's and Donnie's last the steps of the performance their own file draws", () => {
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const seen: Record<string, string[]> = { Sal: [], Vince: [], Donnie: [] };
    const counts = { moved: 0, wrong: 0, ownMoved: 0, ownPlain: 0 };
    for (let i = 0; i < 20000; i++) {
      night.engine.step(1);
      const world = night.engine.world as World;
      for (const man of MEN) {
        const s = world.men[man];
        if (s.actionSince !== world.tick - 1) continue;
        const def = ACTIONS[s.action];
        if (!def || def.kind !== "business") continue;
        const plain = def.seconds(s.args);
        const unit = CHARACTERS[man].unit;
        const drawn = table[unit]?.[s.action]?.[s.variant] ?? null;
        // Only Sal has a row in that table: Vince's and Donnie's steps are in their own.
        if (man !== "Sal") expect(drawn, `${man} ${s.action}`).toBeNull();
        expect(drawnSeconds(unit, s.action, s.variant)).toBe(drawn);
        const own = stepsOfHisOwn[man](s, k);
        if (man !== "Sal") {
          if (own === null) counts.ownPlain++;
          else if (own * k !== ticksFor(plain)) counts.ownMoved++;
        }
        const want = own !== null ? own * k : ticksFor(drawn ?? plain);
        const lasted = s.actionUntil - s.actionSince;
        if (lasted !== want) counts.wrong++;
        expect(lasted, `${man} ${s.action} #${s.variant} at tick ${s.actionSince}`).toBe(want);
        if (man === "Sal" && want !== ticksFor(plain)) counts.moved++;
        seen[man]!.push(`${s.action} #${s.variant} ${lasted} ticks (the stand-in's ${ticksFor(plain)})`);
      }
    }
    // The night has such actions of each man, and at least one of Sal's lasts other ticks than the stand-in's: the caller's word is what moved it.
    for (const man of MEN) expect(seen[man]!.length, man).toBeGreaterThan(0);
    expect(counts.moved).toBeGreaterThan(0);
    // And at least one of Vince's or Donnie's lasts other ticks than the stand-in's: their own table is what moved it.
    expect(counts.ownMoved).toBeGreaterThan(0);
    expect(counts.wrong).toBe(0);
    console.log(
      `MEASURED night seed 2, 20,000 ticks: actions picked on his own: Sal ${seen.Sal!.length}, Vince ${seen.Vince!.length}, Donnie ${seen.Donnie!.length}; ${counts.wrong} with other ticks than the table's (Sal) or his own file's (Vince, Donnie); ${counts.moved} of Sal's last other ticks than the stand-in's would; of Vince's and Donnie's ${counts.ownMoved} last other ticks than the stand-in's would and ${counts.ownPlain} have no performance drawn and last the stand-in's. Sal's first five: ${seen.Sal!.slice(0, 5).join("; ")}`,
    );
  }, 120_000);

  it("the table has a row for Sal only, and its seconds are whole steps of the body's own step rate", () => {
    expect(Object.keys(table)).toEqual(["sal"]);
    for (const [name, row] of Object.entries(table.sal!)) for (const s of row) if (s !== null) expect(Math.abs(s * secondsTable.stepHz - Math.round(s * secondsTable.stepHz)), name).toBeLessThan(1e-3);
  });
});
