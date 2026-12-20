// QA5 B2/B3: the same deals as pot-reactions/controllers, but only pointer,
// button and keyboard gestures. The mouse pays a two-stack call one ten at a time.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { SpokenLine, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { sub } from "../../src/hands/math";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { cardsAt, cardsOf } from "../../src/scenes/table/cards";
import { isPastLineOf, moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

const games = [
  { seed: 1060, winner: "You", dollars: 160, hands: [
    { balance: 320, moment: "B2.m01", replies: [["B2.01", "Sal"], ["B2.02", "Donnie"], ["B2.03", "Vince"]] },
    { balance: 440, moment: "B2.m03", replies: [["B2.12", "Sal"], ["B2.13", "Donnie"], ["B2.14", "Vince"], ["B2.r01", "Sal"]] },
    { balance: 560, moment: "B2.m04", replies: [["B2.15", "Sal"]] },
  ] },
  { seed: 67, winner: "Donnie", dollars: 100, hands: [
    { balance: 160, moment: "B3.m02", replies: [["B3.05", "Sal"], ["B3.07", "Vince"]] },
  ] },
];

it.each(games)("mouse: $winner takes the $dollars dollar pot, seed $seed", ({ seed, winner, dollars, hands }) => {
  const night = startNight({ seed, preset: "night.later", mode: "live", byHands: true, autoplay: false });
  const w = night.engine.world, v = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, {
    aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(v.aim, v.from),
  });
  night.setSource(mouse);
  const inputs: [number, MouseEvent][] = [], events: GameEvent[] = [], starts: SpokenLine[] = [];
  const reads: [number, string][] = [];
  const reaction = (id: string) => /^B[23]\./.test(id);
  const view = () => w.game.view!;
  function step(ticks: number, done = () => false) {
    for (let i = 0; i < ticks && !done(); i++) {
      const t = w.tick;
      night.engine.step(1);
      const deck = cardsOf(w.things);
      if (w.mode !== "live" || w.hands.autoplay || w.hands.presses.length ||
          deck.length !== 52 || new Set(deck.map(c => c.id)).size !== 52 ||
          new Set(deck.map(c => c.data.rank + ":" + c.data.suit)).size !== 52 ||
          Object.values(view().seats).reduce((n, seat) => n + seat.dollars, view().potDollars) !== 800)
        throw Error("Input, deck or money at " + t);
      for (const move of w.hands.moves) {
        if (move.do === "thing" || move.do === "show_cards_to") continue;
        reads.push([t, move.do === "push_stacks" ? "push " + move.stacks : move.do]);
        if (move.do === "show") {
          expect(t - w.hands.more.reader.showSince).toBe(Math.round(config.game.commitSeconds * config.clock.tickHz));
          expect(w.hands.right.holds).toBe("fan.You");
          expect(tablePort.playerCards(w).filter(c => c.heldBy === "right")).toHaveLength(5);
        }
      }
      for (const e of w.game.happenings) {
        events.push(e);
        if (e.kind === "hand_ended" || (e.kind === "ante_paid" && e.seat === "You")) {
          for (const seat of ["You", "Donnie", "Sal", "Vince"] as const)
            expect(worthOf(moneyOf(w.things, seat)), seat + " at " + t).toBe(view().seats[seat].stacks);
          expect(worthOf(potOf(w.things))).toBe(view().potStacks);
        }
      }
      for (const l of w.talk.started) if (reaction(l.lineId)) {
        expect(l.startTick).toBe(t);
        expect(l.notLoaded).not.toBe(true);
        expect(w.talk.speaking.map(s => s.lineId)).toContain(l.lineId);
        starts.push({ ...l });
      }
    }
  }
  function send(event: MouseEvent) {
    inputs.push([w.tick, event]);
    mouse.push(w.tick, event);
  }
  function point(p: Vec3, ticks: number) {
    const [x, y] = mouse.screenOf(p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
    send({ type: "move", x, y }); step(ticks);
  }
  function key(code: string) {
    send({ type: "key", code, down: true }); step(2);
    send({ type: "key", code, down: false }); step(12);
  }
  function wait(hand: number, what: string) {
    step(10000, () => w.game.pending?.actor === "You");
    expect(w.game.pending).toMatchObject({ actor: "You", what });
    expect(view().handNumber).toBe(hand);
    step(60);
  }
  function read(count: number, kind: string) {
    step(600, () => reads.length > count);
    expect(reads.slice(count).map(r => r[1])).toEqual([kind]);
  }
  function ten(x = -.065) {
    if (mouse.active() !== "left") key("Tab");
    const count = reads.length;
    const stack = moneyOf(w.things, "You").filter(t => t.kind === "stack" && t.where === "table" &&
      !t.data.path && !isPastLineOf("You", [t.p[0], t.p[2]]))
      .sort((a,b) => b.p[1] - a.p[1] || a.p[0] - b.p[0])[0];
    point(stack.p, 24); send({ type: "down" }); step(120, () => !!stack.heldBy);
    expect(stack.heldBy).toBe("left");
    step(32); point([x, config.seat.tableHeightM, .074], 64);
    expect(w.hands.left.holds).toBe(stack.id);
    send({ type: "up" }); read(count, "push 1");
  }
  function play(hand: number) {
    wait(hand, "ante"); ten();
    wait(hand, "turn"); expect(view().toCallStacks).toBe(1); ten();
    wait(hand, "draw");
    const count = reads.length;
    send({ type: "move", x: 0, y: .8 }); step(18); key("Space"); read(count, "knock");
    wait(hand, "turn"); expect(view().toCallStacks).toBe(2);
    const due = w.game.stepNumber;
    ten();
    expect(w.game.stepNumber).toBe(due);
    expect(view().player.stacksPastTheLine).toBe(1);
    step(90); ten(.04);
    wait(hand, "show");
    const before = reads.length;
    if (mouse.active() !== "right") key("Tab");
    point(cardsAt(w.things, "row", "You")[2].p, 24);
    send({ type: "down" }); step(90);
    expect(w.hands.right.holds).toBe("fan.You");
    key("KeyF"); step(60); key("KeyF"); read(before, "show");
    send({ type: "up" }); step(1);
  }
  try {
    for (let i = 1; i <= hands.length; i++) play(i);
    wait(hands.length + 1, "ante"); ten();
    expect(reads.map(r => r[1])).toEqual([...hands.flatMap(() => ["push 1", "push 1", "knock", "push 1", "push 1", "show"]), "push 1"]);
    expect(events.filter(e => e.kind === "ante_paid" && e.seat === "You")).toMatchObject(
      Array.from({ length: hands.length + 1 }, (_, i) => ({ hand: i + 1, dollars: 10 })));
    expect(view().seats.You.dollars).toBe(hands.at(-1)!.balance - 10);
    const pots = events.filter(e => e.kind === "pot_ended");
    expect(pots).toHaveLength(hands.length);
    expect(events.filter(e => e.kind === "move_refused")).toMatchObject(hands.map((_, i) =>
      ({ hand: i + 1, tick: reads[i * 6 + 3][0], reason: "too_few" })));
    const expected = hands.flatMap(({ balance, moment, replies }, i) => {
      const hand = i + 1, pot = pots[i], rows = events.filter(e => e.hand === hand);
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
    expect(starts).toMatchObject(expected);
    const plays = w.sound.events.filter(a => a.action === "play" && reaction(a.id));
    expect(plays).toMatchObject(starts.map(s => ({ id: s.lineId, tick: s.startTick })));
    for (const p of plays) expect(p.silent).not.toBe(true);
    for (const [i, l] of starts.entries()) {
      expect(l.startTick).toBeGreaterThanOrEqual(l.setOffTick!);
      expect(l.endTick).toBeGreaterThan(l.startTick);
      if (i) expect(l.startTick).toBeGreaterThan(starts[i-1].startTick);
    }
  } finally {
    console.log(JSON.stringify({ seed, tick: w.tick, inputs, reads, pending: w.game.pending, active: mouse.active(),
      holds: [w.hands.left.holds, w.hands.right.holds], remaining: view().seats.You.dollars,
      pots: events.filter(e => e.kind === "pot_ended").map(e => [e.tick, e.potDollars, e.winners]),
      starts: starts.map(l => [l.lineId, l.setOffTick, l.startTick]) }));
  }
}, 120_000);
