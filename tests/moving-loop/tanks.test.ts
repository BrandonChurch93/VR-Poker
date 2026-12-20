import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { addSound, emptyWorld, type Thing, type Vec3 } from "../../src/core/world";
import { createSound, quiet, resound, sounding } from "../../src/sound";
import { FakeAudio, FakeGain, FakePanner, settle } from "../../src/sound/testing/fake-audio";
import { ctxOf, madeUpSite } from "../../src/sound/testing/night";
// @ts-expect-error plain JavaScript offline mix helper
import { voicesOf } from "../../tools/lib/mixer.mjs";

const key = "ext.blast";
const tank = (id: string, x: number): Thing => ({
  id, kind: "extinguisher", p: [x, 1.02, 0.31], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0],
  where: "hand", heldBy: x < 0 ? "left" : "right", owner: "You", asleep: false, data: {},
});
const rig = async (late = false) => {
  const a = tank("bought.3", -0.28), b = tank("bought.9", 0.24);
  const w = emptyWorld(config, 6, "live");
  w.things.list.push(a, b);
  const ctx = ctxOf(w.seed);
  const audio = new FakeAudio();
  const site = madeUpSite({ lines: [], sounds: [key], music: [] });
  const url = "audio/opus/" + site.manifest.items[key].pieces[0].file + ".ogg";
  let release!: () => void;
  const gate = new Promise<void>((go) => { release = go; });
  let decodes = 0;
  const page = createSound({
    makeAudio: () => audio, fetchBytes: site.fetchBytes,
    async decode(bytes) {
      if (site.asked.includes(url)) {
        decodes++;
        if (late) await gate;
      }
      return audio.decodeAudioData(bytes);
    },
  }, { shipped: true });
  await page.prepare();
  if (!late) await page.parts().loader!.idle();
  expect(page.sitDown()).toBe(true);
  await settle();
  const player = page.parts().player!;
  const draw = () => {
    audio.currentTime = ++w.tick / ctx.clock.tickHz;
    player.sync(w);
  };
  // Ignore the room's own table panner, already present before the loop.
  const before = audio.made.length;
  const panner = () => audio.made.slice(before).find((n): n is FakePanner => n instanceof FakePanner)!;
  const start = sounding(w, ctx, { id: key, key, source: "thing:" + a.id, rate: 1 })!;
  draw();
  const swap = () => resound(w, ctx, key, { source: "thing:" + b.id, gain: start.gain, rate: start.rate });
  return { a, b, w, ctx, audio, page, player, draw, panner, start, swap, release, site, url, decodes: () => decodes };
};

it("keeps a single blast on the second tank across the handoff frame and later motion", async () => {
  const { a, b, w, ctx, audio, page, player, draw, panner, start, swap } = await rig();
  const nozzle = panner();
  const source = audio.starts[0];
  expect(nozzle.at).toEqual(a.p);
  expect(source.loop).toBe(true);
  const handoff = swap()!;
  expect(handoff).toMatchObject({ key, id: key, action: "set", source: "thing:" + b.id, at: b.p, gain: start.gain, rate: start.rate });
  draw();
  const here = nozzle.at;
  a.p = [-0.49, 1.18, 0.27];
  b.p = [0.33, 1.25, 0.15];
  draw();
  const moved = nozzle.at;
  const end = quiet(w, ctx, key)!;
  draw();
  const { voices, notes } = voicesOf(w.sound.events, w.tick);
  expect(notes).toEqual([]);
  expect(voices).toHaveLength(1);
  expect(voices[0].changes).toEqual([start, handoff].map(({ tick, at, gain }) => ({ tick, at, gain })));
  expect(voices[0].endTick).toBe(end.tick);
  console.log({ start: start.at, set: handoff.at, here, moved, expected: b.p, offline: voices[0].changes, starts: audio.starts.length });
  expect(player.sounding()).toEqual([]);
  expect(audio.starts).toHaveLength(1);
  expect(source.stopped).not.toBeNull();
  expect(here).toEqual(handoff.at);
  expect(moved).toEqual(b.p);
  page.standUp();
});

it("keeps tracking on a level-only set, follows a hand, and lets an explicit fixed source end movement", async () => {
  const { a, w, ctx, audio, page, draw, panner, start } = await rig();
  const source = audio.starts[0];
  const gain = source.outputs[0] as FakeGain;
  const before = gain.gain.value;
  const level = resound(w, ctx, key, { gain: start.gain / 2, rate: 0.8, fadeSeconds: 0.2 })!;
  a.p = [-0.1, 1.11, 0.34];
  draw();
  expect(panner().at).toEqual(a.p);
  expect(gain.gain.value).toBeCloseTo(before / 2, 5);
  expect(source.playbackRate.value).toBe(0.8);
  for (const param of [gain.gain, source.playbackRate]) {
    expect(param.calls.at(-1)?.kind).toBe("ramp");
    expect(param.calls.at(-1)?.time).toBeCloseTo(audio.currentTime + level.fadeTicks / ctx.clock.tickHz);
  }
  resound(w, ctx, key, { source: "hand:right" });
  draw();
  resound(w, ctx, key, { at: [0.21, 1.03, 0.16] });
  w.hands.right.wrist.p = [0.4, 1.28, 0.26];
  draw();
  expect(panner().at).toEqual(w.hands.right.wrist.p);
  const fixed: Vec3 = [0, 0.83, 0.1];
  resound(w, ctx, key, { source: "table", at: fixed });
  draw();
  w.hands.right.wrist.p = [0.5, 1.17, 0.19];
  draw();
  expect(panner().at).toEqual(fixed);
  expect(audio.starts).toHaveLength(1);
  page.standUp();
});

it.each([false, true])("a waiting blast takes its latest source without a second ask; stop before arrival: %s", async (stop) => {
  const { b, w, ctx, audio, page, draw, swap, panner, release, site, url, decodes } = await rig(true);
  expect(decodes()).toBe(1);
  swap();
  draw();
  expect(audio.starts).toHaveLength(0);
  if (stop) {
    quiet(w, ctx, key);
    draw();
  }
  release();
  await page.parts().loader!.idle();
  b.p = [0.17, 1.21, 0.23];
  draw();
  if (stop) {
    expect(swap()).toBeNull();
    addSound(w, { id: key, key, action: "set", source: "thing:" + b.id, at: b.p });
    draw();
  } else expect(panner().at).toEqual(b.p);
  expect(audio.starts).toHaveLength(stop ? 0 : 1);
  expect(site.asked.filter((u) => u === url)).toHaveLength(1);
  expect(decodes()).toBe(1);
  page.standUp();
});
