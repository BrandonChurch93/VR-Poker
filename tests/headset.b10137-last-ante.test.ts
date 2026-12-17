// B10137. Engine controller simulation, not a device or browser test.
// The one-ante opening wallet is the short fixture used by engine.keys-endings.
// No stacked deck, world edits, move presses or forced outcomes. Only controller
// poses, triggers and squeezes cross the input boundary, including on return.
import { expect, it } from "vitest";
import { nightKeeper, startsAgain } from "../src/capture/remember";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource } from "../src/core/headset";
import { createRandom } from "../src/core/random";
import { stillInputs } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { scriptFor } from "../src/hands/player-script";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { cardsOf } from "../src/scenes/table/cards";
import { readTheList } from "../src/sound/testing/listread";
import { emulatedController } from "../tools/emulator/controllers-map";

it("controllers: final ante skips both bets, knock and show lead to keys; only the finished farewell starts a fresh night", async () => {
  await readTheList();
  const c = structuredClone(config);
  c.game.startStacks = c.game.anteStacks;
  c.game.startRolls = 0;
  c.game.startMoney = c.game.stackValue * c.game.anteStacks;
  const seed = 3199234265;
  const stored = new Map<string, string>();
  let writes = 0;
  const keeper = nightKeeper("live", () => ({
    getItem: k => stored.get(k) ?? null,
    setItem: (k, value) => { writes++; stored.set(k, value); },
  }));
  const sit = () => {
    const n = startNight({ seed, config: c, mode: "live", byHands: true, autoplay: false, memory: keeper.start() });
    const w = n.engine.world;
    const hands = scriptedHands(c, tablePort, createRandom(seed), [], { fingersOnly: true });
    const input = headsetSource((tick, world) => {
      const a = hands.at(tick, world);
      return {
        head: a.head,
        left: { ...emulatedController(a.hands.left), joints: null },
        right: { ...emulatedController(a.hands.right), joints: null },
      };
    }, stillInputs(0, c));
    n.setSource(input);
    const events: GameEvent[] = [];
    const tick = () => {
      n.engine.step(1);
      if (w.hands.presses.length || w.hands.autoplay) throw Error("non-controller input at " + w.tick);
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused" || e.kind === "turn_started") throw Error(JSON.stringify(e));
        events.push(e);
      }
      keeper.keep(w);
    };
    const until = (label: string, done: () => boolean, limit = 3600) => {
      for (let i = 0; i < limit && !done(); i++) tick();
      expect(done(), label + " at " + w.tick + ": " + JSON.stringify(w.game.pending)).toBe(true);
    };
    const ask = (what: string) => until(what, () => w.game.pending?.actor === "You" && w.game.pending.what === what, 6000);
    const gesture = (steps: ScriptStep[] | null) => {
      if (!steps?.length) throw Error("missing controller gesture");
      hands.add(steps);
      tick();
      until("gesture", () => hands.idle(), 1000);
      expect(hands.skipped).toEqual([]);
    };
    ask("ante");
    expect(input.kinds()).toEqual({ left: "controller", right: "controller" });
    expect(w.game.view!.seats.You.dollars).toBe(c.game.startMoney);
    expect(w.ui.screen).toBe("seated");
    expect([w.hands.left.holds, w.hands.right.holds]).toEqual([null, null]);
    expect(w.things.cardThrows).toBeUndefined();
    expect(new Set(cardsOf(w.things).map(t => t.id)).size).toBe(52);
    return { w, events, until, ask, gesture };
  };
  const a = sit();
  const { w, events, ask, gesture } = a;
  gesture(scriptFor(c, tablePort, w, { do: "push_stacks", stacks: c.game.anteStacks }, false));
  ask("draw");
  expect(events.filter(e => e.kind === "ante_paid" && e.seat === "You")).toMatchObject([{ allIn: true }]);
  expect(w.game.view!.seats.You.dollars).toBe(0);
  const skipped = () => events.filter(e => e.kind === "betting_round_skipped").map(e => [e.round, e.why]);
  expect(skipped()).toEqual([["before_draw", "player_all_in"]]);
  gesture([{ do: "take", hand: "right", thing: "fan.You" }, { do: "look", hand: "right" }]);
  expect(w.hands.right.holds).toBe("fan.You");
  gesture([{ do: "knock", hand: "left" }, { do: "rest", hand: "left" }]);
  ask("show");
  expect(events.filter(e => e.kind === "cards_swapped" && e.seat === "You")).toMatchObject([{ count: 0 }]);
  expect(skipped()).toEqual([["before_draw", "player_all_in"], ["after_draw", "player_all_in"]]);
  gesture(scriptFor(c, tablePort, w, { do: "show" }, true));
  ask("stake_keys");
  expect(events.filter(e => e.kind === "hand_shown" && e.seat === "You")).toHaveLength(1);
  expect(events.filter(e => e.kind === "keys_offered")).toHaveLength(1);
  a.until("keys held", () => !!w.game.view?.nightOver);
  expect(startsAgain(w)).toBe(false);
  expect(writes).toBe(0);
  a.until("farewell", () => w.game.over);
  expect(events.filter(e => e.kind === "night_ended")).toMatchObject([{ reason: "kept_keys", handsPlayed: 1 }]);
  expect(startsAgain(w)).toBe(true);
  expect(keeper.keep(w)).toBe(false);
  expect(writes).toBe(1);
  const b = sit();
  expect(b.events.filter(e => e.kind === "night_started")).toMatchObject([{ nightNumber: 2, lastNightBust: true }]);
  expect(b.w.game.view!.handNumber).toBe(1);
  expect(b.w.game.view!.nightOver).toBe(false);
  expect(b.w.game.pending).toEqual({ actor: "You", what: "ante" });
  expect(writes).toBe(1);
});
