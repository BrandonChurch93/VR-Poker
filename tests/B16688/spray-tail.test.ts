import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { SPRAY_EMIT_SECONDS } from "../../src/shop/stream";
import { shopSystem } from "../../src/shop/system";
import type { Manifest } from "../../src/sound/manifest";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakeBuffer, FakePanner } from "../../src/sound/testing/fake-audio";
import { TUNING } from "../../src/sound/tuning";

const key = "spray.stream", clock = clockNumbers(config), hz = clock.tickHz;
const manifest: Manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));

for (const first of ["left", "right"] as const) it(first + " first: only the live can follows after a same-key swap", async () => {
  const second = first === "left" ? "right" : "left", loseTracking = first === "right";
  const w = emptyWorld(config, 16400, "live", "night.later"), shop = shopSystem({ config });
  const ctx = { config, clock, random: createRandom(w.seed) };
  shop.init(w, ctx);
  const engine = shop.engine(), before = engine.availableDollars;
  for (let n = 0; n < 2; n++) {
    engine.buyDirect("hairspray");
    engine.advanceTicks(10 * hz);
  }
  expect(before - engine.availableDollars).toBe(40);
  w.tick = engine.tick;
  engine.syncWorld(w);
  expect(w.shop.bought.map(b => b.item)).toEqual(["hairspray", "hairspray"]);
  // Grip and device fixtures. Real shop actions, receipts, sound log and player.
  function grip(side: HandSide) {
    const id = w.shop.bought[side === "left" ? 0 : 1].uid;
    const t = makeThing(w.things, "hairspray", [side === "left" ? -.27 : .27, .98, .24],
      { id, owner: "You", where: "hand", data: { bought: id, item: "hairspray" } });
    t.heldBy = side;
    Object.assign(w.hands[side], { tracked: true, holds: id, gripBlend: 1 });
    w.hands.more[side].thing = { p: t.p, q: t.q };
    return t;
  }
  const a = grip(first), b = grip(second);
  const audio = new FakeAudio(), loop = new FakeBuffer(1, 5 * 48000, 48000), shot = new FakeBuffer(1, 48000, 48000);
  const player = createPlayer({ audio, config, clock, loader: {
    want() {}, release() {}, fileState: () => "loaded", pieces: id => manifest.items[id]?.pieces ?? [],
    buffer: id => id === key ? loop : shot,
  } });
  await player.resume();
  const starts = () => audio.starts.filter(s => s.buffer === loop);
  const at = (n: number) => audio.made.find((p): p is FakePanner =>
    p instanceof FakePanner && starts()[n].reaches(p))!.at;
  const delay = Math.round(SPRAY_EMIT_SECONDS * hz), start = w.tick + 1;
  const swap = 2 * delay + 10, off = swap + 9;
  const tails: number[][] = [[], []], last = [0, 0];
  for (let i = -1; i <= off + delay + 4; i++) {
    a.p[0] += .004;
    b.p[0] -= .005;
    w.hands.head.p[0] += .001;
    const input = stillInputs(w.tick, config);
    input.hands[first].tracked = true;
    w.hands[second].tracked = input.hands[second].tracked = !(loseTracking && i === off);
    input.hands[first].pinch = Number(i >= 0 && i < swap);
    input.hands[second].pinch = Number(i >= delay + 5 && (i < off || loseTracking));
    shop.step(w, input, w.tick, ctx);
    w.tick++;
    audio.advance(1 / hz);
    player.sync(w);
    expect(audio.listener.positionX.value).toBe(w.hands.head.p[0]);
    expect(starts()).toHaveLength(i < delay ? 0 : i < swap ? 1 : 2);
    expect(player.sounding().includes(key)).toBe(i >= delay && i < off);
    for (const [n, can, end] of [[0, a, swap], [1, b, off]] as const) {
      const node = starts()[n];
      if (!node) continue;
      if (i < end) {
        expect(at(n)).toEqual(can.p);
        expect(node.stopped).toBeNull();
        last[n] = can.p[0];
      } else {
        if (i === end) expect(node.stopped).toBeCloseTo(audio.currentTime + TUNING.stopFadeSeconds, 9);
        if (audio.currentTime < node.stopped! - 1e-8) {
          tails[n].push(at(n)[0]);
          expect.soft(at(n)[0], "voice " + n + " at " + i).toBe(last[n]);
        }
      }
    }
  }
  const rows = w.sound.events.filter(r => r.id === key).map(r => [r.tick - start, r.action, r.source]);
  const A = "thing:" + a.id, B = "thing:" + b.id;
  console.log(JSON.stringify({ first, loseTracking, rows, last, tails, starts: starts().length }));
  expect(rows).toEqual([[delay, "play", A], [swap, "stop", A], [swap, "play", B], [off, "stop", B]]);
  expect(tails.every(t => t.length >= 2)).toBe(true);
  player.standUp();
  expect(player.sounding()).toEqual([]);
});
