// As in B16298/owner, retain changed-only slices and isolate one shipped loop.
// Poses are fixtures, not a reach test. All purchases, switches, releases,
// contact decisions, panner ownership and sound events are production code.
import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { TAKE_SLICES, parseWorldTake, worldAt, worldTakeText, type WorldTake } from "../../src/capture/worldtake";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide, type Vec3 } from "../../src/core/world";
import { handsSystem } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { release } from "../../src/scenes/table/queries";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";
import { placeOf } from "../../src/sound/places";
// @ts-expect-error JavaScript command
import { mixTake, soundLogOf, sourceTrackOf } from "../../tools/mix.mjs";
// @ts-expect-error JavaScript command
import { RATE, voicesOf } from "../../tools/lib/mixer.mjs";

const clock = clockNumbers(), sides = ["left", "right"] as const;
const other = (s: HandSide) => s === "left" ? "right" : "left";
const man = { left: "Sal", right: "Vince" } as const;
const seat = (take: WorldTake, side: HandSide) => placeOf("seat:" + man[side], worldAt(take, 0), config);
type Exit = "off" | "drop" | "lost" | "opposite";

function record(first: HandSide, exit: Exit, from = 0) {
  const w = emptyWorld(config, 16483, "capture", "night.later");
  const ctx = { config, clock, random: createRandom(w.seed) };
  const hands = handsSystem(tablePort), shop = shopSystem({ config });
  hands.init(w, ctx);
  shop.init(w, ctx);
  const engine = shop.engine();
  for (let i = 0; i < 2; i++) {
    engine.buyDirect("clippers");
    engine.advanceTicks(10 * clock.tickHz);
  }
  w.tick = engine.tick;
  engine.syncWorld(w);
  for (const s of sides) {
    const id = w.shop.bought[s === "left" ? 0 : 1].uid;
    const head: Vec3 = [s === "left" ? -.4 : .4, 1.3, -.25];
    w.men[man[s]].head = head;
    w.men[man[s]].headDrawn = { p: head, q: [0, 0, 0, 1], halfM: [.1643, .2429, .1821], radiusM: .1643 };
    const p: Vec3 = s === "left" ? [-.535, 1.36, -.395] : [.4, 1.56, -.25];
    const t = makeThing(w.things, "clippers", p, { id, owner: "You", where: "hand", data: { bought: id, item: "clippers" } });
    t.heldBy = s;
    Object.assign(w.hands[s], { holds: id, tracked: true, gripBlend: 1 });
    w.hands.more[s].thing = { p, q: t.q };
  }
  const take: WorldTake = {
    format: "vr-poker-world-take", version: 1, preset: w.preset, mode: "capture", seed: w.seed,
    startTick: w.tick + from, ticks: 44 - from, clock, autoplay: false, cards: null, line: null,
    captions: false, script: [], sound: [], soundCount: [], standIns: [], disturbances: [],
    slices: Object.fromEntries(TAKE_SLICES.map(s => [s, [] as [number, unknown][]])) as WorldTake["slices"],
  };
  const previous = new Map<string, string>();
  const firstOut = exit === "opposite" ? other(first) : first;
  for (let i = 0; i <= 44; i++) {
    if (i >= from) {
      for (const key of TAKE_SLICES) {
        const data = JSON.stringify(w[key]);
        if (data !== previous.get(key)) take.slices[key].push([i - from, JSON.parse(data)]);
        previous.set(key, data);
      }
      take.sound = w.sound.events.filter(e => e.id === "clip.cut");
      if (take.soundCount.at(-1)?.[1] !== take.sound.length) take.soundCount.push([i - from, take.sound.length]);
    }
    if (i === 44) break;
    const input = stillInputs(w.tick, config);
    for (const s of sides) input.hands[s].holds = w.hands[s].holds;
    if (i === 1) input.hands[first].pinch = 1;
    if (i === 8) input.hands[other(first)].pinch = 1;
    if (i === 16) {
      if (exit === "lost") input.hands[first].tracked = false;
      else if (exit === "drop") input.hands[first].holds = null;
      else input.hands[firstOut].pinch = 1;
    }
    if (i === 30) input.hands[other(firstOut)].pinch = 1;
    hands.step(w, input, w.tick, ctx);
    if (i === 16 && (exit === "lost" || exit === "drop")) {
      expect(w.hands[first].holds).toBeNull();
      release(w.things, w.hands.more[first].lastHeld!, [0, 0, 0]);
    }
    shop.step(w, input, w.tick, ctx);
    w.tick++;
  }
  return parseWorldTake(worldTakeText(take));
}

type Stereo = { left: Float32Array; right: Float32Array };
const hash = (m: Stereo) => createHash("sha256").update(m.left).update(m.right).digest("hex");
const mix = (t: WorldTake) => mixTake(t, config, { shipped: true, reverb: false });
const energy = (x: Float32Array, tick: number) => {
  const stride = RATE / clock.tickHz;
  return x.subarray(tick * stride, (tick + 1) * stride).reduce((s, v) => s + v * v, 0);
};
const split = (m: Stereo, tick: number) => {
  const l = energy(m.left, tick), r = energy(m.right, tick);
  expect(l + r).toBeGreaterThan(0);
  return (r - l) / (r + l);
};

for (const first of sides) {
  it.each(["off", "lost", "drop", "opposite"] as const)(first + " first; %s keeps one shipped cut on the surviving seat", exit => {
    const t = record(first, exit), text = worldTakeText(t);
    const survivor = exit === "opposite" ? first : other(first);
    const [play, stop] = soundLogOf(t);
    expect([play.tick, stop.tick]).toEqual([1, 30]);
    expect(t.slices.shop.length).toBeLessThan(t.ticks + 1);
    expect(worldAt(t, 16).shop.clipperCut?.man).toBe(man[first]);
    expect(worldAt(t, 17).shop.clipperCut?.man).toBe(man[survivor]);
    expect(worldAt(t, 31).shop.clipperCut).toBeUndefined();
    const m = mix(t);
    expect(m.played).toHaveLength(1);
    expect(m.used["sound|clip.cut|0"].road).toBe("shipped");
    const shares = [5, 12, 22, 29].map(i => split(m, i));
    console.info(JSON.stringify({ first, exit, shares, pcm: hash(m), source: m.used["sound|clip.cut|0"].sha256 }));
    expect(energy(m.left, 41) + energy(m.right, 41)).toBe(0);
    for (const [i, side] of [first, first, survivor, survivor].entries()) {
      if (side === "left") expect(Math.abs(shares[i])).toBeLessThan(1e-5);
      else expect(shares[i]).toBeLessThan(-.1);
    }
    const { voices } = voicesOf([play, stop], t.ticks, sourceTrackOf(t, config));
    expect(voices).toHaveLength(1);
    const track = voices[0].track;
    expect(track.at(16, 30)).toEqual(seat(t, first));
    expect(track.at(17, 30)).toEqual(seat(t, survivor));
    expect(track.at(40, 30)).toEqual(seat(t, survivor));
    expect(worldTakeText(t)).toBe(text);
  });
}

it("binds a pre-roll to the surviving seat, not the initial event or a later generation", () => {
  const t = record("left", "off", 19), [row] = soundLogOf(t);
  expect(row.tick).toBe(-18);
  expect(row.at).toEqual(seat(t, "left"));
  expect(split(mix(t), 4)).toBeLessThan(-.1);
  expect(sourceTrackOf(t)(row).at(0, 11)).toEqual(seat(t, "right"));
  const full = record("left", "off"), [play] = soundLogOf(full);
  const state = structuredClone(worldAt(full, 15).shop);
  state.clipperCut!.since++;
  full.slices.shop = [...full.slices.shop.filter(([tick]) => tick !== 15), [15, state] as [number, unknown]].sort((a,b) => a[0] - b[0]);
  expect(sourceTrackOf(full)(play).at(26, 30)).toEqual(play.at);
});

it("keeps direct and legacy plays static and never follows a stop or a stray set", () => {
  const t = record("left", "drop"), [play] = soundLogOf(t);
  const make = sourceTrackOf(t);
  for (const patch of [{ key: "clip.buzz" }, { source: "Vince" }, { loop: false }, { at: null }, { kind: "music" }, { tick: 2 }])
    expect(make({ ...play, ...patch })).toBeNull();
  const stopped = make(play);
  expect(stopped.at(30, 16)).toEqual(play.at);
  const explicit = make(play);
  explicit.set({ ...play, action: "set" });
  expect(explicit.at(22, 30)).toEqual(play.at);
  const old = structuredClone(t);
  for (const [, s] of old.slices.shop) delete (s as { clipperCut?: unknown }).clipperCut;
  expect(sourceTrackOf(old)(play)).toBeNull();
  const direct = { ...old, slices: { ...old.slices, shop: [] } };
  expect(sourceTrackOf(direct)(play)).toBeNull();
  const a = mix(old), b = mix(direct);
  expect(hash(a)).toEqual(hash(b));
  expect(split(a, 22)).toBeCloseTo(0, 5);
});

it("rejects non-unique receipts, broken tools and invalid owners at bind", () => {
  for (const bad of ["duplicate", "broken", "wrong hand", "missing", "invalid man"]) {
    const t = record("right", "lost");
    const [row] = soundLogOf(t);
    const w = worldAt(t, 2), id = w.shop.clipperCut!.thing;
    const tool = w.things.list.find(p => p.id === id)!;
    if (bad === "duplicate") w.shop.bought.push({ ...w.shop.bought.find(b => b.uid === id)! });
    if (bad === "broken") tool.data.broken = true;
    if (bad === "wrong hand") w.hands.right.holds = null;
    if (bad === "missing") w.things.list = [];
    if (bad === "invalid man") Object.assign(w.shop.clipperCut!, { man: "You" });
    expect(sourceTrackOf(t)(row), bad).toBeNull();
  }
});
