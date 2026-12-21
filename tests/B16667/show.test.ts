import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { emptyWorld, stillInputs, type Thing, type Vec3 } from "../../src/core/world";
import { handOf, rowCardPose, showTurnOf } from "../../src/scenes/table/cards";
import { placeOf } from "../../src/sound/places";
import { createSoundSystem } from "../../src/sound/system";
import { ctxOf } from "../../src/sound/testing/night";
import { readTheList } from "../../src/sound/testing/listread";

// Stock table.fansteps' seed for a man who turns the cards where they lie.
it("an opponent turning a resting row sounds at the live middle card, not the stand-in seat", async () => {
  console.log((await readTheList()).said);
  const { engine } = startNight({ preset: "night.first", seed: 5, mode: "capture", autoplay: true });
  const w = engine.world;
  let found = false, earlier = 0;
  while (!w.game.over && w.tick < 110000 && !found) {
    const tick = w.tick, first = w.sound.events.length;
    engine.step(1);
    for (const h of w.game.happenings) {
      if (h.kind !== "hand_shown") continue;
      const source = "seat:" + h.seat;
      const plays = w.sound.events.slice(first).filter(r => r.id === "cards.flip" && r.source === source);
      const cards = handOf(w.things, h.seat);
      const down = cards.length === 5 && cards.every(t => t.where === "table" && t.data.spot === "row" &&
        !t.data.faceUp && !t.data.path && t.heldBy === null && typeof t.data.fanUp !== "number");
      console.log("show", tick, h.seat, down, plays.length, cards.map(t => t.data.spot));
      if (!down || h.seat === "You" || h.seat === "Sal") {
        expect.soft(plays).toMatchObject([{ tick, at: placeOf(source, w, config) }]);
        earlier++;
        continue;
      }
      const at: Vec3 = [...cards[2]!.p];
      console.log(JSON.stringify({ tick, h, stage: w.game.view?.stage, cards, at, plays, earlier }));
      expect(cards.map(t => t.data.slot)).toEqual([0, 1, 2, 3, 4]);
      for (const [i,t] of cards.entries()) {
        expect(t.owner).toBe(h.seat);
        const p = rowCardPose(h.seat, i).p;
        expect(Math.hypot(...p.map((x,k) => x - t.p[k]!))).toBeLessThan(.001);
      }
      // One change at a time to a detached copy of the real row. No changes to the night.
      const guards: Record<string, (t: Thing) => void> = {
        held: t => { t.heldBy = "left"; }, path: t => { t.data.path = true; },
        fan: t => { t.data.fanUp = 1; }, face: t => { t.data.faceUp = true; },
        owner: t => { t.owner = "You"; }, duplicate: t => { t.data.slot = 1; },
        off: t => { t.p[0] += .02; }, moving: t => { t.v[0] = .1; },
        missing: t => { t.data.spot = "deck"; }, invalid: t => { t.p[1] = NaN; },
      };
      for (const [name, change] of Object.entries(guards)) {
        const copy = emptyWorld(config, 5, "capture"), ctx = ctxOf(5);
        const system = createSoundSystem({});
        system.init(copy, ctx);
        copy.tick = tick;
        copy.game.view = w.game.view;
        copy.game.happenings = [h];
        copy.things.list = structuredClone(cards);
        change(copy.things.list[0]!);
        system.step(copy, stillInputs(tick, config), tick, ctx);
        expect.soft(copy.sound.events.filter(r => r.id === "cards.flip"), name)
          .toMatchObject([{ source, tick, at: placeOf(source, copy, config) }]);
      }
      engine.step(1);
      const turned = handOf(w.things, h.seat);
      console.log("next", w.tick, turned.map(t => [t.id, t.data.showUp, showTurnOf(t)?.p]));
      expect(turned.map(t => t.id)).toEqual(cards.map(t => t.id));
      for (const t of turned) {
        const p = showTurnOf(t)!.p;
        expect(p[0]).toBe(at[0]);
        expect(Math.abs(p[2] - at[2])).toBeLessThan(.045);
      }
      expect(w.sound.events.slice(first).filter(r => r.id === "cards.flip" && r.source === source)).toEqual(plays);
      expect(plays).toMatchObject([{ tick, action: "play", loop: false, at }]);
      found = true;
      break;
    }
  }
  expect(found).toBe(true);
}, 340000);
