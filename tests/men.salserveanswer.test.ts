// TWO THINGS OF SAL'S PUPPET STEP FOUND ON THE JOINED STAGE (Dec 15, 2026).
// 1. The shop's builder (stage 5e8e190f, night.later seed 1987): a thing done to Sal while he serves began his
//    answer, and his serve began again from its first step on the same puppet step: his drawn crown went 140 mm in
//    one tick, his action "serve" before and after. A reaction does not begin in a serve; he looks.
// 2. The sound's builder (the gag temper.sal.3): the fine's money_spent came on the step of the third thing done,
//    his answer began and "take the money" never came. Money handed to him is taken before the thing is answered.
// Ticks are counted; nothing waits on wall time.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { presetOfGag } from "../src/shop/gags";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { readTheList } from "../src/sound/testing/listread";

describe("Sal's puppet step: a serve is not begun again by a thing done to him, and a fine is taken", () => {
  it("in the gag temper.sal.3 the fine is said, and he begins \"take the money\" on the puppet step that reads it; the stack's mark is on that action", async () => {
    await readTheList();
    const night = startNight({ preset: presetOfGag("temper.sal.3") });
    const world = night.engine.world as World;
    let fineAt = -1;
    let takeAt = -1;
    const actions: string[] = [];
    for (let n = 0; n < 1500 && takeAt < 0; n += 1) {
      night.engine.step(1);
      for (const e of world.game.happenings ?? []) if (e.kind === "money_spent" && (e as { to?: string }).to === "Sal" && fineAt < 0) fineAt = world.tick;
      const s = world.men.Sal;
      if (actions[actions.length - 1] !== s.action) actions.push(s.action);
      if (s.action === "take the money") takeAt = s.actionSince;
    }
    console.log(`MEASURED (the gag temper.sal.3, its own preset and seed): the fine's money_spent on the game's tick ${fineAt}; "take the money" since tick ${takeAt}; his actions in order: ${actions.join(", ")}`);
    expect(fineAt, "the fine is said").toBeGreaterThan(0);
    expect(takeAt, "he takes it").toBeGreaterThanOrEqual(fineAt);
    // Within two puppet steps of the happening (it is read on the world's next tick, and his step is every 4).
    expect(takeAt - fineAt).toBeLessThanOrEqual(8);
    expect(ACTIONS["take the money"]!.keys(0, [], {} as never).some((key) => (key as { mark?: string }).mark === "grab")).toBe(true);
  });

  it("a thing done to him while he serves starts nothing: his action stays \"serve\" with the actionSince it had, and the night after the serve has his answer to the same thing", async () => {
    await readTheList();
    const run = (thingAt: number): { rows: string[]; servedFrom: number; servedTo: number } => {
      // The shop's own gag of a buy (its preset and seed); the thing is said by the script on its tick.
      const night = startNight({ preset: presetOfGag("buy.clippers"), script: [{ tick: thingAt, moves: [{ do: "thing", name: "hands.head.sal", man: "Sal" }] }] } as never);
      const world = night.engine.world as World;
      const rows: string[] = [];
      let servedFrom = -1, servedTo = -1;
      for (let n = 0; n < 520; n += 1) {
        night.engine.step(1);
        const s = world.men.Sal;
        // The last serve of the take (an action of the game may cut a serve, and he begins it again after it).
        if (s.action === "serve") { if (servedFrom !== s.actionSince) servedFrom = s.actionSince; servedTo = world.tick; }
        rows.push(`${s.action}@${s.actionSince}`);
      }
      return { rows, servedFrom, servedTo };
    };
    // The same night with the thing said after the take's 520 ticks: nothing is done to him.
    const quiet = run(100000);
    expect(quiet.servedFrom, "he serves the clippers").toBeGreaterThan(0);
    expect(quiet.servedTo - quiet.servedFrom).toBeGreaterThan(40);
    const mid = Math.round((quiet.servedFrom + quiet.servedTo) / 2);
    const touched = run(mid);
    // His action and its first tick, tick by tick, are the quiet night's through the serve: it is not begun again.
    expect(touched.rows.slice(0, quiet.servedTo)).toEqual(quiet.rows.slice(0, quiet.servedTo));
    expect(touched.rows.some((x) => x.startsWith("answer@")), "no answer begun by the thing in the serve").toBe(false);
    // The same thing after the serve: he answers it.
    const after = run(quiet.servedTo + 40);
    const answered = after.rows.find((x) => x.startsWith("answer@"));
    expect(answered, "after the serve he answers").toBeDefined();
    console.log(`MEASURED (the gag buy.clippers, its own preset and seed): his last serve is ticks ${quiet.servedFrom} to ${quiet.servedTo}; hands.head.sal said on tick ${mid}: his action and actionSince are the quiet night's on each of the ${quiet.servedTo} ticks, no answer; said on tick ${quiet.servedTo + 40}: ${answered}`);
  });
});
