import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ThingDone } from "../src/game/events";
import { gestureAt, gestureFree, gestureStep, stepGesture } from "../src/scenes/men/gesture";
import { knownNextTick } from "../src/scenes/men/known";
import { linePoseAt } from "../src/scenes/men/lineplay";
import { notePhysical } from "../src/scenes/men/physicals";
import { usePress } from "../src/shop/gags";
import { readTheList } from "../src/sound/testing/listread";

const k = config.clock.tickHz / config.clock.puppetStepHz;
beforeAll(async () => { await readTheList(); });

// Triple-target uses from the joined draw and the earlier section 7 schedules.
// A receipt isn't a stroke. Check the actual words and the full hand, not the
// obsolete timestamps of an earlier voice list. The other players don't wait.
it.each([
  ["camera", "G3.15", 3161, true],
  ["camera", "G3.15", 3222, true],
  ["tonic", "G5.17", 3188, true],
  ["tonic", "G5.17", 3249, false],
] as const)("%s: %s for contact %i gets a full stroke only if it fits", (item, id, cue, fits) => {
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
  const span = gestureStep({ id, since: 0 }, 0, k)!;
  const duration = k * (span.rise + span.hold + span.fall);
  const words: number[] = [];
  let expired = false, first = -1, room = -1, peak = 0, active = 0;
  let swap = -1, wager = -1, ended = -1, deal = -1;
  while (w.tick < 12_000 && deal < 0) {
    n.engine.step(1);
    const s = w.men.Vince;
    if (s.replies?.late?.cue === cue && s.replies.late.expired && !words.length) expired = true;
    for (const l of w.talk.started) {
      if (l.speaker === "Vince" && l.lineId === id && l.setOffTick === cue) words.push(l.startTick);
    }
    if (first < 0 && words.length && s.lineId === id && s.lineSince === words[0]) {
      first = w.tick;
      expect(gestureFree(s, first)).toBe(true);
      room = knownNextTick(w, "Vince", s, first, config.clock.tickHz, false, true) - first;
    }
    if (s.gesture?.id === id && s.gesture.since != null) {
      expect(s.gesture.cue).toBe(cue);
      expect(gestureFree(s, w.tick)).toBe(true);
      starts.add(s.gesture.since);
      active++;
      const pose = linePoseAt(w, "Vince", w.tick, k);
      if (pose?.id === id) peak = Math.max(peak, pose.R.share);
    }
    for (const e of w.game.happenings) {
      if (e.kind === "cards_swapped" && e.seat === "You") swap = e.tick;
      if (e.kind === "move" && e.seat === "Vince" && e.tick > cue && wager < 0) wager = e.tick;
      if (e.kind === "hand_ended") ended = e.tick;
      if (e.kind === "deal_done" && ended >= 0) deal = e.tick;
    }
  }
  expect(n.set.shop.refusedPresses()).toEqual([]);
  expect(expired).toBe(true);
  expect(words).toHaveLength(1);
  expect(first).toBeGreaterThan(words[0]! + 1);
  expect(first).toBeLessThanOrEqual(words[0]! + k + 1);
  expect(room >= duration).toBe(fits);
  expect([...starts]).toEqual(fits ? [first] : []);
  expect(active).toBe(fits ? duration : 0);
  expect(peak).toBe(fits ? 1 : 0);
  expect(swap).toBeGreaterThan(cue);
  expect(wager).toBeGreaterThanOrEqual(first + (fits ? duration : room));
  expect(ended).toBeGreaterThan(wager);
  expect(deal).toBeGreaterThan(ended);
});

// On the same production state machine, isolate the boundaries from poker's random seat order.
const shot = "use.camera.shot.vince";
const receipt = (started = false, blocked = false, since = 518) => {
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
  s.lineSince = since;
  s.lineUntil = 660;
  w.talk.speaking = [{ lineId: "G3.15", speaker: "Vince", startTick: since, endTick: 660,
    setOffTick: 100, cutTick: null, what: "line", momentId: "G3.m14" }];
  return { w, event };
};

// At T=516 the men have only seen talk through tick 514. These four onsets
// must all be offered exactly once at T=520, even the one at tick 515.
it.each([515, 516, 517, 518])("first observable step for words at %i", since => {
  const { w } = receipt(false, false, since);
  const s = w.men.Vince;
  stepGesture(w, "Vince", 520, k);
  expect(s.gesture).toMatchObject({ event: shot, cue: 100, since: 520 });
  expect(s.replies?.late).toBeUndefined();
  stepGesture(w, "Vince", 524, k);
  expect(s.gesture?.since).toBe(520);
});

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

it.each(["begun", "later event", "next hand", "end hand", "cut", "stale", "no window", "queued", "wrong cue", "wrong voice"])(
  "no retry: %s", reason => {
    const { w, event } = receipt(reason === "begun", false, reason === "stale" ? 514 : 518);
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
