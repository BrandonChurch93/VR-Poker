import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { linePoseAt } from "../src/scenes/men/lineplay";
import { hasPhysical } from "../src/scenes/men/physicals";
import { handbackPoseAt } from "../src/scenes/sal/puppet/handback";
import { glassReturnAt } from "../src/scenes/table/glass-return";
import { layAt, thingById } from "../src/scenes/table/things";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

// Hand one, page timings. Displace only the glass. Both runs receive the
// same player inputs, never an inserted actor action, order or outcome.
it.each([
  { business: "Donnie checks", at: 4545, until: 5400, actor: "Donnie", what: "turn" },
  { business: "You exchange a card", at: 5506, until: 7200, actor: "You", what: "draw" },
])("Sal's glass never travels without his hand when $business", ({ at, until, actor, what }) => {
  const play = () => startNight({
    mode: "live", preset: "night.first", seed: 1987, byHands: true, autoplay: false,
    script: [
      { tick: 3687, moves: [{ do: "push_stacks", stacks: 1 }] },
      { tick: 4701, moves: [{ do: "knock" }] },
      { tick: 6323, moves: [{ do: "cards_past_line", cards: [0] }] },
    ],
  }).engine;
  const control = play(), game = play();
  const w = game.world, { tickHz, puppetStepHz } = game.ctx.clock;
  const k = tickHz / puppetStepHz;
  control.step(at);
  game.step(at);
  expect(w.game.view?.handNumber).toBe(1);
  expect(w.game.pending).toEqual({ actor, what });
  expect(w.men.Sal.action).toBe("idle");
  expect(w.game).toEqual(control.world.game);
  const glass = thingById(w.things, "glass.Sal")!;
  const home = [...glass.p];
  expect(glass.where).toBe("table");
  layAt(w.things, glass, home[0] + 0.065, home[2], glass.q);

  const carry: number[] = [], misses: number[] = [], returns: number[] = [];
  // Allow the reach to wait for clear hands. Count only the actual carry,
  // not the approach or the withdrawal after the glass is on the felt.
  while (w.tick < until) {
    control.step(1);
    game.step(1);
    const t = w.tick;
    if (t === 4562) expect(w.game.pending).toEqual({ actor: "You", what: "turn" });
    if (t === 6324) expect(w.game.happenings).toContainEqual(
      expect.objectContaining({ kind: "cards_swapped", seat: "You", count: 1 }));
    if (t === 6325) expect(w.things.happened).toContainEqual(
      expect.objectContaining({ what: "dealt", id: "card.33" }));
    if (JSON.stringify(w.game) !== JSON.stringify(control.world.game)) {
      expect(w.game, `game changed at ${t}`).toEqual(control.world.game);
    }
    for (const e of w.things.happened) if (e.what === "came_back" && e.id === glass.id) {
      returns.push(t);
      expect(glass.where).toBe("table");
      expect(glass.p).toEqual(home);
      expect(glass.data.fill).toBe(thingById(control.world.things, glass.id)!.data.fill);
    }
    if (glass.where !== "man") continue;
    carry.push(t);
    const sal = w.men.Sal, target = glassReturnAt(w.things, "Sal", t);
    const poses = [handbackPoseAt(w, "Sal", t, k), linePoseAt(w, "Sal", t, k)];
    if (sal.action !== "idle" || hasPhysical(sal) || !target || target.share !== 1 ||
        !poses.every(p => p?.id === "handback" && p.R.share === 1 &&
          p.R.at.every((x, i) => Math.abs(x - target.at[i]) < 1e-8))) misses.push(t);
  }
  expect(carry).toHaveLength(19);
  expect(carry[18] - carry[0]).toBe(18);
  expect(returns).toEqual([carry[18] + 1]);
  expect(thingById(w.things, glass.id)).toBe(glass);
  expect(glass.where).toBe("table");
  expect(glass.p).toEqual(home);
  expect(misses, "Sal busy or missing the glass wall target on these carry ticks").toEqual([]);
});
