// C2, live room.v1. Move the pointer, lean, press, sit back and tip.
// The bottle stays in hand. No wrist poses, poker commands or dialogue input.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { SpokenLine } from "../src/core/world";
import { sub } from "../src/hands/math";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { deckCards } from "../src/scenes/table/cards";
import { litresOf, POUR } from "../src/scenes/table/pour";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

it.each(["You", "Sal", "Vince"] as const)("C2: live mouse pours for %s without paying the ante", who => {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const { aim, from } = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, {
    ahead: sub(aim, from), aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9),
  });
  night.setSource(mouse);
  engine.step(268);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  const bottle = w.things.list.find(t => t.id === "whiskey_bottle")!;
  const glass = w.things.list.find(t => t.id === "glass." + who)!;
  const fill = () => Number(glass.data.fill);
  const start = fill(), stock = Number(bottle.data.fill);
  const gained = () => (fill() - start) * litresOf(glass.kind);
  const wet = () => Number(bottle.data.wetL ?? 0);
  const deck = () => deckCards(w.things).map(t => [t.id, t.data.index, t.data.slot, t.where, t.heldBy, t.p, t.q]);
  const cards = structuredClone(deck());
  expect(cards).toHaveLength(52);
  const poker = () => {
    const { handNumber, phase, stage, round, turn, turnStartedTick, potStacks, betStacks, seats } = w.game.view!;
    return JSON.stringify([w.game.stepNumber, w.game.pending, handNumber, phase, stage, round, turn,
      turnStartedTick, potStacks, betStacks, Object.values(seats).map(s => s.dollars)]);
  };
  const before = poker(), sent: unknown[] = [], cues: string[] = [], moves: string[] = [];
  const events: string[] = [], lines: SpokenLine[] = [], plays: string[] = [];
  let poured = -1, over = -1, firstWet = -1, x = 0, y = -0.2;
  const step = (count = 1) => {
    for (let i = 0; i < count; i++) {
      const tick = w.tick;
      engine.step(1);
      if (w.hands.autoplay || engine.lastInputs!.presses.length || poker() !== before)
        throw Error("Input or poker changed at " + tick);
      if (!(fill() >= start && fill() <= 1)) throw Error("Glass fill " + fill() + " at " + tick);
      if (wet() > 0 && firstWet < 0) firstWet = tick;
      for (const h of w.things.happened) {
        if (h.what !== "activity" || !h.cue?.startsWith("pour.")) continue;
        expect([h.id, h.on, bottle.heldBy, w.hands.right.holds]).toEqual([bottle.id, who, "right", bottle.id]);
        cues.push(h.cue + "@" + tick);
        if (h.cue === "pour.overfill") {
          over = tick;
          expect([glass.data.overAt, fill(), firstWet]).toEqual([tick, 1, tick]);
        } else {
          poured = tick;
          expect(gained()).toBeGreaterThanOrEqual(POUR.saidAtL);
          expect(wet()).toBe(0);
        }
      }
      for (const m of w.hands.moves) {
        if (m.do === "thing" && m.name.startsWith("pour.")) moves.push(m.name + "@" + m.happenedTick);
        if (m.do === "pour_for") moves.push("for:" + m.man + "@" + tick);
      }
      for (const e of w.game.happenings) {
        if (e.kind === "thing_done" && e.name.startsWith("pour.")) {
          expect(e.tick).toBe(e.happenedTick);
          events.push(e.name + "@" + e.tick);
        }
        if (e.kind === "drink_poured_for") {
          expect(e.plainForHands).toBe(config.game.pourTellHands);
          events.push("for:" + e.man + "@" + e.tick);
        }
      }
      for (const l of w.talk.started) if (l.lineId.startsWith("C2.")) {
        expect(l.startTick).toBe(tick);
        expect(l.notLoaded).not.toBe(true);
        if (l.lineId === "C2.09") expect([bottle.data.pourTo, bottle.data.pourInTick]).toEqual([glass.id, tick]);
        lines.push(l);
      }
      for (const e of w.sound.events) if (e.tick === tick && e.action === "play" && !e.silent &&
        (e.id.startsWith("C2.") || e.id === "pour.overflow" || e.id === "pour.glug")) plays.push(e.id + "@" + tick);
    }
  };
  const send = (event: MouseEvent) => mouse.push(w.tick, event);
  const key = (code: string, down: boolean) => {
    sent.push([w.tick, code, down]);
    send({ type: "key", code, down });
  };
  const point = (t: typeof glass, ticks: number) => {
    const screen = mouse.screenOf(t.p);
    expect(screen).not.toBeNull();
    expect(Math.max(...screen!.map(Math.abs))).toBeLessThanOrEqual(1);
    sent.push([w.tick, t.id, screen, ticks]);
    const a = x, b = y;
    for (let i = 1; i <= ticks; i++) {
      x = a + (screen![0] - a) * i / ticks;
      y = b + (screen![1] - b) * i / ticks;
      send({ type: "move", x, y });
      step();
    }
  };
  point(bottle, 24); step(10);
  key("KeyE", true); step(60);
  point(bottle, 18); step(10);
  sent.push([w.tick, "down"]); send({ type: "down" });
  for (let i = 0; i < 150 && !bottle.heldBy; i++) step();
  expect(bottle.heldBy).toBe("right");
  step(20); key("KeyE", false); step(90);
  point(glass, 24); step(10);
  // Let Sal finish the ante reminder so his answer can start during the pour.
  if (who === "Sal") step(120);
  key("KeyT", true);
  const own = who === "You";
  for (let i = 0; i < 400 && (own ? wet() === 0 : gained() < POUR.saidAtL); i++) step();
  if (who === "Sal") step(30); // another half second of pouring, still short of full
  const released = w.tick;
  key("KeyT", false); step(own ? 1200 : 600);
  const lost = (stock - Number(bottle.data.fill)) * litresOf(bottle.kind);
  const said = lines.map(l => [l.lineId, l.speaker, l.setOffTick, l.startTick, l.endTick, l.cutTick]);
  console.log("C2", JSON.stringify({ who, sent, start, fill: fill(), lost, into: gained(), wet: wet(),
    cues, moves, events, said, plays, tick: w.tick, pending: w.game.pending }));
  expect(poured).toBeGreaterThan(0);
  expect(Math.abs(lost - gained() - wet())).toBeLessThan(1e-9);
  expect(bottle.heldBy).toBe("right");
  expect(deck()).toEqual(cards);
  expect(night.set.shop.dispatchedEvents().filter(e => e.event.startsWith("hands.drink."))).toHaveLength(0);
  expect(cues).toEqual(own ? ["pour.own@" + poured, "pour.overfill@" + over] : ["pour.for@" + poured]);
  expect(moves).toEqual(own ? cues : ["for:" + who + "@" + poured]);
  expect(events).toEqual(moves);
  if (own) {
    expect(over).toBeGreaterThan(poured);
    expect(wet()).toBeGreaterThan(0);
    expect(bottle.data.wetOn).toBe("felt");
    expect(Math.hypot(Number(bottle.data.wetX) - glass.p[0], Number(bottle.data.wetZ) - glass.p[2])).toBeLessThan(1e-6);
  } else {
    expect(wet()).toBe(0);
    // The event names the future hands; plainLeft also counts this open hand.
    expect(w.game.view!.stage).not.toBe("none");
    expect(w.game.view!.seats[who].plainTellHandsLeft).toBe(config.game.pourTellHands + 1);
  }
  expect(lines.map(l => [l.lineId, l.speaker, l.momentId, l.setOffTick])).toEqual(own ? [
    ["C2.01", "Sal", "C2.m01", poured], ["C2.03", "Sal", "C2.m02", over],
    ["C2.04", "Vince", "C2.m02", over], ["C2.05", "Sal", "C2.m02", over],
  ] : [[who === "Sal" ? "C2.09" : "C2.10", who, who === "Sal" ? "C2.m03" : "C2.m04", poured]]);
  expect(plays.filter(s => s.startsWith("C2."))).toEqual(lines.map(l => l.lineId + "@" + l.startTick));
  expect(plays.filter(s => s.startsWith("pour."))).toEqual(own ?
    ["pour.glug@" + poured, "pour.overflow@" + over] : ["pour.glug@" + poured]);
  if (who === "Sal") expect(lines[0].startTick).toBeLessThan(released);
  for (const l of lines) {
    expect(l.cutTick).toBeNull();
    expect(l.endTick).toBeLessThan(w.tick);
  }
}, 90000);
