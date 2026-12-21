import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { addSound, emptyWorld, stillInputs } from "../../src/core/world";
import { lampPlaces, PRESS, SOUND, system, takesOf, timing } from "../../src/scenes/room";

const id = SOUND.lampChain;
const count = takesOf(id);
const clock = clockNumbers();
const spacing = clock.tickHz;

function room(seed: number, mode: "live" | "capture") {
  const w = emptyWorld(config, seed, mode);
  const ctx = { config, clock, random: createRandom(seed) };
  system.init(w, ctx);
  function step(pull = false) {
    const input = stillInputs(w.tick, config);
    if (pull) input.presses.push(PRESS.chain);
    system.step(w, input, w.tick, ctx);
    w.tick++;
  }
  return { w, step, stream: ctx.random.stream("room.lamp") };
}

it("matches zero-based logged indices to the shipped chain pieces", () => {
  const manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
  expect(count).toBe(3);
  expect(manifest.items[id].pieces.map((p: { index: number; file: string }) => [p.index, p.file]))
    .toEqual([[0, "sfx/lamp.chain.1"], [1, "sfx/lamp.chain.2"], [2, "sfx/lamp.chain.3"]]);
});

it("keeps every non-collision, exactly one draw per accepted pull, and the same capture replay", () => {
  const seed = 1987;
  const raw = createRandom(seed).stream("room.lamp");
  const live = room(seed, "live"), replay = room(seed, "capture");
  const old: number[] = [], chosen: number[] = [];
  for (let i = 0; i < 24; i++) {
    const candidate = raw.int(count);
    old.push(candidate);
    const previous = chosen.at(-1);
    for (const r of [live, replay]) {
      const at = lampPlaces(r.w.room).handle;
      r.step(true);
      r.step(true); // within the cooldown: neither a second click nor another draw
      for (let t = 2; t < spacing; t++) r.step();
      const clicks = r.w.sound.events.filter(row => row.id === id);
      expect(clicks).toHaveLength(i + 1);
      expect(clicks[i]).toMatchObject({ tick: i * spacing, at, action: "play", gain: 1, rate: 1 });
      expect(clicks[i].take).not.toBe(previous);
      expect(clicks[i].take).toBe(candidate === previous ? (candidate + 1) % count : candidate);
      expect(r.stream.save()).toEqual(raw.save());
      expect(r.w.room.lamp.pulls).toBe(i + 1);
      expect(r.w.room.lamp.on).toBe(i % 2 === 1);
    }
    chosen.push(live.w.sound.events.filter(row => row.id === id)[i].take);
  }
  expect(old.some((n, i) => n === old[i - 1])).toBe(true);
  expect(replay.w.sound.events).toEqual(live.w.sound.events);
  expect(replay.w.room).toEqual(live.w.room);
  console.log("lamp.chain seed 1987, original draws / emitted indices", old.join(","), chosen.join(","));
});

it("a held pull uses the restored previous click across unrelated events, including take zero", () => {
  const covered = new Set<number>();
  for (let seed = 1; seed <= 96; seed++) {
    const r = room(seed, "live");
    const raw = createRandom(seed).stream("room.lamp");
    const first = raw.int(count);
    const next = raw.int(count);
    r.step(true);
    expect(r.w.sound.events.find(row => row.id === id)?.take).toBe(first);
    while (r.w.tick < spacing) r.step();
    addSound(r.w, { id: SOUND.beadsClick, take: (next + 1) % count });
    addSound(r.w, { id, action: "set", take: (next + 1) % count });
    addSound(r.w, { id, kind: "line", take: (next + 1) % count });
    const saved = JSON.stringify(r.w.sound.events);
    r.w.sound.events = JSON.parse(saved);
    const wrist = r.w.hands.right;
    wrist.pinch = 1;
    wrist.wrist.p = [...lampPlaces(r.w.room).handle];
    r.step();
    expect(r.w.room.lamp.chainHeldBy).toBe("right");
    wrist.wrist.p[1] -= timing.lamp.maxPullM;
    r.step();
    const clicks = r.w.sound.events.filter(row => row.kind === "sound" && row.action === "play" && row.id === id);
    expect(clicks.map(row => row.tick)).toEqual([0, spacing + 1]);
    expect(clicks[1].take).toBe(next === first ? (next + 1) % count : next);
    if (first === next) covered.add(first);
    expect(JSON.stringify(r.w.sound.events.slice(0, JSON.parse(saved).length))).toBe(saved);
    wrist.pinch = 0;
    r.step();
    raw.chance(0.5); // the physical kick on release follows both take draws
    expect(r.stream.save()).toEqual(raw.save());
  }
  expect(covered).toEqual(new Set([0, 1, 2]));
});
