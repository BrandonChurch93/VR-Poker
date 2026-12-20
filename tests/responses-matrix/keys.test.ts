// Two losses via the desktop shortcuts of hands.mouse-keys-offered. From
// the offer through both replies: no shortcuts, only hands moving the ring.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { sub } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { mouseHands } from "../../src/hands/sources/mouse";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";
import { replies } from "./reply";

beforeAll(async () => { console.log((await readTheList()).said); });

it.each(["mouse", "scripted"])("%s: lose the bankroll, stake the ring and hear both B12 replies", driver => {
  const n = startNight({ preset: "night.first", seed: 5, mode: "live", byHands: true, autoplay: false });
  const e = n.engine, w = e.world, { aim, from } = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, {
    ahead: sub(aim, from), aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9),
  });
  const script = scriptedHands(config, tablePort, e.ctx.random);
  const source = driver === "mouse" ? mouse : script;
  const keys = pokerKeys(), presses: string[] = [];
  n.setSource({ name: source.name, at(tick, world) {
    const frame = source.at(tick, world);
    return presses.length ? { ...frame, presses: [...frame.presses, ...presses.splice(0)] } : frame;
  } });
  const ring = w.things.list.find(t => t.kind === "keys")!;
  const moves: number[] = [], events: GameEvent[] = [];
  const answer = replies(w, "B12");
  let total = config.game.startMoney + 3 * config.game.menStartMoney;
  let caught = -1, released = -1, settled = -1, physical = false;
  function step(count: number, stop = () => false) {
    for (let i = 0; i < count && !stop(); i++) {
      const tick = w.tick;
      e.step(1);
      if (w.hands.autoplay || (physical && e.lastInputs!.presses.length))
        throw Error("Non-hand input at " + tick);
      for (const a of w.game.happenings) if (a.kind === "man_tops_up") {
        expect(a.dollars).toBe(config.game.menTopUp);
        total += a.dollars;
      }
      const v = w.game.view!;
      if (v.totalDollars !== total || Object.values(v.seats).reduce((s, p) => s + p.dollars, v.potDollars) !== total)
        throw Error("Cash at " + tick);
      for (const m of w.hands.moves) if (m.do === "stake_keys") moves.push(tick);
      events.push(...w.game.happenings);
      answer.sample();
      if (ring.heldBy && caught < 0) caught = tick;
      if (!ring.heldBy && caught >= 0 && released < 0) released = tick;
      if (released >= 0 && settled < 0 && tablePort.pastTheLine(w).keys) settled = tick;
    }
  }
  function prompt(what: string) {
    step(8000, () => w.game.pending?.actor === "You");
    expect(w.game.pending).toEqual({ actor: "You", what });
  }
  function point(p: Vec3) {
    const [x, y] = mouse.screenOf(p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
    mouse.push(w.tick, { type: "move", x, y });
  }
  try {
    for (const k of "abbdbbs".repeat(2)) {
      prompt(k === "a" ? "ante" : k === "b" ? "turn" : k === "d" ? "draw" : "show");
      const action = keys.press(w, k);
      expect(action).toBeTruthy();
      presses.push(action!);
      step(1);
    }
    physical = true;
    n.setSource(source);
    prompt("stake_keys");
    expect(events.filter(a => a.kind === "hand_ended").map(a => a.dollarsAfter.You)).toEqual([100, 0]);
    expect(events.filter(a => a.kind === "keys_offered")).toHaveLength(1);
    expect(w.game.view!.stage).toBe("keys_offer");
    step(600, () => answer.lines.some(l => l.lineId === "B12.05"));
    expect(answer.lines.some(l => l.lineId === "B12.05")).toBe(true);
    expect(moves).toEqual([]);
    if (driver === "mouse") {
      point(ring.p); step(20);
      mouse.push(w.tick, { type: "down" }); step(92);
      expect(ring.heldBy).toBe("left");
      point([0, config.seat.tableHeightM, .1]); step(135);
      expect(ring.heldBy).toBe("left");
      mouse.push(w.tick, { type: "up" });
    } else {
      script.add([{ do: "take", hand: "left", thing: ring.id },
        { do: "put", hand: "left", at: [0, .1] }, { do: "rest", hand: "left" }]);
    }
    step(1800);
    expect(caught).toBeGreaterThan(events.find(a => a.kind === "keys_offered")!.tick);
    expect(released).toBeGreaterThan(caught);
    expect(settled).toBeGreaterThanOrEqual(released);
    expect(moves).toEqual([settled + Math.round(config.game.commitSeconds * config.clock.tickHz)]);
    expect(events.filter(a => a.kind === "keys_staked").map(a => a.tick)).toEqual(moves);
    expect(events.some(a => a.kind === "move_refused" || a.kind === "keys_kept")).toBe(false);
    expect(script.skipped).toEqual([]);
    expect(answer.lines.filter(l => l.momentId === "B12.m02").map(l => l.lineId)).toEqual(["B12.09", "B12.10"]);
    answer.verify("B12.09", moves[0]);
    answer.verify("B12.10", moves[0]);
  } finally {
    console.log(JSON.stringify({ driver, caught, released, settled, moves, tick: w.tick,
      events: events.filter(a => /^(keys_|man_tops_up|out_of_money|hand_ended|move_refused)/.test(a.kind)),
      answers: answer.report(), pending: w.game.pending, skipped: script.skipped }));
  }
}, 120_000);
