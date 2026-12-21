// Use one real night and its talk hook. No synthetic keys events, shortened
// holds, forced speech or state edits in the joined cases.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import type { PlayerInput } from "../../src/game/game";
import { createNight } from "../../src/game/night";
import { gameNumbers } from "../../src/game/numbers";
import { talkForANight } from "../../src/talk/adapter";
import { createBench } from "../../src/talk/bench";
import type { Said } from "../../src/talk/facts";
import { LOSE_H1, WIN_KEYS, shortBrokeConfig } from "../helpers/keys-decks";

const seed = 1552001;
const hz = config.clock.tickHz;
const hold = Math.round(config.game.keysHoldSeconds * hz);

it.each(["stake early", "stake due", "leave due", "timeout", "refused due"] as const)(
  "%s: Sal says no keys only on an actual expiry", choice => {
    const start = performance.now();
    const cfg = shortBrokeConfig();
    const hook = talkForANight({ seed, config: cfg });
    const night = createNight({
      seed, player: null, hook, numbers: gameNumbers(cfg),
      stackedDeck: hand => [...(hand === 1 ? LOSE_H1 : WIN_KEYS)],
    });
    const said: Said[] = [];
    const step = (input?: PlayerInput) => {
      if (night.over || night.tick > 40000) throw Error("Unexpected end at " + night.tick);
      night.step(input ? [input] : []);
      said.push(...hook.takeSaid());
    };
    const atGuest = (what: string) => {
      while (night.pending()?.actor !== "You") step();
      expect(night.pending()?.what).toBe(what);
    };
    const playOut = () => {
      atGuest("draw");
      step({ do: "knock" });
      atGuest("show");
      step({ do: "show" });
    };
    const deadline = () => {
      atGuest("stake_keys");
      const offered = night.events.filter(e => e.kind === "keys_offered").at(-1)!;
      expect(night.waitingSince).toBe(offered.tick);
      expect(night.nextStepTick).toBe(offered.tick + hold);
      return night.nextStepTick!;
    };
    const waitUntil = (tick: number) => {
      while (night.tick < tick) step();
      expect(night.tick).toBe(tick);
      expect(night.pending()).toEqual({ actor: "You", what: "stake_keys" });
      expect(hook.talk.keysFarewellPending("kept")).toBe(false);
    };
    const lines = (id: string) => said.filter(s => s.what === "line" && s.lineId === id);
    const ticks = (kind: string) => night.events.filter(e => e.kind === kind).map(e => e.tick);
    atGuest("ante");
    step({ do: "push_stacks", stacks: 1 });
    playOut();
    const due = deadline();
    const action = choice === "stake early" ? due - 1 : due;
    waitUntil(action);
    expect(lines("B12.19")).toEqual([]);
    const stake = choice === "stake early" || choice === "stake due";
    const leave = choice === "leave due";
    step(stake ? { do: "stake_keys" } : leave ? { do: "leave" }
      : choice === "refused due" ? { do: "knock" } : undefined);
    const pending = hook.talk.keysFarewellPending("kept");
    expect(ticks("move_refused")).toEqual(choice === "refused due" ? [due] : []);
    expect(ticks("keys_staked")).toEqual(stake ? [action] : []);
    expect(ticks("player_left")).toEqual(leave ? [due] : []);
    expect(ticks("keys_kept")).toEqual(stake || leave ? [] : [due]);

    let expiry = due;
    if (stake) {
      expect(night.game.view().keysHand).toBe(true);
      playOut();
      atGuest("ante");
      expect(night.events.filter(e => e.hand === 2 && e.kind === "betting_round_started")).toEqual([]);
      expect(night.events.filter(e => e.hand === 2 && e.kind === "betting_round_skipped")).toMatchObject([
        { round: "before_draw", why: "keys_hand" }, { round: "after_draw", why: "keys_hand" },
      ]);
      expect(ticks("keys_won")).toHaveLength(1);
      expect(night.game.view().player.hasKeys).toBe(true);
      // Give the winnings to a man at the next ante. A second legitimate
      // offer in this same night must still have its once-only goodbye.
      const stacks = night.game.view().seats.You.stacks;
      expect(stacks).toBe(3 * cfg.game.keysMatchStacks);
      step({ do: "spend", to: "Donnie", stacks, what: "tip" });
      expiry = deadline();
      expect(expiry).toBeGreaterThan(due);
      waitUntil(expiry);
      step();
    }
    while (!night.over) step();
    const goodbyes = lines("B12.19");
    const closing = said.filter(s => s.what === "line" && s.moment === "E9.m02");
    console.log(JSON.stringify({ seed, choice, due, action, pending, end: night.tick,
      elapsedMs: performance.now() - start,
      events: night.events.filter(e => e.kind.startsWith("keys_") || e.kind === "player_left" ||
        e.kind === "night_ended" || e.kind === "move_refused").map(e => [e.kind, e.tick]),
      voices: said.filter(s => s.moment.startsWith("B12.") || s.moment.startsWith("E9."))
        .map(s => [s.what, s.lineId, s.setOffTick, s.tick, s.endTick]) }));
    expect(ticks("night_ended")).toEqual([night.tick]);
    expect(ticks("keys_offered")).toEqual(stake ? [due - hold, expiry - hold] : [due - hold]);
    expect(ticks("keys_kept")).toEqual(leave ? [] : [expiry]);
    expect(night.game.view().nightEndReason).toBe(leave ? "left" : "kept_keys");
    expect(night.game.view().player.hasKeys).toBe(true);
    expect(goodbyes.map(s => s.setOffTick), "No keys must be caused by keys_kept and nothing else")
      .toEqual(ticks("keys_kept"));
    expect(pending).toBe(!stake && !leave);
    expect(lines("B12.09").map(s => s.setOffTick)).toEqual(stake ? [action] : []);
    expect(closing.map(s => s.lineId)).toEqual(leave ? ["E9.03", "E9.04", "E9.05"] : []);
    for (const s of [...goodbyes, ...closing]) {
      expect(s.tick).toBeGreaterThanOrEqual(leave ? due : expiry);
      expect(s.endTick).toBeLessThanOrEqual(night.tick);
      expect(said.some(v => v.what === "stop" && v.lineId === s.lineId)).toBe(false);
    }
  },
);

it.each([false, true])("stand-alone timer retains the full hold and early cancellation (stake=%s)", stake => {
  const b = createBench({ seed });
  b.tell("hand.start", { hand: 1, keysHand: true });
  b.tell("player.broke");
  b.tell("keys.offer");
  const due = b.tick() + hold;
  b.run((hold - 1) / hz);
  expect(b.tick()).toBe(due - 1);
  expect(b.talk.keysFarewellPending("kept")).toBe(false);
  expect(b.ids()).not.toContain("B12.19");
  if (stake) b.tell("keys.in");
  b.run(1 / hz);
  b.settle();
  expect(b.said.filter(s => s.what === "line" && s.lineId === "B12.19").map(s => s.setOffTick))
    .toEqual(stake ? [] : [due]);
});
