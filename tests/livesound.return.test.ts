// THE PLAYER LEAVES A NIGHT AND COMES BACK TO IT (the lead's B9252 and B9255, Dec 16, 2026).
// The page ends the sound when the player stands up or the headset's session ends (sound.standUp) and starts it again
// at the next press (sound.sitDown); a night in progress "goes on where it stopped" (src/main.ts, read and not
// changed). The player then reads the night's log again from its first row. These tests say what is started, asked
// of the site and decoded at that return, on a made-up audio context: nobody here can hear, and none of them says how
// anything sounds. Everything is counted in ticks of the night; no wall time is read.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, stillInputs, type FrameInfo, type SpokenLine, type World } from "../src/core/world";
import { createSound } from "../src/sound/index";
import { radioAt, radioGapSeconds } from "../src/sound/radio";
import { FakeAudio, FakeGain, settle, type FakeSource } from "../src/sound/testing/fake-audio";
import { ctxOf, madeUpSite, type SiteOptions } from "../src/sound/testing/night";

const hz = clockNumbers(config).tickHz;
const SEED = 1987;
const live: FrameInfo = { tick: 0, shutter: 0, next: null, frame: -1, seed: SEED, tier: "rough", diagnostic: "none", captions: true };
type Said = { tick: number; speaker: SpokenLine["speaker"]; lineId: string; ticks: number };

/** One night on one world, stepped tick by tick with a frame drawn after each; the player is away from `leaveAt` to `backAt`. */
const night = async (o: { total: number; leaveAt: number; backAt: number; lines?: Said[]; site?: SiteOptions; decodedLinesMb?: number }) => {
  const site = madeUpSite(o.site);
  const audio = new FakeAudio();
  const asked: { url: string; tick: number }[] = [];
  const decoded: number[] = [];
  let tick = 0;
  const sound = createSound(
    {
      makeAudio: () => audio,
      log: () => {},
      fetchBytes: (url: string) => (asked.push({ url, tick }), site.fetchBytes(url)),
      decode: (bytes: ArrayBuffer) => (decoded.push(tick), audio.decodeAudioData(bytes)),
    },
    { shipped: true, decodedLinesMb: o.decodedLinesMb },
  );
  await sound.prepare();
  await sound.parts().loader?.idle();
  sound.sitDown();
  await settle();
  const loader = sound.parts().loader as NonNullable<ReturnType<typeof sound.parts>["loader"]>;
  const player = sound.parts().player as NonNullable<ReturnType<typeof sound.parts>["player"]>;
  const idOf = (s: FakeSource): string => {
    for (const id of Object.keys(loader.manifest()?.items ?? {})) for (let i = 0; i < loader.pieces(id).length; i++) if (loader.buffer(id, i) === s.buffer) return id;
    return "?";
  };
  const ctx = ctxOf(SEED);
  const world: World = emptyWorld(config, SEED, "live");
  world.room.fan.speed = 4;
  sound.system.init(world, ctx);
  let away = false;
  let startsAtLeave = 0;
  let startsWhileAway = 0;
  let atReturn: { id: string; source: FakeSource; level: FakeGain }[] = [];
  let lateAtLeave = 0;
  for (tick = 1; tick <= o.total; tick++) {
    world.tick = tick;
    world.room.fan.angle += world.room.fan.speed / hz;
    world.room.radio = radioAt(SEED, tick, ctx.clock, config);
    if (world.room.radio.pieceId === null) world.room.radioQueue.nextAt = world.room.radio.since + Math.max(1, Math.round(radioGapSeconds() * hz));
    world.talk.started = [];
    world.talk.speaking = world.talk.speaking.filter((l) => tick < l.endTick);
    for (const l of o.lines ?? []) {
      if (l.tick !== tick) continue;
      const line: SpokenLine = { lineId: l.lineId, speaker: l.speaker, what: "line", startTick: tick, endTick: tick + l.ticks, cutTick: null, momentId: null };
      world.talk.started.push(line);
      world.talk.speaking = [...world.talk.speaking.filter((s) => s.speaker !== l.speaker), line];
    }
    sound.system.step(world, stillInputs(tick, config), tick, ctx);
    audio.advance(1 / hz);
    if (tick === o.leaveAt) {
      startsAtLeave = audio.starts.length;
      lateAtLeave = player.stats().late;
      sound.standUp();
      away = true;
    }
    let before = -1;
    if (tick === o.backAt) {
      startsWhileAway = audio.starts.length - startsAtLeave;
      sound.sitDown();
      await settle();
      away = false;
      before = audio.starts.length;
    }
    if (!away) sound.system.draw?.(world, { ...live, tick, frame: -1 });
    if (before >= 0) atReturn = audio.starts.slice(before).map((source) => ({ id: idOf(source), source, level: source.outputs[0] as FakeGain }));
    await settle(12);
  }
  const since = (list: { url: string; tick: number }[]) => list.filter((a) => a.tick >= o.backAt).map((a) => a.url);
  return { audio, sound, loader, player, world, atReturn, startsWhileAway, lateAtLeave, askedSinceReturn: since(asked), decodedSinceReturn: decoded.filter((t) => t >= o.backAt).length, idOf };
};
const offsetOf = (rows: readonly { id: string; source: FakeSource }[], id: string) => rows.find((r) => r.id === id)?.source.started?.offset;

describe("the player leaves a night and comes back to it (B9252)", () => {
  // The radio of seed 1987 on the made-up night: its first piece to tick 16,980, static in the gap, the second piece from 17,070.
  it("the radio's own order here: a piece, the gap, the next piece", () => {
    const ctx = ctxOf(SEED);
    expect(radioAt(SEED, 16979, ctx.clock, config).pieceId).toBe("radio.apero_hour");
    expect(radioAt(SEED, 17000, ctx.clock, config).pieceId).toBe(null);
    expect(radioAt(SEED, 17070, ctx.clock, config)).toEqual({ pieceId: "radio.in_your_arms", since: 17070 });
  });
  it("left in the radio's gap and back in the next piece: every bed and the piece start at the night's own place, the stopped static stays stopped, and the piece that had ended is not asked of the site", async () => {
    const leaveAt = 17000;
    const backAt = 17400;
    const n = await night({ total: backAt + 120, leaveAt, backAt, lines: [{ tick: backAt - 60, speaker: "Donnie", lineId: "D2.01", ticks: 180 }] });
    expect(n.startsWhileAway).toBe(0);
    // SEEK: a loop at its place in the loop (1 s to 7 s of the made-up file), music and a line at theirs. The log's
    // first row is of tick 0, and a row is one tick old when it is read on time.
    const into = (rowTick: number) => (backAt - rowTick - 1) / hz;
    for (const bed of ["bed.room_tone", "bed.fan_motor", "bed.neon", "bed.street"]) {
      const s = n.atReturn.find((r) => r.id === bed)?.source;
      expect(s?.loop, bed).toBe(true);
      expect(s?.started?.offset, bed).toBeCloseTo(1 + (into(0) % 6), 9);
      expect(s?.stopped, bed).toBe(null);
    }
    expect(offsetOf(n.atReturn, "radio.in_your_arms")).toBeCloseTo(into(17070), 9);
    expect(offsetOf(n.atReturn, "D2.01")).toBeCloseTo(into(backAt - 60), 9);
    // STOP ROWS: the static of the gap was stopped at tick 17,070. Read again it is ended in the same frame, with its
    // level never off 0, and nothing sounds under its key.
    const still = n.atReturn.find((r) => r.id === "bed.radio_static");
    if (still) {
      expect(still.source.stopped).not.toBe(null);
      expect(still.level.gain.calls.at(-1)?.value).toBe(0);
      expect(still.level.gain.value).toBe(0);
    }
    // Two seconds on (the made-up line of 1.5 s has run out): the four beds and the radio, and no static.
    expect(n.player.sounding()).toEqual(["bed.fan_motor", "bed.neon", "bed.room_tone", "bed.street", "radio"]);
    // No sound of the night before the return is heard again: the two that fall on the frame of the return are its own.
    const once = n.atReturn.filter((r) => !r.source.loop && r.id !== "radio.in_your_arms" && r.id !== "D2.01");
    for (const r of once) expect(r.source.started?.offset, r.id).toBe(0);
    expect(once.length).toBeLessThanOrEqual(3);
    // THE PIECE THAT HAD ENDED (283 s): not asked of the site again, not decoded, still on its shelf.
    expect(n.askedSinceReturn.filter((u) => u.includes("radio.apero_hour"))).toEqual([]);
    expect(n.loader.fileState("radio.apero_hour")).toBe("waiting");
    expect(n.loader.fileState("radio.in_your_arms")).toBe("loaded");
    expect(n.player.stats().waitingForFile).toBe(0);
    console.log(`MEASURED left at tick ${leaveAt}, back at ${backAt}: ${n.atReturn.length} sources started in the frame of the return (${n.atReturn.map((r) => r.id).join(", ")}); asked of the site since: ${n.askedSinceReturn.length}; counted late ${n.player.stats().late} (was ${n.lateAtLeave})`);
  });
  it("the lines said before the return are not decoded again; the line under way, its file not decoded, is decoded and is heard", async () => {
    // Twelve lines of 1.5 s, one every two seconds, and the decoded lines held to less than two of them: all but the
    // last are let go ("fetched": the bytes stay, the sound goes). Then the player leaves, a thirteenth line starts
    // 30 ticks before the return, and he comes back.
    const ids = Array.from({ length: 13 }, (_, i) => `A1.${String(i + 1).padStart(2, "0")}`);
    const men = ["Sal", "Vince", "Donnie"] as const;
    const said: Said[] = ids.slice(0, 12).map((lineId, i) => ({ tick: 300 + i * 120, speaker: men[i % 3] as Said["speaker"], lineId, ticks: 90 }));
    const leaveAt = 300 + 12 * 120 + 300;
    const backAt = leaveAt + 600;
    const n = await night({ total: backAt + 300, leaveAt, backAt, lines: [...said, { tick: backAt - 30, speaker: "Sal", lineId: ids[12], ticks: 90 }], site: { lines: ids, music: [] }, decodedLinesMb: 0.3 });
    const states = ids.map((id) => n.loader.fileState(id));
    // Before the change every one of the twelve was decoded again in the frame of the return (MEASURED 39 of 40, 199 of 200).
    // One decode: the thirteenth line, which is under way.
    expect(n.decodedSinceReturn).toBe(1);
    expect(states.slice(0, 11).every((s) => s === "fetched"), states.join(" ")).toBe(true);
    expect(n.audio.starts.some((s) => n.idOf(s) === ids[12])).toBe(true);
    console.log(`MEASURED 12 lines said, the player away ${backAt - leaveAt} ticks: decodes since the return ${n.decodedSinceReturn}; files ${states.join(" ")}`);
  });
  it("is exact at the end: read at the tick its file ends a line is not decoded, read one tick before it is", async () => {
    // A line of 1.5 s (90 ticks) starts at tick S while the player is away. Read at S + 91 it is 90 ticks in: its end.
    // Read at S + 90 it is 89 ticks in: 1/60 s of it is left, and it is held for its decode as any line is.
    const ids = ["A1.01", "A1.02", "A1.03"];
    const run = async (readAfter: number) => {
      const s = 2000;
      const backAt = s + readAfter;
      const n = await night({ total: backAt + 60, leaveAt: 1500, backAt, lines: [{ tick: 300, speaker: "Sal", lineId: ids[0], ticks: 90 }, { tick: 600, speaker: "Sal", lineId: ids[1], ticks: 90 }, { tick: s, speaker: "Vince", lineId: ids[2], ticks: 90 }], site: { lines: ids, music: [] }, decodedLinesMb: 0.3 });
      return { decoded: n.decodedSinceReturn };
    };
    const atEnd = await run(91);
    expect(atEnd.decoded).toBe(0);
    const before = await run(90);
    expect(before.decoded).toBe(1);
  });
});
