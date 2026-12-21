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
import { hold } from "../../src/scenes/table/queries";
import { makeThing } from "../../src/scenes/table/things";
import { createSound, useBook } from "../../src/sound";
import { LOAD_ASKS } from "../../src/sound/loader";
import { FakeAudio, FakePanner, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";
import { activePour, POUR, POUR_KEY as key, stepPour } from "../../src/sound/things";

const clock = clockNumbers(config), hz = clock.tickHz, holdTicks = Math.round(hz * POUR.holdSeconds);
afterEach(() => {
  useBook(null);
  resetPackCaches();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function scene(beerFirst = false) {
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
      if (path === target && ++asks <= LOAD_ASKS) throw Error("interrupted");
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
  expect([asks, loader.fileState(key)]).toEqual([LOAD_ASKS, "failed"]);
  const w = emptyWorld(config, 16448, "live");
  w.tick = 660;
  const ctx = { config, clock, random: createRandom(w.seed) };
  const whiskey = makeThing(w.things, "whiskey_bottle", [-.22, 1.15, .35], { data: { fill: .5 } });
  const beer = makeThing(w.things, "beer_bottle", [.22, 1.15, .35], { data: { fill: .5, sealed: false } });
  for (const [t, hand] of [[whiskey, "left"], [beer, "right"]] as const) {
    expect(hold(w.things, t.id, hand, { p: t.p, q: t.q })).toBe(true);
    w.hands[hand].holds = t.id;
  }
  const [a, b] = beerFirst ? [beer, whiskey] : [whiskey, beer];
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
  draw();
  expect(player.stats().skipped.some(s => s.id === key && s.file === "failed")).toBe(true);
  expect(player.stats().waitingForFile).toBe(0);
  const starts = () => audio.starts.filter(n => n.buffer === loader.buffer(key));
  const rows = () => w.sound.events.filter(r => r.id === key);
  const complete = async (waiting = false) => {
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

for (const mode of ["waiting", "loaded", "both", "transfer", "paused", "old sip"] as const)
  it("current stream: " + mode, async () => {
    const h = await scene(mode === "both" || mode === "transfer");
    const { a, b, step, draw, w, audio, rows, starts } = h;
    step(a); step(a);
    if (mode === "paused") await h.sound.visibility(true);
    const unchanged = await h.complete(mode === "waiting");
    if (mode === "old sip") a.data.sipTick = w.tick - 1;
    const owner = mode === "transfer" ? b : a;
    if (mode === "transfer" || mode === "both") step(a, b);
    if (mode === "both") step(a, b);
    else step(owner);
    if (mode === "paused") {
      draw();
      expect(audio.starts).toHaveLength(0);
      await h.sound.visibility(false);
    }
    const log = structuredClone(w.sound.events);
    draw(); draw();
    const node = starts()[0];
    const pan = audio.made.find(n => n instanceof FakePanner && node?.reaches(n)) as FakePanner | undefined;
    const phase = 1 + (w.tick - h.origin - 1) / hz;
    console.info(JSON.stringify({ mode, rows: rows().map(r => [r.tick,r.action,r.source]), tick: w.tick,
      starts: starts().length, expected: phase, offset: node?.started?.offset, pan: pan?.at, owner: owner.p }));
    expect(w.sound.events).toEqual(log);
    unchanged();
    expect(rows().map(r => r.action)).toEqual(mode === "transfer" ? ["play", "set"] : ["play"]);
    expect(starts()).toHaveLength(1);
    expect(node.started?.offset).toBeCloseTo(phase, 10);
    expect(node.reaches(audio.destination)).toBe(true);
    expect(pan?.at).toEqual(owner.p);
    owner.p[0] += .025;
    step(owner); draw();
    expect(pan?.at).toEqual(owner.p);
    if (mode === "loaded") {
      step(b); draw();
      expect(rows().map(r => r.action)).toEqual(["play", "set"]);
      expect(pan?.at).toEqual(b.p);
      expect(starts()).toEqual([node]);
    }
    for (let i = 1; i < holdTicks; i++) { step(); draw(); }
    expect(node.stopped).toBeNull();
    step(); draw();
    expect(rows().at(-1)?.action).toBe("stop");
    expect(node.stopped).toBeCloseTo(audio.currentTime + POUR.fadeSeconds, 9);
    expect(starts()).toHaveLength(1);
    unchanged();
  });

for (const mode of ["hold", "stopped", "drinking", "released", "away", "duplicate", "bad point",
  "bad hand", "wrong kind", "sealed", "broken", "spoof", "ended"] as const)
  it("no new start: " + mode, async () => {
    const { a, w, complete, step, draw, rows, audio } = await scene();
    const unchanged = await complete();
    if (mode === "drinking") {
      const m = mouthOf(w), p = mouthPointOf(a);
      a.p = [a.p[0]+m[0]-p[0], a.p[1]+m[1]-p[1], a.p[2]+m[2]-p[2]];
    }
    if (mode === "stopped" || mode === "hold") {
      for (let i = 0; i < (mode === "hold" ? 1 : holdTicks); i++) step();
      expect(rows().at(-1)?.action).toBe(mode === "hold" ? "play" : "stop");
    } else step(a);
    if (mode === "drinking") expect(a.data.sipTick).toBe(w.tick - 1);
    if (mode === "released") { a.heldBy = null; a.where = "table"; w.hands.left.holds = null; }
    if (mode === "away") a.where = "away";
    if (mode === "duplicate") w.things.list.push(structuredClone(a));
    if (mode === "bad point") a.p[0] = NaN;
    if (mode === "bad hand") w.hands.left.holds = null;
    if (mode === "wrong kind") Object.assign(a, { kind: "glass" });
    if (mode === "sealed") a.data.sealed = true;
    if (mode === "broken") a.data.broken = true;
    if (mode === "spoof") a.data.pourTick = w.tick - 2;
    if (mode === "ended") w.game.over = true;
    draw(); draw();
    expect(audio.starts).toHaveLength(0);
    unchanged();
  });

it("requires the writer's live run, not an arbitrary loop or a cloned log", async () => {
  const { w, a, rows, step, complete, draw, audio } = await scene();
  step(a);
  const row = rows()[0];
  expect(activePour(row, w)).toBe(true);
  for (const patch of [{ tick: row.tick - 1 }, { key: null }, { source: "thing:beer_bottle.0" },
    { loop: false }, { at: null }, { id: "pour.end" }, { tick: NaN }]) {
    expect(activePour({ ...row, ...patch }, w)).toBe(false);
  }
  expect(activePour(row, structuredClone(w))).toBe(false);
  const unchanged = await complete();
  step(); draw();
  expect(audio.starts).toHaveLength(0);
  step(a); draw();
  expect(audio.starts).toHaveLength(1);
  expect(audio.starts[0].started?.offset).toBeCloseTo(1 + (w.tick - row.tick - 1) / hz, 10);
  expect(rows()).toHaveLength(1);
  unchanged();
});
