// QA 4: the game asking for a nudge is not proof that anyone spoke it.
// A fresh night per wait: B6 entries are once per night. Named approach;
// physical response after full idle, named input for exact tick collisions.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptedSource } from "../src/core/inputs";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

const waits = ["turn", "draw", "show"] as const;
const hz = config.clock.tickHz;
function approach(what: typeof waits[number]) {
  const night = startNight({ preset: "night.later", seed: 2, autoplay: true });
  const { engine } = night;
  const w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random);
  night.setSource(hands);
  const waiting = () => w.game.pending?.actor === "You" && w.game.pending.what === what;
  while (!waiting() && w.tick < 12000) engine.step(1);
  expect(waiting()).toBe(true);
  w.hands.autoplay = false;
  const times = config.game.turnNudgeSeconds.map(s => w.game.waitingSince + Math.round(s * hz));
  return { engine, w, hands, times };
}

it.each(waits)("idle %s: hear B6, never auto-move, then play by hand", what => {
  const { engine, w, hands, times } = approach(what);
  const { waitingSince, stepNumber } = w.game;
  const cash = () => [w.game.view!.potStacks, w.game.view!.seats.You.stacks];
  const before = cash();
  const due: number[] = [];
  const said: string[] = [];
  const cues = new Map<string, number>();
  while (w.tick < times.at(-1)! + 30 * hz && w.game.stepNumber === stepNumber) {
    engine.step(1);
    for (const e of w.game.happenings) if (e.kind === "nudge_due" && e.about === what) due.push(e.tick);
    for (const l of w.talk.started) if (l.momentId?.startsWith("B6.")) {
      said.push(l.lineId);
      if (!cues.has(l.momentId)) cues.set(l.momentId, l.setOffTick!);
    }
  }
  expect(w.game.stepNumber).toBe(stepNumber);
  expect(cash()).toEqual(before);
  expect(due).toEqual(times);
  hands.add(what === "show" ? [
    { do: "take", hand: "right", thing: "fan.You" }, { do: "look", hand: "right" },
    { do: "show", hand: "right", seconds: config.game.commitSeconds + 0.6 },
  ] : [{ do: "knock", hand: "left" }]);
  const moves: string[] = [];
  for (let i = 0; i < 6 * hz && !moves.length; i++) {
    engine.step(1);
    for (const e of w.game.happenings) {
      if (e.kind === "move" && e.seat === "You") moves.push(e.move);
      if (e.kind === "cards_swapped" && e.seat === "You") moves.push("swap:" + e.count);
      if (e.kind === "hand_shown" && e.seat === "You") moves.push("show");
    }
  }
  console.log({ what, waitingSince, due, said, moves, tick: w.tick });
  expect(hands.skipped).toEqual([]);
  expect(moves).toEqual([{ turn: "check", draw: "swap:0", show: "show" }[what]]);
  expect(new Set(said).size).toBe(said.length);
  expect([...cues]).toEqual(times.map((tick, i) => ["B6.m0" + (i + 1), tick]));
});

// The game tries the input before telling a reminder for this tick.
// Neither a stale event nor a line from a second clock should survive.
it.each([...waits, "leave"] as const)("quiet on the first due tick: %s", action => {
  const { engine, w, times: [tick] } = approach(action === "leave" ? "draw" : action);
  engine.setSource(scriptedSource([action === "leave" ? { tick, presses: ["watch.leave"] } :
    { tick, moves: [{ do: action === "show" ? "show" : "knock" }] }], config));
  const said: string[] = [];
  const accepted: number[] = [];
  const stale: number[] = [];
  const ended: string[] = [];
  while (w.tick <= tick + (action === "leave" ? 45 : 10) * hz && !w.game.over) {
    engine.step(1);
    for (const l of w.talk.started) if (l.lineId.startsWith("B6.")) said.push(l.lineId + "@" + (w.tick - 1));
    for (const e of w.game.happenings) {
      if ((action === "turn" && e.kind === "move" && e.seat === "You" && e.move === "check") ||
          (action === "draw" && e.kind === "cards_swapped" && e.seat === "You" && e.count === 0) ||
          (action === "show" && e.kind === "hand_shown" && e.seat === "You") ||
          (action === "leave" && e.kind === "player_left" && e.midHand)) accepted.push(e.tick);
      if (e.kind === "nudge_due" && e.tick === tick) stale.push(e.tick);
      if (e.kind === "night_ended") ended.push(e.reason);
    }
  }
  console.log({ action, tick, accepted, said, ended, over: w.game.over });
  expect(accepted).toEqual([tick]);
  expect(stale).toEqual([]);
  expect(said).toEqual([]);
  if (action === "leave") {
    expect(ended).toEqual(["left"]);
    expect(w.game.over).toBe(true);
  }
});
