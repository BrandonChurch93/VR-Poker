import { readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { addSound, emptyWorld, noTurn, type Vec3 } from "../../src/core/world";
import { hold, makeThing, release } from "../../src/scenes/table";
import { impactAt } from "../../src/shop/impact-at";
import { shopPlayback } from "../../src/sound/shop";

const id = "liquid.thrown";
const seed = 1987;

// As in B16173, send a real glass through table physics. No sound or shop
// action is injected, and the impact point comes from the table, not the hook.
function toss(n: ReturnType<typeof startNight>, man: "Sal" | "Donnie", fill: number) {
  const w = n.engine.world, eye = w.hands.head.p;
  const from: Vec3 = [eye[0] / 2, eye[1] - 0.2, eye[2] - 0.35];
  const to = w.men[man].headDrawn!.p, t = 0.35;
  const glass = makeThing(w.things, "glass", from, { owner: "You" });
  glass.data.fill = fill;
  expect(hold(w.things, glass.id, "right", { p: from, q: noTurn() })).toBe(true);
  release(w.things, glass.id, [(to[0]-from[0])/t, (to[1]-from[1])/t + 9.81*t/2, (to[2]-from[2])/t]);
  w.hands.more.right.lastHeld = glass.id;
  w.hands.more.right.letGoAt = w.tick;
  const since = w.sound.events.length, hooks = n.set.shop.engine().sounds;
  const first = hooks.length;
  const hits: { tick: number; at: Vec3 }[] = [], spills: number[] = [];
  for (let i = 0; i < 150; i++) {
    const tick = w.tick;
    n.engine.step(1);
    for (const h of w.things.happened) {
      if (h.id !== glass.id || h.on !== man) continue;
      if (h.what === "hit" && h.at) hits.push({ tick, at: [...h.at] });
      if (h.what === "spill") spills.push(tick);
    }
  }
  expect(hits.length).toBeGreaterThan(0);
  expect(spills).toEqual(fill ? [hits[0].tick] : []);
  const rows = w.sound.events.slice(since).filter(e => [id, "liquid.poured", "hit.body"].includes(e.id));
  expect(rows).toMatchObject([{ ...hits[0], id: fill ? id : "hit.body", source: man,
    gain: 1, key: null, loop: false, rate: 1, kind: "sound", action: "play" }]);
  const hook = hooks.slice(first).find(h => h.id === rows[0].id)!;
  expect(impactAt(hook)).toEqual(hits[0].at);
  return { row: rows[0], hook };
}

it("keeps dry impact and unplaced, scripted or controlled hooks out of wet selection", () => {
  const n = startNight({ preset: "night.later", seed });
  n.engine.step(300);
  toss(n, "Sal", 0);
  const choose = shopPlayback(n.engine.ctx);
  const base = { id, tick: 30, source: "Sal" };
  for (const fields of [{}, { source: undefined }, { id: "liquid.poured" }, { id: "peanut.land" },
    { action: "stop" }, { action: "set" }, { loop: true }, { key: "hold" }, { gain: 0 }, { take: 0 }] as const)
    expect(choose(n.engine.world, { ...base, ...fields })).toBeUndefined();
}, 60000);

it("plays both shipped takes across physical impacts without changing the level or advancing RNG", () => {
  const manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
  expect(manifest.items[id].pieces.map((p: { index: number; file: string }) => [p.index, p.file]))
    .toEqual([[0, "sfx/liquid.thrown.1"], [1, "sfx/liquid.thrown.2"]]);
  const runs = (["live", "capture"] as const).map(mode => {
    const n = startNight({ preset: "night.later", seed, mode });
    n.engine.step(300);
    const a = toss(n, "Sal", 0.5), b = toss(n, "Donnie", 0.5);
    const rows = [a.row, b.row];
    console.log(mode, JSON.stringify(rows));
    for (const name of ["sound.piece." + id, "sound.level." + id])
      expect(n.engine.ctx.random.stream(name).save()).toEqual(createRandom(seed).stream(name).save());
    return { rows, hook: a.hook, ctx: n.engine.ctx };
  });
  const [{ rows, hook, ctx }, replay] = runs;
  expect(replay.rows.map(e => e.take)).toEqual(rows.map(e => e.take));
  expect(rows.map(e => e.take).sort()).toEqual([0, 1]);
  const spy = vi.spyOn(ctx.random, "stream");
  const choose = shopPlayback(ctx), first = new Set<number>();
  for (let s = 1; s <= 32; s++) {
    const w = emptyWorld(config, s);
    const start = choose(w, hook)!;
    first.add(start.take);
    expect(start.gain).toBe(1);
    expect(choose(w, { ...hook })).toBeUndefined(); // identical press, no physical identity
    addSound(w, { id, ...start });
    addSound(w, { id: "glass.bounce" });
    addSound(w, { id, action: "set", take: 1 - start.take });
    w.sound.events = JSON.parse(JSON.stringify(w.sound.events));
    expect(choose(w, hook)).toEqual({ take: 1 - start.take, gain: 1 });
  }
  expect(first).toEqual(new Set([0, 1]));
  expect(spy).not.toHaveBeenCalled();
}, 60000);
