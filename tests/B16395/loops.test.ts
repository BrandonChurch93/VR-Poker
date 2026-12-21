// Live shop and player, settled hand poses at the shop boundary. The device,
// page, transport and clocks are modeled. No injected loop play or receipt.
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { resetPackCaches } from "../../src/core/packs";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";
import { createSound } from "../../src/sound";
import { LOAD_ASKS } from "../../src/sound/loader";
import { FakeAudio, FakeBuffer, fakeSite, settle } from "../../src/sound/testing/fake-audio";

const targets = ["spray.stream", "ext.blast"], clock = clockNumbers(config), hz = clock.tickHz;
afterEach(() => {
  resetPackCaches();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function rig() {
  const w = emptyWorld(config, 16395, "live", "night.later"), system = shopSystem({ config });
  const ctx = { config, random: createRandom(w.seed), clock };
  system.init(w, ctx);
  const shop = system.engine(), before = shop.availableDollars;
  const kinds = ["hairspray", "extinguisher"] as const;
  for (const kind of kinds) {
    shop.buyDirect(kind);
    shop.advanceTicks(10 * hz);
  }
  w.tick = shop.tick;
  shop.syncWorld(w);
  expect(shop.availableDollars).toBeLessThan(before);
  expect(w.shop.bought.map(b => b.item)).toEqual(kinds);
  const grip = (hand: HandSide, i: number) => {
    const id = w.shop.bought[i].uid, item = kinds[i];
    const t = makeThing(w.things, item, [i ? .27 : -.27, .98, .24],
      { id, owner: "You", where: "hand", data: { bought: id, item } });
    t.heldBy = hand;
    Object.assign(w.hands[hand], { holds: id, tracked: true, gripBlend: 1 });
    w.hands.more[hand].thing = { p: t.p, q: t.q };
    return t;
  };
  const held = [grip("left", 0), grip("right", 1)];
  const events = new EventTarget();
  vi.stubGlobal("addEventListener", events.addEventListener.bind(events));
  const fire = (type: string, persisted = true) => events.dispatchEvent(Object.assign(new Event(type), { persisted }));
  const full = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
  const ids = [...targets, "tape.hiss"];
  const items = Object.fromEntries(ids.map(name => [name, full.items[name]]));
  const files: Record<string, ArrayBuffer | string> = {
    "audio/manifest.json": JSON.stringify({ ...full, items }),
  };
  const url = (stem: string) => "audio/opus/" + stem + ".ogg";
  for (const stem of [full.sets.first.probe, ...ids.map(name => items[name].pieces[0].file)]) {
    files[url(stem)] = Uint8Array.from(readFileSync("public/" + url(stem))).buffer;
  }
  const site = fakeSite(files), audio = new FakeAudio();
  const urls = targets.map(id => url("sfx/" + id)), release = site.hold(url("sfx/tape.hiss"));
  const asks = [0, 0], decodes = [0, 0];
  const stamps: number[][] = [[], []];
  let now = 0;
  const sound = createSound({
    makeAudio: () => audio, now: () => now, log: () => {},
    async fetchBytes(path) {
      const i = urls.indexOf(path);
      if (i >= 0) {
        stamps[i].push(now);
        console.info(JSON.stringify({ path, ask: asks[i] + 1, seconds: now, tick: w.tick }));
      }
      if (i >= 0 && ++asks[i] <= LOAD_ASKS) throw new Error("interrupted");
      return site.fetchBytes(path);
    },
    async decode(bytes) {
      urls.forEach((path, i) => { if (bytes === files[path]) decodes[i]++; });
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
  const tick = (left: boolean, right: boolean) => {
    now += 1 / hz;
    if (audio.state === "running") audio.advance(1 / hz);
    const input = stillInputs(w.tick, config);
    input.hands.left.tracked = input.hands.right.tracked = true;
    input.hands.left.pinch = Number(left);
    input.hands.right.pinch = Number(right);
    system.step(w, input, w.tick, ctx);
    w.tick++;
  };
  const states = () => targets.map(id => loader.fileState(id));
  const rows = (id: string) => w.sound.events.filter(r => r.id === id);
  const starts = (id: string) => audio.starts.filter(s => s.buffer === loader.buffer(id));
  // Two first asks, then one retry per elapsed slot across both files.
  for (let i = 1; i <= targets.length * (LOAD_ASKS - 1); i++) {
    now = i * 5;
    loader.want(targets);
    await settle();
  }
  console.info(JSON.stringify({ stamps, asks, states: states() }));
  expect(states()).toEqual(["failed", "failed"]);
  expect(asks).toEqual([LOAD_ASKS, LOAD_ASKS]);
  tick(false, false); draw();
  tick(false, true); draw(); // pull pin
  tick(false, false); draw();
  for (let t = 0; t < hz * 5; t++) { tick(true, true); draw(); }
  console.info(JSON.stringify({ spray: w.shop.sprayStream, tank: w.shop.blast, sources: w.shop.blastSources,
    paid: before - shop.availableDollars, tick: w.tick, rows: targets.map(rows), skipped: player.stats().skipped.filter(s => targets.includes(s.id)) }));
  expect(w.shop.sprayStream?.thing).toBe(held[0].id);
  expect(w.shop.blast?.until).toBeNull();
  targets.forEach((id, i) => {
    expect(rows(id).map(r => r.action)).toEqual(["play"]);
    expect(rows(id)[0]).toMatchObject({ key: id, source: "thing:" + held[i].id, loop: true });
    expect(player.stats().skipped.some(s => s.id === id && s.file === "failed")).toBe(true);
  });
  return { w, sound, tick, draw, states, rows, starts, loader, asks, decodes, audio, release, fire };
}

it.each(["player first", "loader first", "release spray", "hidden release tank", "stop both"])(
  "paid nozzle and horn: %s", async mode => {
    const h = await rig();
    const hidden = mode.startsWith("hidden");
    const active = [mode !== "release spray" && mode !== "stop both", !hidden && mode !== "stop both"];
    if (hidden) await h.sound.visibility(true);
    h.fire("pagehide"); h.fire("pageshow"); h.fire("pageshow");
    await settle();
    expect(h.states()).toEqual(["waiting", "waiting"]);
    expect(h.asks).toEqual([LOAD_ASKS, LOAD_ASKS]);
    if (mode === "player first") h.draw();
    // A true release before completion. Keep the stop in the unread batch.
    h.tick(active[0], active[1]);
    h.release();
    await h.loader.idle();
    await settle();
    expect(h.states()).toEqual(["loaded", "loaded"]);
    expect(targets.map(id => h.starts(id).length)).toEqual([0, 0]);
    const demand = vi.spyOn(h.loader, "demand"), want = vi.spyOn(h.loader, "want");
    if (hidden) {
      expect(h.audio.state).toBe("suspended");
      h.draw();
      expect(targets.map(id => h.starts(id).length)).toEqual([0, 0]);
      await h.sound.visibility(false);
    }
    h.tick(active[0], active[1]); h.draw(); h.draw();
    const count = () => targets.map(id => h.starts(id).length);
    const phase = targets.map((id, i) => {
      const row = h.rows(id)[0];
      return .5 + ((h.w.tick - row.tick - 1 + row.offsetTicks) / hz * row.rate) % (i ? 8 : 4);
    });
    console.info(JSON.stringify({ mode, active, asks: h.asks, decodes: h.decodes, states: h.states(),
      tick: h.w.tick, rows: targets.map(h.rows), starts: count(), phase,
      offsets: targets.map(id => h.starts(id)[0]?.started?.offset) }));
    expect(h.asks).toEqual([LOAD_ASKS + 1, LOAD_ASKS + 1]);
    expect(h.decodes).toEqual([1, 1]);
    targets.forEach((id, i) => {
      expect(h.rows(id).map(r => r.action)).toEqual(active[i] ? ["play"] : ["play", "stop"]);
      expect(demand.mock.calls.filter(([name]) => name === id)).toHaveLength(0);
      expect(want.mock.calls.filter(([names]) => names.includes(id))).toHaveLength(0);
    });
    expect(count()).toEqual(active.map(Number));
    targets.forEach((id, i) => {
      if (!active[i]) return;
      const node = h.starts(id)[0];
      expect(node.reaches(h.audio.destination)).toBe(true);
      expect([node.loop, node.loopStart, node.loopEnd]).toEqual([true, .5, i ? 8.5 : 4.5]);
      expect(node.started?.offset).toBeCloseTo(phase[i], 10);
    });
    h.tick(false, false); h.draw(); h.draw();
    targets.forEach(id => {
      expect(h.rows(id).map(r => r.action)).toEqual(["play", "stop"]);
      for (const node of h.starts(id)) expect(node.stopped).not.toBeNull();
    });
    expect(count()).toEqual(active.map(Number));
  });
