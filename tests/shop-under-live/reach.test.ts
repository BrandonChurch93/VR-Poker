import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { addSound, emptyWorld, stillInputs } from "../../src/core/world";
import { createSound } from "../../src/sound/index";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { ctxOf, madeUpSite } from "../../src/sound/testing/night";

// The shop's row precedes the state it leaves by one tick. Measure the source,
// not a second event, and run the sound step even on frames that aren't drawn.
async function visit(fileReady?: Promise<void>) {
  const ctx = ctxOf(1);
  const w = emptyWorld(config, 1, "live");
  const audio = new FakeAudio();
  const site = madeUpSite({ sounds: ["shop.under"] });
  const sound = createSound({
    makeAudio: () => audio,
    async fetchBytes(url) {
      if (url.includes("shop.under")) await fileReady;
      return site.fetchBytes(url);
    },
    log: () => {},
  }, { shipped: true });
  await sound.prepare();
  sound.system.init(w, ctx);
  sound.sitDown();
  await settle(100);
  const buffer = () => sound.parts().loader!.buffer("shop.under", 0);
  if (!fileReady) expect(buffer()).toBeTruthy();
  const starts = () => audio.starts.filter(s => s.buffer === buffer());
  const sal = w.men.Sal;
  sal.from = [0];
  const uid = "bought.7";
  w.shop.serve = { uid, item: "dice", phase: "reaching_under", since: 1 };
  const row = addSound(w, { id: "shop.under", source: "Sal" });
  const original = { ...row };
  function draw() {
    sound.system.draw?.(w, { tick: w.tick, frame: -1, shutter: 0, next: null, seed: 1, tier: "rough", diagnostic: "none", captions: true });
  }
  function step(action: string, drawNow = true, order = uid) {
    if (sal.action !== action || sal.args[0] !== order) sal.actionSince = w.tick + 1;
    sal.action = action;
    sal.args = [order];
    sound.system.step(w, stillInputs(w.tick, config), w.tick, ctx);
    w.tick++;
    audio.currentTime = w.tick / ctx.clock.tickHz;
    if (drawNow) draw();
  }
  function once(at: number) {
    expect(w.sound.events.filter(e => e.id === row.id)).toEqual([original]);
    expect(starts().map(s => s.started)).toEqual([{ when: at / ctx.clock.tickHz, offset: 0 }]);
    expect(starts()[0].stopped).toBeNull();
  }
  return { w, sound, starts, step, draw, once, buffer };
}

it("waits through the draw and a different arm, then plays once from the head even if cut", async () => {
  const { step, starts, once } = await visit();
  for (let i = 0; i < 4; i++) step("idle");
  for (let i = 0; i < 80; i++) step("deal the draw");
  step("serve", true, "bought.6");
  expect(starts()).toHaveLength(0);
  step("serve");
  step("deal");
  step("serve");
  once(86);
});

it("keeps an ordinary reach within the file's quiet lead", async () => {
  const { step, starts, once } = await visit();
  for (let i = 0; i < 4; i++) step("idle");
  step("serve");
  expect(starts()).toHaveLength(1);
  once(5);
});

it("remembers the first arm even if a grouped draw first sees the cut", async () => {
  const { step, once, draw } = await visit();
  for (let i = 0; i < 84; i++) step("deal the draw", false);
  step("serve", false);
  step("deal");
  draw();
  step("serve");
  once(86);
});

it.each(["refund", "replace", "leave", "reset", "truncate", "over"])("drops the pending cue on %s", async reason => {
  const { step, starts, w, sound } = await visit();
  step("deal");
  if (reason === "refund") w.shop.serve = null;
  if (reason === "replace") w.shop.serve!.uid = "bought.8";
  if (reason === "leave") { sound.standUp(); sound.sitDown(); await settle(); }
  if (reason === "reset") w.sound.events = [];
  if (reason === "truncate") w.sound.events.length = 0;
  if (reason === "over") w.game.over = true;
  step("serve");
  expect(starts()).toHaveLength(0);
});

it("a file arriving after a refund cannot start the cancelled order", async () => {
  let release!: () => void;
  const { w, starts, step, sound, buffer } = await visit(new Promise<void>(resolve => { release = resolve; }));
  step("serve");
  expect(sound.stats().player?.waitingForFile).toBeGreaterThan(0);
  w.shop.serve = null;
  release();
  await settle(100);
  expect(buffer()).toBeTruthy();
  step("idle");
  expect(starts()).toHaveLength(0);
});
