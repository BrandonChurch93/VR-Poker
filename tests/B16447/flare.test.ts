// Live shop and player, settled hand poses at the shop boundary. The device,
// page, transport and clocks are modeled. Transport patterned on B16393.
import { release as drop } from "../../src/scenes/table/queries";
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

const id = "flare.burn", clock = clockNumbers(config), hz = clock.tickHz;
afterEach(() => {
  resetPackCaches();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function shopRig() {
  const w = emptyWorld(config, 16447, "live"), system = shopSystem({ config });
  const ctx = { config, random: createRandom(w.seed), clock };
  system.init(w, ctx);
  const shop = system.engine(), before = shop.availableDollars;
  const sides = ["left", "right"] as const;
  for (const _ of sides) {
    shop.buyDirect("flare");
    shop.advanceTicks(10 * hz);
  }
  w.tick = shop.tick;
  shop.syncWorld(w);
  expect(shop.availableDollars).toBeLessThan(before);
  expect(w.shop.bought.map(b => [b.uid, b.item])).toEqual([["bought.1", "flare"], ["bought.2", "flare"]]);
  const grip = (hand: HandSide) => {
    const uid = w.shop.bought[hand === "left" ? 0 : 1].uid;
    const t = makeThing(w.things, "flare", [hand === "left" ? -.31 : .31, .92, .3],
      { id: uid, owner: "You", data: { bought: uid, item: "flare" } });
    t.where = "hand";
    t.heldBy = hand;
    Object.assign(w.hands[hand], { holds: uid, tracked: true, gripBlend: 1 });
    return t;
  };
  const held = grip("left"), spare = grip("right");
  const step = (pinch = false) => {
    const input = stillInputs(w.tick, config);
    for (const side of sides) input.hands[side].tracked = true;
    input.hands.left.pinch = pinch ? 1 : 0;
    system.step(w, input, w.tick, ctx);
    return w.tick++;
  };
  step();
  return { w, step, spare, held, shop };
}

async function rig(mode: string) {
  const { w, step, spare, held, shop } = shopRig();
  const events = new EventTarget();
  vi.stubGlobal("addEventListener", events.addEventListener.bind(events));
  const fire = (type: string, persisted = true) => events.dispatchEvent(Object.assign(new Event(type), { persisted }));
  const full = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
  const ids = [id, "flare.strike", "tape.hiss"];
  const items = Object.fromEntries(ids.map(name => [name, full.items[name]]));
  const files: Record<string, ArrayBuffer | string> = {
    "audio/manifest.json": JSON.stringify({ ...full, items }),
  };
  const url = (stem: string) => "audio/opus/" + stem + ".ogg";
  for (const stem of [full.sets.first.probe, ...ids.map(name => items[name].pieces[0].file)]) {
    files[url(stem)] = Uint8Array.from(readFileSync("public/" + url(stem))).buffer;
  }
  const site = fakeSite(files), audio = new FakeAudio();
  const target = url("sfx/flare.burn"), release = site.hold(url("sfx/tape.hiss"));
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
  const row = rows()[0];
  const starts = (name = id) => audio.starts.filter(s => s.buffer === loader.buffer(name));
  if (mode === "drop") console.info(JSON.stringify({ row, flare: w.shop.flare, receipts: w.shop.bought }));
  expect(rows()).toHaveLength(1);
  expect(row).toMatchObject({ tick: since, id, kind: "sound", action: "play", key: id, loop: true,
    source: "thing:" + held.id, at: held.p });
  expect(w.shop.flare).toEqual({ thing: held.id, since, until: since + config.shop.flareBurnSeconds * hz });
  expect(player.stats().skipped.some(s => s.id === id && s.file === "failed")).toBe(true);
  expect(starts("flare.strike")).toHaveLength(1);
  // Skip draws up to the end of the first period. Move before release.
  w.tick += 10 * hz + 9;
  now += 10 + 9 / hz;
  audio.advance(10 + 9 / hz);
  held.p = [-.2, 1.07, .22];
  tick();
  draw();
  if (mode !== "hand") {
    drop(w.things, held.id, [.35, -.4, .07]);
    w.hands.left.holds = null;
    expect(held.heldBy).toBeNull();
    expect(held.where).not.toBe("hand");
  }
  if (mode === "hidden") await sound.visibility(true);
  fire("pagehide");
  fire("pageshow");
  fire("pageshow");
  await settle();
  expect([asks, loader.fileState(id)]).toEqual([LOAD_ASKS, "waiting"]);
  release();
  await loader.idle();
  await settle();
  expect([asks, decodes, loader.fileState(id)]).toEqual([LOAD_ASKS + 1, 1, "loaded"]);
  expect(starts()).toHaveLength(0);
  const count = site.asked.length;
  const demand = vi.spyOn(loader, "demand"), want = vi.spyOn(loader, "want");
  const unchanged = () => {
    expect([asks, decodes, site.asked.length]).toEqual([LOAD_ASKS + 1, 1, count]);
    expect(demand.mock.calls.filter(([name]) => name === id)).toHaveLength(0);
    expect(want.mock.calls.filter(([names]) => names.includes(id))).toHaveLength(0);
    expect(starts("flare.strike")).toHaveLength(1);
  };
  return { w, tick, draw, audio, sound, held, spare, row, rows, starts, unchanged, shop, player };
}

it.each(["drop", "hand", "hidden"])("resumes the original flare after %s without a draw during loading", async mode => {
  const h = await rig(mode);
  const log = structuredClone(h.w.sound.events);
  if (mode === "hidden") {
    expect(h.audio.state).toBe("suspended");
    h.draw();
    expect(h.starts()).toHaveLength(0);
    await h.sound.visibility(false);
    expect(h.starts()).toHaveLength(0);
  }
  h.held.p = [-.19, 1.06, .23];
  h.tick();
  h.draw();
  h.draw();
  const expected = .5 + ((h.w.tick - h.row.tick - 1 + h.row.offsetTicks) / hz * h.row.rate) % 10;
  const node = h.starts()[0];
  const pan = h.audio.made.find(p => p instanceof FakePanner && node?.reaches(p)) as FakePanner | undefined;
  console.info(JSON.stringify({ mode, where: h.held.where, tick: h.w.tick, origin: h.row.at, current: h.held.p,
    starts: h.starts().length, expected, actual: node?.started?.offset, pan: pan?.at }));
  h.unchanged();
  expect(h.w.sound.events).toEqual(log);
  expect(h.starts()).toHaveLength(1);
  expect(node.reaches(h.audio.destination)).toBe(true);
  expect([node.loop, node.loopStart, node.loopEnd]).toEqual([true, .5, 10.5]);
  expect(node.started?.when).toBe(h.audio.currentTime);
  expect(node.started?.offset).toBeCloseTo(expected, 12);
  expect(pan?.at).toEqual(h.held.p);
  h.held.p = [-.175, 1.03, .24];
  h.tick();
  h.draw();
  expect(pan?.at).toEqual(h.held.p);
  expect(h.w.sound.events).toEqual(log);
  h.w.tick = h.w.shop.flare!.until + 1;
  h.tick();
  h.draw();
  expect(h.rows().map(r => r.action)).toEqual(["play", "stop"]);
  expect(node.stopped).toBeCloseTo(h.audio.currentTime + h.rows()[1].fadeTicks / hz, 6);
  expect(h.player.sounding()).not.toContain(id);
  expect(h.starts()).toHaveLength(1);
  h.unchanged();
});

it.each(["out", "expired", "changed", "stale", "unbounded", "missing", "away", "spoof", "unpaid",
  "duplicate", "late receipt", "nonfinite", "wrong kind", "broken", "pause", "refused", "night over"])(
  "does not recover a burn after %s", async mode => {
    const h = await rig(mode);
    const { w, held, spare } = h;
    const lit = w.shop.flare!;
    if (mode === "out") {
      held.where = "away";
      h.tick();
      expect(h.rows().map(r => r.action)).toEqual(["play", "stop"]);
    }
    if (mode === "expired") w.tick = lit.until;
    if (mode === "changed") lit.thing = spare.id;
    if (mode === "stale") lit.since++;
    if (mode === "unbounded") lit.until = Infinity;
    if (mode === "missing") w.things.list = [spare];
    if (mode === "away") held.where = "away";
    if (mode === "spoof") held.data.bought = spare.id;
    if (mode === "unpaid") w.shop.bought = [];
    if (mode === "duplicate") w.things.list.push({ ...held });
    if (mode === "late receipt") w.shop.bought[0].tick = w.tick;
    if (mode === "nonfinite") held.p[2] = NaN;
    if (mode === "wrong kind") held.kind = "camera";
    if (mode === "broken") held.data.broken = true;
    if (mode === "pause") await h.audio.suspend();
    if (mode === "night over") w.game.over = true;
    if (mode === "refused") {
      vi.spyOn(h.audio, "suspend").mockRejectedValueOnce(new Error("device refused"));
      expect(await h.sound.visibility(true)).toBe(false);
      expect(h.audio.state).toBe("running");
    }
    const log = structuredClone(w.sound.events);
    h.draw();
    h.draw();
    expect(h.starts()).toHaveLength(0);
    expect(w.sound.events).toEqual(log);
    h.unchanged();
  });
