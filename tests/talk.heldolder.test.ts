// AN OLDER HELD LINE DOES NOT START OVER THE SAME MAN'S NEWER LINE (the lead's B12376, Dec 19, 2026).
// A line whose file is on its way is held under its key and started at its own first sample when the file is
// here. THE REAL ROWS (tests/talk.samekey-rows.test.ts, three whole nights): the talk writes a stop row for a
// man's line only while the night is still inside it; a line that ran to its end gets none, and the same man's
// next line can start on the very tick the first one ends (A7.06 then A13.01, 63 ticks apart). The player counts
// a held line late once it has waited its own file's length ("past the file's end"), so an older line cannot
// start seconds after the newer. What was left: the file's length is not a whole number of ticks, so for a part
// of one tick the older line was "not yet past its end" while the newer line had started: its file landing on
// that tick started it at its first sample and ended the newer voice. THE RULE HERE: a row that starts a voice
// under a key lets go a line still held under that key and counts it late. The same key only; the newer voice
// is not touched; every other path (the hold to the first sample, the tail, the next line held too) is as it was.
// A made-up site, the real loader and the real player, files kept back by hand. No device, no wall time, nothing
// random. Nobody here can hear: these are starts and stops, not how anything sounds.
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
// A little over 120 ticks: the talk's end tick is a whole tick (round), the file is 0.24 of a tick longer.
const SECONDS = 2.004;
const LEN = Math.round(SECONDS * hz);
const KEY = "line:Sal";
const OTHER = "line:Vince";
type Unheard = { id: string; key: string | null; tick: number; why: string; waitedTicks: number };
type Stats = { started: number; notLoaded: number; late: number; lateRows: { id: string; key: string | null; tick: number; why: string }[]; heldUnheard?: number; unheardRows?: Unheard[] };

const make = async (keptBack: readonly string[]) => {
  const site = madeUpSite({ sounds: ["bed.room_tone"], lines: [A, B], music: [], lineSeconds: SECONDS });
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
  const row = (id: string, key: string) => ({ id, kind: "line", take: 0, key, source: key === KEY ? "Sal.mouth" : "Vince.mouth", at: [0, 1.2, -0.6], rate: 1, loop: false, offsetTicks: 0 }) as const;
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
    say: (id: string, tick: number, key = KEY) => events.push({ ...row(id, key), tick, action: "play", gain: 1, fadeTicks: 0 } as SoundEvent),
    land: async (id: string) => { gates.get(id)!.open(); await settle(); },
  };
};

describe("an older held line and the same man's newer line (B12376)", () => {
  test("THE TICK: the newer line starts on the tick the older one ends by the night; the older one's file lands on that tick: it is not started, the newer runs untouched, and it is counted late", async () => {
    const h = await make([A]);
    h.say(A, 0);
    await h.to(LEN);
    expect(h.audio.starts).toHaveLength(0);
    h.say(B, LEN);
    await h.land(A);
    await h.to(400);
    expect(h.audio.starts).toHaveLength(1);
    expect(h.audio.starts[0]!.started!.offset).toBe(0);
    expect(h.audio.starts[0]!.stopped).toBeNull();
    const s = h.stats();
    expect([s.started, s.notLoaded, s.late]).toEqual([1, 0, 1]);
    expect(s.lateRows.map((r) => [r.id, r.key, r.tick, r.why])).toEqual([[A, KEY, 0, "the same man's next line had started"]]);
    // The counter of B12374 (F2), where it is in the tree, does not count it a second time.
    if (s.heldUnheard !== undefined) expect(s.heldUnheard).toBe(0);
  });

  test("KEPT: the older one's file lands 30 ticks after the newer started: not started, counted late once, the newer untouched", async () => {
    const h = await make([A]);
    h.say(A, 0);
    await h.to(LEN);
    h.say(B, LEN);
    await h.to(LEN + 30);
    await h.land(A);
    await h.to(400);
    expect(h.audio.starts).toHaveLength(1);
    expect(h.audio.starts[0]!.stopped).toBeNull();
    const s = h.stats();
    expect([s.started, s.notLoaded, s.late]).toEqual([1, 0, 1]);
  });

  test("KEPT: a held line with nothing newer under its key starts once at its own first sample when its file lands", async () => {
    const h = await make([A]);
    h.say(A, 0);
    await h.to(60);
    await h.land(A);
    await h.to(400);
    expect(h.audio.starts).toHaveLength(1);
    expect(h.audio.starts[0]!.started!.offset).toBe(0);
    expect(h.audio.starts[0]!.stopped).toBeNull();
    const s = h.stats();
    expect([s.started, s.notLoaded, s.late]).toEqual([1, 0, 0]);
  });

  test("KEPT: the same key only: another man's line starting lets a held line be; both are started, neither ended", async () => {
    const h = await make([A]);
    h.say(A, 0);
    await h.to(50);
    h.say(B, 50, OTHER);
    await h.to(60);
    expect(h.audio.starts).toHaveLength(1);
    await h.land(A);
    await h.to(400);
    expect(h.audio.starts).toHaveLength(2);
    expect(h.audio.starts.map((v) => v.stopped)).toEqual([null, null]);
    const s = h.stats();
    expect([s.started, s.notLoaded, s.late]).toEqual([2, 0, 0]);
  });

  test("KEPT: the newer line held too: it takes the key, and when both files land it alone starts, once, at its first sample", async () => {
    const h = await make([A, B]);
    h.say(A, 0);
    await h.to(LEN);
    h.say(B, LEN);
    await h.to(LEN + 5);
    await h.land(A);
    await h.to(LEN + 10);
    expect(h.audio.starts).toHaveLength(0);
    await h.land(B);
    await h.to(400);
    expect(h.audio.starts).toHaveLength(1);
    expect(h.audio.starts[0]!.started!.offset).toBe(0);
    expect(h.stats().started).toBe(1);
  });

  test("KEPT, THE TAIL: the older one's file lands one tick before the newer row: it starts at its first sample, and the newer waits by its lag and then starts", async () => {
    const h = await make([A]);
    h.say(A, 0);
    await h.to(LEN - 1);
    await h.land(A);
    await h.to(LEN);
    expect(h.audio.starts).toHaveLength(1);
    expect(h.audio.starts[0]!.started!.offset).toBe(0);
    h.say(B, LEN);
    await h.to(LEN + 20);
    expect(h.audio.starts).toHaveLength(1);
    await h.to(400);
    expect(h.audio.starts).toHaveLength(2);
    expect(h.audio.starts[1]!.started!.offset).toBe(0);
    // The newer one starts no sooner than the older one's lag after its own tick (LEN - 1 ticks, less one tick of reading).
    expect(h.audio.starts[1]!.started!.when - h.audio.starts[0]!.started!.when).toBeGreaterThan((LEN - 3) / hz);
    const s = h.stats();
    expect([s.started, s.notLoaded, s.late]).toEqual([2, 0, 0]);
  });
});
