// Shop accepts settled poses; real inputs, log writers, page callbacks, loader
// and player. The device, files, outage and clocks are fixtures.
import { afterEach, expect, it, vi } from "vitest";
import { config, clockNumbers } from "../../src/core/config";
import { resetPackCaches } from "../../src/core/packs";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs } from "../../src/core/world";
import { hold, release } from "../../src/scenes/table/queries";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";
import { createSound, useBook } from "../../src/sound";
import { ASK_AGAIN_SECONDS, LOAD_ASKS } from "../../src/sound/loader";
import { stepLighter } from "../../src/sound/things";
import { FakeAudio, FakePanner, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";

const keys = { lighter: "lighter.flame", hairspray: "spray.stream", extinguisher: "ext.blast",
  flare: "flare.burn", clippers: "clip.buzz" };
type Tool = keyof typeof keys;
const clock = clockNumbers(config), hz = clock.tickHz;
afterEach(() => { useBook(null); resetPackCaches(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

async function pending(kind: Tool) {
  const key = keys[kind], w = emptyWorld(config, 16463, "live", "night.later");
  const ctx = { config, clock, random: createRandom(w.seed) }, system = shopSystem({ config });
  system.init(w, ctx);
  const shop = system.engine();
  shop.buyDirect(kind);
  shop.advanceTicks(10 * hz);
  w.tick = shop.tick;
  shop.syncWorld(w);
  const id = w.shop.bought.find(b => b.item === kind)!.uid;
  const t = makeThing(w.things, kind, [-.27, .98, .24],
    { id, owner: "You", where: "hand", data: { bought: id, item: kind } });
  t.heldBy = "left";
  Object.assign(w.hands.left, { holds: id, tracked: true, gripBlend: 1 });
  w.hands.more.left.thing = { p: t.p, q: t.q };
  const page = new EventTarget();
  vi.stubGlobal("addEventListener", page.addEventListener.bind(page));
  const site = madeUpSite({ sounds: [key, "cards.deal", "lighter.strike", "lighter.close"], lines: [], music: [] });
  const url = (name: string) => "audio/opus/" + site.manifest.items[name].pieces[0].file + ".ogg";
  const audio = new FakeAudio(), unblock = site.hold(url("cards.deal"));
  let asks = 0, now = 0;
  const sound = createSound({ makeAudio: () => audio, now: () => now, log: () => {},
    async fetchBytes(path) {
      if (path === url(key) && ++asks <= LOAD_ASKS) throw Error("offline");
      return site.fetchBytes(path);
    } });
  expect((await sound.prepare()).state).toBe("ready");
  await settle();
  expect(sound.sitDown()).toBe(true);
  await settle();
  const loader = sound.parts().loader!, player = sound.parts().player!;
  const draw = () => sound.system.draw?.(w, { tick: w.tick, frame: -1, seed: w.seed, shutter: 0, next: null,
    tier: "rough", diagnostic: "none", captions: true });
  const step = (pinch = false) => {
    const input = stillInputs(w.tick, config);
    input.hands.left.tracked = input.hands.right.tracked = true;
    input.hands.left.pinch = Number(pinch);
    system.step(w, input, w.tick, ctx);
    if (kind === "lighter") stepLighter(w, ctx);
    w.tick++;
    now += 1 / hz;
    audio.advance(1 / hz);
  };
  for (let i = 1; i < LOAD_ASKS; i++) { now = 5 * i; loader.want([key]); await settle(); }
  expect(loader.fileState(key)).toBe("failed");
  const failedAt = now;
  step();
  if (kind === "extinguisher") { step(true); step(); } // pull the pin
  const rows = () => w.sound.events.filter(r => r.id === key);
  for (let i = 0; i < hz && !rows().length; i++) step(true);
  expect(rows().map(r => r.action)).toEqual(["play"]);
  draw();
  expect(player.stats().skipped.some(s => s.id === key && s.file === "failed")).toBe(true);
  const deadline = failedAt + ASK_AGAIN_SECONDS.at(-1)!;
  while (now + 1 / hz < deadline - 1e-8) step(true);
  expect(now).toBeLessThan(deadline);
  expect(loader.fileState(key)).toBe("failed");
  step(true);
  expect(now).toBeCloseTo(deadline, 8);
  step(true);
  expect(now).toBeGreaterThan(deadline);
  for (const type of ["pagehide", "pageshow"]) page.dispatchEvent(Object.assign(new Event(type), { persisted: true }));
  await settle();
  expect([asks, loader.fileState(key)]).toEqual([LOAD_ASKS, "waiting"]);
  draw();
  expect(player.stats().waitingForFile).toBeGreaterThan(0);
  const starts = () => audio.starts.filter(s => s.buffer === loader.buffer(key));
  const complete = async () => {
    unblock();
    await loader.idle();
    await settle();
    expect([asks, loader.fileState(key), starts().length]).toEqual([LOAD_ASKS + 1, "loaded", 0]);
    const want = vi.spyOn(loader, "want"), demand = vi.spyOn(loader, "demand");
    return () => {
      expect(asks).toBe(LOAD_ASKS + 1);
      expect(want.mock.calls.some(([ids]) => ids.includes(key))).toBe(false);
      expect(demand.mock.calls.some(([name]) => name === key)).toBe(false);
    };
  };
  const drop = () => {
    release(w.things, id, [.1, 0, 0]);
    w.hands.left.holds = null;
    w.hands.more.left.thing = null;
  };
  const report = (path: string) => console.log(JSON.stringify({ kind, path, tick: w.tick, asks, failedAt, deadline, now,
    rows: rows().map(r => [r.tick, r.action]), starts: starts().map(s => s.started) }));
  return { audio, w, t, sound, complete, step, draw, starts, rows, drop, report };
}

it("a new squeeze after release plays normally from the new row, not the failed one", async () => {
  const h = await pending("extinguisher");
  h.step(false);
  const check = await h.complete();
  h.draw();
  expect(h.starts()).toHaveLength(0);
  h.step(true);
  h.draw(); h.draw();
  h.report("fresh");
  expect(h.rows().map(r => r.action)).toEqual(["play", "stop", "play"]);
  expect(h.starts()).toHaveLength(1);
  expect(h.starts()[0].started?.offset).toBe(1);
  check();
});

for (const kind of Object.keys(keys) as Tool[]) {
  it(kind + " continuously active at completion: one phase-correct start", async () => {
    const h = await pending(kind);
    const check = await h.complete();
    h.step(true);
    h.draw(); h.draw();
    h.report("continuous");
    expect(h.starts()).toHaveLength(1);
    const row = h.rows()[0];
    expect(h.starts()[0].started!.offset).toBeCloseTo(1 + ((h.w.tick - row.tick - 1 + row.offsetTicks) * row.rate / hz) % 6, 10);
    check();
  });

  it(kind + " released while waiting: honor the writer, including a dropped burning flare", async () => {
    const h = await pending(kind);
    h.drop();
    h.step();
    const check = await h.complete();
    h.draw(); h.draw();
    h.report("release");
    if (kind === "flare") {
      expect(h.rows()).toHaveLength(1);
      expect(h.starts()).toHaveLength(1);
      while (h.w.tick < h.w.shop.flare!.until) h.step();
      h.draw();
      expect(h.starts()[0].stopped).not.toBeNull();
    } else expect(h.starts()).toHaveLength(0);
    expect(h.rows().map(r => r.action)).toEqual(["play", "stop"]);
    check();
  });

  it(kind + " retry observed waiting: refused hide cannot spend the first start", async () => {
    const h = await pending(kind);
    if (kind === "flare") { h.drop(); h.step(); }
    vi.spyOn(h.audio, "suspend").mockRejectedValueOnce(Error("device refused"));
    expect(await h.sound.visibility(true)).toBe(false);
    expect(h.audio.state).toBe("running");
    const check = await h.complete();
    h.draw(); h.draw();
    h.report("hidden");
    expect(h.starts()).toHaveLength(0);
    await h.sound.visibility(false);
    h.step(true);
    h.draw(); h.draw();
    h.report("visible");
    const node = h.starts()[0], row = h.rows()[0];
    expect(h.starts()).toHaveLength(1);
    expect(node.started!.offset).toBeCloseTo(1 + ((h.w.tick - row.tick - 1 + row.offsetTicks) * row.rate / hz) % 6, 10);
    const pan = h.audio.made.find(n => n instanceof FakePanner && node.reaches(n)) as FakePanner;
    expect(pan.at).toEqual(h.t.p);
    check();
  });
}

it("lighter: losing the original grip while waiting cannot authorize a new hand", async () => {
  const h = await pending("lighter");
  h.drop();
  const grip = { p: h.t.p, q: h.t.q };
  expect(hold(h.w.things, h.t.id, "right", grip)).toBe(true);
  Object.assign(h.w.hands.right, { holds: h.t.id, tracked: true, gripBlend: 1 });
  h.w.hands.more.right.thing = grip;
  h.step();
  const check = await h.complete();
  h.draw(); h.draw();
  h.report("caught in other hand");
  expect(h.starts()).toHaveLength(0);
  check();
});
