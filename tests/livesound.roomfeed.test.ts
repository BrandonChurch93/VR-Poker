// THE TWO-PLAYERS TEST TAKES THE ROOM IN (the manager's call M36, points 4 and 5; addendum 010).
// The room's answer is the same in both players by construction: both call `roomEars` of
// src/sound/room.ts. Three things are NOT the same by construction, and are held here:
//   1. THE SEND'S LEVEL: the tail of the test click stands mix.roomTailBelowDryDb under the click's
//      own samples, within mix.roomTailToleranceDb, in each player's own fold.
//   2. THE FEED BEFORE THE PLACE: what a sound sends to the room is taken before its place and
//      before its fall with distance, so the tail is the same wherever the sound is.
//   3. M35 ON THE SEND: what the table's sounds send is turned down under a voice with them; what a
//      voice and the radio send is not turned.
// The live side is read off the made-up graph and worked out with the live player's own fold
// (`roomFold`). The mixer's side is read from the mixer's exports (tools/mix.mjs) when they are on
// main: `mixerRoomOf({ mix, at, listener, tickHz })` and `mixerDuckOf`. They are on main since the
// one sound join (join 28). Where an export is not there, the test FAILS and says so by name.
// NOT held here, by the lead's word (B90): the dry sound at the ears. The two players place a sound
// by different laws and the lead rules on that. Nobody in the build can hear: these are numbers.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { FrameInfo, SoundEvent, World } from "../src/core/world";
import { createSound } from "../src/sound/index";
import { ROOM_CLICK, roomClick, roomEars, roomFold, roomTailOverDryDb } from "../src/sound/room";
import { FakeAudio, FakeConvolver, FakeGain, FakePanner, settle } from "../src/sound/testing/fake-audio";
import { madeUpSite, stepNight } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";

const mix = config.mix;
const hz = config.clock.tickHz;
/** The mixer's 1.5 dB of the two-players test (M31), for a level over time. */
const MAX_APART_DB = 1.5;
/** The mixer writes its decibels to a hundredth: two of its numbers that are the same may print 0.01 apart. */
const SAME_DB = 0.02;
const live: FrameInfo = { tick: 0, shutter: 0, next: null, frame: -1, seed: 1987, tier: "rough", diagnostic: "none", captions: true };
const dbOf = (gain: number) => 20 * Math.log10(Math.max(gain, 1e-9));
const energyDb = (x: ArrayLike<number>) => {
  let e = 0;
  for (let i = 0; i < x.length; i++) e += x[i] * x[i];
  return 10 * Math.log10(Math.max(e, 1e-30));
};

const LISTENER: [number, number, number] = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
/** Where the click is put: nowhere, at Sal's mouth as the game places a line, hard right, and to the left and near. */
const PLACES: { name: string; at: [number, number, number] | null }[] = [
  { name: "no place", at: null },
  { name: "Sal's mouth", at: [0, 0.926, -0.9] },
  { name: "3 m to the right", at: [3, 1.2, 0.9] },
  { name: "left and near", at: [-1.2, 0.95, -0.4] },
];

// ---- the live side ----
const page = async () => {
  const site = madeUpSite({ lineSeconds: 1.5 });
  const audio = new FakeAudio();
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes, log: () => {} }, { shipped: true });
  await sound.prepare();
  await sound.parts().loader?.idle();
  sound.sitDown();
  await settle();
  const player = sound.parts().player;
  const room = player?.room as unknown as { feeds: Record<string, FakeGain>; node: FakeConvolver; back: FakeGain };
  return { audio, sound, player, room };
};

interface RoomSide { tailOverDryDb: number; tailDb: { left: number; right: number } }
/** The live player's room for the test click: the answer its graph holds, folded by its own fold. No place comes into it. */
const liveRoom = async (): Promise<RoomSide & { rate: number }> => {
  const { audio, room } = await page();
  const ears = { left: room.node.buffer?.getChannelData(0) as Float32Array, right: room.node.buffer?.getChannelData(1) as Float32Array };
  const click = roomClick(audio.sampleRate);
  // The click and then silence for the whole of the room's answer: the fold cuts at the feed's end.
  const feed = new Float32Array(click.length + ears.left.length);
  feed.set(click);
  const tail = roomFold(feed, ears);
  return { rate: audio.sampleRate, tailOverDryDb: roomTailOverDryDb(ears, mix.roomReverbSeconds, audio.sampleRate), tailDb: { left: energyDb(tail.left), right: energyDb(tail.right) } };
};

interface MixerRoom extends RoomSide { at: number[] | null; dryDb: { left: number; right: number } }
/**
 * The room of the two players side by side: what is apart is named. `mixer` is the mixer's answer
 * for the click at each place. Held: the send's level against the config and against the live
 * player's; the tail's two ears against the live player's; the tail the same at every place.
 */
const roomApart = (liveSide: RoomSide, mixer: { name: string; room: MixerRoom }[]): string[] => {
  const out: string[] = [];
  for (const { name, room } of mixer) {
    if (Math.abs(room.tailOverDryDb + mix.roomTailBelowDryDb) > mix.roomTailToleranceDb + 1e-9) out.push(`the send's level, ${name}: the mixer's tail ${room.tailOverDryDb.toFixed(2)} dB over the click, the config asks -${mix.roomTailBelowDryDb} within ${mix.roomTailToleranceDb}`);
    if (Math.abs(room.tailOverDryDb - liveSide.tailOverDryDb) > mix.roomTailToleranceDb + 1e-9) out.push(`the send's level, ${name}: mixer ${room.tailOverDryDb.toFixed(2)} dB, live ${liveSide.tailOverDryDb.toFixed(2)} dB`);
    for (const ear of ["left", "right"] as const)
      if (Math.abs(room.tailDb[ear] - liveSide.tailDb[ear]) > mix.roomTailToleranceDb + 1e-9) out.push(`the tail's ${ear} ear, ${name}: mixer ${room.tailDb[ear].toFixed(2)} dB, live ${liveSide.tailDb[ear].toFixed(2)} dB`);
  }
  // The feed before the place: the tail does not move with the place.
  const first = mixer[0];
  for (const { name, room } of mixer.slice(1))
    for (const ear of ["left", "right"] as const)
      if (Math.abs(room.tailDb[ear] - first.room.tailDb[ear]) > SAME_DB + 1e-9) out.push(`the feed before the place: the mixer's tail at the ${ear} ear is ${room.tailDb[ear].toFixed(2)} dB at ${name} and ${first.room.tailDb[ear].toFixed(2)} dB at ${first.name}`);
  return out;
};

// ---- M35 on the send, the live side: one night on the made-up graph with one line ----
const LINE_TICK = 100;
const LINE_SECONDS = 1.5;
const TICKS = 260;
interface Step { from: number; to: number; a: number; b: number }
const gainOverTime = (calls: readonly { kind: string; value: number; time: number }[], first: number) => {
  const steps: Step[] = [];
  let value = first;
  let at = 0;
  for (const c of calls) {
    if (c.kind === "cancel") continue;
    if (c.kind === "set") steps.push({ from: at, to: c.time, a: value, b: value });
    else steps.push({ from: at, to: c.time, a: value, b: c.value });
    value = c.value;
    at = c.time;
  }
  return {
    at(seconds: number): number {
      for (const s of steps) if (seconds >= s.from && seconds < s.to) return s.to === s.from ? s.b : s.a + ((s.b - s.a) * (seconds - s.from)) / (s.to - s.from);
      return value;
    },
    ramps: steps.filter((s) => s.a !== s.b).map((s) => ({ fromSeconds: s.from, seconds: s.to - s.from, to: s.b })),
  };
};
const liveNight = async () => {
  const { audio, sound, room } = await page();
  const names = ["effects", "voice", "radio"] as const;
  const before = Object.fromEntries(names.map((n) => [n, { calls: room.feeds[n].gain.calls.length, value: room.feeds[n].gain.value }]));
  const startedAt = audio.currentTime;
  const world: World = stepNight(1987, "live", TICKS, {
    system: sound.system,
    quietTable: true,
    lines: [{ tick: LINE_TICK, speaker: "Sal", lineId: "A1.01", ticks: Math.round(LINE_SECONDS * hz) }],
    afterTick(w, tick) {
      audio.advance(1 / hz);
      sound.system.draw?.(w, { ...live, tick });
    },
  });
  const feeds = Object.fromEntries(names.map((n) => [n, gainOverTime(room.feeds[n].gain.calls.slice(before[n].calls).map((c) => ({ ...c, time: c.time - startedAt })), before[n].value)]));
  return { feeds, events: world.sound.events as readonly SoundEvent[] };
};
const instants = () => {
  const start = LINE_TICK / hz;
  const end = start + LINE_SECONDS;
  return { before: start - 0.1, inside: start + 0.2, after: end + 0.2 };
};
const feedApart = (liveDbAt: (s: number) => number, mixerDbAt: (s: number) => number) => {
  const t = instants();
  const rows = (["before", "inside", "after"] as const).map((name) => ({ name, seconds: t[name], liveDb: liveDbAt(t[name]), mixerDb: mixerDbAt(t[name]) }));
  return { rows, over: rows.filter((r) => Math.abs(r.liveDb - r.mixerDb) > MAX_APART_DB + 1e-9) };
};

describe("the room's feed in the live player, as numbers (M36 points 4 and 5)", () => {
  it("the send's level: the click's tail stands mix.roomTailBelowDryDb under the click's own samples, with every gain on the way at 1", async () => {
    const { audio, room } = await page();
    const side = await liveRoom();
    expect(Math.abs(side.tailOverDryDb + mix.roomTailBelowDryDb)).toBeLessThanOrEqual(mix.roomTailToleranceDb);
    // No gain between the sound and the room, or between the room and the output, is other than 1.
    for (const name of ["voice", "effects", "radio"]) expect(room.feeds[name].gain.value, name).toBe(1);
    expect(room.back.gain.value).toBe(1);
    expect(room.node.normalize).toBe(false);
    // The graph holds the answer of room.ts and no other.
    const ears = roomEars(mix.roomReverbSeconds, audio.sampleRate, mix.roomTailBelowDryDb);
    expect(Array.from(room.node.buffer?.getChannelData(0) as Float32Array)).toEqual(Array.from(ears.left));
    expect(Array.from(room.node.buffer?.getChannelData(1) as Float32Array)).toEqual(Array.from(ears.right));
    // The two measures of the tail agree: the sum of its two ears against the click's own samples.
    const both = 10 * Math.log10(Math.pow(10, side.tailDb.left / 10) + Math.pow(10, side.tailDb.right / 10));
    expect(both - energyDb(roomClick(audio.sampleRate))).toBeCloseTo(side.tailOverDryDb, 3);
    console.log(`The room's send in the live player, MEASURED on the made-up graph at ${side.rate} Hz: the click (${ROOM_CLICK.hz} Hz, ${ROOM_CLICK.seconds * 1000} ms, ${ROOM_CLICK.db} dB) has its tail ${side.tailOverDryDb.toFixed(4)} dB over its own samples; the tail's energy, a plain sum: left ${side.tailDb.left.toFixed(2)} dB, right ${side.tailDb.right.toFixed(2)} dB; the click's own ${energyDb(roomClick(audio.sampleRate)).toFixed(2)} dB.`);
  });
  it("the feed before the place: a placed sound reaches the room from before its panner, at every place alike", async () => {
    const { audio, player, room } = await page();
    const row = (at: [number, number, number] | null, n: number): SoundEvent => ({ tick: 1, action: "play", id: "cards.deal", kind: "sound", at, source: null, gain: 1, take: 0, rate: 1, loop: false, key: `k${n}`, offsetTicks: 0, fadeTicks: 0 }) as unknown as SoundEvent;
    const world = { tick: 2, hands: { head: { p: LISTENER, q: [0, 0, 0, 1] } }, things: { list: [] }, sound: { events: PLACES.map((p, n) => row(p.at, n)) } } as unknown as World;
    const before = audio.made.length;
    player?.sync(world);
    const made = audio.made.slice(before);
    // Every row, placed or not, sends its own gain to the feed; the level it sends does not hold the place.
    const fed = made.filter((n): n is FakeGain => n instanceof FakeGain && n.outputs.includes(room.feeds.effects));
    expect(fed.length).toBe(PLACES.length);
    expect(new Set(fed.map((g) => g.gain.value)).size).toBe(1);
    const panners = made.filter((n): n is FakePanner => n instanceof FakePanner);
    expect(panners.length).toBe(PLACES.filter((p) => p.at).length);
    for (const p of panners) expect(p.reaches(room.node)).toBe(false);
  });
  it("M35 on the send: what the table's sounds send goes down mix.voiceOverRestMinDb under a line and comes back; a voice's and the radio's send is never turned", async () => {
    const { feeds } = await liveNight();
    const t = instants();
    expect(dbOf(feeds.effects.at(t.before))).toBeCloseTo(0, 6);
    expect(dbOf(feeds.effects.at(t.inside))).toBeCloseTo(-mix.voiceOverRestMinDb, 6);
    expect(dbOf(feeds.effects.at(t.after))).toBeCloseTo(0, 6);
    expect(feeds.effects.ramps.map((r) => r.seconds)).toEqual([TUNING.duckSeconds, TUNING.duckSeconds].map((s) => expect.closeTo(s, 9)));
    expect(feeds.voice.ramps).toEqual([]);
    expect(feeds.radio.ramps).toEqual([]);
    for (const s of [t.before, t.inside, t.after]) expect([feeds.voice.at(s), feeds.radio.at(s)]).toEqual([1, 1]);
  });
});

describe("the room, the mixer beside the live player (M36)", () => {
  const made = (tailOverDryDb: number, left: number, right: number): MixerRoom => ({ at: null, dryDb: { left: 11.78, right: 11.78 }, tailDb: { left, right }, tailOverDryDb });
  it("the check of the check: a mixer whose send is off, or whose tail moves with the place, is named; one within the bounds is not", async () => {
    const side = await liveRoom();
    const same = (): MixerRoom => made(Number(side.tailOverDryDb.toFixed(2)), Number(side.tailDb.left.toFixed(2)), Number(side.tailDb.right.toFixed(2)));
    expect(roomApart(side, PLACES.map((p) => ({ name: p.name, room: same() })))).toEqual([]);
    // The send 14 dB under instead of 18: named at every place, twice (against the config and against the live player).
    const loud = roomApart(side, PLACES.map((p) => ({ name: p.name, room: made(-14, side.tailDb.left + 4, side.tailDb.right + 4) })));
    expect(loud.filter((l) => l.startsWith("the send's level")).length).toBe(2 * PLACES.length);
    // At the edge of the tolerance: not named.
    expect(roomApart(side, [{ name: "no place", room: made(side.tailOverDryDb + mix.roomTailToleranceDb - 0.01, side.tailDb.left, side.tailDb.right) }])).toEqual([]);
    // A feed taken after the place: the tail falls with the distance. Named.
    const placed = roomApart(side, [{ name: "no place", room: same() }, { name: "far", room: { ...same(), tailDb: { left: side.tailDb.left - 0.3, right: side.tailDb.right - 0.3 } } }]);
    expect(placed.length).toBe(2);
    expect(placed[0]).toContain("the feed before the place");
    // The two ears changed over: named.
    expect(roomApart(side, [{ name: "no place", room: made(side.tailOverDryDb, side.tailDb.left - 1, side.tailDb.right + 1) }]).length).toBe(2);
    // A feed that is not turned under a voice: named. One that is 1.5 dB apart: not named.
    const liveDb = (s: number) => (s > instants().before + 0.2 && s < instants().after - 0.3 ? -mix.voiceOverRestMinDb : 0);
    expect(feedApart(liveDb, () => 0).over.map((r) => r.name)).toEqual(["inside"]);
    expect(feedApart(liveDb, (s) => liveDb(s) + 1.5).over).toEqual([]);
  });

  // @ts-expect-error tools/mix.mjs is plain JavaScript with no types of its own.
  const mixerModule = async (): Promise<Record<string, unknown>> => (await import("../tools/mix.mjs")) as Record<string, unknown>;
  type MixerRoomOf = (o: { mix: typeof mix; at: number[] | null; listener: number[]; tickHz: number }) => MixerRoom | null | Promise<MixerRoom | null>;
  const NO_ROOM = "tools/mix.mjs on this tree does not export mixerRoomOf({ mix, at, listener, tickHz }), the mixer's room of M36. It has been on main since the one sound join (join 28). NOT compared with the mixer here, and that is a failure";

  it("the send's level and the feed before the place: the mixer's tail of the click is the live player's, at every place", async () => {
    const mixerRoomOf = (await mixerModule()).mixerRoomOf as MixerRoomOf | undefined;
    expect(typeof mixerRoomOf, `${NO_ROOM}: the send's level; the feed before the place`).toBe("function");
    if (typeof mixerRoomOf !== "function") return;
    const side = await liveRoom();
    const rooms: { name: string; room: MixerRoom }[] = [];
    for (const p of PLACES) {
      const room = await mixerRoomOf({ mix, at: p.at, listener: LISTENER, tickHz: hz });
      expect(room, `the mixer gave no room for the click at ${p.name}`).not.toBeNull();
      rooms.push({ name: p.name, room: room as MixerRoom });
    }
    console.log(`The room, the two players, MEASURED: live: tail ${side.tailOverDryDb.toFixed(2)} dB over the click, left ${side.tailDb.left.toFixed(2)} dB, right ${side.tailDb.right.toFixed(2)} dB. The mixer: ${rooms.map((r) => `${r.name}: tail ${r.room.tailOverDryDb.toFixed(2)} dB over the click, left ${r.room.tailDb.left.toFixed(2)}, right ${r.room.tailDb.right.toFixed(2)} (its dry sound at the ears, not held here, B90: left ${r.room.dryDb.left.toFixed(2)}, right ${r.room.dryDb.right.toFixed(2)})`).join("; ")}.`);
    expect(roomApart(side, rooms), "the room of the two players, what is apart").toEqual([]);
  });

  interface Duck { depthDb: number; rampSeconds: number; gainDbAt(seconds: number): number }
  type MixerDuckOf = (o: { events: readonly SoundEvent[]; ticks: number; secondsOf(row: SoundEvent): number }) => Duck | Promise<Duck>;
  it("M35 on the send: what a plain sound sends to the room has the same level over time in both players, within 1.5 dB", async () => {
    const m = await mixerModule();
    const mixerDuckOf = m.mixerDuckOf as MixerDuckOf | undefined;
    // The mixer lays the one gain of M35 on the plain sounds and on what they send alike. That holds
    // only once its room of M36 is there: before it, mixerDuckOf says nothing about a send.
    expect([typeof mixerDuckOf, typeof m.mixerRoomOf], `${NO_ROOM}: M35 on the send`).toEqual(["function", "function"]);
    if (typeof mixerDuckOf !== "function") return;
    const { feeds, events } = await liveNight();
    const duck = await mixerDuckOf({ events, ticks: TICKS, secondsOf: () => LINE_SECONDS });
    const c = feedApart((s) => dbOf(feeds.effects.at(s)), (s) => duck.gainDbAt(s));
    console.log(`Under a voice, what the table's sounds send to the room, the two players, MEASURED: ${c.rows.map((r) => `${r.name} (${r.seconds.toFixed(3)} s) live ${r.liveDb.toFixed(2)} dB, mixer ${r.mixerDb.toFixed(2)} dB`).join("; ")}. The ramp: live ${feeds.effects.ramps[0].seconds.toFixed(3)} s, mixer ${duck.rampSeconds.toFixed(3)} s.`);
    expect(c.over.map((r) => `${r.name}: live ${r.liveDb.toFixed(2)} dB, mixer ${r.mixerDb.toFixed(2)} dB`), "instants over 1.5 dB apart").toEqual([]);
    expect(duck.rampSeconds).toBeCloseTo(feeds.effects.ramps[0].seconds, 6);
  });
});
