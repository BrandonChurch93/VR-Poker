// Warm motor only. A real mouse put-down was started before hide: a fresh
// keydown or pointerdown after refusal would already be a retry opportunity.
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { resetPackCaches } from "../../src/core/packs";
import { createRandom } from "../../src/core/random";
import { emptyWorld } from "../../src/core/world";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { handsSystem } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { tableSystem } from "../../src/scenes/table";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";
import { createSound } from "../../src/sound";
import { FakeAudio, FakeBuffer, FakeGain, FakePanner, fakeSite, settle } from "../../src/sound/testing/fake-audio";
import { TUNING } from "../../src/sound/tuning";
import { watchSeatVisibility } from "../../src/ui/page/seat-visibility";

const clock = clockNumbers(config), hz = clock.tickHz, buzz = "clip.buzz";
const ids = [buzz, "clip.on", "clip.off"];
afterEach(() => {
  resetPackCaches();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function warm() {
  const manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
  const items = Object.fromEntries(ids.map(id => [id, manifest.items[id]]));
  const files: Record<string, ArrayBuffer | string> = {
    "audio/manifest.json": JSON.stringify({ ...manifest, items }),
  };
  for (const stem of [manifest.sets.first.probe, ...ids.map(id => items[id].pieces[0].file)]) {
    const path = "audio/opus/" + stem + ".ogg";
    files[path] = Uint8Array.from(readFileSync("public/" + path)).buffer;
  }
  const site = fakeSite(files), audio = new FakeAudio();
  let decoded = 0;
  const sound = createSound({
    makeAudio: () => audio, fetchBytes: site.fetchBytes, log: () => {},
    async decode(bytes) {
      decoded++;
      const b = Buffer.from(bytes), head = b.indexOf("OpusHead"), last = b.lastIndexOf("OggS");
      if (head < 0 || last <= head) throw new Error("not Opus");
      return new FakeBuffer(b[head + 9], Number(b.readBigUInt64LE(last + 6)) - b.readUInt16LE(head + 10), 48000);
    },
  });
  expect((await sound.prepare()).set).toBe("first");
  const loader = sound.parts().loader!, player = sound.parts().player!;
  await loader.idle();
  expect(loader.fileState(buzz)).toBe("loaded");
  const reads = [site.asked.length, decoded];
  const page = Object.assign(new EventTarget(), { hidden: false });
  const input = new EventTarget();
  vi.stubGlobal("document", page);
  vi.stubGlobal("window", input);
  const native = audio.resume.bind(audio);
  const resume = vi.spyOn(audio, "resume");
  expect(sound.sitDown()).toBe(true);
  const leave = watchSeatVisibility(() => true, sound.visibility);
  await settle();
  expect(audio.state).toBe("running");
  const visible = async (show: boolean) => {
    page.hidden = !show;
    page.dispatchEvent(new Event("visibilitychange"));
    await settle();
  };
  const press = (type: string) => input.dispatchEvent(Object.defineProperty(new Event(type), "isTrusted", { value: true }));
  return { audio, sound, player, visible, press, resume, native, leave,
    starts: (id = buzz) => audio.starts.filter(s => s.buffer === loader.buffer(id)),
    noRead: () => expect([site.asked.length, decoded]).toEqual(reads) };
}

async function releaseStarted() {
  // One purchased item on an otherwise empty felt. No table dressing or
  // game preset. The shop owns the receipt and switch, the grip is NOT
  // seeded: mouse, hands, table and shop step in stock order throughout.
  const w = emptyWorld(config, 16399, "live");
  w.ui.screen = "seated";
  const ctx = { config, clock, random: createRandom(w.seed) };
  const hands = handsSystem(tablePort), table = tableSystem(), shop = shopSystem({ config });
  hands.init(w, ctx);
  shop.init(w, ctx);
  const e = shop.engine(), before = e.availableDollars;
  e.buyDirect("clippers");
  e.advanceTicks(10 * hz);
  e.syncWorld(w);
  w.tick = e.tick;
  expect(e.availableDollars).toBe(before - 30);
  expect(w.shop.bought.map(b => [b.uid, b.item])).toEqual([["bought.1", "clippers"]]);
  const uid = w.shop.bought[0].uid;
  const tool = makeThing(w.things, "clippers", [.16, config.seat.tableHeightM + .0165, .36],
    { id: uid, owner: "You", data: { bought: uid, item: "clippers" } });
  const mouse = mouseHands(config, tablePort);
  const h = await warm();
  const draw = () => h.sound.system.draw?.(w, { tick: w.tick, seed: w.seed, frame: -1, shutter: 0,
    next: null, tier: "rough", diagnostic: "none", captions: true });
  const step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      if (h.audio.state === "running") h.audio.advance(1 / hz);
      const input = mouse.at(w.tick, w);
      hands.step(w, input, w.tick, ctx);
      table.step(w, input, w.tick, ctx);
      shop.step(w, input, w.tick, ctx);
      w.tick++;
      draw();
    }
  };
  const send = (ev: MouseEvent, n: number) => { mouse.push(w.tick, ev); step(n); };
  const aim = () => {
    const [x, y] = mouse.screenOf(tool.p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
    send({ type: "move", x, y }, 22);
  };
  const key = (code: string, down: boolean, n: number) => {
    h.press(down ? "keydown" : "keyup");
    send({ type: "key", code, down }, n);
  };
  step(24);
  aim();
  key("KeyE", true, 60);
  aim();
  aim();
  h.press("pointerdown");
  send({ type: "down" }, 100);
  key("KeyE", false, 100);
  expect([w.hands.right.holds, w.hands.right.gripBlend, tool.heldBy, tool.where]).toEqual([uid, 1, "right", "hand"]);
  const since = w.tick;
  key("KeyT", true, 5);
  key("KeyT", false, 96);
  expect(w.shop.clipperMotor).toEqual({ thing: uid, since });
  expect(h.starts()).toHaveLength(1);
  const source = h.starts()[0];
  expect(source.loop).toBe(true);
  const gain = source.outputs[0] as FakeGain;
  const master = h.player.master as FakeGain;
  const pan = h.audio.made.find(n => n instanceof FakePanner && source.reaches(n)) as FakePanner;
  expect(pan.at).toEqual(tool.p);
  const status = () => {
    const at = h.audio.currentTime;
    const route = source.reaches(pan) && pan.reaches(master) && master.reaches(h.audio.destination);
    const connected = source.reaches(h.audio.destination);
    const active = connected && gain.gain.value > 0 && master.gain.value > 0 &&
      source.started!.when <= at && (source.stopped === null || source.stopped > at);
    return { at, tick: w.tick, state: h.audio.state, active, route, connected,
      gain: gain.gain.value, master: master.gain.value, stopped: source.stopped };
  };
  expect(status()).toMatchObject({ state: "running", active: true, route: true, stopped: null });
  expect(h.audio.currentTime - source.started!.when).toBeGreaterThan(1.5);
  const up = w.tick;
  h.press("pointerup");
  send({ type: "up" }, 1);
  const hand = (mouse.save() as { s: { right: { line: { putDownEnd?: string }[] } } }).s.right;
  expect(hand.line.some(phase => phase.putDownEnd === uid)).toBe(true);
  expect(w.hands.right.holds).toBe(uid);
  const atHide = status();
  expect(atHide.active).toBe(true);
  const stop = () => w.sound.events.find(r => r.id === buzz && r.action === "stop");
  expect(stop()).toBeUndefined();
  const finish = () => {
    for (let i = 0; i < 180 && !stop(); i++) step();
    expect(w.hands.right.holds).toBeNull();
    expect(w.shop.clipperMotor).toBeUndefined();
    expect(w.sound.events.filter(r => r.id === buzz).map(r => r.action)).toEqual(["play", "stop"]);
    expect(stop()).toMatchObject({ key: buzz, source: "clippers", tick: w.tick - 1, fadeTicks: 3 });
    expect(stop()!.tick).toBeGreaterThan(up);
    return stop()!;
  };
  const check = () => {
    expect(h.starts()).toHaveLength(1);
    expect(h.starts("clip.on")).toHaveLength(1);
    expect(h.starts("clip.off")).toHaveLength(0);
    h.noRead();
    h.leave();
  };
  return { ...h, w, source, status, up, since, atHide, finish, check, step, draw,
    cancel: () => mouse.push(w.tick, { type: "cancel" }) };
}

it.each(["refused", "pending then refused", "within fade", "pending until success"] as const)(
  "issued release, %s: check the original source before a returning draw", async mode => {
    const h = await releaseStarted();
    const { audio, resume } = h;
    h.cancel();
    await h.visible(false);
    expect(audio.state).toBe("suspended");
    const pending = mode.startsWith("pending");
    let fail!: () => void, allow!: () => void;
    const gate = new Promise<void>((yes, no) => {
      fail = () => no(new Error("show refused"));
      allow = () => yes();
    });
    if (pending) resume.mockImplementationOnce(() => gate.then(h.native));
    else resume.mockRejectedValueOnce(new Error("show refused"));
    await h.visible(true);
    expect(resume).toHaveBeenCalledTimes(2);
    expect(h.w.tick).toBe(h.atHide.tick);
    expect(audio.state).toBe("suspended");
    h.draw(); // first visible frame owes zero ticks
    const stop = h.finish();
    const age = mode === "within fade" ? stop.fadeTicks - 1 : stop.fadeTicks + 4;
    h.step(age);
    expect(h.w.tick - stop.tick - 1).toBe(age);
    expect(audio.currentTime).toBe(h.atHide.at);
    expect(resume).toHaveBeenCalledTimes(2);
    const before = h.status();
    if (pending) expect(before.active).toBe(true);
    let retry: ReturnType<typeof h.status> | undefined;
    if (mode === "pending until success") allow();
    else {
      if (pending) { fail(); await settle(); }
      expect(audio.state).toBe("suspended");
      // No frame between rejection and the next real retry opportunity.
      resume.mockImplementationOnce(() => { retry = h.status(); return h.native(); });
      h.press("keydown");
    }
    await settle();
    expect(resume).toHaveBeenCalledTimes(mode === "pending until success" ? 2 : 3);
    expect(audio.state).toBe("running");
    const entry = h.status();
    audio.advance(.020);
    const beforeDraw = h.status();
    h.draw();
    const handled = h.status();
    console.info(JSON.stringify({ mode, since: h.since, up: h.up, hide: h.atHide, stop: stop.tick,
      age, before, retry, entry, beforeDraw, handled }));
    h.check();
    if (mode === "within fade" || mode === "pending until success") {
      expect(entry.active).toBe(true);
      expect(handled.stopped).toBeCloseTo(handled.at + TUNING.stopFadeSeconds, 9);
    } else {
      expect([retry?.active, entry.active, beforeDraw.active, handled.active]).toEqual([false, false, false, false]);
    }
  });

it.each(["warm", "normal resume", "external"])("%s: keep ordinary stop fade and clock ownership", async mode => {
  const h = await releaseStarted();
  if (mode === "external") await h.audio.suspend();
  if (mode !== "warm") {
    h.cancel();
    await h.visible(false);
    await h.visible(true);
  }
  expect(h.status().active).toBe(true);
  const stop = h.finish();
  expect(h.source.stopped).toBeCloseTo(h.audio.currentTime + stop.fadeTicks / hz, 9);
  expect(h.resume).toHaveBeenCalledTimes(mode === "normal resume" ? 2 : 1);
  expect(h.audio.state).toBe(mode === "external" ? "suspended" : "running");
  console.info(JSON.stringify({ mode, since: h.since, up: h.up, stop: stop.tick, handled: h.status() }));
  h.check();
});
