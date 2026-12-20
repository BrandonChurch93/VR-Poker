import { beforeAll, expect, it } from "vitest";
import { makeWorldTake, parseWorldTake, worldAt, worldTakeText, type WorldTake } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { addSound, emptyWorld, type SoundEvent } from "../../src/core/world";
import { dealsCards } from "../../src/core/dealerwork";
import { readTheList } from "../../src/sound/testing/listread";
// @ts-expect-error Node helper with no declarations
import { soundLogOf } from "../../tools/mix.mjs";
// @ts-expect-error Node helper with no declarations
import { voicesOf } from "../../tools/lib/mixer.mjs";

const id = "shop.under";
beforeAll(async () => { await readTheList(); });
const log = (take: WorldTake): SoundEvent[] => soundLogOf(take);
const starts = (take: WorldTake): number[] => voicesOf(log(take), take.ticks).voices
  .filter((v: { row: SoundEvent }) => v.row.id === id).map((v: { startTick: number }) => v.startTick);

it.each(["hand.draw", "night.later"])("%s: only a real interruption moves the mixer start, never the recorded event", preset => {
  const interrupted = preset === "hand.draw";
  const text = worldTakeText(makeWorldTake({
    preset, seed: 1, autoplay: true, ticks: 800, script: [{ tick: 1, presses: ["shop.buy:beer"] }],
  }));
  const take = parseWorldTake(text);
  const row = take.sound.find(r => r.id === id)!;
  const first = row.tick + 1 - take.startTick;
  const order = worldAt(take, first).shop.serve!;
  expect(order.since).toBe(row.tick + 1);
  const arm = take.slices.men.find(([t]) => {
    if (t < first) return false;
    const sal = worldAt(take, t).men.Sal;
    return sal.action === "serve" && sal.args[0] === order.uid;
  })![0];
  expect(arm).toBeGreaterThan(first);
  expect(take.slices.men.some(([t]) => t >= first && t < arm && dealsCards(worldAt(take, t).men.Sal))).toBe(interrupted);
  const expected = (interrupted ? arm : first) - 1;
  expect(starts(take)).toEqual([expected]);
  expect(log(take)).toEqual(take.sound.map(r => ({ ...r, tick: r === row ? expected : r.tick - take.startTick })));
  // Seek backwards across the phase after reading the mixer log.
  expect(worldAt(take, arm).men.Sal.actionSince).toBe(arm + take.startTick);
  expect(worldAt(take, first).sound.events).toContain(row);
  expect(worldAt(take, first - 1).sound.events).not.toContain(row);
  expect(starts(take)).toEqual([expected]);
  expect(worldTakeText(take)).toBe(text);
  if (interrupted) expect(starts({ ...take, ticks: arm - 1 })).toEqual([]);
}, 30_000);

// Short recorded states isolate cases that do not need a second played night.
function recording() {
  const take = makeWorldTake({ ticks: 0, seed: 1 });
  const w = emptyWorld(config, 1, "capture");
  const sal = w.men.Sal;
  sal.from = [0];
  const uid = "bought.1";
  w.game.started = true;
  w.game.pending = { actor: "Donnie", what: "draw" };
  w.game.nextStepTick = 0;
  take.sound = w.sound.events;
  take.soundCount = [[0, 0]];
  const buy = () => {
    w.shop.serve = { uid, item: "beer", phase: "reaching_under", since: w.tick + 1 };
    return addSound(w, { id, source: "Sal" });
  };
  function step(action = "idle", order = uid) {
    sal.action = action;
    sal.args = action === "serve" ? [order] : action === "dealer draws" ? [2] : [];
    sal.actionSince = ++w.tick;
    take.ticks = w.tick;
    for (const s of ["shop", "men", "game"] as const) take.slices[s].push([w.tick, structuredClone(w[s])]);
    take.soundCount.push([w.tick, take.sound.length]);
  }
  return { take, w, sal, buy, step };
}

it.each(["stand pat", "postponed", "inbox", "queue", "active"])("checks the due draw in the recorded %s state", kind => {
  const { take, sal, buy, step } = recording();
  buy();
  step();
  if (kind === "inbox" || kind === "stand pat") sal.inbox.push({ action: "deal the draw", args: ["Donnie", kind === "inbox" ? 2 : 0], must: true });
  if (kind === "queue") sal.queue.push({ action: "dealer draws", args: [2], ticks: 24 });
  step(kind === "active" ? "dealer draws" : "idle");
  sal.inbox = [];
  sal.queue = [];
  step("serve", "bought.2");
  step("serve");
  step("idle");
  step("serve");
  expect(starts(take)).toEqual([kind === "stand pat" || kind === "postponed" ? 0 : 3]);
});

it.each(["refund", "replace", "leave", "over", "truncate"])("a held start cannot survive %s and attach to the next purchase with the same uid", reason => {
  const { take, w, buy, step } = recording();
  buy();
  step();
  step("dealer draws");
  if (reason === "refund") w.shop.serve = null;
  if (reason === "replace") w.shop.serve!.uid = "bought.2";
  if (reason === "leave") w.game.happenings = [{ kind: "player_left", tick: w.tick, hand: 1, dollars: 0, midHand: true }];
  if (reason === "over") w.game.over = true;
  step();
  if (reason === "truncate") take.soundCount.at(-1)![1] = 0;
  w.game.over = false;
  w.game.happenings = [];
  w.game.nextStepTick = null;
  buy();
  step();
  step("serve");
  expect(starts(take)).toEqual([3]);
  expect(take.sound.map(r => r.tick)).toEqual([0, 3]);
});

it("keeps simultaneous sounds in order and never holds another source or a keyed play", () => {
  const { take, w, buy, step } = recording();
  const under = buy();
  const other = addSound(w, { id, source: "Vince" });
  const keyed = addSound(w, { id, source: "Sal", key: "other" });
  step();
  step("dealer draws");
  const tap = addSound(w, { id: "menu.tap" });
  const fold = addSound(w, { id: "cards.fold" });
  step("serve");
  expect(log(take)).toEqual([{ ...under, tick: tap.tick }, other, keyed, tap, fold]);
  expect(voicesOf(log(take), take.ticks).voices.map((v: { row: SoundEvent }) => v.row.id))
    .toEqual([other.id, keyed.id, under.id, tap.id, fold.id]);
});

it("keeps pre-roll without an originating state and maps the row whose own first state is frame zero", () => {
  const { take, w, buy, step } = recording();
  const earlier = addSound(w, { id, source: "Sal" });
  earlier.tick = -10;
  buy();
  step();
  step("dealer draws");
  step("serve");
  // Trim off the initial state but keep the entire historical log, as in a preset.
  take.startTick++;
  take.ticks--;
  for (const rows of [take.soundCount, take.slices.shop, take.slices.men, take.slices.game]) {
    rows.shift();
    for (const r of rows) r[0]--;
  }
  expect(starts(take)).toEqual([-11, 1]);
  expect(starts({ ...take, soundCount: [] })).toEqual([-11, -1]);
});
