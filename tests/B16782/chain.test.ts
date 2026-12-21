import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { addSound, emptyWorld, type SpokenLine } from "../../src/core/world";
import { MOMENT } from "../../src/talk/data";
import { readManifest } from "../../src/sound/manifest";
import { createPlayer, type PlayerDeps } from "../../src/sound/player";
import { FakeAudio, FakeBuffer } from "../../src/sound/testing/fake-audio";

const { manifest: { items } } = readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8")));
const hz = config.clock.tickHz, base = 500;
const gaps = config.talk.gapSeconds as Record<string, number | null>;
const chains = [
  { moment: "D1.m07", decode: 72, due: [0,146,211], middle: 188 },
  { moment: "B12.m01", decode: 90, due: [0,148,438], middle: 193 },
];
type Mode = "normal" | "sparse" | "cancel" | "interrupt" | "silent" | "other" | "ordinary" | "unchecked" | "caughtUp";

// Real entry order, file lengths, gaps and checked words. Fake buffers, live player.
// Fetched is already lineReady (loader.ts); only buffer availability lags.
async function play(moment: string, decode: number, mode: Mode = "normal") {
  const audio = new FakeAudio(), w = emptyWorld(config, 16782, "live");
  const entries = MOMENT.get(moment)!.entries.slice(0, 3);
  const files = new Map<string, FakeBuffer>();
  let end = base;
  const lines = entries.map(({ id, speaker, lands }, i): SpokenLine => {
    const startTick = end + (i ? Math.round(hz * (gaps[lands] ?? 0)) : 0);
    const seconds = items[id].pieces[0].seconds;
    files.set(id, new FakeBuffer(1, Math.round(48000 * seconds), 48000));
    end = startTick + Math.round(hz * seconds);
    expect(items[id].timing!.passed).toBe(true);
    return { lineId: id, speaker, momentId: moment, startTick, endTick: end, what: "line", cutTick: null,
      setOffTick: mode === "other" && i === 2 || mode === "ordinary" && !i ? 301 : 300,
      ...(mode === "silent" && i === 1 ? { notLoaded: true } : {}) };
  });
  const due = lines.map(l => l.startTick - base);
  let t = 0;
  const fetched = (id: string) => id === lines[0].lineId && t < decode;
  const loader: PlayerDeps["loader"] = {
    pieces: id => items[id].pieces, fileState: id => fetched(id) ? "fetched" : "loaded",
    buffer: id => fetched(id) ? undefined : files.get(id), want() {}, release() {},
    lineTiming: id => mode === "unchecked" && id === lines[1].lineId
      ? { ...items[id].timing!, passed: false } : items[id].timing,
  };
  const p = createPlayer({ audio, loader, config, clock: clockNumbers(config), guard: false });
  await p.resume();
  let waiting = 0;
  for (; t <= due[2]; t++) {
    if (mode === "sparse" && t > due[2]-7 && t < due[2]) continue;
    w.tick = base + t;
    const mid = lines[1];
    if ((mode === "cancel" && t === due[1]+1) || (mode === "interrupt" && t === mid.endTick-base-1)) {
      mid.cutTick = w.tick;
      addSound(w, { id: mid.lineId, kind: "line", key: "line:"+mid.speaker, action: "stop", gain: 0 });
    }
    w.talk.started = lines.filter(l => l.startTick === w.tick);
    w.talk.speaking = lines.filter(l => l.startTick <= w.tick && w.tick < l.endTick && l.cutTick === null);
    for (const l of w.talk.started) addSound(w, { id: l.lineId, kind: "line", key: "line:"+l.speaker,
      source: l.speaker+".mouth", at: [0,1,0], silent: !!l.notLoaded });
    w.tick++;
    audio.currentTime = (t + (mode === "caughtUp" && t === due[2] ? 30 : 0)) / hz;
    p.sync(w);
    if (t === due[1]) waiting = p.stats().waitingForLine;
  }
  return { starts: audio.starts, lines, due, waiting, files };
}

for (const c of chains) {
  for (const mode of c === chains[0] ? ["normal","sparse"] as const : ["normal"] as const) {
    it(c.moment+" protects the third turn: "+mode, async () => {
      const { starts, lines, due, waiting, files } = await play(c.moment, c.decode, mode);
      expect(due).toEqual(c.due);
      expect(waiting).toBe(Number(lines[0].speaker === lines[1].speaker));
      expect(starts).toHaveLength(3);
      const times = starts.map(s => s.started!.when * hz);
      const last = times[1] + hz * items[lines[1].lineId].timing!.words.at(-1)!.end;
      const first = times[2] + hz * items[lines[2].lineId].timing!.words[0].start;
      console.log({ mode, due, times, last, first, gapTicks: first-last, waiting });
      expect(times[0]).toBeCloseTo(c.decode, 8);
      expect(times[1]).toBeCloseTo(c.middle, 8);
      expect(first-last).toBeGreaterThanOrEqual(-1e-8);
      expect(first-last).toBeLessThan(1);
      starts.forEach((s,i) => {
        expect(s.started!.offset).toBe(0);
        expect(s.stopped).toBeNull();
        expect(s.buffer).toBe(files.get(lines[i].lineId));
      });
    });
  }
  for (const mode of ["cancel","silent","other","interrupt","caughtUp"] as const) {
    it(c.moment+" does not defer the third turn: "+mode, async () => {
      const { starts, due, lines, files } = await play(c.moment, c.decode, mode);
      expect(starts.at(-1)!.buffer).toBe(files.get(lines[2].lineId));
      expect(starts.at(-1)!.started).toEqual({ when: (due[2]+(mode === "caughtUp" ? 30 : 0))/hz, offset: 0 });
      if (mode === "silent" || mode === "cancel" && c === chains[1]) expect(starts).toHaveLength(2);
      if (mode === "cancel" && c === chains[0]) expect(starts[1].stopped!).toBeLessThan(starts[1].started!.when);
    });
  }
  it(c.moment+" leaves the decoded exchange on time", async () => {
    const { starts, due } = await play(c.moment, 0);
    expect(starts.map(s => s.started!.when)).toEqual(due.map(t => t/hz));
  });
}
it("a scripted B2.02 cut-in stays put", async () => {
  const { starts, due } = await play("B2.m01", 72);
  expect(starts[1].started!.when).toBe(due[1]/hz);
});
for (const mode of ["ordinary","unchecked"] as const) {
  it("B12 tail with no verified causal speech chain: "+mode, async () => {
    const { starts, due, waiting } = await play("B12.m01", 90, mode);
    expect(waiting).toBe(1);
    expect(starts[1].started!.when).toBe(193/hz);
    expect(starts[2].started!.when).toBe(due[2]/hz);
  });
}
