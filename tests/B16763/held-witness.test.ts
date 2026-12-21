import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { addSound, emptyWorld, type SpokenLine } from "../../src/core/world";
import { soundingSpanOf } from "../../src/sound/book";
import { createLoader, MANIFEST_URL } from "../../src/sound/loader";
import { readManifest } from "../../src/sound/manifest";
import { createPlayer } from "../../src/sound/player";
import { lineKey } from "../../src/sound/system";
import { FakeAudio, FakeBuffer, settle } from "../../src/sound/testing/fake-audio";
import { pageWants } from "../../src/sound/wants";
import { createBench } from "../../src/talk/bench";
import { MOMENT } from "../../src/talk/data";

const clock = clockNumbers(config), hz = clock.tickHz;
const ids = ["D1.164", "D1.165", "D1.166"];
const rate = 48000;
const pcm = (input: Buffer) => {
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", "pipe:0", "-f", "f32le", "-ac", "1", "-ar", String(rate), "-"], { input });
  const buffer = new FakeBuffer(1, raw.length / 4, rate);
  buffer.getChannelData(0).set(new Float32Array(Uint8Array.from(raw).buffer));
  return buffer;
};

it("D1.m15: early first-line work frees the decoder for Sal; the older wants hold his whole reply", async () => {
  const { manifest } = readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8")));
  const measured = JSON.parse(readFileSync("pipeline/sound/lib/decode-ms.json", "utf8")).files;
  const moment = MOMENT.get("D1.m15")!;
  expect(moment.play).toBe("sequence");
  expect(moment.entries.map(e => e.id)).toEqual(ids);
  const clips = ids.map((id, i) => {
    const item = manifest.items[id], piece = item.pieces[0];
    expect(item.kind).toBe("line");
    expect(piece.file).toBe("voice/" + id);
    const url = "audio/opus/" + piece.file + ".ogg";
    const bytes = readFileSync("public/" + url), buffer = pcm(bytes);
    const [ms, frames, sampleRate, channels] = measured[piece.file];
    expect([ms, frames, sampleRate, channels]).toEqual([[4.5,108960,rate,1],[3.3,88800,rate,1],[2.7,69120,rate,1]][i]);
    expect(buffer.length).toBe(frames);
    expect(buffer.duration).toBe(piece.seconds);
    return { id, item, url, bytes, buffer, ms };
  });
  const list = { version: manifest.version, sets: manifest.sets, items: Object.fromEntries(clips.map(c => [c.id, c.item])) };
  const probe = readFileSync("public/audio/opus/decode-test.ogg");

  async function run(page: boolean) {
    const audio = new FakeAudio();
    let tick = 0, free = 0;
    const jobs: { id: string; asked: number; ready: number; release: () => void }[] = [];
    const loader = createLoader({
      now: () => audio.currentTime,
      async fetchBytes(url) {
        const bytes = url === MANIFEST_URL ? Buffer.from(JSON.stringify(list))
          : url === "audio/opus/decode-test.ogg" ? probe : clips.find(c => c.url === url)?.bytes;
        return bytes ? Uint8Array.from(bytes).buffer : null;
      },
      async decode(data) {
        const bytes = Buffer.from(data);
        if (bytes.equals(probe)) return pcm(bytes);
        const i = clips.findIndex(c => bytes.equals(c.bytes));
        const { id, buffer, ms } = clips[i];
        // Identical virtual FIFO. Only the additional stalls are injected, NOT measured.
        // The player still asks for both later lines on seeing Donnie in either arm.
        free = Math.max(tick, free) + Math.ceil((ms + [1000, 3500, 0][i]) * hz / 1000);
        await new Promise<void>(release => jobs.push({ id, asked: tick, ready: free, release }));
        return buffer;
      },
    }, { decodedLinesMb: 0 });
    expect((await loader.start()).set).toBe("first");
    loader.begin();
    await loader.idle();
    expect(ids.map(id => loader.fileState(id))).toEqual(ids.map(() => "fetched"));
    const player = createPlayer({ audio, loader, config, clock });
    await player.resume();
    const world = emptyWorld(config, 16763, "live");
    const b = createBench({ seed: world.seed, soundingSpan: soundingSpanOf, lineSeconds: loader.lineSeconds });
    // No shuffle: a story drawn there could consume the hand's single exchange.
    b.tell("hand.start", { hand: 5 });
    b.run(1);
    b.tell("ante.paid");
    b.settle();
    let cursor = b.said.length;
    b.tell("siren.pass");
    b.run(1 / hz);
    const origin = b.tick();
    expect(b.talk.sirens().at(-1)).toMatchObject({ startTick: origin, setOff: true });
    const lines: SpokenLine[] = [];
    const requested = new Set<string>();
    const waits: string[] = [];
    for (; tick <= 18 * hz; tick++) {
      audio.currentTime = tick / hz;
      for (const j of jobs) if (j.ready === tick) j.release();
      await settle(8);
      if (tick) b.run(1 / hz);
      world.tick = b.tick();
      const talk = world.talk;
      for (const s of b.said.slice(cursor)) {
        if (s.moment !== moment.id) continue;
        expect(s.what).toBe("line");
        expect(s.setOffTick).toBe(origin);
        expect(s.speaker).toBe(moment.entries[lines.length].speaker);
        const line: SpokenLine = { what: "line", speaker: s.speaker, lineId: s.lineId!, momentId: s.moment,
          startTick: s.tick, endTick: s.endTick, setOffTick: s.setOffTick, cutTick: null };
        lines.push(line);
        talk.coming.push(line);
      }
      cursor = b.said.length;
      talk.started = talk.coming.filter(l => l.startTick <= world.tick);
      talk.coming = talk.coming.filter(l => l.startTick > world.tick);
      talk.speaking = [...talk.speaking.filter(l => l.endTick > world.tick), ...talk.started];
      for (const l of talk.started) addSound(world, { id: l.lineId, kind: "line", key: lineKey(l.speaker), source: l.speaker + ".mouth" });
      world.tick++; // The draw reads the completed tick.
      const wants = pageWants(world, { config, clock, fileState: loader.fileState,
        linesSetOff: page ? () => b.talk.linesSetOff() : undefined });
      wants.forEach(id => requested.add(id));
      loader.want(wants);
      player.sync(world);
      for (const source of audio.starts) {
        if (audio.currentTime < source.started!.when + source.buffer!.duration - 1e-9 && !source.reaches(audio.destination))
          throw new Error("voice disconnected before its last sample at tick " + tick);
      }
      if (player.stats().waitingForFile) waits.push(...talk.started.map(l => l.lineId));
    }
    const never = clips.filter(c => !audio.starts.some(s => s.buffer === c.buffer)).map(c => c.id);
    console.log(JSON.stringify({ page, origin, wants: [...requested], waits, never, jobs }));
    expect(lines.map(l => l.lineId)).toEqual(ids);
    expect(jobs.map(j => j.id)).toEqual(ids);
    expect(never).toEqual([]);
    expect(player.stats()).toMatchObject({ started: 3, heldUnheard: 0, waitingForFile: 0, waitingForLine: 0, late: 0, notLoaded: 0 });
    expect([...requested]).toEqual(page ? [ids[0]] : []);
    expect(waits).toEqual(page ? [] : ids.slice(0, 2));
    const rows = clips.map(({ id, buffer, ms }, i) => {
      const sources = audio.starts.filter(s => s.buffer === buffer);
      expect(sources).toHaveLength(1);
      const source = sources[0], { when, offset } = source.started!;
      const at = lines[i].startTick - origin, start = Math.round(when * hz);
      expect(lines[i].endTick - lines[i].startTick).toBe(Math.round(buffer.duration * hz));
      expect(start).toBe(Math.max(at, jobs[i].ready));
      expect(source.playbackRate.value).toBe(1);
      expect(source.loop).toBe(false);
      expect(offset).toBe(0);
      expect(source.stopped).toBeNull();
      expect(when + buffer.duration).toBeLessThan(audio.currentTime);
      const samples = buffer.getChannelData(0);
      const first = samples.findIndex(x => Math.abs(x) > 10 ** (-45 / 20));
      let last = samples.length - 1;
      while (last >= 0 && Math.abs(samples[last]) <= 10 ** (-45 / 20)) last--;
      expect(first).toBeGreaterThanOrEqual(0);
      expect(last).toBeGreaterThan(first);
      return { id, ms, at, start, lag: start - at, frames: samples.length, first, last };
    });
    console.log(JSON.stringify({ page, rows }));
    return rows;
  }
  const older = await run(false), page = await run(true);
  expect(page.map(r => r.at)).toEqual(older.map(r => r.at));
  expect(page.map(r => r.lag)).toEqual([0, 0, 0]);
  expect(older[1].lag).toBeGreaterThan(0);
  expect(older[1].lag * rate / hz).toBeGreaterThan(older[1].first);
});
