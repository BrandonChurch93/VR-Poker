import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ThingDone } from "../src/game/events";
import { gestureAt, gestureFree, stepGesture } from "../src/scenes/men/gesture";
import { linePoseAt } from "../src/scenes/men/lineplay";
import { notePhysical } from "../src/scenes/men/physicals";
import { usePress } from "../src/shop/gags";
import { readTheList } from "../src/sound/testing/listread";

const k = config.clock.tickHz / config.clock.puppetStepHz;
beforeAll(async () => { await readTheList(); });

// From the joined section 7 draw, 25a16062fa. A receipt suppresses a second answer.
// It wasn't proof of a first: both of these went home without ever starting.
it.each([
  ["camera", "G3.15", 3222, 3780],
  ["tonic", "G5.17", 3249, 4100],
] as const)("%s: the matching delayed line gets one full free stroke, not two", (item, id, cue, first) => {
  const n = startNight({ preset: "night.later", seed: 1987, autoplay: true, script: [
    { tick: 30, presses: ["shop.buy:" + item] },
    ...(item === "tonic" ? [{ tick: cue - 246, presses: [usePress({ item, kind: "open" })] }] : []),
    ...(["Sal", "Vince", "Donnie"] as const).map((man, i) => ({
      tick: cue + (i - 1) * 186,
      presses: [usePress(item === "camera" ? { item, kind: "snap", centerMan: man } : { item, kind: "shake_on_man", man })],
    })),
  ] });
  const w = n.engine.world;
  const starts = new Set<number>();
  let expired = false, peak = 0, ended = false;
  while (w.tick < 12_000 && !ended) {
    n.engine.step(1);
    const s = w.men.Vince;
    if (s.replies?.seen[id] === cue && !s.gesture && w.tick < first) expired = true;
    if (s.gesture?.id === id && s.gesture.since != null) {
      expect(s.gesture.cue).toBe(cue);
      expect(gestureFree(s, w.tick)).toBe(true);
      starts.add(s.gesture.since);
      const pose = linePoseAt(w, "Vince", w.tick, k);
      if (pose?.id === id) peak = Math.max(peak, pose.R.share);
    }
    ended = w.game.happenings.some(e => e.kind === "hand_ended");
  }
  expect(n.set.shop.refusedPresses()).toEqual([]);
  expect(ended).toBe(true);
  expect(expired).toBe(true);
  expect([...starts]).toEqual([first]);
  expect(peak).toBe(1);
});

// On the same production state machine, isolate the boundaries from poker's random seat order.
const shot = "use.camera.shot.vince";
const receipt = (started = false, blocked = false) => {
  const w = startNight({ preset: "night.later", seed: 1987 }).engine.world;
  const s = w.men.Vince;
  w.game.view = { ...w.game.view!, handNumber: 1, stage: "draw" };
  w.game.pending = null;
  const event: ThingDone = { kind: "thing_done", name: shot, man: "Vince", tick: 102, happenedTick: 100, hand: 1 };
  notePhysical(s, "Vince", event, 102, k);
  s.action = "idle";
  s.busyUntil = started ? null : 500;
  if (blocked) s.gesture = { event: "hands.drink.vince", id: "G3.15", cue: 90, until: 496 };
  for (let tick = 104; tick <= 500; tick += k) stepGesture(w, "Vince", tick, k);
  expect(s.gesture).toBeUndefined();
  s.busyUntil = null;
  s.lineId = "G3.15";
  s.lineSince = 519;
  s.lineUntil = 660;
  w.talk.speaking = [{ lineId: "G3.15", speaker: "Vince", startTick: 519, endTick: 660,
    setOffTick: 100, cutTick: null, what: "line", momentId: "G3.m14" }];
  return { w, event };
};

it.each([false, true])("serialized expiry replays identically and cannot start again (blocked in queue: %s)", blocked => {
  const { w } = receipt(false, blocked);
  const copy = structuredClone(w);
  for (const state of [w, copy]) {
    const starts = new Set<number>();
    for (let t = 520; t < 900; t += k) {
      stepGesture(state, "Vince", t, k);
      if (gestureAt(state.men.Vince, t, k)) starts.add(state.men.Vince.gesture!.since!);
    }
    expect([...starts]).toEqual([520]);
  }
  expect(copy.men.Vince).toEqual(w.men.Vince);
});

it.each(["begun", "later event", "next hand", "end hand", "cut", "no window", "queued", "wrong cue", "wrong voice"])(
  "no retry: %s", reason => {
    const { w, event } = receipt(reason === "begun");
    const s = w.men.Vince;
    const line = w.talk.speaking[0]!;
    if (reason === "later event") notePhysical(s, "Vince", { ...event, name: "hands.drink.vince", happenedTick: 510 }, 512, k);
    if (reason === "next hand") w.game.view = { ...w.game.view!, handNumber: 2 };
    if (reason === "end hand") w.game.view = { ...w.game.view!, stage: "none" };
    if (reason === "cut") line.cutTick = 520;
    if (reason === "no window") {
      w.game.pending = { actor: "Vince", what: "turn" };
      w.game.nextStepTick = 528;
    }
    if (reason === "queued") s.queue.push({ action: "ante", args: [], ticks: 4 });
    if (reason === "wrong cue") line.setOffTick = 99;
    if (reason === "wrong voice") line.speaker = "Donnie";
    // An unrelated line may use its usual route, but never the old event stamp.
    stepGesture(w, "Vince", 520, k);
    expect(s.gesture?.event).not.toBe(shot);
    w.game.pending = null;
    s.queue = [];
    for (let t = 524; t <= 656; t += k) {
      stepGesture(w, "Vince", t, k);
      expect(s.gesture?.event).not.toBe(shot);
    }
  },
);
