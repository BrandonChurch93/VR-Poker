// Script B2/B3: the same five gestures, different showdowns. Do not stop at
// hand_ended: Vince's answer and Sal's laugh can cross the payout.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type SpokenLine } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { playerHands } from "../../src/hands/player-script";
import { controllerHands } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

beforeAll(async () => { console.log((await readTheList()).said); });

const cases = [
  {
    name: "three $160 wins: first win, big pot with laugh, then streak instead",
    seed: 1060, winner: "You", dollars: 160,
    hands: [
      { balance: 320, moment: "B2.m01", replies: [["B2.01", "Sal"], ["B2.02", "Donnie"], ["B2.03", "Vince"]] },
      { balance: 440, moment: "B2.m03", replies: [["B2.12", "Sal"], ["B2.13", "Donnie"], ["B2.14", "Vince"], ["B2.r01", "Sal"]] },
      { balance: 560, moment: "B2.m04", replies: [["B2.15", "Sal"]] },
    ],
  },
  {
    name: "losing a $100 pot at showdown earns both big-pot replies",
    seed: 67, winner: "Donnie", dollars: 100,
    hands: [{ balance: 160, moment: "B3.m02", replies: [["B3.05", "Sal"], ["B3.07", "Vince"]] }],
  },
];

const reaction = (id: string) => /^B[23]\./.test(id);
it.each(cases)("$name", ({ seed, winner, dollars, hands }) => {
  const n = startNight({ mode: "live", preset: "night.later", seed, byHands: true, autoplay: false });
  const w = n.engine.world;
  // Decisions drive only the wrist choreography. No holds, targets, presses
  // or poker moves pass from the script into the live input reader.
  const motion = playerHands(config, tablePort, n.engine.ctx.random, {
    fingersOnly: true,
    override: (step, view) => {
      if (step.what === "show") return { do: "show" };
      if (step.what === "draw") return { do: "knock" };
      return { do: "push_stacks", stacks: step.what === "ante" ? 1 : view.toCallStacks };
    },
  });
  n.setSource(controllerHands((tick, world) => {
    const a = motion.at(tick, world);
    return { head: a.head, left: emulatedController(a.hands.left), right: emulatedController(a.hands.right) };
  }, stillInputs(0, config)));

  const events: GameEvent[] = [], starts: SpokenLine[] = [], reads: string[] = [];
  let nextAnte = false;
  while (!nextAnte && w.tick < 10_000 * hands.length) {
    const t = w.tick;
    n.engine.step(1);
    const view = w.game.view!, deck = cardsOf(w.things);
    if (w.mode !== "live" || w.hands.autoplay || w.hands.presses.length ||
        deck.length !== 52 || new Set(deck.map(c => c.id)).size !== 52 ||
        new Set(deck.map(c => c.data.rank + ":" + c.data.suit)).size !== 52 ||
        Object.values(view.seats).reduce((sum, seat) => sum + seat.dollars, view.potDollars) !== 800)
      throw Error("Input, deck or bankroll at " + t);
    for (const move of w.hands.moves) {
      // Room notices and which men saw the fan are not poker decisions.
      if (move.do === "thing" || move.do === "show_cards_to") continue;
      reads.push(move.do === "push_stacks" ? "push " + move.stacks : move.do);
      if (move.do === "show") {
        expect(t - w.hands.more.reader.showSince).toBe(Math.round(config.game.commitSeconds * config.clock.tickHz));
        expect(w.hands.right.holds).toBe("fan.You");
        expect(tablePort.playerCards(w).filter(c => c.heldBy === "right")).toHaveLength(5);
      }
    }
    for (const e of w.game.happenings) {
      events.push(e);
      if (e.kind === "move_refused") throw Error(JSON.stringify(e));
      if (e.kind === "ante_paid" && e.seat === "You" && e.hand === hands.length + 1) nextAnte = true;
      if (e.kind === "hand_ended" || nextAnte) {
        for (const seat of ["You", "Donnie", "Sal", "Vince"] as const)
          expect(worthOf(moneyOf(w.things, seat)), seat + " at " + t).toBe(view.seats[seat].stacks);
        expect(worthOf(potOf(w.things))).toBe(view.potStacks);
      }
    }
    for (const line of w.talk.started) if (reaction(line.lineId)) {
      expect(line.startTick).toBe(t);
      expect(line.notLoaded).not.toBe(true);
      expect(w.talk.speaking.map(s => s.lineId)).toContain(line.lineId);
      starts.push({ ...line });
    }
  }
  expect(nextAnte).toBe(true);
  expect(motion.skipped).toEqual([]);
  expect(motion.notScripted).toEqual([]);
  expect(reads).toEqual([...hands.flatMap(() => ["push 1", "push 1", "knock", "push 2", "show"]), "push 1"]);
  expect(events.filter(e => e.kind === "ante_paid" && e.seat === "You")).toMatchObject(
    Array.from({ length: hands.length + 1 }, (_, i) => ({ hand: i + 1, dollars: 10 })));
  expect(w.game.view!.seats.You.dollars).toBe(hands.at(-1)!.balance - 10);

  const pots = events.filter(e => e.kind === "pot_ended");
  expect(pots).toHaveLength(hands.length);
  const expected = hands.flatMap(({ balance, moment, replies }, i) => {
    const hand = i + 1, pot = pots[i]!, rows = events.filter(e => e.hand === hand);
    expect(rows.filter(e => e.kind === "move" && e.seat === "You")).toMatchObject([
      { round: "before_draw", move: "call", stacks: 1 }, { round: "after_draw", move: "call", stacks: 2 },
    ]);
    expect(rows.filter(e => e.kind === "cards_swapped" && e.seat === "You")).toMatchObject([{ count: 0 }]);
    expect(rows.filter(e => e.kind === "hand_shown" && e.seat === "You")).toHaveLength(1);
    expect(pot).toMatchObject({ hand, endedBy: "showdown", potDollars: dollars, winners: [winner],
      putInStacks: { You: 4 }, shares: { [winner]: dollars / 10 }, oddStacksLeft: 0 });
    expect(pot.lostAtTheEnd.includes("You")).toBe(winner !== "You");
    expect(rows.filter(e => e.kind === "pot_pushed")).toMatchObject([{ to: [winner] }]);
    expect(rows.filter(e => e.kind === "hand_ended")).toMatchObject([{ dollarsAfter: { You: balance } }]);
    return replies.map(([lineId, speaker]) => ({ lineId, speaker, momentId: moment,
      what: lineId === "B2.r01" ? "cue" : "line", setOffTick: pot.tick }));
  });
  // Match the complete B2+B3 stream, including unwanted duplicates or a
  // second reaction for the same pot, not just the expected IDs in isolation.
  expect(starts).toMatchObject(expected);
  const plays = w.sound.events.filter(a => a.action === "play" && reaction(a.id));
  expect(plays).toMatchObject(starts.map(s => ({ id: s.lineId, tick: s.startTick })));
  for (const play of plays) expect(play.silent).not.toBe(true);
  for (const [i, line] of starts.entries()) {
    expect(line.startTick).toBeGreaterThanOrEqual(line.setOffTick!);
    expect(line.endTick).toBeGreaterThan(line.startTick);
    if (i) expect(line.startTick).toBeGreaterThan(starts[i - 1]!.startTick);
  }
  console.log(JSON.stringify({ seed, reads, pots: pots.map(p => [p.tick, p.potDollars, p.winners]),
    plays: plays.map(a => [a.id, a.tick]), nextAnte: w.tick - 1, remaining: w.game.view!.seats.You.dollars }));
}, 120_000);
