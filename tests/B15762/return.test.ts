// One XR visit ends, then the desktop resumes the same unfinished night.
// Production log/player and seat methods, modeled site and audio clock.
// Count connected starts, not claims about decoded recordings or hearing.
import { afterEach, expect, it } from "vitest";
import { startsAgain } from "../../src/capture/remember";
import { config } from "../../src/core/config";
import { addSound, emptyWorld } from "../../src/core/world";
import { createSound, lineKey, sounding, useBook } from "../../src/sound/index";
import { bookFromManifest } from "../../src/sound/manifest";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { ctxOf, madeUpSite } from "../../src/sound/testing/night";

const tapId = "table.fingertap", bed = "bed.room_tone", line = "E1.01";
const ids = [tapId, bed, line];
afterEach(() => useBook(null));

async function visit() {
  const audio = new FakeAudio();
  const site = madeUpSite({ sounds: [tapId, bed], lines: [line], music: [] });
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes,
    decode: bytes => audio.decodeAudioData(bytes) }, { shipped: true });
  expect((await sound.prepare()).set).toBe("first");
  const { player, loader } = sound.parts();
  if (!player || !loader) throw Error("missing live player");
  useBook(bookFromManifest(site.manifest));
  expect(sound.sitDown()).toBe(true);
  await settle();
  loader.want(ids);
  await Promise.all(ids.map(id => loader.demand(id)));
  await loader.idle();
  expect(audio.state).toBe("running");
  audio.advance(1);
  const buffers = ids.map(id => loader.buffer(id, 0));
  expect(buffers.every(Boolean)).toBe(true);
  const ctx = ctxOf(15762), w = emptyWorld(config, 15762, "live");
  const log = w.sound.events;
  w.tick = 100;
  const tap = () => {
    const row = sounding(w, ctx, { id: tapId, source: "seat:Donnie", take: 0 });
    if (!row) throw Error("tap missing");
    expect(row).toMatchObject({ kind:"sound", action:"play", key:null, loop:false, take:0 });
    expect(row.gain).toBeGreaterThan(0);
    expect(log[log.length - 1]).toBe(row);
    return row;
  };
  const draw = () => player.sync(w);
  const starts = (id: string) => audio.starts.filter(s => s.buffer === buffers[ids.indexOf(id)]);
  async function back() {
    const at = w.tick, rows = [...log];
    expect(startsAgain(w)).toBe(false);
    sound.standUp();
    if (audio.state === "running") audio.advance(10);
    expect(sound.sitDown()).toBe(true);
    await settle();
    expect(sound.parts().player).toBe(player);
    expect(w.tick).toBe(at);
    expect(audio.state).toBe("running");
    draw();
    expect(w.sound.events).toBe(log);
    expect(log).toHaveLength(rows.length);
    rows.forEach((r,i) => expect(log[i]).toBe(r));
  }
  return { audio, w, log, tap, draw, back, starts };
}

it("does not start the same loose tap twice on a frozen return", async () => {
  const { audio, w, log, tap, draw, back, starts } = await visit();
  const row = tap();
  w.tick++;
  draw();
  expect(starts(tapId)).toHaveLength(1);
  const first = starts(tapId)[0];
  expect(first.reaches(audio.destination)).toBe(true);
  expect(first.started?.when).toBe(audio.currentTime);
  audio.advance(0.1);
  w.tick += 6;
  draw();
  expect(first.stopped).toBeNull();
  expect(starts(tapId)).toHaveLength(1);
  await back();
  expect(log).toHaveLength(1);
  expect(log[0]).toBe(row);
  const sources = starts(tapId);
  console.log("same row", row.id, row.tick, "return", w.tick, "starts",
    sources.map(s => [s.started?.when, s.started?.offset, s.reaches(audio.destination)]));
  expect(sources.length).toBe(1);
});

it("plays distinct same-id same-tick taps; uninterrupted frames do not duplicate them", async () => {
  const { w, tap, draw, starts } = await visit();
  const a = tap(), b = tap();
  expect(a).not.toBe(b);
  expect(a.tick).toBe(b.tick);
  w.tick++;
  draw(); draw(); w.tick++; draw();
  expect(starts(tapId)).toHaveLength(2);
});

it("a queued tap not yet drawn is eligible on return, as is a new tap afterwards", async () => {
  const { w, tap, draw, back, starts } = await visit();
  tap(); w.tick++;
  expect(starts(tapId)).toHaveLength(0);
  await back();
  expect(starts(tapId)).toHaveLength(1);
  tap(); w.tick++; draw();
  expect(starts(tapId)).toHaveLength(2);
});

it("a source scheduled on a frozen external clock has not begun playing", async () => {
  const { audio, w, tap, draw, back, starts } = await visit();
  await audio.suspend();
  tap(); w.tick++; draw();
  expect(starts(tapId)).toHaveLength(1);
  expect(audio.state).toBe("suspended");
  await back();
  expect(starts(tapId)).toHaveLength(2);
});

it("rebuilds the loop and resumes the spoken line from its own clock", async () => {
  const { audio, w, draw, back, starts } = await visit();
  addSound(w, { id:bed, key:bed, loop:true, source:"room" });
  addSound(w, { id:line, kind:"line", key:lineKey("Donnie"), source:"Donnie.mouth", at:[0,1.2,-0.6] });
  w.tick++; draw();
  expect(starts(line)).toHaveLength(1);
  expect(starts(bed)).toHaveLength(1);
  audio.advance(0.2);
  w.tick += 6;
  await back();
  expect(starts(bed)).toHaveLength(2);
  expect(starts(bed)[1].loop).toBe(true);
  expect(starts(line)).toHaveLength(2);
  expect(starts(line)[1].started?.offset).toBeCloseTo(0.2, 6);
});
