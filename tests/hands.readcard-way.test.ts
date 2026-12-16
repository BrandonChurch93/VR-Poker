// A CARD THAT IS READ COMES INTO ITS HOLD CLEAR OF THE FINGERS (the lead's B8425: the grip list against the kit).
// The house card and the ranking card are held by their near edge, the thumb under it and the four fingers along
// its back (src/hands/grips.ts, READ_CARD_HOLDS). MEASURED before the mend (src/hands/system.ts, READ_CARD_IN), the
// card's own plate at its own turn, on the 4 ticks between the take and the hold: 4.1 to 11.8 mm of a finger in it.
// Case 1: the hands' bench, each hand, each card, the made-up player's take. Case 2: the whole table, seed 1987,
// the mouse's own events and nothing else (B8047). Every tick the card is in a hand is read.
// By ticks, never by seconds. A headset is UNKNOWN.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { createRandom } from "../src/core/random";
import { makeSystems } from "../src/core/systems";
import type { HandSide, Vec3, World } from "../src/core/world";
import { handsBench, skinDepth } from "../src/hands/bench";
import { depthInHeld } from "../src/hands/grips";
import { shownCurls } from "../src/hands/skeleton";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";

const BAR_MM = config.hands.checks.skinDeepMm;
const KINDS = ["house_card", "ranking_card"] as const;
const SIDES = ["right", "left"] as const;

describe("a card that is read comes into its hold clear of the fingers", () => {
  for (const kind of KINDS) {
    for (const side of SIDES) {
      it(`the bench: the ${side} hand takes the ${kind}: no finger over ${BAR_MM} mm in it on any tick`, () => {
        const bench = handsBench({ seed: 11 });
        const thing = bench.table.put(bench.world, kind, 0.2, 0.3);
        const script: ScriptStep[] = [{ do: "take", hand: side, thing: thing.id }, { do: "look", hand: side }, { do: "wait", seconds: 1 }];
        const source = scriptedHands(config, bench.table.port, createRandom(11), script);
        bench.engine.setSource(source);
        let held = 0, whole = 0, deepest = -Infinity, way = -Infinity, thumbBack = 0, thumbWas = 0;
        for (let i = 0; i < 3000 && !source.idle(); i++) {
          const world = bench.tick();
          const h = world.hands[side];
          if (h.holds !== thing.id) continue;
          held++;
          const mm = skinDepth(world, side, bench.table) * 1000;
          deepest = Math.max(deepest, mm);
          if (h.gripBlend < 1) {
            way = Math.max(way, mm);
            thumbBack = Math.max(thumbBack, thumbWas - h.curl[0]);
          } else whole++;
          thumbWas = h.curl[0];
        }
        console.log(`MEASURED bench ${side} ${kind}: ${held} ticks held, ${whole} whole; deepest on the way ${way.toFixed(2)} mm, at all ${deepest.toFixed(2)} mm; the thumb opened again by ${thumbBack.toFixed(3)} at the most`);
        expect(whole).toBeGreaterThan(30);
        expect(deepest).toBeLessThanOrEqual(BAR_MM);
        // (the thumb closes under the card and stays: it does not open again on the way)
        expect(thumbBack).toBeLessThan(0.05);
      });
    }
  }
  for (const kind of KINDS) {
    it(`the whole table by the mouse: the button down on the ${kind}, F, a carry, the button up: no finger over ${BAR_MM} mm in it on any tick`, () => {
      const { systems } = makeSystems({ playerByHands: true });
      const engine = createEngine({ seed: 1987, systems });
      const world: World = engine.world;
      const mouse = mouseHands(config, tablePort);
      engine.setSource(mouse);
      for (let i = 0; i < 60 * 120 && world.game.pending?.actor !== "You"; i++) engine.step(1);
      const card = world.things.list.find((t) => t.kind === kind)!;
      expect(card, kind).toBeDefined();
      let x = 0, y = -0.2, held = 0, deepest = -Infinity, way = -Infinity;
      let by: HandSide | null = null;
      const read = () => {
        for (const s of SIDES) {
          const h = world.hands[s];
          const m = moreOf(world)[s];
          if (h.holds !== card.id || !m.thingInHand) continue;
          by = s;
          held++;
          const mm = depthInHeld(s, shownCurls(h.pinch, h.curl), m.thingInHand, tablePort.shape(world, card.id)!, m.wrapped === true, m.around ?? 0) * 1000;
          deepest = Math.max(deepest, mm);
          if (h.gripBlend < 1) way = Math.max(way, mm);
        }
      };
      const step = (n: number) => {
        for (let i = 0; i < n; i++) {
          engine.step(1);
          read();
        }
      };
      const push = (e: MouseEvent) => mouse.push(world.tick, e);
      const move = (to: Vec3, n = 20) => {
        const s = mouse.screenOf(to)!;
        const x0 = x, y0 = y;
        for (let i = 1; i <= n; i++) {
          x = x0 + ((s[0] - x0) * i) / n;
          y = y0 + ((s[1] - y0) * i) / n;
          push({ type: "move", x, y });
          step(1);
        }
      };
      const lay: Vec3 = [card.p[0], card.p[1], card.p[2]];
      move(card.p);
      step(20);
      // (the button is held: the hand takes the card and carries it; let go, it is laid)
      push({ type: "down" });
      step(60);
      expect(by, "a hand took it").not.toBeNull();
      push({ type: "key", code: "KeyF", down: true });
      step(1);
      push({ type: "key", code: "KeyF", down: false });
      step(90);
      push({ type: "key", code: "KeyF", down: true });
      step(1);
      push({ type: "key", code: "KeyF", down: false });
      step(60);
      move([lay[0] + 0.08, lay[1], lay[2] + 0.05], 40);
      step(20);
      push({ type: "up" });
      step(90);
      const lies = SIDES.every((s) => world.hands[s].holds !== card.id);
      console.log(`MEASURED mouse ${kind}: the ${by} hand, ${held} ticks held; deepest on the way ${way.toFixed(2)} mm, at all ${deepest.toFixed(2)} mm`);
      expect(held).toBeGreaterThan(120);
      expect(lies, "the button let go: the card is out of the hand").toBe(true);
      expect(deepest).toBeLessThanOrEqual(BAR_MM);
    });
  }
});
