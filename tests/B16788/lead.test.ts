import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { addSound, emptyWorld, type SpokenLine } from "../../src/core/world";
import { MOMENT_OF_ENTRY } from "../../src/talk/data";
import { createSound, readManifest } from "../../src/sound";
import { FakeAudio, FakeBuffer } from "../../src/sound/testing/fake-audio";

// Real page draw, loader and player. Ship bytes unchanged; stand in only for
// native decode and output. A small pool makes ordinary eviction reproducible.
const list = readManifest(JSON.parse(readFileSync("public/audio/manifest.json","utf8"))).manifest;
const hz = config.clock.tickHz, rate = 48000, cap = 5.9 * rate * 4 / 2**20;
const settle = () => new Promise<void>(resolve => setImmediate(resolve));
type Mode = "normal" | "full" | "cut" | "silent" | "capture" | "hidden" | "stand" | "large" | "reject" | "join" | "yield" | "other";
async function setup(head: string, reply: string, mode: Mode = "normal") {
  const audio = new FakeAudio(), w = emptyWorld(config, 16788, "live");
  const ids = ["E1.04", head, reply, "E1.03"];
  const items = Object.fromEntries(ids.map(id => [id, list.items[id]]));
  const manifest = new TextEncoder().encode(JSON.stringify({ version: 1, sets: list.sets, items }));
  const files = new Map(["decode-test", ...ids].map(id => {
    const name = items[id]?.pieces[0].file ?? id;
    return [id, readFileSync("public/audio/opus/"+name+".ogg")] as const;
  }));
  const decoded: string[] = [], fetched: string[] = [];
  let release!: () => void;
  const gate = new Promise<void>(yes => { release = yes; });
  const s = createSound({
    makeAudio: () => audio, log() {},
    async fetchBytes(url) {
      fetched.push(url);
      if (url === "audio/manifest.json") return manifest.slice().buffer;
      const id = url.split("/").at(-1)!.replace(/\.ogg$/, "");
      const bytes = files.get(id);
      return bytes ? Uint8Array.from(bytes).buffer : null;
    },
    async decode(data) {
      const id = [...files].find(([, b]) => b.equals(new Uint8Array(data)))![0];
      decoded.push(id);
      if (id === reply) {
        if (mode === "join") await gate;
        if (mode === "reject") throw Error("test rejection");
      }
      const seconds = items[id]?.pieces[0].seconds ?? .1;
      return new FakeBuffer(mode === "large" && id === reply ? 2 : 1, Math.round(seconds*rate), rate);
    },
  }, { decodedLinesMb: cap });
  expect((await s.prepare()).state).toBe("ready");
  expect(s.sitDown()).toBe(true);
  await settle();
  expect(s.isLineLoaded("E1.04")).toBe(true);
  expect(s.lineReady(reply)).toBe(true);
  expect(s.isLineLoaded(reply)).toBe(false);
  s.want(mode === "full" ? [head, "E1.03"] : [head]);
  await settle();
  expect(s.isLineLoaded(head)).toBe(true);
  expect(s.isLineLoaded("E1.04")).toBe(false);
  const count = fetched.length;
  const draw = () => s.system.draw?.(w, { tick:w.tick, frame:mode === "capture" ? 0 : -1,
    shutter:0, next:null, seed:w.seed, tier:"rough", diagnostic:"none", captions:true });
  function say(id: string, tick: number) {
    const m = MOMENT_OF_ENTRY.get(id)!;
    const speaker = m.entries.find(e => e.id === id)!.speaker;
    const line: SpokenLine = { lineId:id, momentId:mode === "other" ? "A1.m01" : m.id, speaker,
      startTick:tick, endTick:tick+Math.round(items[id].pieces[0].seconds*hz), setOffTick:90,
      cutTick:mode === "cut" ? tick+15 : null, what:"line", ...(mode === "silent" ? { notLoaded:true } : {}) };
    w.tick = tick;
    w.talk.started = w.talk.speaking = [line];
    addSound(w, { id, kind:"line", key:"line:"+speaker, source:speaker+".mouth", at:[0,1,0], silent:!!line.notLoaded });
    w.tick++;
    audio.currentTime = tick/hz;
    const snapshot = JSON.stringify([w.tick,w.talk,w.sound.events]);
    draw();
    expect(JSON.stringify([w.tick,w.talk,w.sound.events])).toBe(snapshot);
    return line;
  }
  if (mode === "hidden") await s.visibility(true);
  if (mode === "stand") s.standUp();
  const first = say(head, 100);
  w.talk.started = [];
  await settle();
  draw();
  await settle();
  expect(fetched).toHaveLength(count);
  expect(s.stats().loader!.decodedLineMegabytes).toBeLessThanOrEqual(cap);
  expect(s.lineReady(reply)).toBe(true);
  const due = first.endTick + Math.round(config.talk.gapSeconds["right away"]! * hz);
  return { s, audio, decoded, release, due, answer: () => say(reply,due) };
}

for (const [head, reply] of [["A4.07","A4.09"],["A10.22","A10.22a"]]) {
  it(head+" gives its fixed cross-moment answer a head start", async () => {
    const { s, audio, decoded, due, answer } = await setup(head, reply);
    const ready = s.isLineLoaded(reply);
    answer();
    console.log({ head, reply, leadTicks:due-100, ready, decoded, starts:audio.starts.map(a=>a.started),
      waiting:s.stats().player!.waitingForFile });
    expect(ready).toBe(true);
    expect(audio.starts.at(-1)!.started).toEqual({ when:due/hz, offset:0 });
    expect(s.stats().player!.waitingForFile).toBe(0);
    expect(decoded.filter(id => id === reply)).toHaveLength(1);
  });
}
for (const mode of ["full","cut","silent","capture","hidden","stand","other"] as const)
  it("keeps the reply cold: "+mode, async () => {
    const { decoded } = await setup("A4.07","A4.09",mode);
    expect(decoded).not.toContain("A4.09");
  });
for (const [head, reply] of [["A12.09","A12.10"],["A13.01","A13.04"]])
  it("does not choose an answer for "+head, async () => {
    const { decoded } = await setup(head,reply);
    expect(decoded).not.toContain(reply);
  });
for (const mode of ["large","reject"] as const)
  it("a speculative "+mode+" result cannot displace the opener or poison readiness", async () => {
    const { s, decoded } = await setup("A4.07","A4.09",mode);
    expect(decoded.filter(id => id === "A4.09")).toHaveLength(1);
    expect(s.isLineLoaded("A4.09")).toBe(false);
    expect(s.isLineLoaded("A4.07")).toBe(true);
  });
it("a pending decode joins actual demand once without holding the page", async () => {
  const { s, decoded, release, answer } = await setup("A4.07","A4.09","join");
  expect(decoded.at(-1)).toBe("A4.09");
  answer();
  expect(s.stats().player!.waitingForFile).toBe(1);
  release();
  await settle();
  expect(s.isLineLoaded("A4.09")).toBe(true);
  expect(decoded.filter(id => id === "A4.09")).toHaveLength(1);
});
it("ordinary demand takes its space back before any real line is evicted", async () => {
  const { s } = await setup("A4.07","A4.09","yield");
  expect(s.isLineLoaded("A4.09")).toBe(true);
  s.want(["E1.03"]);
  await settle();
  expect(s.isLineLoaded("A4.09")).toBe(false);
  expect(s.isLineLoaded("A4.07") && s.isLineLoaded("E1.03")).toBe(true);
});
