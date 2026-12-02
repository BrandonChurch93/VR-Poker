// A scripted player of a whole hand (kit/08-BUILD-ORDER.md, Phase 2): the made-up player's decisions
// (src/game/player.ts) turned into a script for the scripted hands, so that the engine plays a hand
// to its end with hands that really pick the things up. The moves reach the game only through the
// move reader, read from what the things and the hands did: nothing here hands the game a move.
//
// The same source with `fingersOnly` gives joints alone; fed through the tracked-hand reader it is
// the emulated tracked hands of the emulator harness (tools/emulator/).
//
// His waits: the made-up player's wait holds the commit time; here the script starts when his own
// thinking time is over, and the commit time runs after the hands have let go. So a hand played
// here takes longer than the same hand on paper by the time the hands take.
import type { ShowcaseConfig } from "../core/config";
import type { Random } from "../core/random";
import type { Inputs, World } from "../core/world";
import type { TableView } from "../game/events";
import type { PlayerInput, Step } from "../game/game";
import { gameNumbers, ticksOf } from "../game/numbers";
import { madeUpNightPlayer } from "../game/player";
import type { TablePort } from "./port";
import { scriptedHands, type ScriptedHands, type ScriptedOptions, type ScriptStep } from "./sources/scripted";

export const FAN = "fan.You";
export interface PlayerHandsOptions extends ScriptedOptions {
  /** For tests: decide a step instead of the made-up player. Return undefined to let him decide. */
  override?: (step: Step, view: TableView, refusedTries: number) => PlayerInput | "keep_keys" | undefined;
}
export interface PlayerHands extends ScriptedHands {
  /** What was planned, in order: the tick, the step and the move the hands then set out to make. */
  plans: { tick: number; what: string; input: PlayerInput | "keep_keys"; why: string }[];
  /** Moves of the made-up player that no script exists for yet. */
  notScripted: string[];
}

/** The lines that make one move with the hands, from where the things are now. Null: no script for it. */
export const scriptFor = (c: ShowcaseConfig, port: TablePort, world: Readonly<World>, input: PlayerInput, fanInRight: boolean): ScriptStep[] | null => {
  const layout = port.layout(world);
  const lookFirst: ScriptStep[] = fanInRight || !port.shape(world, FAN) ? [] : [{ do: "take", hand: "right", thing: FAN }, { do: "look", hand: "right" }];
  // free spots past the line, on the player's side of the centre
  const taken = port
    .playerMoney(world)
    .filter((m) => m.pastLine)
    .map((m) => [m.p[0], m.p[2]] as [number, number]);
  const spot = (): [number, number] => {
    for (const z of [0.09, 0.045, 0, -0.045])
      for (const x of [0, -0.05, 0.05, -0.1, 0.1]) {
        if (Math.hypot(x, z) > layout.lineRadius - 0.035) continue;
        if (taken.some((t) => Math.hypot(t[0] - x, t[1] - z) < 0.045)) continue;
        taken.push([x, z]);
        return [x, z];
      }
    return [0, 0.02];
  };
  switch (input.do) {
    case "push_stacks": {
      const mine = port
        .playerMoney(world)
        .filter((m) => !m.pastLine)
        .sort((a, b) => b.units - a.units || (a.id < b.id ? -1 : 1));
      let need = input.stacks;
      const out: ScriptStep[] = [];
      for (const m of mine) {
        if (need <= 0) break;
        if (m.units > need) continue;
        out.push({ do: "take", hand: "left", thing: m.id }, { do: "put", hand: "left", at: spot() });
        need -= m.units;
      }
      // not enough small money for the exact count: the smallest thing that covers the rest (too many are slid back)
      if (need > 0) {
        const cover = mine.filter((m) => m.units > need).sort((a, b) => a.units - b.units)[0];
        if (cover) out.push({ do: "take", hand: "left", thing: cover.id }, { do: "put", hand: "left", at: spot() });
      }
      return out.length ? [...out, { do: "rest", hand: "left" }] : null;
    }
    case "knock":
      return [{ do: "knock", hand: "left" }, { do: "rest", hand: "left" }];
    case "cards_past_line": {
      if (input.cards.length === 0) return [...lookFirst, { do: "put", hand: "right", at: [0, 0.06] }, { do: "rest", hand: "right" }];
      const out: ScriptStep[] = [...lookFirst];
      input.cards.forEach((place, i) => out.push({ do: "pull", hand: "left", card: place }, { do: "put", hand: "left", at: [-0.07 + 0.045 * i, 0.085] }));
      return [...out, { do: "rest", hand: "left" }];
    }
    case "show":
      return [...lookFirst, { do: "show", hand: "right", seconds: c.game.commitSeconds + 0.6 }, { do: "look", hand: "right" }];
    case "stake_keys": {
      const keys = port.all(world).find((s) => s.kind === "keys");
      return keys ? [{ do: "take", hand: "left", thing: keys.id }, { do: "put", hand: "left", at: [0, 0.1] }, { do: "rest", hand: "left" }] : null;
    }
    case "leave":
      return [{ do: "watch", up: true }, { do: "press", item: "watch", seconds: 0.2 }, { do: "press", item: "leave", seconds: 1.3 }, { do: "rest", hand: "right" }, { do: "watch", up: false }];
    default:
      return null;
  }
};

export const playerHands = (c: ShowcaseConfig, port: TablePort, random: Random, options: PlayerHandsOptions = {}): PlayerHands => {
  const inner = scriptedHands(c, port, random, [], options);
  const n = gameNumbers(c);
  const player = madeUpNightPlayer(random, n);
  const commitTicks = ticksOf(n, n.commitSeconds);
  const plans: PlayerHands["plans"] = [];
  const notScripted: string[] = [];
  let s = { tick: -1, step: -1, tries: 0, input: null as PlayerInput | "keep_keys" | null, startTick: 0, given: false, idleSince: -1, lookedHand: -1 };

  const think = (world: Readonly<World>, tick: number) => {
    const game = world.game;
    const step = game.pending;
    const view = game.view;
    // a thing the hands system let go of (taken away at the end of a hand): the script's hand opens too
    if (inner.idle())
      for (const side of ["left", "right"] as const) {
        if (inner.holding(side) !== null && world.hands[side].holds === null && !port.shape(world, inner.holding(side)!)) inner.add([{ do: "drop", hand: side }, { do: "rest", hand: side }]);
      }
    if (!step || !view || view.nightOver || step.actor !== "You") return;
    const plan = (from: number) => {
      const made = player.plan(step, view, s.tries);
      const forced = options.override?.(step, view, s.tries);
      s.input = forced ?? made.input;
      // his thinking time; the commit time runs after the hands have let go
      s.startTick = from + Math.max(1, ticksOf(n, made.waitSeconds - (s.input === "keep_keys" || s.input.do === "show" ? 0 : n.commitSeconds)));
      s.given = false;
      s.idleSince = -1;
      plans.push({ tick, what: step.what, input: s.input, why: forced ? "the test's own move" : made.why });
    };
    if (s.step !== game.stepNumber) {
      s.step = game.stepNumber;
      s.tries = 0;
      plan(game.waitingSince);
    }
    if (s.input === null || s.input === "keep_keys") return;
    if (!s.given) {
      if (tick < s.startTick || !inner.idle()) return;
      const lines = scriptFor(c, port, world, s.input, inner.holding("right") === FAN);
      if (!lines) notScripted.push(`${tick}: ${JSON.stringify(s.input)}`);
      else {
        // he looks at his cards before his first move with them in front of him
        const looks: ScriptStep[] = s.lookedHand !== view.handNumber && inner.holding("right") !== FAN && port.shape(world, FAN) && s.input.do !== "cards_past_line" && s.input.do !== "show" ? [{ do: "take", hand: "right", thing: FAN }, { do: "look", hand: "right" }] : [];
        if (port.shape(world, FAN)) s.lookedHand = view.handNumber;
        inner.add([...looks, ...lines]);
      }
      s.given = true;
      return;
    }
    // given, and the wait is still the same one: once the hands are done and the commit time is well over, it was not counted
    if (!inner.idle()) {
      s.idleSince = -1;
      return;
    }
    if (s.idleSince < 0) s.idleSince = tick;
    if (tick - s.idleSince > commitTicks + 20) {
      s.tries++;
      if (s.tries > 20) throw new Error(`The scripted player's hands were refused 20 times in a row at ${step.what} (seed ${world.seed}, tick ${tick}).`);
      plan(tick);
    }
  };

  return {
    ...inner,
    name: "scripted",
    plans,
    notScripted,
    at(tick: number, world: Readonly<World>): Inputs {
      while (s.tick < tick) {
        s.tick++;
        think(world, s.tick);
      }
      return inner.at(tick, world);
    },
    save: () => JSON.parse(JSON.stringify({ s, inner: inner.save() })),
    load(state: unknown) {
      const copy = JSON.parse(JSON.stringify(state)) as { s: typeof s; inner: unknown };
      s = copy.s;
      inner.load(copy.inner);
    },
  };
};
