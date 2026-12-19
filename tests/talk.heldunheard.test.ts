// A HELD LINE THAT IS NEVER HEARD IS COUNTED (the lead's B12374, Dec 19, 2026: "any diagnostic drop counters as
// separate patches"). MEASURE ONLY: the count is read by nothing that plays, and no start, stop, level or time is
// changed by it. A line whose file is on its way is held by the player under its key and started at its own first
// sample when the file is here (tests/livesound.demand.test.ts). Before this count, a held line whose stop row
// came first, or whose key the next row took, left the wait and was in no count at all: not started, not late,
// not "not loaded". On a slow link that is a line nobody heard and no record named.
// Here: a made-up site, the real loader and the real player, the file of a line kept back by hand. No device, no
// wall time, nothing random. Nobody here can hear: these are counts and starts, not how anything sounds.
import { describe, expect, test } from "vitest";
import { config } from "../src/core/config";
import type { SoundEvent, World } from "../src/core/world";
import { createLoader } from "../src/sound/loader";
import { createPlayer } from "../src/sound/player";
import { FakeAudio, settle } from "../src/sound/testing/fake-audio";
import { madeUpSite } from "../src/sound/testing/night";

const hz = config.clock.tickHz;
const A = "A1.01";
const B = "A1.02";
const KEY = "line:Sal";
type Unheard = { id: string; key: string | null; tick: number; why: string; waitedTicks: number };
type Stats = { started: number; notLoaded: number; late: number; heldUnheard?: number; unheardRows?: Unheard[] };

const make = async (keptBack: readonly string[]) => {
  const site = madeUpSite({ sounds: ["bed.room_tone"], lines: [A, B], music: [], lineSeconds: 2 });
  const audio = new FakeAudio();
  const gates = new Map<string, { open: () => void; wait: Promise<void> }>();
  for (const id of keptBack) {
    let open: () => void = () => {};
    const wait = new Promise<void>((r) => (open = r));
    gates.set(id, { open, wait });
  }
  const asks: string[] = [];
  const fetchBytes: typeof site.fetchBytes = async (url, ...rest) => {
    asks.push(url);
    for (const [id, g] of gates) if (url.includes(`voice/${id}.`)) await g.wait;
    return site.fetchBytes(url, ...rest);
  };
  const loader = createLoader({ fetchBytes, decode: (b) => audio.decodeAudioData(b), log: () => {}, now: () => 0 }, { decodedLineBytesPerSecond: audio.sampleRate * 4 });
  loader.begin();
  await settle();
  const player = createPlayer({ audio, loader, config, clock: { ...config.clock, faceStepHz: 30 }, guard: false });
  await player.resume();
  const events: SoundEvent[] = [];
  const world = { tick: 0, sound: { events }, hands: { head: { p: [0, 1.15, 0.6], q: [0, 0, 0, 1] } }, things: [] } as unknown as World;
  const row = (id: string) => ({ id, kind: "line", take: 0, key: KEY, source: "Sal.mouth", at: [0, 1.2, -0.6], rate: 1, loop: false, offsetTicks: 0 }) as const;
  /** The night goes on to `tick`, one tick at a time, the player reading the rows on each. */
  const to = async (tick: number) => {
    while (world.tick < tick) {
      (world as { tick: number }).tick++;
      audio.advance(1 / hz);
      player.sync(world);
      await settle();
    }
  };
  return {
    audio,
    asks,
    to,
    stats: () => player.stats() as unknown as Stats,
    say: (id: string, tick: number) => events.push({ ...row(id), tick, action: "play", gain: 1, fadeTicks: 0 } as SoundEvent),
    stop: (id: string, tick: number) => events.push({ ...row(id), tick, action: "stop", gain: 0, fadeTicks: 3 } as SoundEvent),
    land: async (id: string) => { gates.get(id)!.open(); await settle(); },
  };
};

describe("a held line that leaves its wait unheard is counted, and the count changes nothing that plays", () => {
  test("its stop row comes while its file is on its way: counted once, named, and never started when the file lands", async () => {
    const h = await make([A]);
    h.say(A, 0);
    await h.to(30);
    expect(h.audio.starts).toHaveLength(0);
    expect(h.stats().heldUnheard).toBe(0);
    h.stop(A, 30);
    await h.to(40);
    expect(h.stats().heldUnheard).toBe(1);
    expect(h.stats().unheardRows).toEqual([{ id: A, key: KEY, tick: 0, why: "its stop row came", waitedTicks: 30 }]);
    await h.land(A);
    await h.to(60);
    expect(h.audio.starts).toHaveLength(0);
    const s = h.stats();
    expect([s.started, s.notLoaded, s.late, s.heldUnheard]).toEqual([0, 0, 0, 1]);
  });

  test("its file lands while it is held: not counted, and it starts once, at its own first sample", async () => {
    const h = await make([A]);
    h.say(A, 0);
    await h.to(30);
    await h.land(A);
    await h.to(40);
    expect(h.audio.starts).toHaveLength(1);
    expect(h.audio.starts[0]!.started!.offset).toBe(0);
    h.stop(A, 100);
    await h.to(110);
    expect(h.audio.starts).toHaveLength(1);
    const s = h.stats();
    expect([s.started, s.notLoaded, s.late, s.heldUnheard]).toEqual([1, 0, 0, 0]);
    expect(s.unheardRows).toEqual([]);
  });

  test("the man's next line comes while the first is still held, its own file on its way too: the first is counted, the second starts once", async () => {
    const h = await make([A, B]);
    h.say(A, 0);
    await h.to(30);
    h.say(B, 30);
    await h.to(40);
    expect(h.stats().heldUnheard).toBe(1);
    expect(h.stats().unheardRows).toEqual([{ id: A, key: KEY, tick: 0, why: "another row took its key", waitedTicks: 30 }]);
    await h.land(A);
    await h.land(B);
    await h.to(60);
    expect(h.audio.starts).toHaveLength(1);
    expect(h.audio.starts[0]!.started!.offset).toBe(0);
    const s = h.stats();
    expect([s.started, s.notLoaded, s.late, s.heldUnheard]).toEqual([1, 0, 0, 1]);
  });

  // A MADE-UP ORDER, not the talk's: the real rows put a stop row before a man's next line where the first has not
  // run to its end by the night (tests/talk.samekey-rows.test.ts), and that stop row is the first test above.
  test("MEASURE: the man's next line is here and starts while the first is still held, no stop row written; then the first one's file lands", async () => {
    const h = await make([A]);
    h.say(A, 0);
    await h.to(30);
    h.say(B, 30);
    await h.to(40);
    const afterSecond = h.audio.starts.length;
    await h.land(A);
    await h.to(60);
    const s = h.stats();
    console.log(`MEASURED first line held, the next (file here) said on tick 30, the first one's file landing on tick 40: starts after the second row ${afterSecond}, starts in the end ${h.audio.starts.length}, started ${s.started}, heldUnheard ${s.heldUnheard}, rows ${JSON.stringify(s.unheardRows)}; stops written ${h.audio.starts.map((v) => (v.stopped === null ? "none" : (v.stopped as number).toFixed(3))).join(", ")}`);
    // Whatever the player does with the first line here, the counts say the same: every held line is started, or
    // counted unheard, or counted late (the last with the rule of B12376, tests/talk.heldolder.test.ts).
    expect(s.started + (s.heldUnheard ?? NaN) + s.late).toBe(2);
  });
});
