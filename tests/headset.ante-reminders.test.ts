// The player's ante through the controller adapter, the reader, the dealer and the sound log.
// No move presses, named grips, direct game calls or writes into the world. Audio events are
// promises to the mixer, not proof of playback on a device.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource } from "../src/core/headset";
import { createRandom } from "../src/core/random";
import { stillInputs } from "../src/core/world";
import { scriptFor } from "../src/hands/player-script";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

import { emulatedController } from "../tools/emulator/controllers-map";

beforeAll(async () => { await readTheList(); });
const ticks = (seconds: number) => Math.round(seconds * config.clock.tickHz);
const commit = ticks(config.game.commitSeconds);
const reminders = ["A1.10", "A1.11"];

function visit(plan: "idle" | "pay" | "withdraw" | "late") {
  const seed = 93;
  const night = startNight({ preset: "night.later", seed, mode: "live", byHands: true, autoplay: false });
  const w = night.engine.world;
  const hands = scriptedHands(config, tablePort, createRandom(seed), [], { fingersOnly: true });
  const input = headsetSource((tick, world) => {
    const a = hands.at(tick, world);
    return {
      head: a.head,
      left: { ...emulatedController(a.hands.left), joints: null },
      right: { ...emulatedController(a.hands.right), joints: null },
    };
  }, stillInputs(0, config));
  night.setSource(input);
  let turn = -1, first = -1, second = -1, start = -1;
  let stack = "", read = -1, promised = -1, cleared = -1, back = -1, heldAtDeadline = false;
  const paid: number[] = [], due: number[] = [], pushes: number[] = [], raps: number[] = [];
  const lines: [string, number][] = [];
  for (let i = 0; i < 3200; i++) {
    const t = w.tick;
    if (turn >= 0 && t === start && plan !== "idle") {
      const moves = scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false);
      const pickup = moves?.find(s => s.do === "take");
      if (!moves || !pickup || pickup.do !== "take") throw Error("No ante gesture");
      stack = pickup.thing;
      // Reach back from the release pose, not all the way from the rail.
      if (plan === "withdraw") {
        hands.add([...moves.filter(s => s.do !== "rest"), pickup, { do: "rest", hand: pickup.hand }]);
      } else hands.add(moves);
    }
    night.engine.step(1);
    if (w.hands.presses.length || w.hands.autoplay) throw Error("Unexpected input at " + t);
    if (turn < 0 && w.game.pending?.actor === "You" && w.game.pending.what === "ante") {
      turn = w.game.waitingSince;
      [first, second] = config.game.anteNudgeSeconds.map(s => turn + ticks(s));
      // Offsets set only the player's reach. The boundary assertions use the actual read and grip.
      start = first - (plan === "late" ? 85 : plan === "withdraw" ? 125 : 145);
    }
    const pending = w.hands.reading.find(r => r.input.do === "push_stacks");
    if (pending && read < 0) { read = pending.sinceTick; promised = pending.commitTick; }
    // The table stops counting a stack as soon as it moves, even before the grip closes.
    if (!pending && read >= 0 && cleared < 0) cleared = t;
    if (t === first) heldAtDeadline = !!pending;
    if (read >= 0 && back < 0 && w.hands.left.holds === stack) back = t;
    for (const m of w.hands.moves) if (m.do === "push_stacks") pushes.push(t);
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") throw Error(JSON.stringify(e));
      if (e.kind === "nudge_due" && e.about === "ante") due.push(e.tick);
      if (e.kind === "ante_paid" && e.seat === "You") paid.push(e.tick);
    }
    const sal = w.men.Sal;
    if (sal.action === "nudge" && raps.at(-1) !== sal.actionSince) raps.push(sal.actionSince);
    for (const line of w.talk.started) {
      if (line.momentId === "A1.m02" || line.momentId === "A1.m03") lines.push([line.lineId, line.startTick]);
    }
    if (turn >= 0 && t > second + ticks(1.5)) break;
  }
  const plays = w.sound.events.filter(e => e.action === "play" && e.tick >= turn);
  const voice = plays.filter(e => e.kind === "line" && reminders.includes(e.id));
  const taps = plays.filter(e => e.id === "table.knock" && e.source === "seat:Sal");
  const sound = voice.map(e => [e.id, e.tick]);
  const knocks = taps.map(e => e.tick);
  console.log(plan, JSON.stringify({ turn, first, second, read, promised, cleared, back, heldAtDeadline, pushes, paid, due, lines, sound, raps, knocks }));
  expect(input.kinds()).toEqual({ left: "controller", right: "controller" });
  expect(hands.skipped).toEqual([]);
  expect(turn).toBeGreaterThan(0);
  expect(w.tick).toBeGreaterThan(second + ticks(1.5));
  expect(voice.every(e => !e.silent && e.source === "Sal.mouth" && e.gain > 0)).toBe(true);
  expect(sound).toEqual(lines);
  expect(raps).toHaveLength(due.length);
  expect(knocks).toHaveLength(due.length);
  for (const [i, tick] of due.entries()) {
    expect(raps[i]).toBeGreaterThanOrEqual(tick);
    expect(knocks[i]).toBeGreaterThanOrEqual(raps[i]);
    expect(knocks[i]).toBeLessThan(tick + ticks(1));
  }
  expect(pushes).toEqual(paid);
  return { first, second, read, promised, cleared, back, heldAtDeadline, paid, due, lines };
}

for (const plan of ["idle", "pay", "withdraw", "late"] as const) {
  it("controller ante: " + plan + " keeps speech and knocks on the game's actual reminders", () => {
    const r = visit(plan);
    if (plan === "idle") {
      expect(r.read).toBe(-1);
      expect(r.paid).toEqual([]);
      expect(r.due).toEqual([r.first, r.second]);
    } else {
      expect(r.read).toBeGreaterThan(0);
      expect(r.promised - r.read).toBe(commit);
      expect(r.promised).toBeGreaterThan(r.first);
      expect(r.heldAtDeadline).toBe(plan !== "late");
      if (plan === "withdraw") {
        expect(r.cleared).toBeGreaterThan(r.first);
        expect(r.back).toBeGreaterThanOrEqual(r.cleared);
        expect(r.back).toBeLessThan(r.promised);
        expect(r.paid).toEqual([]);
        expect(r.due).toEqual([r.cleared, r.second]);
      } else {
        expect(r.paid).toEqual([r.promised]);
        expect(r.due).toEqual(plan === "late" ? [r.first] : []);
      }
    }
    expect(r.lines).toEqual(r.due.map((tick, i) => [reminders[i], tick]));
  });
}
