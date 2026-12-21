// Offline boundary test. Start at Talk's output, not at a purchase or gag.
// FFprobe decodes shipped files. FakeAudio records routing, not a listening result.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { wordTimesList } from "../../src/capture/wordtimes";
import { config } from "../../src/core/config";
import { emptyWorld, stillInputs, type SpokenLine } from "../../src/core/world";
import { soundPlaces } from "../../src/scenes/sal/puppet/rest";
import { clearPlaces, createSound, setPlaces, type Manifest } from "../../src/sound";
import { FakeAudio, FakeBuffer, FakePanner, fakeSite, settle } from "../../src/sound/testing/fake-audio";
import { ctxOf } from "../../src/sound/testing/night";
import { TUNING } from "../../src/sound/tuning";
import { useWordTimes, wordTimesOf } from "../../src/talk/captions";
import { LINES } from "../../src/talk/data";

const script = LINES.filter(l => l.part === "G" || l.part === "H");
const lines = script.filter(l => l.kind === "line");
const ids = lines.map(l => l.id);
const master: Manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
const places = soundPlaces(config), hz = config.clock.tickHz;
const grace = Math.floor(TUNING.lateSeconds * hz);
const hash = (bytes: ArrayBuffer) => createHash("sha256").update(new Uint8Array(bytes)).digest("hex");

// Use seekable inputs, not stdin. The decoder applies the file's pre-skip,
// delay and end discard. Stream.duration includes padding and is diagnostic only.
function measure(path: string) {
  const info: {
    streams: { codec_name: string; sample_rate: string; channels: number; duration: string }[];
    frames: { nb_samples: number }[];
  } = JSON.parse(execFileSync("ffprobe", [
    "-v", "error", "-select_streams", "a:0", "-show_frames", "-show_streams",
    "-show_entries", "frame=nb_samples:stream=codec_name,sample_rate,channels,duration", "-of", "json", path,
  ], { encoding: "utf8", timeout: 10_000 }));
  const s = info.streams[0], rate = Number(s.sample_rate);
  const samples = info.frames.reduce((sum, frame) => sum + frame.nb_samples, 0);
  if (!(rate > 0 && samples > 0)) throw new Error("No decoded audio: " + path);
  return { codec: s.codec_name, rate, samples, channels: s.channels, container: Number(s.duration), decoded: samples / rate };
}

it("covers the entire G/H voice inventory and excludes only the two nonspoken cues", () => {
  expect(Object.keys(master.items).filter(id => /^[GH]\d/.test(id)).sort()).toEqual(script.map(l => l.id).sort());
  expect(script.filter(l => l.kind !== "line").map(l => [l.id, l.kind, l.spoken, master.items[l.id].timing?.words]))
    .toEqual([["G5.r01", "cue", "", []], ["G5.r02", "cue", "", []]]);
  expect(new Set(ids).size).toBe(100);
  expect(lines).toHaveLength(100);
  expect(["Sal", "Donnie", "Vince"].map(owner => lines.filter(l => l.speaker === owner).length)).toEqual([43, 34, 23]);
  expect(new Set(Object.values(places).map(p => p.join(","))).size).toBe(3);
});

async function seat(which: "first" | "second") {
  const set = master.sets[which];
  if (!set) throw new Error("Missing audio set " + which);
  const items = Object.fromEntries(ids.map(id => [id, master.items[id]]));
  const files: Record<string, ArrayBuffer | string> = {
    "audio/manifest.json": JSON.stringify({ ...master, items }),
  };
  const paths = new Map<string, string>();
  const add = (url: string) => {
    const bytes = Uint8Array.from(readFileSync("public/" + url)).buffer;
    files[url] = bytes;
    paths.set(hash(bytes), url);
  };
  for (const s of Object.values(master.sets)) add("audio/" + s.dir + "/" + s.probe + "." + s.ext);
  const url = (id: string) => "audio/" + set.dir + "/voice/" + id + "." + set.ext;
  for (const id of ids) add(url(id));
  const transport = fakeSite(files), audio = new FakeAudio();
  const decoded = new Map<string, { meta: ReturnType<typeof measure>; buffer: FakeBuffer; sha256: string }>();
  const sound = createSound({
    makeAudio: () => audio, fetchBytes: transport.fetchBytes,
    async decode(bytes) {
      const sha256 = hash(bytes), path = paths.get(sha256);
      if (!path) throw new Error("Unrecognized bytes");
      // Simulate an Opus-incompatible device only for the fallback probe.
      if (which === "second" && path.endsWith(".ogg")) throw new Error("No Opus support");
      const meta = measure("public/" + path);
      const buffer = new FakeBuffer(meta.channels, meta.samples, meta.rate, meta.codec);
      decoded.set(path, { meta, buffer, sha256 });
      return buffer;
    },
  });
  const status = await sound.prepare();
  console.log("PROBES", JSON.stringify(status.probes));
  expect(status.set).toBe(which);
  expect(status.probes.map(p => p.result)).toEqual(which === "first" ? ["decoded"] : ["not decoded", "decoded"]);
  const { loader, player } = sound.parts();
  if (!loader || !player) throw new Error("No live player");
  await loader.idle();
  expect(sound.sitDown()).toBe(true);
  await settle();
  setPlaces(places);
  expect(useWordTimes(wordTimesList(ids, sound.lineTiming))).toEqual({ rows: 100, kept: 100 });
  return { audio, sound, player, loader, decoded, url, dir: set.dir };
}

for (const which of ["first", "second"] as const) describe(which, () => {
  let rig: Awaited<ReturnType<typeof seat>>;
  beforeAll(async () => { rig = await seat(which); }, 120_000);
  afterAll(() => { rig?.sound.standUp(); clearPlaces(); useWordTimes(null); });

  it.each(lines)("$id / $speaker — file, words, mouth, ready draw, grace, late draw and guards", async line => {
    const { audio, sound, player, loader, decoded, url, dir } = rig;
    const { id, speaker } = line;
    if (speaker !== "Sal" && speaker !== "Vince" && speaker !== "Donnie") throw new Error(id);
    const item = master.items[id], piece = item.pieces[0];
    expect(item.kind).toBe("line");
    expect(item.pieces).toHaveLength(1);
    expect(piece.file).toBe("voice/" + id);
    loader.want([id]);
    await loader.demand(id);
    const found = decoded.get(url(id));
    if (!found) throw new Error("No decoded file " + url(id));
    const { meta, buffer, sha256 } = found;
    const side = JSON.parse(readFileSync("public/audio/" + dir + "/voice/" + id + ".json", "utf8"));
    const timing = sound.lineTiming(id);
    if (!timing) throw new Error("No timings " + id);
    const words = timing.words, mouth = speaker + ".mouth", key = "line:" + speaker;
    expect([side.id, side.speaker, side.kind, side.seconds, side.timing.passed]).toEqual([id, speaker, "line", piece.seconds, true]);
    expect(timing.passed).toBe(true);
    expect(words).toEqual(side.wordTimes);
    expect(wordTimesOf(id)).toEqual(words);
    expect(words.length).toBeGreaterThan(0);
    expect(sound.lineSeconds(id)).toBe(piece.seconds);
    expect(loader.buffer(id, 0)).toBe(buffer);
    expect(meta.codec).toBe(dir);
    expect(meta.channels).toBe(1);
    const driftSamples = meta.samples - Math.round(piece.seconds * meta.rate);
    expect.soft(Math.abs(driftSamples), id + " decoded vs manifest, samples").toBeLessThanOrEqual(1);
    expect.soft(words.every((w, i) => w.w.length && w.start >= (i ? words[i-1].end : 0)
      && w.end > w.start && w.end <= Math.min(meta.decoded, piece.seconds) + 1 / meta.rate)).toBe(true);

    // Separate fresh logs, never a seek of an already spoken row. The real
    // system writes the row. The first draw sees the completed tick (+1).
    const draw = (delay: number, silent = false) => {
      const ctx = ctxOf(16461), w = emptyWorld(config, 16461, "live");
      sound.system.init(w, ctx);
      const talk: SpokenLine = { lineId: id, speaker, what: "line", startTick: 0,
        endTick: Math.round(piece.seconds * hz), cutTick: null, momentId: null,
        ...(silent ? { notLoaded: true } : {}) };
      w.talk.speaking = [talk];
      w.talk.started = [talk];
      sound.system.step(w, stillInputs(0, config), 0, ctx);
      const rows = w.sound.events.filter(r => r.kind === "line");
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ action: "play", id, tick: 0, source: mouth, at: places[mouth], key, offsetTicks: 0, rate: 1 });
      const before = audio.starts.length, late = player.stats().late;
      w.tick = 1 + delay;
      audio.advance(w.tick / hz);
      player.sync(w);
      player.sync(w);
      const starts = audio.starts.slice(before);
      if (silent || delay / hz >= buffer.duration) {
        expect(starts).toHaveLength(0);
        expect(player.sounding()).not.toContain(key);
        if (!silent) expect(player.stats().late - late).toBe(1);
        return null;
      }
      expect(starts).toHaveLength(1);
      const source = starts[0];
      expect(source.buffer).toBe(buffer);
      expect(source.stopped).toBeNull();
      expect(source.started?.when).toBe(audio.currentTime);
      expect(source.started?.offset).toBeCloseTo(delay <= grace ? 0 : delay / hz, 9);
      expect(source.playbackRate.value).toBe(1);
      expect(player.sounding()).toContain(key);
      const pans = audio.made.filter((p): p is FakePanner => p instanceof FakePanner && source.reaches(p));
      expect(pans).toHaveLength(1);
      expect(pans[0].panningModel).toBe("HRTF");
      expect(pans[0].at).toEqual(places[mouth]);
      expect(pans[0].reaches(audio.destination)).toBe(true);
      return source.started!.offset;
    };
    const offsets = [draw(0), draw(grace), draw(grace + 1)];
    const expired = draw(Math.ceil(meta.decoded * hz) + 1), silent = draw(0, true);
    console.log("VOICE " + JSON.stringify({ id, speaker, ...meta, sha256, listed: piece.seconds,
      driftSamples, words: words.length, first: words[0].start, last: words[words.length - 1].end,
      mouth: places[mouth], offsets, expired, silent }));
  }, 30_000);
});
