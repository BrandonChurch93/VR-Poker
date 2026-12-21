import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, type World } from "../../src/core/world";
import { stepLiquids } from "../../src/scenes/table/glass";
import { lostByLean, stepPours } from "../../src/scenes/table/pour";
import { hold } from "../../src/scenes/table/queries";
import { makeThing } from "../../src/scenes/table/things";
import type { Manifest } from "../../src/sound/manifest";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakeBuffer, FakePanner } from "../../src/sound/testing/fake-audio";
import { POUR, stepPour } from "../../src/sound/things";
import { TUNING } from "../../src/sound/tuning";
import { servedPair } from "../both-extinguishers/pair";

const clock = clockNumbers(config), dt = 1 / clock.tickHz;
const manifest: Manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));

// Real shop purchases and trigger edges, imposed grip poses as in B16270.
function blast() {
  const { w, horns, press } = servedPair(true);
  press(null); press("left"); press(null); press("right"); press(null);
  return { w, a: horns.left.tank, b: horns.right.tank, id: "ext.blast",
    step(i: number) { press(i < 12 ? "left" : i === 36 ? null : "right"); } };
}

function stream() {
  const w = emptyWorld(config, 1987, "live"), ctx = { config, clock, random: createRandom(w.seed) };
  w.tick = 300;
  const a = makeThing(w.things, "whiskey_bottle", [-.33, 1.15, .35], { data: { fill: .5 } });
  const b = makeThing(w.things, "beer_bottle", [.32, 1.15, .35], { data: { fill: .5, sealed: false } });
  expect(hold(w.things, a.id, "left", { p: a.p, q: a.q })).toBe(true);
  expect(hold(w.things, b.id, "right", { p: b.p, q: b.q })).toBe(true);
  return { w, a, b, id: "pour.stream", step(i: number) {
    w.things.happened.length = 0;
    a.q = i < 12 ? [0,0,1,0] : [0,0,0,1];
    b.q = i >= 12 && i <= 36 - Math.round(POUR.holdSeconds / dt) ? [0,0,1,0] : [0,0,0,1];
    stepLiquids(w.things, lostByLean);
    stepPours(w.things, w.tick, clock.tickHz, w);
    stepPour(w, ctx);
    w.tick++;
  } };
}

// Device and decoded buffers only are simulated. Identify panners by the
// actual source graph, never by their order among the one-shots.
async function listen(w: World) {
  const audio = new FakeAudio(), buffers = new Map<string, FakeBuffer>();
  const player = createPlayer({ audio, clock, config, loader: {
    want() {}, release() {}, pieces: id => manifest.items[id]?.pieces ?? [], fileState: () => "loaded",
    buffer(id) {
      if (!buffers.has(id)) buffers.set(id, new FakeBuffer(1, 12 * 48000, 48000, "opus"));
      return buffers.get(id)!;
    },
  } });
  await player.resume();
  const starts = (id: string) => audio.starts.filter(s => s.buffer === buffers.get(id));
  const at = (id: string, n = 0) => audio.made.find((p): p is FakePanner =>
    p instanceof FakePanner && starts(id)[n].reaches(p))!.at;
  return { audio, starts, at, draw() { audio.advance(dt); player.sync(w); } };
}

for (const run of [blast, stream]) it(run.name + ": only the live flow follows the moving source after STOP", async () => {
  const { w, a, b, id, step } = run(), start = w.tick;
  const { audio, starts, at, draw } = await listen(w);
  const tail = [], restart = run === blast;
  let last = [...a.p], stopAt = 0;
  for (let i = 0; i < 44; i++) {
    a.p[0] += .004;
    b.p[0] -= .006;
    step(i);
    draw();
    expect(starts(id)).toHaveLength(restart && i > 36 ? 2 : 1);
    const old = starts(id)[0];
    if (i < 36) {
      last = [...(i < 12 ? a : b).p];
      expect(at(id)).toEqual(last);
      expect(old.stopped).toBeNull();
      continue;
    }
    if (i === 36) {
      const stop = w.sound.events.find(r => r.id === id && r.action === "stop")!;
      stopAt = audio.currentTime + Math.max(TUNING.stopFadeSeconds, stop.fadeTicks * dt);
    }
    expect(old.stopped).toBeCloseTo(stopAt, 9);
    if (audio.currentTime < stopAt - 1e-8) {
      tail.push({ i, tankOrBottle: [...b.p], old: at(id) });
      expect.soft(at(id), "old voice tick +" + i).toEqual(last);
    }
    if (restart && i > 36) {
      expect(at(id, 1)).toEqual(b.p);
      expect(starts(id)[1].stopped).toBeNull();
      expect(at("ext.end")).toEqual(b.p);
    }
  }
  const rows = w.sound.events.filter(r => r.id === id).map(r => [r.tick - start, r.action, r.source]);
  console.log(JSON.stringify({ id, start, rows, last, tail, starts: starts(id).length, stopAt }));
  expect(tail.length).toBeGreaterThan(1);
  expect(rows).toEqual([[0, "play", "thing:" + a.id], [12, "set", "thing:" + b.id],
    [36, "stop", restart ? "thing:" + b.id : null], ...(restart ? [[37, "play", "thing:" + b.id]] : [])]);
});
