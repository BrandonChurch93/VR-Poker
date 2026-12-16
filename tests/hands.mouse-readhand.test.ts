// WHICH HAND TAKES A CARD HE READS, BY THE MOUSE (the capture's finding, Dec 16, 2026, 3:29 AM MT: by the real
// pointer and keys, Tab and then a press on the house card, and the right hand took it again; the worn ranking card
// went to the left). The whole table, seed 1987, the mouse's own events and nothing else (B8047).
// MEASURED cause, and it is the standing rule, not the reach: one of his own things goes to the hand nearer it when
// that hand is free (rulings B1275, 5 and B1286, 1; tests/hands.mouse-reach.test.ts holds every one of his own
// things to it). The house card lies at x 0.005: its take is 0.5884 m from the right shoulder and 0.5911 m from the
// left, so the right is nearer by 2.7 mm and is lent the mouse. The ranking card lies at x 0.000 (0.6872 m both):
// no hand is nearer, and the hand he chose with Tab takes it.
// So: the ranking card is held by the chosen hand; the house card by the nearer one, and the mouse goes with it.
// Changing that for the house card is a ruling (it undoes a row of hands.mouse-reach); none is taken here.
// By ticks, never by seconds. A headset is UNKNOWN.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { HandSide, Vec3 } from "../src/core/world";
import { dist } from "../src/hands/math";
import { graspPose } from "../src/hands/poses";
import { shoulderOf } from "../src/hands/sleeve";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";

/**
 * Ticks between Tab let go and the button down. 0: the button goes down 2 ticks after Tab went down. MEASURED before
 * the mend of the way in (src/hands/sources/mouse.ts, READ_ACROSS_M): at 0 the left hand, sent while the right was
 * still over the card, came in level, the table's push moved the ranking card 163 mm and nothing was taken; at 2
 * to 30 it was moved 15.9 to 26.6 mm and taken; with no Tab 12.3 mm. Now the hand comes over the card and down.
 */
const AFTER_TAB = [0, 6] as const;
/** My own bar: how far the card he presses on may be moved along the felt before the hand has it, mm (MEASURED 0.0). */
const PUSHED_MM = 1;

const start = (kind: "house_card" | "ranking_card") => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 1987, systems });
  const world = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  for (let i = 0; i < 60 * 120 && world.game.pending?.actor !== "You"; i++) engine.step(1);
  let x = 0, y = -0.2;
  const push = (e: MouseEvent) => mouse.push(world.tick, e);
  const move = (to: Vec3, n = 20) => {
    const s = mouse.screenOf(to)!;
    const x0 = x, y0 = y;
    for (let i = 1; i <= n; i++) {
      x = x0 + ((s[0] - x0) * i) / n;
      y = y0 + ((s[1] - y0) * i) / n;
      push({ type: "move", x, y });
      engine.step(1);
    }
  };
  const key = (code: string) => {
    push({ type: "key", code, down: true });
    engine.step(1);
    push({ type: "key", code, down: false });
    engine.step(1);
  };
  const card = world.things.list.find((t) => t.kind === kind)!;
  return { engine, world, mouse, card, move, push, key };
};

describe("which hand takes a card he reads, by the mouse", () => {
  for (const kind of ["house_card", "ranking_card"] as const) {
    for (const chosen of ["right", "left"] as const) for (const after of chosen === "left" ? AFTER_TAB : ([6] as const)) {
      it(`${chosen === "left" ? `${after} ticks after Tab: ` : ""}the ${kind === "house_card" ? "house card" : "ranking card"}: ${chosen === "left" ? "Tab, a press on it, F" : "a press on it, F"}: ${kind === "house_card" ? "the nearer hand holds it and has the mouse" : `the ${chosen} hand holds it`}, the other holds nothing`, () => {
        const t = start(kind);
        const { world, card } = t;
        expect(card, kind).toBeDefined();
        const shape = tablePort.shape(world, card.id)!;
        const takes = (["left", "right"] as const).map((s) => dist(graspPose(s, config, shape).p, shoulderOf(s, config)));
        const lay = card.p[0];
        t.move(card.p);
        t.engine.step(20);
        expect(t.mouse.active()).toBe("right");
        if (chosen === "left") t.key("Tab");
        // (the button goes down AFTER_TAB ticks after the key came up, as a hand goes from the key to the button)
        t.engine.step(after);
        expect(t.mouse.active()).toBe(chosen);
        t.push({ type: "down" });
        let took = -1;
        let pushed = 0;
        const lain = [card.p[0], card.p[2]];
        for (let i = 0; i < 60; i++) {
          t.engine.step(1);
          if (took < 0 && (world.hands.left.holds === card.id || world.hands.right.holds === card.id)) took = i + 1;
          if (took < 0) pushed = Math.max(pushed, Math.hypot(card.p[0] - lain[0]!, card.p[2] - lain[1]!) * 1000);
        }
        t.key("KeyF");
        t.engine.step(60);
        const other: HandSide = chosen === "left" ? "right" : "left";
        console.log(
          `${kind}, ${chosen} chosen: lay at x ${lay.toFixed(3)}; its take ${takes[0]!.toFixed(4)} m from the left shoulder, ${takes[1]!.toFixed(4)} m from the right; ` +
            `held by the ${world.hands.left.holds === card.id ? "left" : world.hands.right.holds === card.id ? "right" : "no"} hand, ${took} ticks after the button went down; the mouse on the ${t.mouse.active()}`,
        );
        // his own thing goes to the nearer hand when one is nearer (B1275, 5); else to the hand he chose
        const want: HandSide = takes[other === "left" ? 0 : 1]! < takes[chosen === "left" ? 0 : 1]! - 1e-9 ? other : chosen;
        if (kind === "ranking_card") expect(want).toBe(chosen);
        const rest: HandSide = want === "left" ? "right" : "left";
        expect(world.hands[want].holds).toBe(card.id);
        expect(world.hands[rest].holds).toBeNull();
        expect(took).toBeGreaterThan(0);
        // (the hand that comes for it moves it nowhere before it has it)
        console.log(`  moved ${pushed.toFixed(2)} mm along the felt before the hold`);
        expect(pushed).toBeLessThanOrEqual(PUSHED_MM);
        expect(t.mouse.active()).toBe(want);
      });
    }
  }
});
