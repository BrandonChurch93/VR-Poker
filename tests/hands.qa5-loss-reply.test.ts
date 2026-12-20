// Product 5, kit/02 B3: You lose. The table must hear the hands, not a shortcut.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { SpokenLine, Vec3 } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { cardsAt } from "../src/scenes/table/cards";
import { moneyOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const commit = Math.round(config.game.commitSeconds * config.clock.tickHz);

it.each(["mouse", "scripted"])("%s: losing a small pot after showing earns Donnie's reply", source => {
  const n = startNight({ preset: "night.first", seed: 2, mode: "live", byHands: true, autoplay: false });
  const e = n.engine, w = e.world, m = mouseHands(config, tablePort);
  const h = scriptedHands(config, tablePort, e.ctx.random);
  n.setSource(source === "mouse" ? m : h);
  const events: GameEvent[] = [], lines: SpokenLine[] = [], speaking = new Set<string>();
  const reads: [string, number][] = [], prompts: unknown[] = [];
  const plays = () => w.sound.events.filter(a => a.kind === "line" && a.action === "play" && a.id.startsWith("B3."));
  let facing = -1, contact = 0, checked = 0;
  const step = (count: number, stop = () => false) => {
    for (let i = 0; i < count && !stop(); i++) {
      const t = w.tick;
      e.step(1);
      const deck = w.things.list.filter(a => a.kind === "card");
      if (w.hands.autoplay || w.mode !== "live" || deck.length !== 52 ||
          new Set(deck.map(a => a.id)).size !== 52 || new Set(deck.map(a => a.data.rank + ":" + a.data.suit)).size !== 52 ||
          Object.values(w.game.view!.seats).reduce((sum, s) => sum + s.dollars, w.game.view!.potDollars) !== 800)
        throw Error("seat, cards or money at " + t);
      checked++;
      for (const move of w.hands.moves) if (move.do !== "thing" && move.do !== "show_cards_to") reads.push([move.do, t]);
      if (w.hands.right.holds === "fan.You" && tablePort.playerCards(w).filter(c => c.heldBy === "right").length === 5) contact++;
      const since = w.hands.more.reader.showSince;
      if (since >= 0 && facing < 0) facing = since;
      events.push(...w.game.happenings);
      for (const line of w.talk.started) if (line.lineId.startsWith("B3.")) {
        expect(line.startTick).toBe(t);
        lines.push({ ...line });
      }
      for (const line of w.talk.speaking) if (line.lineId.startsWith("B3.")) speaking.add(line.lineId);
    }
  };
  const send = (event: MouseEvent) => m.push(w.tick, event);
  const aim = (p: Vec3, ticks: number) => {
    const [x, y] = m.screenOf(p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
    send({ type: "move", x, y }); step(ticks);
  };
  const key = (code: string) => {
    send({ type: "key", code, down: true }); step(2);
    send({ type: "key", code, down: false }); step(2);
  };
  let previous = -1;
  function wait(what: string) {
    step(6000, () => w.game.pending?.actor === "You" && w.game.stepNumber !== previous);
    previous = w.game.stepNumber;
    const view = w.game.view!;
    prompts.push([w.tick, w.game.pending?.what, view.stage, view.toCallStacks, view.seats.You.handKind, view.seats.You.cards.map(c => c.rank)]);
    expect(w.game.pending).toMatchObject({ actor: "You", what });
    expect(view.handNumber).toBe(1);
  }
  function knock() {
    const count = reads.length;
    if (source === "mouse") {
      send({ type: "move", x: 0, y: .8 }); step(18);
      key("Space");
    } else h.add([{ do: "knock", hand: "right" }, { do: "rest", hand: "right" }]);
    step(240, () => reads.length > count);
    expect(reads[count]?.[0]).toBe("knock");
  }
  try {
    wait("ante"); step(30);
    const stack = moneyOf(w.things, "You").filter(t => t.kind === "stack" && t.where === "table" && !t.data.path)
      .sort((a,b) => b.p[1] - a.p[1] || a.p[0] - b.p[0])[0];
    if (source === "mouse") {
      aim(stack.p, 16); send({ type: "down" }); step(90, () => !!stack.heldBy);
      expect(stack.heldBy).toBeTruthy();
      step(12); aim([-.065, config.seat.tableHeightM, .074], 55); send({ type: "up" });
    } else {
      h.add([{ do: "take", hand: "left", thing: stack.id }, { do: "put", hand: "left", at: [-.065, .074] },
        { do: "rest", hand: "left" }]);
      step(160, () => !!stack.heldBy);
      expect(stack.heldBy).toBe("left");
    }
    wait("turn"); expect(w.game.view!.toCallStacks).toBe(0); knock();
    wait("draw");
    const look = () => {
      if (source === "mouse") {
        if (m.active() !== "right") { key("Tab"); step(10); }
        const cards = cardsAt(w.things, "row", "You");
        expect(cards).toHaveLength(5);
        aim(cards[2].p, 20); send({ type: "down" }); step(90); key("KeyF"); step(70);
      } else {
        h.add([{ do: "take", hand: "right", thing: "fan.You" }, { do: "look", hand: "right" }]);
        step(260, () => h.idle());
      }
    };
    look();
    expect(w.hands.right.holds).toBe("fan.You");
    const old = tablePort.playerCards(w).find(c => c.place === 1)!.id;
    if (source === "mouse") {
      key("Tab"); step(6); send({ type: "up" }); step(12);
      aim(w.things.list.find(t => t.id === old)!.p, 32);
      send({ type: "down" }); step(110);
      expect(w.hands.left.holds).toBe(old);
      aim([-.07, config.seat.tableHeightM, .085], 60); send({ type: "up" });
      aim([-.25, config.seat.tableHeightM, .38], 12);
    } else {
      h.add([{ do: "pull", hand: "left", card: 1 }, { do: "put", hand: "left", at: [-.07, .085] },
        { do: "rest", hand: "left" }]);
      step(240, () => w.hands.left.holds === old);
      expect(w.hands.left.holds).toBe(old);
    }
    wait("turn");
    expect(tablePort.playerCards(w).map(c => c.id)).not.toContain(old);
    expect(w.game.view!.toCallStacks).toBe(0);
    if (source === "mouse") {
      key("Tab"); step(10); aim([0, config.seat.tableHeightM, .42], 22);
      send({ type: "down" }); step(100); send({ type: "up" }); step(100);
    } else {
      h.add([{ do: "put", hand: "right", at: [0, .42] }, { do: "rest", hand: "right" }]);
      step(300, () => h.idle());
    }
    expect(w.hands.right.holds).toBeNull();
    knock();
    wait("show");
    look();
    expect(w.hands.right.holds).toBe("fan.You");
    expect([lines, plays(), events.filter(a => a.kind === "pot_ended")]).toEqual([[], [], []]);
    if (source === "mouse") key("KeyF");
    else h.add([{ do: "show", hand: "right", seconds: 2.4 }, { do: "look", hand: "right" }]);
    step(5000, () => events.some(a => a.kind === "hand_ended")); step(480);
    expect(h.skipped).toEqual([]);
    expect(events.filter(a => a.kind === "move_refused")).toEqual([]);
    expect(reads.map(([a]) => a)).toEqual(["push_stacks", "knock", "cards_past_line", "knock", "show"]);
    expect(events.filter(a => a.kind === "move" && a.seat === "You").map(a => a.kind === "move" && a.move)).toEqual(["check", "check"]);
    expect(events.filter(a => a.kind === "cards_swapped" && a.seat === "You")).toMatchObject([{ count: 1 }]);
    expect(facing).toBeGreaterThan(0);
    expect(contact).toBeGreaterThan(commit);
    expect(reads.at(-1)).toEqual(["show", facing + commit]);
    expect(events.filter(a => a.kind === "hand_shown" && a.seat === "You")).toMatchObject([{ tick: facing + commit }]);
    const pot = events.find(a => a.kind === "pot_ended")!;
    expect(pot).toMatchObject({ endedBy: "showdown", potDollars: 40 });
    expect(pot.winners).not.toContain("You");
    expect(pot.lostAtTheEnd).toContain("You");
    expect(events.filter(a => a.kind === "pot_pushed")).toMatchObject([{ to: pot.winners }]);
    expect(events.filter(a => a.kind === "hand_ended")).toMatchObject([{ dollarsAfter: { You: 190 } }]);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ what: "line", momentId: "B3.m01", lineId: "B3.01", speaker: "Donnie", setOffTick: pot.tick });
    expect(lines[0].startTick).toBeGreaterThanOrEqual(pot.tick);
    expect(lines[0].notLoaded).not.toBe(true);
    expect([...speaking]).toEqual(["B3.01"]);
    expect(plays()).toHaveLength(1);
    expect(plays()[0]).toMatchObject({ id: "B3.01", tick: lines[0].startTick });
    expect(plays()[0].silent).not.toBe(true);
  } finally {
    console.log(JSON.stringify({ source, checked, prompts, reads, contact, facing, lines,
      plays: plays().map(a => [a.id, a.tick, a.silent]),
      events: events.filter(a => ["move", "move_refused", "cards_swapped", "hand_shown", "pot_ended", "pot_pushed", "hand_ended"].includes(a.kind)) }));
  }
}, 85_000);
