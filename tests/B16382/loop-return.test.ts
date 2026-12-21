// Distinguish a retry that is already complete on the first returned draw
// from one the player sees waiting. No game or browser. Events, device,
// site and clocks are fixtures; real page, loader, player and retry policy.
import { afterEach, expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { resetPackCaches } from "../../src/core/packs";
import { emptyWorld, type SoundEvent } from "../../src/core/world";
import { createSound } from "../../src/sound";
import { LOAD_ASKS } from "../../src/sound/loader";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";

const bed = "bed.room_tone", card = "cards.deal", hz = config.clock.tickHz;
const row = (id: string, tick: number, patch: Partial<SoundEvent> = {}): SoundEvent => ({
  id, tick, action: "play", kind: "sound", at: null, source: "room", gain: 1, take: 0,
  rate: 1, loop: id === bed, key: id, offsetTicks: 0, fadeTicks: 0, ...patch,
});

afterEach(() => {
  resetPackCaches();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function failed(id = bed) {
  const events = new EventTarget();
  vi.stubGlobal("addEventListener", events.addEventListener.bind(events));
  const fire = (type: string, persisted: boolean) => events.dispatchEvent(Object.assign(new Event(type), { persisted }));
  const line = id === "A2.01";
  const site = madeUpSite({ sounds: line ? [card] : [id, card], lines: line ? [id] : [], music: [] });
  const file = (name: string) => "audio/opus/" + site.manifest.items[name].pieces[0].file + ".ogg";
  const target = file(id), other = file(card);
  const release = site.hold(other);
  const audio = new FakeAudio();
  const calls: string[] = [];
  let now = 0;
  const asks = () => calls.filter(path => path === target).length;
  const sound = createSound({ makeAudio: () => audio, now: () => now, log: () => {},
    fetchBytes: async path => {
      calls.push(path);
      if (path === target && asks() <= LOAD_ASKS) throw new Error("connection interrupted");
      return site.fetchBytes(path);
    } });
  expect((await sound.prepare()).state).toBe("ready");
  await settle();
  expect(sound.sitDown()).toBe(true);
  await settle();
  const loader = sound.parts().loader!, player = sound.parts().player!;
  let world = emptyWorld(config, 16382, "live");
  const add = (r: SoundEvent) => world.sound.events.push(r);
  const draw = async (tick: number) => {
    if (audio.state === "running") audio.advance(Math.max(0, tick - world.tick) / hz);
    world.tick = tick;
    now = tick / hz;
    sound.system.draw?.(world, { tick, seed: world.seed, frame: -1, shutter: 0, next: null,
      tier: "rough", diagnostic: "none", captions: true });
    await settle();
  };
  expect(calls.filter(x => x === other)).toHaveLength(1);
  expect(loader.fileState(card)).toBe("waiting");
  if (id === bed) {
    add(row(id, 10, { offsetTicks: 15 }));
    await draw(11);
    expect(player.stats().waitingForFile).toBe(1);
  }
  for (let i = 1; i < LOAD_ASKS; i++) {
    now = i * 5;
    loader.want([id]);
    await settle();
  }
  expect([asks(), loader.fileState(id)]).toEqual([LOAD_ASKS, "failed"]);
  if (id !== bed) add(row(id, 659, line ? { kind: "line", key: "line:Sal", source: "Sal.mouth" } : {}));
  await draw(660);
  expect(player.stats().notLoaded).toBe(1);
  expect(player.stats().waitingForFile).toBe(0);
  expect(audio.starts).toHaveLength(0);
  const back = async (hidden = false) => {
    if (hidden) await sound.visibility(true);
    fire("pagehide", true);
    now = 15;
    fire("pageshow", true);
    fire("pageshow", true);
    await settle();
    expect([asks(), loader.fileState(id)]).toEqual([LOAD_ASKS, "waiting"]);
    expect(loader.fileState(card)).toBe("waiting");
  };
  const complete = async (alreadyAsked = false) => {
    const before = audio.decoded;
    release(); // The ordinary completion's pump takes the due retry.
    await loader.idle();
    await settle();
    expect([asks(), loader.fileState(id), loader.fileState(card)]).toEqual([LOAD_ASKS + 1, "loaded", "loaded"]);
    expect(audio.decoded - before).toBe(alreadyAsked ? 1 : 2);
    expect(audio.starts).toHaveLength(0);
    const readCount = calls.length, decoded = audio.decoded;
    const demand = vi.spyOn(loader, "demand"), want = vi.spyOn(loader, "want");
    return () => {
      expect([calls.length, audio.decoded, asks()]).toEqual([readCount, decoded, LOAD_ASKS + 1]);
      expect(demand).not.toHaveBeenCalled();
      expect(want).not.toHaveBeenCalled();
    };
  };
  return { sound, player, loader, add, draw, audio, back, complete, asks, fire,
    endNight: () => { world.game.over = true; },
    newNight: () => { world = emptyWorld(config, 16383, "live"); } };
}

it.each(["before draw", "hidden", "player first"] as const)("active room bed, retry %s: one phase-correct start", async mode => {
  const h = await failed();
  await h.back(mode === "hidden");
  if (mode === "player first") {
    await h.draw(900);
    expect(h.player.stats().waitingForFile).toBe(1);
  }
  const unchanged = await h.complete(mode === "player first");
  if (mode === "hidden") {
    expect(h.audio.state).toBe("suspended");
    await h.draw(900);
    expect(h.audio.starts).toHaveLength(0);
    await h.sound.visibility(false);
    expect(h.audio.starts).toHaveLength(0);
  }
  const tick = 901;
  await h.draw(tick);
  // The posting tick doesn't count. The fake bed loops from 1 s to 7 s.
  const expected = 1 + ((tick - 10 - 1 + 15) / hz) % 6;
  const start = h.audio.starts[0];
  console.log(mode, "state, asks, starts, phase, required", h.loader.fileState(bed), h.asks(),
    h.audio.starts.length, start?.started?.offset, expected);
  unchanged();
  expect(h.audio.starts).toHaveLength(1);
  expect(start.started?.offset).toBeCloseTo(expected, 12);
  expect(start.started?.when).toBe(h.audio.currentTime);
  expect([start.loop, start.loopStart, start.loopEnd]).toEqual([true, 1, 7]);
  expect(start.buffer).toBe(h.loader.buffer(bed));
  expect(start.reaches(h.audio.destination)).toBe(true);
  expect(h.player.sounding()).toEqual([bed]);
  await h.draw(902);
  await h.draw(965);
  expect(h.audio.starts).toHaveLength(1);
  unchanged();
});

it.each(["stop", "replace", "stand", "new log", "shutdown", "reset", "night over"] as const)(
  "completed retry cannot revive a bed after %s", async action => {
    const h = await failed();
    await h.back();
    const unchanged = await h.complete();
    // Cancellation between completion and the next sync, not just before retry.
    if (action === "stop") h.add(row(bed, 900, { action: "stop" }));
    if (action === "replace") h.add(row(card, 900, { key: bed }));
    if (action === "stand") h.sound.standUp();
    if (action === "night over") h.endNight();
    if (action === "new log") h.newNight();
    if (action === "shutdown") h.fire("pagehide", false);
    if (action === "reset") resetPackCaches();
    await h.draw(901);
    await h.draw(962);
    unchanged();
    expect(h.audio.starts.map(s => s.loop)).toEqual(action === "replace" ? [false] : []);
    expect(h.player.stats().waitingForFile).toBe(0);
  });

it.each(["fan.tick", "A2.01"])("loaded between draws never replays a skipped %s", async id => {
  const h = await failed(id);
  await h.back();
  const unchanged = await h.complete();
  await h.draw(901);
  await h.draw(965);
  unchanged();
  expect(h.audio.starts).toHaveLength(0);
  expect(h.player.stats().waitingForFile).toBe(0);
});
