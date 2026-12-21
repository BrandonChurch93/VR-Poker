import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, stillInputs, type HandSide, type Thing } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { createShopEngine } from "../../src/shop/engine";
import { newWorkMemory, worksHeard, type WorkedUse } from "../../src/shop/hears";
import { SPRAY_EMIT_SECONDS } from "../../src/shop/stream";
// @ts-expect-error JavaScript command
import { mixTake, soundLogOf, sourceTrackOf } from "../../tools/mix.mjs";
// @ts-expect-error JavaScript command
import { RATE } from "../../tools/lib/mixer.mjs";

// Two real shop orders and production squeezes, with controlled grips and motion
// as in shop.held-spray. Not an XR capture, full game replay or reach test.
it("follows the squeezed can across center, transfers the single voice and freezes each release", () => {
  const clock = clockNumbers(), hz = clock.tickHz;
  const w = emptyWorld(config, 1987), shop = createShopEngine();
  for (let n = 0; n < 2; n++) {
    shop.buyDirect("hairspray");
    shop.advanceTicks(10 * hz);
  }
  w.tick = shop.tick;
  let cursor = shop.syncWorld(w);
  expect(w.shop.bought.map(b => b.item)).toEqual(["hairspray", "hairspray"]);
  const [a, b] = w.shop.bought.map(({ uid }, i) => makeThing(w.things, "hairspray",
    [i ? .24 : -.24, .98, i ? .50 : .39], { id: uid, owner: "You", data: { bought: uid } }));
  function hold(side: HandSide, can: Thing) {
    can.heldBy = side;
    can.where = "hand";
    Object.assign(w.hands[side], { holds: can.id, tracked: true, gripBlend: 1 });
    w.hands.more[side].thing = { p: can.p, q: can.q };
  }
  hold("right", b);
  shop.readWorld(w);
  const mem = newWorkMemory();
  const startTick = w.tick, ticks = 264;
  const things: [number, typeof w.things][] = [];
  const states: [number, typeof w.shop][] = [];
  const hands: [number, typeof w.hands][] = [];
  function record() {
    const t = w.tick - startTick;
    things.push([t, structuredClone(w.things)]);
    states.push([t, structuredClone(w.shop)]);
    hands.push([t, structuredClone(w.hands)]);
  }
  record();
  for (let t = 0; t < ticks; t++) {
    if (t === 60) hold("left", a);
    // B starts on the right and sweeps left; A crosses in the opposite
    // direction before takeover. Move the released cans away during the fades.
    if (t >= 42 && t < 78) b.p[0] -= .012;
    if (t >= 61 && t < 97) a.p[0] += .012;
    if (t >= 145 && t < 181) a.p[0] -= .012;
    if (t === 120) b.p[0] = .24;
    if (t === 210) a.p[0] = .24;
    const input = stillInputs(w.tick, config);
    input.hands.right.pinch = t >= 1 && t < 120 ? 1 : 0;
    input.hands.left.pinch = t >= 61 && t < 210 ? 1 : 0;
    const orders = new Map<WorkedUse, string>(), streams: WorkedUse[] = [];
    const presses = worksHeard(w, input, mem, config, orders, streams);
    for (const use of [...presses, ...streams]) {
      if (use.item !== "hairspray") continue;
      const uid = orders.get(use)!;
      expect(shop.useItem(use, { kind: use.item, uid }).effect.blocked).not.toBe(true);
    }
    shop.step();
    cursor = shop.syncWorld(w, cursor);
    w.tick = shop.tick;
    record();
  }
  const id = "spray.stream";
  const sound = w.sound.events.filter(s => s.id === id);
  const take = { format: "vr-poker-world-take", clock, startTick, ticks, sound, slices: { things, hands, shop: states } };
  const digest = () => createHash("sha256").update(JSON.stringify(take)).digest("hex");
  const original = digest();
  console.log("projection", original, "start", startTick, "rows", JSON.stringify(sound));
  expect(sound.map(s => [s.tick - startTick, s.action, s.key, s.source])).toEqual([
    [1 + Math.round(hz * SPRAY_EMIT_SECONDS), "play", id, "thing:" + b.id],
    [120, "stop", id, "thing:" + b.id], [120, "play", id, "thing:" + a.id],
    [210, "stop", id, "thing:" + a.id],
  ]);
  expect(states[110][1].sprayStream?.thing).toBe(b.id);
  expect(states[121][1].sprayStream?.thing).toBe(a.id);
  expect(states[211][1].sprayStream).toBeUndefined();
  const m = mixTake(take, config, { shipped: true, reverb: false });
  expect(digest()).toBe(original);
  expect(m.stats).toMatchObject({ played: 2, skipped: 0 });
  expect(m.used["sound|spray.stream|0"]).toMatchObject({ road: "shipped",
    sha256: "f89c2441bb48676191890f43c53e48e4d4a00dfbf2407097c057fc32baaf2f78" });
  const power = (ch: Float32Array, lo: number, hi: number) =>
    ch.subarray(lo * RATE / hz, hi * RATE / hz).reduce((n, x) => n + x * x, 0);
  const balance = [[20, 40], [90, 115], [127, 143], [188, 208]].map(([lo, hi]) =>
    10 * Math.log10(power(m.right, lo, hi) / power(m.left, lo, hi)));
  console.log("right over left dB", balance, "stereo SHA256", createHash("sha256").update(m.left).update(m.right).digest("hex"));
  expect(power(m.left, 220, ticks) + power(m.right, 220, ticks)).toBe(0);
  expect(balance.map(db => Math.sign(db))).toEqual([1, -1, 1, -1]);
  const rows = soundLogOf(take);
  for (const i of [0, 2]) {
    const play = rows[i], stop = rows[i + 1];
    const track = sourceTrackOf(take)(play);
    expect(track.at(play.tick, stop.tick)).toEqual(play.at);
    for (let t = play.tick + 1; t <= stop.tick + stop.fadeTicks; t++) {
      const held = things[Math.min(t, stop.tick - 1)][1].list.find(o => "thing:" + o.id === play.source)!;
      expect(track.at(t, stop.tick)).toEqual(held.p);
    }
  }
}, 30_000);
