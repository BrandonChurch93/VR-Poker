// Live, uninterrupted nights. The planner chooses wrist paths only. The
// source below drops even the scripted destination on a release.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { HandInput, SpokenLine } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { playerHands } from "../../src/hands/player-script";
import { tablePort } from "../../src/hands/table-port";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

const first = ["B2.m01", "B2.01 Sal", "B2.02 Donnie", "B2.03 Vince"];
const cases = [
  { seed: 1060, style: "call", winners: ["You", "You", "You"], pots: [160, 160, 160],
    replies: [first, ["B2.m03", "B2.12 Sal", "B2.13 Donnie", "B2.14 Vince", "B2.r01 Sal"], ["B2.m04", "B2.15 Sal"]] },
  { seed: 67, style: "call", winners: ["Donnie"], pots: [100],
    replies: [["B3.m02", "B3.05 Sal", "B3.07 Vince"]] },
  // Same seed and first-night opening as mouse-noticed/third-loss.
  { seed: 2, style: "fold", winners: ["Vince", "Vince", "Donnie"], pots: [160, 250, 110],
    replies: [[], [], ["B3.m03", "B3.09 Donnie"]] },
  { seed: 52615, style: "check", winners: ["You", "You"], pots: [40, 40],
    replies: [first, ["B2.m02", "B2.04 Donnie"]] },
];

const pose = ({ tracked, wrist, pinch, curl, joints }: HandInput): HandInput => {
  if (!tracked || joints?.length !== 25 * 7) throw Error("Missing fingers");
  return { tracked, wrist, pinch, curl, joints };
};
const reaction = (id: string) => /^B[23]\./.test(id);

it.each(cases)("finger $style, seed $seed: from ante through the next hand", ({ seed, style, winners, pots, replies }) => {
  const folding = style === "fold", calling = style === "call";
  const n = startNight({ mode: "live", preset: folding ? "night.first" : "night.later", seed, byHands: true, autoplay: false });
  const w = n.engine.world;
  expect(n.seed).toBe(seed);
  const motion = playerHands(config, tablePort, n.engine.ctx.random, {
    fingersOnly: true,
    override(step, view, retries) {
      if (retries) throw Error(JSON.stringify([seed, w.tick, step, motion.skipped]));
      if (step.what === "ante") return { do: "push_stacks", stacks: config.game.anteStacks };
      if (folding) return { do: "cards_past_line", cards: [] };
      if (step.what === "show") return { do: "show" };
      if (step.what === "draw" || !view.toCallStacks) return { do: "knock" };
      return { do: "push_stacks", stacks: view.toCallStacks };
    },
  });
  let samples = 0;
  n.setSource({ name: "scripted", at(tick, world) {
    const { head, hands } = motion.at(tick, world);
    samples++;
    return { tick, head, hands: { left: pose(hands.left), right: pose(hands.right) }, presses: [] };
  } });

  const events: GameEvent[] = [], starts: SpokenLine[] = [], reads: [number, string][] = [];
  let nextAnte = false, cash = 800;
  while (!nextAnte && samples < 12000 * pots.length) {
    const t = w.tick;
    n.engine.step(1);
    const v = w.game.view!, deck = cardsOf(w.things);
    if (w.mode !== "live" || w.hands.autoplay || w.hands.presses.length || n.engine.lastInputs!.presses.length ||
        deck.length !== 52 || new Set(deck.map(c => c.id)).size !== 52 ||
        new Set(deck.map(c => c.data.rank + ":" + c.data.suit)).size !== 52)
      throw Error("Input or deck at " + t);
    for (const m of w.hands.moves) {
      if (m.do === "thing" || m.do === "show_cards_to") continue;
      reads.push([t, m.do === "push_stacks" ? "push " + m.stacks : m.do]);
      if (m.do === "cards_past_line") expect(m.cards).toEqual([0, 1, 2, 3, 4]);
      if (m.do === "show") {
        expect(t - w.hands.more.reader.showSince).toBe(Math.round(config.game.commitSeconds * config.clock.tickHz));
        expect(w.hands.right.holds).toBe("fan.You");
        expect(tablePort.playerCards(w).filter(c => c.heldBy === "right")).toHaveLength(5);
      }
    }
    for (const e of w.game.happenings) {
      events.push(e);
      if (e.kind === "move_refused") throw Error(JSON.stringify(e));
      if (e.kind === "man_tops_up") cash += e.dollars;
      if (e.kind === "ante_paid" && e.seat === "You" && e.hand === pots.length + 1) nextAnte = true;
      if (e.kind === "hand_ended" || nextAnte) {
        for (const seat of ["You", "Donnie", "Sal", "Vince"] as const)
          expect(worthOf(moneyOf(w.things, seat))).toBe(v.seats[seat].stacks);
        expect(worthOf(potOf(w.things))).toBe(v.potStacks);
      }
    }
    if (Object.values(v.seats).reduce((sum, s) => sum + s.dollars, v.potDollars) !== cash)
      throw Error("Lost cash at " + t);
    for (const line of w.talk.started) if (reaction(line.lineId)) {
      expect(line.startTick).toBe(t);
      expect(line.notLoaded).not.toBe(true);
      expect(line.endTick).toBeGreaterThan(t);
      expect(w.talk.speaking).toContainEqual(expect.objectContaining({ lineId: line.lineId, speaker: line.speaker }));
      starts.push({ ...line });
    }
  }
  const paid = events.filter(e => e.kind === "pot_ended");
  const ends = events.filter(e => e.kind === "hand_ended");
  const plays = w.sound.events.filter(e => e.action === "play" && reaction(e.id));
  console.log(JSON.stringify({ seed, style, samples, reads, pots: paid.map(p => [p.hand, p.tick, p.winners, p.potDollars]),
    ends: ends.map(e => [e.tick, e.dollarsAfter.You]), nextAnte: nextAnte && w.tick - 1, cash: w.game.view!.seats.You.dollars,
    lines: starts.map(l => [l.momentId, l.lineId, l.speaker, l.setOffTick, l.startTick, l.endTick]),
    plays: plays.map(p => [p.id, p.tick]) }));
  expect(nextAnte).toBe(true);
  expect(samples).toBe(w.tick - n.startTick);
  expect(motion.skipped).toEqual([]);
  expect(motion.notScripted).toEqual([]);
  const path = folding ? ["cards_past_line"] : calling ? ["push 1", "knock", "push 2", "show"] : ["knock", "knock", "knock", "show"];
  expect(reads.map(r => r[1])).toEqual([...pots.flatMap(() => ["push 1", ...path]), "push 1"]);
  expect(events.filter(e => e.kind === "ante_paid" && e.seat === "You")).toMatchObject(
    Array.from({ length: pots.length + 1 }, (_, i) => ({ hand: i + 1, dollars: 10, tick: reads[i * (path.length + 1)][0] })));
  expect(paid).toHaveLength(pots.length);
  expect(ends).toHaveLength(pots.length);
  let balance = 200;
  const expected = pots.flatMap((dollars, i) => {
    const hand = i + 1, winner = winners[i], rows = events.filter(e => e.hand === hand);
    const moves = rows.filter(e => e.kind === "move" && e.seat === "You");
    expect(moves).toMatchObject(folding ? [{ move: "fold", tick: reads[i * 2 + 1][0] }] : [
      { round: "before_draw", move: style, stacks: calling ? 1 : 0 },
      { round: "after_draw", move: style, stacks: calling ? 2 : 0 },
    ]);
    expect(rows.filter(e => e.kind === "cards_swapped" && e.seat === "You")).toMatchObject(folding ? [] : [{ count: 0 }]);
    expect(rows.filter(e => e.kind === "hand_shown" && e.seat === "You")).toHaveLength(folding ? 0 : 1);
    const pot = paid[i], put = calling ? 4 : 1;
    expect(pot).toMatchObject({ hand, potDollars: dollars, winners: [winner], putInStacks: { You: put },
      shares: { [winner]: dollars / 10 }, oddStacksLeft: 0 });
    expect(pot.tick).toBeGreaterThan(moves[0].tick);
    if (!folding) expect(pot.endedBy).toBe("showdown");
    expect(pot.lostAtTheEnd.includes("You")).toBe(!folding && winner !== "You");
    expect(rows.filter(e => e.kind === "pot_pushed")).toMatchObject([{ to: [winner] }]);
    balance += (winner === "You" ? dollars : 0) - put * 10;
    expect(ends[i]).toMatchObject({ hand, dollarsAfter: { You: balance } });
    const [momentId, ...lines] = replies[i];
    return lines.map(text => {
      const [lineId, speaker] = text.split(" ");
      return { momentId, lineId, speaker, setOffTick: pot.tick, what: lineId === "B2.r01" ? "cue" : "line" };
    });
  });
  expect(w.game.view!.seats.You.dollars).toBe(balance - 10);
  expect(starts).toMatchObject(expected);
  expect(plays).toMatchObject(starts.map(s => ({ id: s.lineId, tick: s.startTick })));
  for (const play of plays) expect(play.silent).not.toBe(true);
  for (const [i, line] of starts.entries()) {
    expect(line.startTick).toBeGreaterThanOrEqual(line.setOffTick!);
    if (i) expect(line.startTick).toBeGreaterThan(starts[i - 1].startTick);
  }
}, 180_000);
