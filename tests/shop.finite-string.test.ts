import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type World } from "../src/core/world";
import { makeThing } from "../src/scenes/table/things";
import { createShopEngine, CRACKERS_ON_A_STRING } from "../src/shop/engine";
import { usePress } from "../src/shop/gags";
import { stringPopTick, usePieces } from "../src/shop/uses";

const light = { item: "firecrackers", kind: "light_string" } as const;
const pull = { item: "firecrackers", kind: "pull_single" } as const;
const single = (cracker: string) => ({ item: "firecrackers", kind: "throw_single", man: "Sal", cracker } as const);
const order = (uid: string) => ({ uid, kind: "firecrackers" } as const);
const hz = config.clock.tickHz;

const pair = () => {
  const e = createShopEngine();
  const w = emptyWorld(config, 1987);
  for (let i = 0; i < 2; ++i) {
    e.buyDirect("firecrackers");
    e.advanceTicks(10 * hz);
  }
  w.tick = e.tick;
  e.syncWorld(w);
  expect(w.shop.bought).toHaveLength(2);
  const strings = w.shop.bought.map(({ uid }, i) => makeThing(w.things, "firecrackers",
    [i ? .25 : -.25, .85, .15], { id: uid, owner: "You", where: "table", data: { bought: uid, on: "felt" } }));
  e.readWorld(w);
  return { w, e, a: strings[0]!, b: strings[1]! };
};

// Observe the pieces a replay would actually draw, not just the count recorded in the shop.
const lights = (w: World, now: number) => {
  const drawn: { name: string; x: number }[] = [];
  usePieces(w, now, (name, x) => {
    if (name.startsWith("shop.firecrackers.pop.") && name.endsWith(".light")) drawn.push({ name, x });
  });
  return drawn;
};

describe("a fuse spends just the remaining string", () => {
  it.each(["hand", "table"] as const)("a spent string in the %s has no effects, even with a spare", where => {
    const { e, w, a, b } = pair();
    a.where = where;
    a.heldBy = where === "hand" ? "right" : null;
    for (let i = 0; i < CRACKERS_ON_A_STRING; i++) e.useItem(pull, order(a.id));
    const sounds = e.sounds.length;
    const before = e.recovery.room.startledAtTick;
    for (const act of [pull, light]) {
      const r = e.useItem(act, order(a.id));
      expect(r.effect).toMatchObject({ blocked: true, events: [], sounds: [] });
      expect(r.resolutions).toEqual([]);
    }
    e.syncWorld(w, sounds);
    expect(w.shop.made).toHaveLength(14);
    expect(w.shop.gone).toEqual([a.id]);
    expect(w.shop.jolt ?? []).toEqual([]);
    expect(w.shop.burningStrings ?? []).toEqual([]);
    expect(e.recovery.room.startledAtTick).toBe(before);
    expect(e.sounds).toHaveLength(sounds);
    expect(e.buying.looseItems.map(s => s.uid)).toEqual([b.id]);
    expect(e.crackerWentOff("made.1", "made.2")).toBe(false);
    expect(e.crackerWentOff("made.1", "made.1")).toBe(true);
    expect(e.crackerWentOff("made.1", "made.1")).toBe(false);
    expect(e.useItem(single("made.1")).effect.blocked).toBe(true);
    expect(e.useItem(single("made.14")).effect.events).toHaveLength(1);
    expect(e.crackerWentOff("made.14", "made.14")).toBe(false);
  });

  it("plays eleven and fourteen on the original schedule, once, where each one caught", () => {
    const { e, w, a, b } = pair();
    const n = e.sounds.length;
    for (let i = 0; i < 3; i++) e.useItem(pull, order(a.id));
    for (const t of [a, b]) {
      expect(e.useItem(light, order(t.id)).effect.events).toHaveLength(1);
      expect(e.useItem(light, order(t.id)).effect.blocked).toBe(true);
    }
    e.syncWorld(w, n);
    const since = w.tick;
    expect(w.shop.jolt?.map(j => j.p)).toEqual([a.p, b.p]);
    expect(w.sound.events.filter(r => r.id === "crackers.string").map(r => r.at)).toEqual([a.p, b.p]);
    expect(w.shop.burningStrings?.map(s => [s.thing, s.count])).toEqual([[a.id, 11], [b.id, 14]]);
    a.p[0] = .5;
    b.p[0] = -.5;
    const seen = new Map<string, number>();
    for (let t = since; t <= since + 4 * hz; t++) {
      const tick = new Set<string>();
      for (const p of lights(w, t)) {
        expect(Math.abs(Math.abs(p.x) - .25)).toBeLessThan(.02);
        const key = (p.x < 0 ? "a" : "b") + p.name;
        expect(tick.has(key)).toBe(false);
        tick.add(key);
        if (!seen.has(key)) seen.set(key, t);
      }
    }
    expect(seen.size).toBe(25);
    for (const [side, count] of [["a", 11], ["b", 14]] as const)
      for (let i = 0; i < count; i++)
        expect(seen.get(side + "shop.firecrackers.pop." + i + ".light")).toBe(stringPopTick(since, i, hz));
    b.heldBy = "left";
    w.tick += 4 * hz;
    e.syncWorld(w, e.sounds.length);
    expect(w.shop.usedUp).toEqual([a.id]);
    a.where = "away";
    b.heldBy = null;
    ++w.tick;
    e.syncWorld(w, e.sounds.length);
    expect(w.shop.usedUp).toEqual([b.id]);
    b.where = "away";
    ++w.tick;
    e.syncWorld(w, e.sounds.length);
    expect(w.shop.burningStrings).toEqual([]);
  });

  it.each(["restore", "new night"])("forgets detached singles and lit fuses on %s", reset => {
    const { e, w, a, b } = pair();
    a.where = "away";
    expect(e.useItem(light, order(a.id)).effect.blocked).toBe(true);
    e.useItem(pull, order(b.id));
    e.useItem(light, order(b.id));
    e.syncWorld(w);
    const first = stringPopTick(w.tick, 0, hz);
    expect(lights(w, first)).toHaveLength(1);
    expect(e.hasLooseCracker("made.1")).toBe(true);
    if (reset === "restore") e.restoreMemory(e.exportMemory());
    else e.onNewNight();
    e.syncWorld(w, e.sounds.length);
    expect(e.hasLooseCracker("made.1")).toBe(false);
    expect(lights(w, first)).toEqual([]);
  });

  it("the table makes the last single before removing the parent and accepts its throw only once", () => {
    const script = [
      { tick: 30, presses: ["shop.buy:firecrackers"] },
      ...Array.from({ length: 14 }, (_, i) => ({ tick: 900 + i * 4, presses: [usePress(pull)] })),
      { tick: 1000, presses: [usePress(light)] },
      { tick: 1060, presses: [usePress(single("made.14"))] },
      { tick: 1120, presses: [usePress(single("made.14"))] },
    ];
    const night = startNight({ preset: "night.later", script });
    const w = night.engine.world;
    const stepTo = (t: number) => { while (w.tick < t) night.engine.step(1); };
    stepTo(1040);
    const parent = w.things.list.find(t => t.kind === "firecrackers")!;
    const last = w.things.list.find(t => t.id === "made.14")!;
    expect(parent.where).toBe("away");
    expect(last.where).not.toBe("away");
    expect(last.data.from).toBe(parent.id);
    stepTo(1200);
    expect(last.where).toBe("away");
    expect(w.sound.events.filter(s => s.id.startsWith("crackers.")).map(s => s.id)).toEqual(["crackers.single"]);
    expect(night.set.shop.dispatchedEvents().map(r => typeof r === "string" ? r : r.event)
      .filter(s => s === "use.firecrackers.single.sal")).toHaveLength(1);
  });
});
