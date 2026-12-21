// Live shop and player, settled hand poses at the shop boundary. The device,
// page, transport and clocks are modeled. No injected motor play or receipt.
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
import { FakeAudio, FakeBuffer, FakePanner, fakeSite, settle } from "../../src/sound/testing/fake-audio";

const id = "clip.buzz", clock = clockNumbers(config), hz = clock.tickHz;
afterEach(() => {
  resetPackCaches();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function shopRig() {
  const w = emptyWorld(config, 16393, "live"), system = shopSystem({ config });
  const ctx = { config, random: createRandom(w.seed), clock };
  system.init(w, ctx);
  const shop = system.engine(), before = shop.availableDollars;
  const sides = ["left", "right"] as const;
  for (const _ of sides) {
    shop.buyDirect("clippers");
    shop.advanceTicks(10 * hz);
  }
  w.tick = shop.tick;
  shop.syncWorld(w);
  expect(shop.availableDollars).toBe(before - 60);
  expect(w.shop.bought.map(b => [b.uid, b.item])).toEqual([["bought.1", "clippers"], ["bought.2", "clippers"]]);
  const grip = (hand: HandSide) => {
    const uid = w.shop.bought[hand === "left" ? 0 : 1].uid;
    const t = makeThing(w.things, "clippers", [hand === "left" ? -.31 : .31, .92, .3],
      { id: uid, owner: "You", data: { bought: uid } });
    t.where = "hand";
    t.heldBy = hand;
    Object.assign(w.hands[hand], { holds: uid, tracked: true, gripBlend: 1 });
    return t;
  };
  const spare = grip("left"), held = grip("right");
  const step = (pinch = false) => {
    const input = stillInputs(w.tick, config);
    for (const side of sides) input.hands[side].tracked = true;
    input.hands.right.pinch = pinch ? 1 : 0;
    system.step(w, input, w.tick, ctx);
    return w.tick++;
  };
  step();
  return { w, step, spare, held, shop };
}

async function rig() {
  const { w, step, spare, held, shop } = shopRig();
  const events = new EventTarget();
  vi.stubGlobal("addEventListener", events.addEventListener.bind(events));
  const fire = (type: string, persisted = true) => events.dispatchEvent(Object.assign(new Event(type), { persisted }));
  const full = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
  const ids = [id, "clip.on", "clip.off", "clip.cut"];
  const items = Object.fromEntries(ids.map(name => [name, full.items[name]]));
  const files: Record<string, ArrayBuffer | string> = {
    "audio/manifest.json": JSON.stringify({ ...full, items }),
  };
  const url = (stem: string) => "audio/opus/" + stem + ".ogg";
  for (const stem of [full.sets.first.probe, ...ids.map(name => items[name].pieces[0].file)]) {
    files[url(stem)] = Uint8Array.from(readFileSync("public/" + url(stem))).buffer;
  }
  const site = fakeSite(files), audio = new FakeAudio();
  const target = url("sfx/clip.buzz"), release = site.hold(url("sfx/clip.cut"));
  let asks = 0, decodes = 0, now = 0;
  const sound = createSound({
    makeAudio: () => audio, now: () => now, log: () => {},
    async fetchBytes(path) {
      if (path === target && ++asks <= LOAD_ASKS) throw new Error("interrupted");
      return site.fetchBytes(path);
    },
    async decode(bytes) {
      if (bytes === files[target]) decodes++;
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
  const tick = (pinch = false) => {
    now += 1 / hz;
    if (audio.state === "running") audio.advance(1 / hz);
    return step(pinch);
  };
  for (let i = 1; i < LOAD_ASKS; i++) {
    now = i * 5;
    loader.want([id]);
    await settle();
  }
  expect([asks, loader.fileState(id)]).toEqual([LOAD_ASKS, "failed"]);
  draw();
  const since = tick(true);
  draw();
  const rows = () => w.sound.events.filter(r => r.id === id);
  expect(rows()).toHaveLength(1);
  const row = rows()[0];
  expect(shop.sounds.find(s => s.tick === since && s.id === id)?.source).toBe("thing:bought.2");
  expect(row).toMatchObject({ action: "play", source: "clippers", tick: since, key: id, loop: true, at: held.p });
  expect(player.stats().skipped.some(s => s.id === id && s.file === "failed")).toBe(true);
  const sources = (name = id) => audio.starts.filter(s => s.buffer === loader.buffer(name));
  expect(sources("clip.on")).toHaveLength(1);
  for (let i = 0; i < 503; i++) {
    held.p = [.31 + i / 5000, .92, .3];
    tick();
    draw();
  }
  expect(w.shop.clipperMotor).toEqual({ thing: held.id, since });
  expect(held.p).not.toEqual(row.at);
  expect(rows()).toHaveLength(1);
  expect(loader.fileState("clip.cut")).toBe("waiting");
  const back = async (hidden: boolean, first: boolean) => {
    if (hidden) await sound.visibility(true);
    fire("pagehide");
    fire("pageshow");
    fire("pageshow");
    await settle();
    expect([asks, loader.fileState(id)]).toEqual([LOAD_ASKS, "waiting"]);
    if (first) { draw(); expect(player.stats().waitingForFile).toBeGreaterThan(0); }
    release();
    await loader.idle();
    await settle();
    expect([asks, decodes, loader.fileState(id)]).toEqual([LOAD_ASKS + 1, 1, "loaded"]);
    expect(sources()).toHaveLength(0);
    const count = site.asked.length;
    const demand = vi.spyOn(loader, "demand"), want = vi.spyOn(loader, "want");
    return () => {
      expect([asks, decodes, site.asked.length]).toEqual([LOAD_ASKS + 1, 1, count]);
      expect(demand.mock.calls.filter(([name]) => name === id)).toHaveLength(0);
      expect(want.mock.calls.filter(([names]) => names.includes(id))).toHaveLength(0);
      expect(sources("clip.on")).toHaveLength(1);
    };
  };
  return { w, audio, held, spare, tick, draw, sound, back, row, rows, sources, fire, player };
}

it.each(["visible", "hidden", "player first"])("moving paid motor, %s: one current-position start at loop phase", async mode => {
  const h = await rig();
  const unchanged = await h.back(mode === "hidden", mode === "player first");
  if (mode === "hidden") {
    expect(h.audio.state).toBe("suspended");
    h.draw();
    expect(h.sources()).toHaveLength(0);
    await h.sound.visibility(false);
    expect(h.sources()).toHaveLength(0);
  }
  h.held.p = [.43, .96, .34];
  h.tick();
  h.draw();
  const expected = .5 + ((h.w.tick - h.row.tick - 1 + h.row.offsetTicks) / hz * h.row.rate) % 8;
  const node = h.sources()[0];
  const pan = h.audio.made.find(p => p instanceof FakePanner && node?.reaches(p)) as FakePanner | undefined;
  console.info(JSON.stringify({ mode, motor: h.w.shop.clipperMotor, tick: h.w.tick, origin: h.row.at,
    current: h.held.p, starts: h.sources().length, expected, actual: node?.started?.offset, pan: pan?.at }));
  unchanged();
  expect(h.sources()).toHaveLength(1);
  expect(node.reaches(h.audio.destination)).toBe(true);
  expect([node.loop, node.loopStart, node.loopEnd]).toEqual([true, .5, 8.5]);
  expect(node.started?.when).toBe(h.audio.currentTime);
  expect(node.started?.offset).toBeCloseTo(expected, 12);
  expect(pan?.panningModel).toBe("HRTF");
  expect(pan?.at).toEqual(h.held.p);
  expect(pan?.at).not.toEqual(h.spare.p);
  h.held.p = [.45, .91, .42];
  h.tick();
  h.draw();
  expect(pan?.at).toEqual(h.held.p);
  h.tick(true);
  h.draw();
  expect(h.rows().map(r => r.action)).toEqual(["play", "stop"]);
  expect(node.stopped).toBeCloseTo(h.audio.currentTime + h.rows()[1].fadeTicks / hz, 6);
  expect(h.player.sounding()).not.toContain(id);
  expect(h.sources()).toHaveLength(1);
  unchanged();
});

it.each(["stop", "stand", "night over", "pack reset", "shutdown", "wrong generation", "broken", "no receipt",
  "pause", "replacement", "autopilot", "missing owner", "hide refused"])(
  "never revives the failed motor after %s", async action => {
    const h = await rig();
    const unchanged = await h.back(false, false);
    if (action === "stop") h.tick(true);
    if (action === "stand") h.sound.standUp();
    if (action === "night over") h.w.game.over = true;
    if (action === "pack reset") resetPackCaches();
    if (action === "shutdown") h.fire("pagehide", false);
    if (action === "wrong generation") h.w.shop.clipperMotor!.since++;
    if (action === "broken") h.held.data.broken = true;
    if (action === "no receipt") h.w.shop.bought = [];
    if (action === "pause") await h.audio.suspend();
    if (action === "autopilot") h.w.mode = "autopilot";
    if (action === "missing owner") delete h.w.shop.clipperMotor;
    if (action === "hide refused") {
      vi.spyOn(h.audio, "suspend").mockRejectedValueOnce(new Error("device refused"));
      expect(await h.sound.visibility(true)).toBe(false);
      expect(h.audio.state).toBe("running");
    }
    // Deliberate key collision control, not a second motor.
    if (action === "replacement") h.w.sound.events.push({ ...h.row, id: "clip.off", loop: false, tick: h.w.tick - 1 });
    h.draw();
    h.draw();
    expect(h.sources()).toHaveLength(0);
    if (action === "stop" || action === "replacement") expect(h.sources("clip.off")).toHaveLength(1);
    unchanged();
  });
