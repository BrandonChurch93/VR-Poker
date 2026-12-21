// Real liquid steps, writer, page retry, loader and player. Imposed grips,
// simulated transport and FakeAudio only; no audible output.
import { afterEach, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { resetPackCaches } from "../../src/core/packs";
import { createRandom } from "../../src/core/random";
import { emptyWorld, type Thing } from "../../src/core/world";
import { stepLiquids } from "../../src/scenes/table/glass";
import { mouthOf } from "../../src/scenes/table/peanut";
import { lostByLean, mouthPointOf, stepPours } from "../../src/scenes/table/pour";
import { hold, releaseTo } from "../../src/scenes/table/queries";
import { makeThing } from "../../src/scenes/table/things";
import { createSound, useBook } from "../../src/sound";
import { LOAD_ASKS } from "../../src/sound/loader";
import { FakeAudio, FakePanner, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";
import { POUR, POUR_KEY as key, stepPour } from "../../src/sound/things";

const clock = clockNumbers(config), hz = clock.tickHz, holdTicks = Math.round(hz * POUR.holdSeconds);
afterEach(() => {
  useBook(null);
  resetPackCaches();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function scene(ordinary = false) {
  const events = new EventTarget();
  vi.stubGlobal("addEventListener", events.addEventListener.bind(events));
  const fire = (name: string) => events.dispatchEvent(Object.assign(new Event(name), { persisted: true }));
  const site = madeUpSite({ sounds: [key, "cards.deal"], music: [], lines: [] });
  const file = (id: string) => "audio/opus/" + site.manifest.items[id].pieces[0].file + ".ogg";
  const target = file(key), unblock = site.hold(file("cards.deal"));
  const audio = new FakeAudio();
  let asks = 0, now = 0;
  const sound = createSound({ makeAudio: () => audio, now: () => now, log: () => {},
    fetchBytes: async path => {
      if (path === target && ++asks <= LOAD_ASKS && !ordinary) throw Error("interrupted");
      return site.fetchBytes(path);
    } });
  expect((await sound.prepare()).state).toBe("ready");
  await settle();
  expect(sound.sitDown()).toBe(true);
  await settle();
  const loader = sound.parts().loader!, player = sound.parts().player!;
  for (let i = 0; i < LOAD_ASKS; i++) {
    now = 5 * i;
    loader.want([key]);
    await settle();
  }
  if (ordinary) { unblock(); await loader.idle(); }
  expect([asks, loader.fileState(key)]).toEqual(ordinary ? [1, "loaded"] : [LOAD_ASKS, "failed"]);
  const w = emptyWorld(config, 16452, "live");
  w.tick = 660;
  const ctx = { config, clock, random: createRandom(w.seed) };
  const whiskey = makeThing(w.things, "whiskey_bottle", [-.22, 1.15, .35], { data: { fill: .5 } });
  const beer = makeThing(w.things, "beer_bottle", [.22, 1.15, .35], { data: { fill: .5, sealed: false } });
  for (const [t, hand] of [[whiskey, "left"], [beer, "right"]] as const) {
    expect(hold(w.things, t.id, hand, { p: t.p, q: t.q })).toBe(true);
    w.hands[hand].holds = t.id;
  }
  const [a, b] = [whiskey, beer];
  const draw = () => sound.system.draw?.(w, { tick: w.tick, frame: -1, seed: w.seed, shutter: 0, next: null,
    tier: "rough", diagnostic: "none", captions: true });
  function step(...flow: Thing[]) {
    w.things.happened.length = 0;
    for (const t of [a, b]) t.q = flow.includes(t) ? [0, 0, 1, 0] : [0, 0, 0, 1];
    stepLiquids(w.things, lostByLean);
    stepPours(w.things, w.tick, hz, w);
    for (const t of flow) expect(t.data.pourTick).toBe(w.tick);
    stepPour(w, ctx);
    w.tick++;
    if (audio.state === "running") audio.advance(1 / hz);
  }
  const origin = w.tick;
  step(a);
  if (!ordinary) {
    draw();
    expect(player.stats().skipped.some(s => s.id === key && s.file === "failed")).toBe(true);
  }
  expect(player.stats().waitingForFile).toBe(0);
  const starts = () => audio.starts.filter(n => n.buffer === loader.buffer(key));
  const rows = () => w.sound.events.filter(r => r.id === key);
  const complete = async (waiting: true) => {
    fire("pagehide");
    now = 15;
    fire("pageshow"); fire("pageshow");
    await settle();
    expect([asks, loader.fileState(key)]).toEqual([LOAD_ASKS, "waiting"]);
    if (waiting) {
      draw();
      expect(player.stats().waitingForFile).toBe(1);
    }
    unblock();
    await loader.idle();
    await settle();
    expect([asks, loader.fileState(key), audio.starts.length]).toEqual([LOAD_ASKS + 1, "loaded", 0]);
    const want = vi.spyOn(loader, "want"), demand = vi.spyOn(loader, "demand"), decoded = audio.decoded;
    return () => {
      expect([asks, audio.decoded]).toEqual([LOAD_ASKS + 1, decoded]);
      expect(want.mock.calls.filter(([ids]) => ids.includes(key))).toHaveLength(0);
      expect(demand.mock.calls.filter(([id]) => id === key)).toHaveLength(0);
    };
  };
  return { w, a, b, origin, step, draw, complete, audio, sound, rows, starts };
}

// Fixture adapted from B16448 without importing or rerunning its cases.
// Every retry here is seen waiting by the player on an intervening draw.
for (const mode of ["dry", "set down", "sip", "hidden", "set", "stop", "live", "ordinary"] as const)
  it("observed retry through a dry gap: " + mode, async () => {
    const h = await scene(mode === "ordinary");
    const { a, b, step, w, draw, sound, audio, starts, rows, origin } = h;
    const unchanged = mode === "ordinary" ? () => {} : await h.complete(true);
    if (mode === "hidden") await sound.visibility(true);
    if (mode === "set down") {
      expect(releaseTo(w.things, a.id, [-.17, .2])).toBe(true);
      w.hands.left.holds = null;
      expect(a.heldBy).toBeNull();
    }
    if (mode === "sip") {
      const m = mouthOf(w), p = mouthPointOf(a);
      a.p = [a.p[0]+m[0]-p[0], a.p[1]+m[1]-p[1], a.p[2]+m[2]-p[2]];
      step(a);
      expect(a.data.sipTick).toBe(w.tick - 1);
    } else {
      if (mode === "set") step(b); // SET arrives before the dry draw.
      if (mode === "live") step(a);
      else step();
    }
    expect(rows().map(r => r.action)).toEqual(mode === "set" ? ["play", "set"] : ["play"]);
    const log = structuredClone(w.sound.events);
    if (mode === "hidden") {
      draw();
      expect(audio.starts).toHaveLength(0);
      await sound.visibility(false);
    }
    draw(); draw();
    const flowing = mode === "live" || mode === "ordinary";
    console.info(JSON.stringify({ mode, tick: w.tick, starts: starts().length, expected: Number(flowing),
      rows: rows().map(r => [r.tick, r.action, r.source]), sip: a.data.sipTick, where: a.where }));
    expect(w.sound.events).toEqual(log);
    unchanged();
    expect(starts()).toHaveLength(Number(flowing));
    if (mode === "stop") {
      for (let i = 1; i < holdTicks; i++) { step(); draw(); }
      expect(rows().map(r => r.action)).toEqual(["play", "stop"]);
      expect(starts()).toHaveLength(0);
      unchanged();
      return;
    }
    const owner = mode === "set down" || mode === "sip" || mode === "set" ? b : a;
    if (!flowing) {
      step(owner);
      draw(); draw();
    }
    expect(starts()).toHaveLength(1);
    const node = starts()[0];
    const pan = audio.made.find(n => n instanceof FakePanner && node.reaches(n)) as FakePanner | undefined;
    // Ordinary play gets the stock first-frame grace; a retry seeks by the full wait.
    const phase = mode === "ordinary" ? 1 : 1 + (w.tick - origin - 1) / hz;
    console.info(JSON.stringify({ mode, origin, tick: w.tick, phase, offset: node.started?.offset, pan: pan?.at }));
    expect(node.started?.offset).toBeCloseTo(phase, 10);
    expect(pan?.at).toEqual(owner.p);
    expect(rows().map(r => r.action)).toEqual(owner === b ? ["play", "set"] : ["play"]);
    owner.p[0] += .012;
    step(owner); draw();
    expect(pan?.at).toEqual(owner.p);
    for (let i = 1; i < holdTicks; i++) { step(); draw(); }
    expect(node.stopped).toBeNull();
    step(); draw();
    expect(rows().at(-1)?.tick).toBe(w.tick - 1);
    expect(rows().at(-1)?.action).toBe("stop");
    expect(node.stopped).toBeCloseTo(audio.currentTime + POUR.fadeSeconds, 9);
    expect(starts()).toHaveLength(1);
    unchanged();
  });
