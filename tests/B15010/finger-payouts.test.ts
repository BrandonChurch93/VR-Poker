// Live, uninterrupted nights. The planner chooses wrist paths only. The
// source below drops even the scripted destination on a release.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { HandInput, InputSource, SpokenLine, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { playerHands } from "../../src/hands/player-script";
import { sub } from "../../src/hands/math";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { cardsAt, cardsOf } from "../../src/scenes/table/cards";
import { isPastLineOf, moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

const first = ["B2.m01", "B2.01 Sal", "B2.02 Donnie", "B2.03 Vince"];
const fingers = [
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
const cases = [...fingers.map(c => ({ ...c, device: "finger" })), { ...fingers[3], device: "mouse" }];

// A second, independent route for the two small pots. Only desktop events:
// lift a ten, knock three times, turn the fan, show it and release.
function mouseChecks(): InputSource {
  const v = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, {
    aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(v.aim, v.from),
  });
  let last = -1;
  return { name: "mouse", at(tick, w) {
    const step = w.game.pending;
    if (step?.actor === "You" && w.game.stepNumber !== last && tick >= w.game.waitingSince + 60) {
      last = w.game.stepNumber;
      let t = tick;
      function key(code: string) {
        mouse.push(t, { type: "key", code, down: true });
        mouse.push(t + 2, { type: "key", code, down: false });
        t += 14;
      }
      function point(p: Vec3) {
        const [x, y] = mouse.screenOf(p)!;
        expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
        mouse.push(t, { type: "move", x, y });
      }
      if (step.what === "ante") {
        if (mouse.active() !== "left") key("Tab");
        const stack = moneyOf(w.things, "You").filter(s => s.kind === "stack" && s.where === "table" &&
          !s.data.path && !isPastLineOf("You", [s.p[0], s.p[2]]))
          .sort((a,b) => b.p[1] - a.p[1] || a.p[0] - b.p[0])[0];
        point(stack.p);
        mouse.push(t + 24, { type: "down" });
        t += 120;
        point([-.065, config.seat.tableHeightM, .074]);
        mouse.push(t + 64, { type: "up" });
      } else if (step.what === "show") {
        if (mouse.active() !== "right") key("Tab");
        point(cardsAt(w.things, "row", "You")[2].p);
        mouse.push(t + 24, { type: "down" });
        t += 114;
        key("KeyF");
        t += 60;
        key("KeyF");
        mouse.push(t + 120, { type: "up" });
      } else {
        mouse.push(t, { type: "move", x: 0, y: .8 });
        t += 18;
        key("Space");
      }
    }
    return mouse.at(tick, w);
  } };
}

const pose = ({ tracked, wrist, pinch, curl, joints }: HandInput): HandInput => {
  if (!tracked || joints?.length !== 25 * 7) throw Error("Missing fingers");
  return { tracked, wrist, pinch, curl, joints };
};
const reaction = (id: string) => /^B[23]\./.test(id);

it.each(cases)("$device $style, seed $seed: from ante through the next hand", ({ device, seed, style, winners, pots, replies }) => {
  const folding = style === "fold", calling = style === "call";
  const n = startNight({ mode: "live", preset: folding ? "night.first" : "night.later", seed, byHands: true, autoplay: false });
  const w = n.engine.world;
  expect(n.seed).toBe(seed);
  const motion = device === "mouse" ? null : playerHands(config, tablePort, n.engine.ctx.random, {
    fingersOnly: true,
    override(step, view, retries) {
      if (retries) throw Error(JSON.stringify([seed, w.tick, step]));
      if (step.what === "ante") return { do: "push_stacks", stacks: config.game.anteStacks };
      if (folding) return { do: "cards_past_line", cards: [] };
      if (step.what === "show") return { do: "show" };
      if (step.what === "draw" || !view.toCallStacks) return { do: "knock" };
      return { do: "push_stacks", stacks: view.toCallStacks };
    },
  });
  let samples = 0;
  const source: InputSource = motion ? { name: "scripted", at(tick, world) {
    const { head, hands } = motion.at(tick, world);
    return { tick, head, hands: { left: pose(hands.left), right: pose(hands.right) }, presses: [] };
  } } : mouseChecks();
  n.setSource({ name: source.name, at(tick, world) {
    samples++;
    return source.at(tick, world);
  } });

  const events: GameEvent[] = [], starts: SpokenLine[] = [], reads: [number, string][] = [];
  const runs: { hand: number; wins: number; showdownLosses: number; folds: number; talkNonWinsDerived: number }[] = [];
  let nonWins = 0;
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
      if (e.kind === "pot_ended") {
        // Talk's private counter counts all non-wins (talk/engine.ts, pot.end),
        // unlike the game's showdown-only losses. Verify its effect via starts.
        nonWins = e.winners.includes("You") ? 0 : nonWins + 1;
        const p = v.player;
        runs.push({ hand: e.hand, wins: p.winsInARow, showdownLosses: p.lossesInARow,
          folds: p.foldsInARow, talkNonWinsDerived: nonWins });
        expect(p).toMatchObject({ winsInARow: winners[e.hand - 1] === "You" ? e.hand : 0,
          lossesInARow: !folding && winners[e.hand - 1] !== "You" ? e.hand : 0, foldsInARow: folding ? e.hand : 0 });
      }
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
  console.log(JSON.stringify({ seed, device, style, samples, reads, runs, pots: paid.map(p => [p.hand, p.tick, p.winners, p.potDollars]),
    ends: ends.map(e => [e.tick, e.dollarsAfter.You]), nextAnte: nextAnte && w.tick - 1, cash: w.game.view!.seats.You.dollars,
    lines: starts.map(l => [l.momentId, l.lineId, l.speaker, l.setOffTick, l.startTick, l.endTick]),
    plays: plays.map(p => [p.id, p.tick]) }));
  expect(nextAnte).toBe(true);
  expect(samples).toBe(w.tick - n.startTick);
  if (motion) {
    expect(motion.skipped).toEqual([]);
    expect(motion.notScripted).toEqual([]);
  }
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
