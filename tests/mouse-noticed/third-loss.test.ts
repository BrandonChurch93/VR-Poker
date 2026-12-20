// kit/02 row 5: the third lost pot, even when the player folded. It is
// neither a showdown loss nor the later fifth/eighth-fold response.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { SpokenLine, Vec3 } from "../../src/core/world";
import type { PotEnded } from "../../src/game/events";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { cardsAt } from "../../src/scenes/table/cards";
import { moneyOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

function mouseTable() {
  const night = startNight({ mode: "live", preset: "night.first", seed: 2, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const mouse = mouseHands(config, tablePort);
  let samples = 0;
  night.setSource({ name: "mouse", at(t, world) {
    const input = mouse.at(t, world);
    if (input.presses.length) throw Error("Unexpected named input at " + t);
    samples++;
    return input;
  } });
  const ante: number[] = [], pushed: number[] = [], folds: number[] = [], crossed: number[] = [];
  const pots: PotEnded[] = [], lines: SpokenLine[] = [];
  const began = w.tick;
  let cash = 800;
  const step = (ticks: number, done = () => false) => {
    for (let i = 0; i < ticks && !done(); i++) {
      const t = w.tick;
      engine.step(1);
      for (const move of w.hands.moves) {
        if (move.do === "push_stacks") {
          expect(move.stacks).toBe(1);
          pushed.push(t);
        } else if (move.do === "cards_past_line") {
          expect(move.cards).toEqual([0, 1, 2, 3, 4]);
          crossed.push(t);
        } else if (move.do !== "thing") throw Error("Unexpected move " + move.do);
      }
      for (const event of w.game.happenings) {
        if (event.kind === "move_refused") throw Error(JSON.stringify(event));
        if (event.kind === "man_tops_up") cash += event.dollars;
        if (event.kind === "ante_paid" && event.seat === "You") {
          expect(event.dollars).toBe(10);
          ante.push(event.tick);
        }
        if (event.kind === "move" && event.seat === "You") {
          expect(event.move).toBe("fold");
          folds.push(event.tick);
        }
        if (event.kind === "pot_ended") {
          expect(event.winners).not.toContain("You");
          expect(event.lostAtTheEnd).not.toContain("You");
          expect(event.putInStacks.You).toBe(1);
          pots.push(event);
        }
      }
      const v = w.game.view!;
      if (w.mode !== "live" || w.hands.autoplay || v.seats.You.dollars !== 200 - 10 * ante.length ||
          Object.values(v.seats).reduce((sum, seat) => sum + seat.dollars, v.potDollars) !== cash)
        throw Error("Seat or cash mismatch at " + t);
      for (const line of w.talk.started) {
        if (line.lineId.startsWith("B4.")) expect(line.momentId).toBe("B4.m03");
        if (!line.lineId.startsWith("B3.")) continue;
        lines.push({ ...line });
        expect(line.startTick).toBe(t);
        expect(line.notLoaded).not.toBe(true);
        expect(w.talk.speaking.some(l => l.lineId === line.lineId && l.speaker === line.speaker)).toBe(true);
      }
    }
  };
  const send = (event: MouseEvent) => mouse.push(w.tick, event);
  let x = 0, y = 0;
  function point(target: Vec3, duration: number) {
    const [a, b] = mouse.screenOf(target)!;
    expect(Math.max(Math.abs(a), Math.abs(b))).toBeLessThanOrEqual(1);
    for (let i = 1; i <= duration; i++) {
      const p = i / duration, f = p * p * (3 - 2 * p);
      send({ type: "move", x: x + (a - x) * f, y: y + (b - y) * f });
      step(1);
    }
    x = a; y = b;
    step(50);
  }
  function carry(id: string, from: Vec3, to: Vec3) {
    const side = id === "fan.You" ? "right" : "left";
    if (mouse.active() !== side) {
      send({ type: "key", code: "Tab", down: true }); step(2);
      send({ type: "key", code: "Tab", down: false }); step(12);
    }
    point(from, 60);
    send({ type: "down" });
    step(130, () => w.hands[side].holds === id);
    expect(w.hands[side].holds).toBe(id);
    step(70);
    if (id === "fan.You") expect(tablePort.playerCards(w).filter(c => c.heldBy === side)).toHaveLength(5);
    point(to, 85);
    send({ type: "up" });
    step(160, () => w.hands[side].holds === null);
    expect(w.hands[side].holds).toBeNull();
    step(100);
  }
  function wait(hand: number, what: "ante" | "turn") {
    step(12000, () => w.game.pending?.actor === "You" && w.game.pending.what === what);
    expect(w.game.pending).toMatchObject({ actor: "You", what });
    expect(w.game.view!.handNumber).toBe(hand);
    const cards = w.things.list.filter(t => t.kind === "card");
    expect(cards).toHaveLength(52);
    expect(new Set(cards.map(c => c.data.rank + ":" + c.data.suit)).size).toBe(52);
    step(60);
  }
  function lose(hand: number) {
    wait(hand, "ante");
    const stack = moneyOf(w.things, "You").filter(t => t.kind === "stack" && t.where === "table" && !t.data.path)
      .sort((a,b) => b.p[1] - a.p[1] || a.p[0] - b.p[0])[0];
    carry(stack.id, stack.p, [-.065, config.seat.tableHeightM, .074]);
    wait(hand, "turn");
    expect(ante).toHaveLength(hand);
    expect(ante).toEqual(pushed);
    expect(cardsAt(w.things, "row", "You")).toHaveLength(5);
    carry("fan.You", tablePort.shape(w, "fan.You")!.p, [0, config.seat.tableHeightM, .06]);
    step(500, () => folds.length === hand);
    expect(folds).toHaveLength(hand);
    expect(folds).toEqual(crossed);
    expect(lines).toHaveLength(0);
    step(12000, () => pots.length === hand);
    expect(pots).toHaveLength(hand);
    const pot = pots[hand - 1];
    expect(pot.hand).toBe(hand);
    expect(pot.tick).toBeGreaterThan(folds[hand - 1]);
    expect(ante[hand - 1]).toBeLessThan(folds[hand - 1]);
    if (hand < 3) expect(lines).toHaveLength(0);
    expect(samples).toBe(w.tick - began);
  }
  function checkReply() {
    step(3000, () => lines.length > 0);
    expect(lines).toMatchObject([{ speaker: "Donnie", momentId: "B3.m03", lineId: "B3.09", setOffTick: pots[2].tick }]);
    expect(lines[0].startTick).toBeGreaterThanOrEqual(pots[2].tick);
    step(lines[0].endTick - w.tick + 1);
    expect(lines).toHaveLength(1);
    const plays = w.sound.events.filter(a => a.kind === "line" && a.action === "play" && a.id.startsWith("B3."));
    expect(plays).toMatchObject([{ id: "B3.09", tick: lines[0].startTick }]);
    expect(plays[0].silent).not.toBe(true);
    expect(samples).toBe(w.tick - began);
  }
  function report() {
    console.log("Mouse losses", JSON.stringify({ samples, ante, pushed, folds, crossed,
      pots: pots.map(p => [p.hand, p.tick, p.winners, p.potDollars]),
      lines: lines.map(l => [l.momentId, l.lineId, l.speaker, l.setOffTick, l.startTick, l.endTick]) }));
  }
  return { lose, checkReply, report };
}

describe.sequential("Mouse: Donnie notices the third lost pot, not the third fan release", () => {
  let table: ReturnType<typeof mouseTable>;
  let verified = 0;
  beforeAll(async () => {
    console.log((await readTheList()).said);
    expect(config.game.triggers.lossesInARow).toBe(3);
    table = mouseTable();
  });

  // Keep one uninterrupted night. A filtered run must play and check every
  // missing hand via the mouse too; never seed a loss counter.
  function through(hand: number) {
    try {
      while (verified < hand) {
        table.lose(verified + 1);
        verified++;
      }
      if (hand === 3) table.checkReply();
    } finally {
      table.report();
    }
  }
  it("first folded pot: no showdown-loss remark", () => through(1));
  it("second folded pot: no early streak remark", () => through(2));
  it("third folded pot: Donnie speaks B3.09 from settlement", () => through(3));
});
