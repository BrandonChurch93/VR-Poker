import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { dist } from "../../src/hands/math";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { dartsHeldOf, stuckDartsOf, type DartHeld } from "../../src/shop/stuck";
import { placeOf } from "../../src/sound/places";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

for (const man of ["Vince", "Sal"] as const) {
  it(`${man} catches a purchased dart once at the held dart, not the seat`, () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const { engine } = night;
    const w = engine.world;
    const hands = scriptedHands(config, tablePort, engine.ctx.random);
    let n = 0;
    night.setSource({
      ...hands,
      at(tick, world) {
        const input = hands.at(tick, world);
        if (n++ === 30) input.presses.push("shop.buy:darts");
        return input;
      },
    });
    const original = new Set(w.things.list.map(t => t.id));
    const served = () => w.things.list.find(t => t.kind === "dart" && !original.has(t.id) && t.asleep);
    for (let i = 0; i < 2400 && !served(); i++) engine.step(1);
    const id = served()!.id;
    engine.step(120);
    const eyes = tablePort.layout(w).menEyes[man];
    const start = w.sound.events.length;
    hands.add([
      { do: "take", hand: "left", thing: id },
      { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] },
      { do: "rest", hand: "left" },
    ]);
    const hits: number[] = [];
    const catches: DartHeld[] = [];
    for (let i = 0; i < 480; i++) {
      engine.step(1);
      const tick = w.tick - 1;
      for (const h of w.things.happened) if (h.what === "hit" && h.id === id && h.on === man) hits.push(tick);
      for (const d of dartsHeldOf(w)) if (d.id === id && d.man === man && d.since === tick) catches.push(d);
    }
    const sounds = w.sound.events.slice(start);
    const palms = sounds.filter(e => e.id === "catch.palm");
    const boards = sounds.filter(e => e.id === "darts.board");
    const seat = placeOf("seat:" + man, w, config)!;
    console.log(JSON.stringify({ man, id, hits, catches, seat, palms, boards }));
    expect(hits).toHaveLength(1);
    expect(catches).toHaveLength(1);
    const held = catches[0]!;
    expect(held.since).toBe(hits[0]! + 1);
    expect(dist(held.from, seat)).toBeGreaterThan(0.05);
    expect(sounds.filter(e => ["hit.body", "darts.bounce"].includes(e.id))).toEqual([]);
    const events = night.set.shop.dispatchedEvents();
    expect(events.filter(e => e.event === "use.darts.hit." + man.toLowerCase())).toHaveLength(1);
    expect(events.some(e => e.event === "use.darts.bull")).toBe(false);
    if (man === "Vince") {
      const landed = stuckDartsOf(w).find(d => d.id === id)!;
      expect(boards).toMatchObject([{ tick: landed.tick, at: landed.p, source: "dart" }]);
      expect(landed.tick).toBeGreaterThan(held.since);
    } else expect(boards).toEqual([]);
    expect(palms).toMatchObject([{ action: "play", tick: held.since, source: man, loop: false }]);
    expect(palms[0]!.at).toEqual(held.from);
    expect(palms[0]!.at).not.toBe(held.from);
  });
}
