// kit/02: a free fold (B4.07) is not the fifth/eighth consecutive fold response.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { SpokenLine, Vec3 } from "../src/core/world";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { cardsAt } from "../src/scenes/table/cards";
import { moneyOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

it.each(["mouse", "scripted"])("%s: Sal answers consecutive physical folds on five and eight", source => {
  const night = startNight({ preset: "night.first", seed: 2, mode: "live", byHands: true, autoplay: false });
  const e = night.engine, w = e.world;
  const m = mouseHands(config, tablePort), h = scriptedHands(config, tablePort, e.ctx.random);
  night.setSource(source === "mouse" ? m : h);
  const lines: SpokenLine[] = [], plays: [string, number][] = [];
  const folds: number[] = [], free: number[] = [], paid: number[] = [], ended: number[] = [];
  const crossed: number[] = [], pushed: number[] = [];
  let total = 800, checked = 0;
  const step = (ticks: number, done = () => false) => {
    for (let i = 0; i < ticks && !done(); i++) {
      const t = w.tick;
      e.step(1);
      for (const a of w.hands.moves) {
        if (a.do === "cards_past_line") {
          expect(a.cards).toEqual([0, 1, 2, 3, 4]);
          crossed.push(t);
        } else if (a.do === "push_stacks") {
          expect(a.stacks).toBe(1);
          pushed.push(t);
        } else if (a.do !== "thing") throw Error("unexpected " + a.do + " at " + t);
      }
      for (const a of w.game.happenings) {
        if (a.kind === "man_tops_up") total += a.dollars;
        if (a.kind === "move_refused") throw Error(JSON.stringify(a));
        if (a.kind === "ante_paid" && a.seat === "You") {
          expect(a.dollars).toBe(10);
          paid.push(a.tick);
        }
        if (a.kind === "move" && a.seat === "You") {
          expect(a.move).toBe("fold");
          folds.push(a.tick);
          if (a.foldedWhenCheckWasFree) free.push(a.tick);
        }
        if (a.kind === "hand_ended") {
          ended.push(a.tick);
          expect(a.dollarsAfter.You).toBe(200 - 10 * ended.length);
        }
      }
      const view = w.game.view!, cards = w.things.list.filter(a => a.kind === "card");
      if (w.mode !== "live" || w.hands.autoplay || cards.length !== 52 ||
          new Set(cards.map(a => a.id)).size !== 52 ||
          new Set(cards.map(a => a.data.rank + ":" + a.data.suit)).size !== 52 ||
          Object.values(view.seats).reduce((sum, seat) => sum + seat.dollars, view.potDollars) !== total ||
          view.seats.You.dollars !== 200 - paid.length * 10)
        throw Error("cash/cards/live at " + t + " total=" + total + " you=" + view.seats.You.dollars);
      checked++;
      for (const line of w.talk.started) if (line.lineId.startsWith("B4.")) {
        lines.push({ ...line });
        expect(line.startTick).toBe(t);
        expect(line.notLoaded).not.toBe(true);
        expect(w.talk.speaking.some(l => l.lineId === line.lineId)).toBe(true);
        const play = w.sound.events.filter(s => s.kind === "line" && s.action === "play" && s.id === line.lineId && s.tick === t);
        expect(play).toHaveLength(1);
        expect(play[0].silent).not.toBe(true);
        plays.push([line.lineId, t]);
      }
    }
  };
  const send = (event: MouseEvent) => m.push(w.tick, event);
  let px = 0, py = 0;
  const aim = (p: Vec3, ticks: number) => {
    const [x, y] = m.screenOf(p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
    for (let i = 1; i <= ticks; i++) {
      const u = i / ticks, a = u * u * (3 - 2 * u);
      send({ type: "move", x: px + (x - px) * a, y: py + (y - py) * a });
      step(1);
    }
    px = x; py = y; step(50);
  };
  const carry = (id: string, point: Vec3, at: [number, number]) => {
    const hand = id === "fan.You" ? "right" : "left";
    if (source === "mouse") {
      if (m.active() !== hand) {
        send({ type: "key", code: "Tab", down: true }); step(2);
        send({ type: "key", code: "Tab", down: false }); step(12);
      }
      aim(point, 60); send({ type: "down" }); step(130, () => w.hands[hand].holds === id);
      expect(w.hands[hand].holds).toBe(id);
      step(70); aim([at[0], config.seat.tableHeightM, at[1]], 85); send({ type: "up" });
      step(160, () => w.hands[hand].holds === null); step(100);
    } else {
      h.add([{ do: "take", hand, thing: id }, { do: "put", hand, at }, { do: "rest", hand }]);
      step(180, () => w.hands[hand].holds === id);
      expect(w.hands[hand].holds).toBe(id);
      step(420, () => h.idle());
      expect(h.skipped).toEqual([]);
    }
  };
  const wait = (handNumber: number, what: "ante" | "turn") => {
    step(12000, () => w.game.pending?.actor === "You" && w.game.pending.what === what);
    expect(w.game.pending).toMatchObject({ actor: "You", what });
    expect(w.game.view!.handNumber).toBe(handNumber);
    step(60);
  };
  try {
    expect(config.game.triggers.foldsInARow).toEqual([5, 8]);
    for (let hand = 1; hand <= 8; hand++) {
      wait(hand, "ante");
      const stack = moneyOf(w.things, "You").filter(t => t.kind === "stack" && t.where === "table" && !t.data.path)
        .sort((a,b) => b.p[1] - a.p[1] || a.p[0] - b.p[0])[0];
      carry(stack.id, stack.p, [-.065, .074]);
      wait(hand, "turn");
      expect(paid).toHaveLength(hand);
      expect(paid).toEqual(pushed);
      expect(w.game.view!.stage).toBe("before_draw");
      const row = cardsAt(w.things, "row", "You");
      expect(row).toHaveLength(5);
      carry("fan.You", tablePort.shape(w, "fan.You")!.p, [0, .06]);
      step(500, () => folds.length === hand);
      expect(folds).toHaveLength(hand);
      expect(folds).toEqual(crossed);
      step(12000, () => ended.length === hand);
      expect(ended).toHaveLength(hand);
    }
    step(480);
    expect(lines.filter(l => l.lineId === "B4.07")).toMatchObject([{ momentId: "B4.m03", speaker: "Sal", setOffTick: folds[0] }]);
    const repeat = lines.filter(l => l.lineId !== "B4.07");
    expect(repeat.map(l => [l.momentId, l.lineId, l.speaker, l.setOffTick])).toEqual([
      ["B4.m01", "B4.01", "Sal", folds[4]], ["B4.m02", "B4.04", "Sal", folds[7]],
    ]);
    for (const line of lines) {
      expect(line.startTick).toBeGreaterThanOrEqual(line.setOffTick!);
      if (line.lineId === "B4.07") expect(free).toContain(line.setOffTick);
    }
    expect(repeat[0].startTick).toBeLessThan(folds[5]);
  } finally {
    console.log(JSON.stringify({ source, checked, total, paid, folds, free, crossed, ended,
      cards: tablePort.playerCards(w).map(c => [c.place, c.pastLine, c.onFelt, tablePort.shape(w, c.id)?.p]),
      pending: w.game.pending, held: [w.hands.left.holds, w.hands.right.holds], skipped: h.skipped,
      lines: lines.map(l => [l.momentId, l.lineId, l.speaker, l.setOffTick, l.startTick]), plays }));
  }
}, 125_000);
