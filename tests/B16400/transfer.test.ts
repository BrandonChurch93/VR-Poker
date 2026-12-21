// B16400: transfer the same key between two paid props. Simulated device, page,
// network and settled grip poses only. No edits to log, shop state or player.
// Transport fixture adapted from B16395; grip conventions from both-extinguishers/pair.
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { resetPackCaches } from "../../src/core/packs";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide, type Vec3 } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";
import { createSound } from "../../src/sound";
import { LOAD_ASKS } from "../../src/sound/loader";
import { FakeAudio, FakeBuffer, FakePanner, fakeSite, settle } from "../../src/sound/testing/fake-audio";
import { SPRAY_EMIT_SECONDS } from "../../src/shop/stream";

const clock = clockNumbers(config), hz = clock.tickHz;
type Prop = "hairspray" | "extinguisher";
type Mode = "waiting" | "loaded" | "stopped";
afterEach(() => {
  resetPackCaches();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function transfer(kind: Prop, first: HandSide, mode: Mode) {
  const tank = kind === "extinguisher", key = tank ? "ext.blast" : "spray.stream";
  const second: HandSide = first === "left" ? "right" : "left";
  const w = emptyWorld(config, 16400, "live", "night.later"), system = shopSystem({ config });
  const ctx = { config, random: createRandom(w.seed), clock };
  system.init(w, ctx);
  const shop = system.engine(), before = shop.availableDollars;
  for (let i = 0; i < 2; i++) {
    shop.buyDirect(kind);
    shop.advanceTicks(10 * hz);
  }
  w.tick = shop.tick;
  shop.syncWorld(w);
  expect(shop.availableDollars).toBeLessThan(before);
  expect(w.shop.bought.map(b => b.item)).toEqual([kind, kind]);
  function grip(hand: HandSide) {
    const id = w.shop.bought[hand === "left" ? 0 : 1].uid;
    const t = makeThing(w.things, kind, [hand === "left" ? -.27 : .27, .98, .24],
      { id, owner: "You", where: "hand", data: { bought: id, item: kind } });
    t.heldBy = hand;
    Object.assign(w.hands[hand], { holds: id, tracked: true, gripBlend: 1 });
    w.hands.more[hand].thing = { p: t.p, q: t.q };
    return t;
  }
  const left = grip("left"), right = grip("right");
  const a = first === "left" ? left : right, b = first === "left" ? right : left;
  const A = "thing:" + a.id, B = "thing:" + b.id;
  const moveB = (d: number) => {
    const p: Vec3 = [second === "left" ? -.27 - d : .27 + d, .98, .24 + d];
    b.p = p;
    w.hands.more[second].thing = { p, q: b.q };
  };
  const events = new EventTarget();
  vi.stubGlobal("addEventListener", events.addEventListener.bind(events));
  const fire = (type: string, persisted = true) => events.dispatchEvent(Object.assign(new Event(type), { persisted }));
  const full = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
  const ids = [key, "tape.hiss"];
  const items = Object.fromEntries(ids.map(name => [name, full.items[name]]));
  const files: Record<string, ArrayBuffer | string> = {
    "audio/manifest.json": JSON.stringify({ ...full, items }),
  };
  const url = (stem: string) => "audio/opus/" + stem + ".ogg";
  for (const stem of [full.sets.first.probe, ...ids.map(name => items[name].pieces[0].file)]) {
    files[url(stem)] = Uint8Array.from(readFileSync("public/" + url(stem))).buffer;
  }
  const site = fakeSite(files), audio = new FakeAudio();
  const target = url("sfx/" + key), release = site.hold(url("sfx/tape.hiss"));
  let now = 0, decoded = 0;
  const asks: number[] = [];
  const sound = createSound({
    makeAudio: () => audio, now: () => now, log: () => {},
    async fetchBytes(path) {
      if (path === target && asks.push(now) <= LOAD_ASKS) throw new Error("interrupted");
      return site.fetchBytes(path);
    },
    async decode(bytes) {
      if (bytes === files[target]) decoded++;
      const file = Buffer.from(bytes), head = file.indexOf("OpusHead"), last = file.lastIndexOf("OggS");
      if (head < 0 || last <= head) throw new Error("expected Opus");
      return new FakeBuffer(file[head + 9], Number(file.readBigUInt64LE(last + 6)) - file.readUInt16LE(head + 10), 48000);
    },
  });
  expect((await sound.prepare()).set).toBe("first");
  await settle();
  expect(sound.sitDown()).toBe(true);
  await settle();
  const loader = sound.parts().loader!, player = sound.parts().player!;
  const draw = () => sound.system.draw?.(w, { tick: w.tick, frame: -1, seed: w.seed, shutter: 0, next: null,
    tier: "rough", diagnostic: "none", captions: true });
  function press(owner: HandSide | "both" | null, frames = 1, read = true) {
    const t = w.tick;
    for (let i = 0; i < frames; i++) {
      now += 1 / hz;
      if (audio.state === "running") audio.advance(1 / hz);
      const input = stillInputs(w.tick, config);
      for (const side of ["left", "right"] as const) {
        input.hands[side].tracked = true;
        input.hands[side].pinch = Number(owner === "both" || owner === side);
      }
      system.step(w, input, w.tick, ctx);
      w.tick++;
      if (read) draw();
    }
    return t;
  }
  const rows = () => w.sound.events.filter(r => r.id === key);
  const starts = () => audio.starts.filter(n => n.buffer === loader.buffer(key));
  const stamp = () => ({ tick: w.tick, blast: w.shop.blast && { ...w.shop.blast },
    sources: w.shop.blastSources?.map(s => ({ ...s })), mist: w.shop.sprayStream && { ...w.shop.sprayStream } });
  for (let attempt = 1; attempt < LOAD_ASKS; attempt++) {
    now = attempt * 5;
    loader.want([key]);
    await settle();
  }
  expect([asks.length, loader.fileState(key)]).toEqual([LOAD_ASKS, "failed"]);
  press(null);
  if (tank) { press(first); press(null); press(second); press(null); }
  const delay = tank ? 0 : Math.round(SPRAY_EMIT_SECONDS * hz);
  const prior = press(first, delay + 7) + delay;
  const closed = press(null, 17);
  const play = press(first, delay + 31) + delay;
  const join = press("both", 29);
  const overlap = stamp();
  const swap = press(second);
  const switched = stamp();
  const savedB = [...b.p];
  // Cross a complete loop period before recovery. Maintain both grip and thing poses.
  press(second, 8 * hz + 5);
  const live = stamp();
  console.info(JSON.stringify({ kind, mode, first, cost: before - shop.availableDollars,
    A, B, prior, closed, play, join, swap, overlap, switched, live, rows: rows(), asks }));
  const timeline = () => rows().map(r => [r.tick, r.action, r.source, r.key]);
  const expected = [[prior, "play", A, key], [closed, "stop", A, key], [play, "play", A, key],
    ...(tank ? [[swap, "set", B, key]] : [[swap, "stop", A, key], [swap, "play", B, key]])];
  expect(timeline()).toEqual(expected);
  expect(player.stats().skipped.some(s => s.id === key && s.file === "failed")).toBe(true);
  if (tank) {
    expect(overlap.sources?.filter(s => s.until === null)).toEqual(expect.arrayContaining([
      { thing: a.id, since: play + 1, until: null }, { thing: b.id, since: join + 1, until: null },
    ]));
    expect(switched.blast).toEqual({ since: play + 1, until: null });
    expect(live.sources?.filter(s => s.until === null)).toEqual([{ thing: b.id, since: join + 1, until: null }]);
  } else {
    expect(overlap.mist).toEqual({ thing: a.id, since: play });
    expect(live.mist).toEqual({ thing: b.id, since: swap });
  }
  expect(rows().at(-1)?.at).toEqual(savedB);
  expect(rows().filter(r => r.action === "play").every(r => r.loop)).toBe(true);
  for (const [hand, t] of [[first, a], [second, b]] as const) {
    expect(w.hands[hand]).toMatchObject({ holds: t.id, tracked: true, gripBlend: 1 });
    expect(t).toMatchObject({ where: "hand", kind, heldBy: hand, data: { bought: t.id } });
    expect(t.data.broken).not.toBe(true);
  }
  const stopped = mode === "stopped";
  // Last release is a real input before the page leaves. No stepping during page absence.
  if (stopped) expected.push([press(null, 1, false), "stop", B, key]);
  fire("pagehide"); fire("pageshow"); fire("pageshow");
  await settle();
  expect([asks.length, loader.fileState(key)]).toEqual([LOAD_ASKS, "waiting"]);
  if (mode === "waiting") draw();
  release();
  await loader.idle();
  await settle();
  expect([loader.fileState(key), starts().length]).toEqual(["loaded", 0]);
  const want = vi.spyOn(loader, "want"), demand = vi.spyOn(loader, "demand");
  moveB(.025);
  press(stopped ? null : second);
  draw();
  const node = starts()[0];
  const pan = audio.made.find(n => n instanceof FakePanner && node?.reaches(n)) as FakePanner | undefined;
  const origin = tank ? play : swap;
  const row = rows().find(r => r.tick === origin && r.action === "play")!;
  const phase = (tick: number) => .5 + ((w.tick - tick - 1 + row.offsetTicks) * row.rate / hz) % (tank ? 8 : 4);
  console.info(JSON.stringify({ mode, kind, first, ...stamp(), asks, decoded, timeline: timeline(),
    starts: starts().length, origin, expected: phase(origin), wrongTransfer: phase(tank ? swap : play),
    stale: phase(prior), offset: node?.started?.offset, pan: pan?.at, a: a.p, b: b.p }));
  expect(timeline()).toEqual(expected);
  const check = () => {
    expect([asks.length, decoded]).toEqual([LOAD_ASKS + 1, 1]);
    expect(demand.mock.calls.filter(([id]) => id === key)).toHaveLength(0);
    expect(want.mock.calls.filter(([ids]) => ids.includes(key))).toHaveLength(0);
    expect(starts()).toHaveLength(stopped ? 0 : 1);
  };
  check();
  if (!stopped) {
    expect([node.loop, node.loopStart, node.loopEnd]).toEqual([true, .5, tank ? 8.5 : 4.5]);
    expect(node.started?.offset).toBeCloseTo(phase(origin), 10);
    expect(node.started?.offset).not.toBeCloseTo(phase(prior), 6);
    expect(node.started?.offset).not.toBeCloseTo(phase(tank ? swap : play), 6);
    expect(node.reaches(audio.destination)).toBe(true);
    expect(pan?.at).toEqual(b.p);
    expect(pan?.at).not.toEqual(a.p);
    expect(pan?.at).not.toEqual(savedB);
    moveB(.045);
    press(second);
    expect(pan?.at).toEqual(b.p);
    expected.push([press(null), "stop", B, key]);
    expect(node.stopped).not.toBeNull();
  }
  press(null, 5);
  expect(timeline()).toEqual(expected);
  expect(player.sounding()).not.toContain(key);
  check();
}

for (const kind of ["extinguisher", "hairspray"] as const)
  for (const first of ["left", "right"] as const)
    for (const mode of ["waiting", "loaded", "stopped"] as const)
      it(`${kind}: ${first} first, ${mode}`, () => transfer(kind, first, mode));
