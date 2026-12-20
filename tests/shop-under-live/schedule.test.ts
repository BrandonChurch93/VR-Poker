import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { addSound, emptyWorld, stillInputs } from "../../src/core/world";
import { createSound } from "../../src/sound/index";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { ctxOf, madeUpSite } from "../../src/sound/testing/night";

// A real step precedes each possible draw. A known schedule can preserve
// the original start without predicting either the cards or the arm.
async function seat(due: number | null | undefined, file?: Promise<void>) {
  const ctx = ctxOf(9);
  const w = emptyWorld(config, 9, "live");
  const audio = new FakeAudio();
  const id = "shop.under";
  const site = madeUpSite({ sounds: [id] });
  const sound = createSound({
    makeAudio: () => audio,
    async fetchBytes(url) {
      if (url.includes(id)) await file;
      return site.fetchBytes(url);
    },
    log: () => {},
  }, { shipped: true });
  await sound.prepare();
  sound.system.init(w, ctx);
  sound.sitDown();
  await settle(100);
  const sal = w.men.Sal;
  sal.from = [0];
  w.game.started = true;
  w.game.pending = { actor: "Vince", what: "draw" };
  w.game.nextStepTick = due;
  const uid = "bought.3";
  function order() {
    w.shop.serve = { uid, item: "beer", phase: "reaching_under", since: w.tick + 1 };
    return addSound(w, { id, source: "Sal" });
  }
  const row = order();
  const original = structuredClone(row);
  function draw() {
    sound.system.draw?.(w, { tick: w.tick, frame: -1, shutter: 0, next: null, seed: 9, tier: "rough", diagnostic: "none", captions: true });
  }
  function step(action = "idle", show = true) {
    if (sal.action !== action) sal.actionSince = w.tick + 1;
    sal.action = action;
    sal.args = action === "serve" ? [uid] : action === "dealer draws" ? [2] : [];
    sound.system.step(w, stillInputs(w.tick, config), w.tick, ctx);
    audio.currentTime = ++w.tick / ctx.clock.tickHz;
    if (show) draw();
    expect(row).toEqual(original);
  }
  function starts() {
    const buffer = sound.parts().loader!.buffer(id, 0);
    expect(buffer).toBeTruthy();
    return audio.starts.filter(s => s.buffer === buffer).map(s => [s.started!.when * ctx.clock.tickHz, s.started!.offset, s.stopped]);
  }
  return { w, sal, order, step, draw, starts, sound };
}

it.each(["turn", "future", "input"])("starts an ordinary %s on the original draw, once", async kind => {
  const s = await seat(kind === "input" ? null : kind === "future" ? 2 : 0);
  if (kind === "turn") s.w.game.pending = { actor: "Sal", what: "turn" };
  if (kind === "input") s.w.game.pending = { actor: "You", what: "draw" };
  s.step();
  expect(s.starts()).toEqual([[1, 0, null]]);
  s.draw();
  s.step("serve");
  s.step("dealer draws");
  s.step("serve");
  expect(s.starts()).toEqual([[1, 0, null]]);
});

it.each(["postponed", "stands pat"])("does not infer an interruption when the due draw is %s", async reason => {
  const s = await seat(1);
  s.step();
  s.draw();
  expect(s.starts()).toEqual([]);
  if (reason === "stands pat") s.sal.inbox.push({ action: "deal the draw", args: ["Vince", 0], must: true });
  s.step();
  expect(s.starts()).toEqual([[2, 0, null]]);
});

it.each(["inbox", "queue", "active"])("waits through a confirmed draw in the %s even without an intervening frame", async kind => {
  const s = await seat(0);
  s.step("idle", false);
  if (kind === "inbox") s.sal.inbox.push({ action: "deal the draw", args: ["Vince", 2], must: true });
  if (kind === "queue") s.sal.queue.push({ action: "dealer draws", args: [2], ticks: 24 });
  s.step(kind === "active" ? "dealer draws" : "idle", false);
  s.sal.inbox = [];
  s.sal.queue = [];
  for (let i = 0; i < 20; i++) s.step("dealer draws");
  expect(s.starts()).toEqual([]);
  s.step("serve", false);
  s.step("idle");
  s.step("serve");
  expect(s.starts()).toEqual([[24, 0, null]]);
});

it("has no schedule proof on an older world", async () => {
  const s = await seat(undefined);
  s.step();
  s.step();
  expect(s.starts()).toEqual([]);
  s.step("serve");
  expect(s.starts()).toEqual([[3, 0, null]]);
});

it("never starts the old held file on a second purchase with the same uid between draws", async () => {
  let ready!: () => void;
  const s = await seat(null, new Promise<void>(resolve => { ready = resolve; }));
  s.step();
  expect(s.sound.stats().player?.waitingForFile).toBeGreaterThan(0);
  s.w.shop.serve = null;
  s.step("idle", false);
  s.order();
  ready();
  await settle(100);
  s.step();
  s.draw();
  expect(s.starts()).toEqual([[3, 0, null]]);
  expect(s.sound.stats().player?.waitingForFile).toBe(0);
});
