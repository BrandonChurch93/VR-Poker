import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config, clockNumbers } from "../../src/core/config";
import type { Pose, Vec3 } from "../../src/core/world";
import { cross, dist, lerp3, norm, qAxis, qSlerp, rot, sub, toRoom } from "../../src/hands/math";
import { HAND } from "../../src/hands/skeleton";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { BOOM_KEYS as keys, keyUnder } from "../../src/shop/boomkeys";
import { indexTipOf } from "../../src/shop/touch";
import { createLoader } from "../../src/sound/loader";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio, FakePanner, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";

it("measures deck two's first physical eject at the live output with the radio still playing", async () => {
  const click = "tape.buttons", clock = clockNumbers(config);
  const site = madeUpSite({ sounds: [click], lines: [] });
  const audio = new FakeAudio();
  const loader = createLoader({ fetchBytes: site.fetchBytes, decode: b => audio.decodeAudioData(b), log: () => {}, now: () => 0 });
  loader.begin();
  for (let i = 0; i < 40; i++) await settle();
  for (const { id } of config.music.radio) await loader.demand(id);
  for (let i = 0; i < loader.pieces(click).length; i++) await loader.demand(click, i);
  const player = createPlayer({ audio, loader, config, clock });
  await player.resume();
  // Same two in-game purchases as deck-controls/pair. Only steer a free wrist;
  // no shop.use, manufactured things, manually written sound rows or deck state.
  const night = startNight({ preset: "night.later", seed: 1987 });
  const w = night.engine.world, view = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, {
    ahead: sub(view.aim, view.from), aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9),
  });
  let elapsed = 0, wrist: Pose | undefined;
  night.setSource({ name: mouse.name, at(tick, world) {
    const input = mouse.at(tick, world);
    if ([30, 40].includes(elapsed++)) input.presses.push("shop.buy:boombox");
    if (wrist) input.hands.right.wrist = wrist;
    return input;
  } });
  const step = () => {
    night.engine.step(1);
    audio.advance(1 / clock.tickHz);
    player.sync(w);
  };
  const boxes = () => w.shop.bought.map(row => w.things.list.find(t => t.data?.bought === row.uid));
  while (elapsed < 4800 && !(w.shop.bought.length === 2 && boxes().every(t => t?.asleep && t.where === "floor"))) step();
  for (let i = 0; i < 60; i++) step();
  expect(boxes()).toMatchObject(["bought.1", "bought.2"].map(id => ({ id, kind: "boombox", where: "floor", asleep: true })));
  const first = boxes()[0]!, box = boxes()[1]!, hand = w.hands.right;
  const top = (height: number): Vec3 => toRoom(box, [keys.x.eject, keys.topY + height, keys.z]);
  const offset = indexTipOf("right", { p: [0, 0, 0], q: [0, 0, 0, 1] }, hand.pinch, hand.curl);
  const dir = norm(offset), q = qAxis(norm(cross(dir, [0, -1, 0])), Math.acos(-dir[1]));
  const clicks = () => w.sound.events.filter(e => e.action === "play" && e.id === click);
  function reach(above: number, ticks: number) {
    const p = sub(top(keys.upM + HAND.tipRadius + above), rot(q, offset));
    const from = structuredClone(hand.wrist);
    for (let i = 1; i <= ticks + 4; i++) {
      const t = Math.min(1, i / ticks);
      wrist = { p: lerp3(from.p, p, t), q: qSlerp(from.q, q, t) };
      step();
      if (clicks().length) break;
    }
  }
  reach(0.08, 90);
  expect(keyUnder(w, "right")).toBeNull();
  expect(clicks()).toHaveLength(0);
  const radio = w.room.radio.pieceId!;
  const active = (id: string, take = 0) => audio.starts.filter(s => s.buffer && s.buffer === loader.buffer(id, take)
    && s.started && s.started.when <= audio.currentTime && (s.stopped === null || s.stopped > audio.currentTime)
    && s.started.offset + (audio.currentTime - s.started.when) * s.playbackRate.value < s.buffer.duration
    && s.reaches(audio.destination));
  const before = active(radio);
  expect(before).toHaveLength(1);
  reach(0, 40);
  expect(keyUnder(w, "right")).toEqual({ thing: box.id, key: "eject" });
  expect(hand.holds).toBeNull();
  expect(clicks()).toHaveLength(1);
  const row = clicks()[0];
  expect(row.source).toBe("thing:" + box.id);
  const voices = active(click, row.take);
  expect(voices).toHaveLength(1);
  const pans = audio.made.filter((n): n is FakePanner => n instanceof FakePanner && voices[0].reaches(n) && n.reaches(audio.destination));
  expect(pans).toHaveLength(1);
  const start = pans[0].at, up = top(keys.upM), down = top(keys.downM);
  for (let i = 0; i < 5; i++) step();
  expect(clicks()).toHaveLength(1);
  expect(active(radio)[0] === before[0]).toBe(true);
  expect(active(click, row.take)[0] === voices[0]).toBe(true);
  const follow = pans[0].at;
  console.log(JSON.stringify({ radio, row, start, follow, first: first.p, second: box.p, up, down,
    mm: { toFirst: 1000 * dist(start, first.p), toSecond: 1000 * dist(start, box.p),
      toRaised: 1000 * dist(start, up), toPressed: 1000 * dist(follow, down) } }));
  expect(dist(start, first.p)).toBeGreaterThan(dist(start, box.p));
  // Allow either top height and small rounding; this is a geometric
  // question, not a claim about perceptibility or a shipping tolerance.
  expect.soft(dist(row.at!, up)).toBeLessThan(0.005);
  expect.soft(dist(start, up)).toBeLessThan(0.005);
  expect.soft(dist(follow, down)).toBeLessThan(0.005);
});
