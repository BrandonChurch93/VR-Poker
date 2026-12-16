// THE USES OF A HELD THING BY THE UNASSISTED MOUSE (kit/03-METHOD.md, hands: "glass to mouth", "bottle pours"; the
// lead's B8047: "actual unassisted mouse ... can do the same gags, not just scripted actions"; B8051: "how to tilt a
// bottle, bring to mouth"). Only pointer moves, the button and the keys of src/hands/mouse-keys.json are given; the
// table's own rules do the rest (src/scenes/table/glass.ts: what a glass leans past, it loses, and says "spill").
// By ticks, never by seconds.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Vec3 } from "../src/core/world";
import { dist, rot } from "../src/hands/math";
import { USE, mouthOf } from "../src/hands/poses";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { PEANUT, mouthOf as tableMouthOf } from "../src/scenes/table/peanut";

const hz = config.clock.tickHz;
const codeOf = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const tiltDeg = (q: readonly number[]) => (Math.acos(Math.max(-1, Math.min(1, rot(q as [number, number, number, number], [0, 1, 0])[1]))) * 180) / Math.PI;

describe("the uses of a held thing by the mouse", () => {
  it("his glass: taken by a press, turned to him it is at his mouth, the tip key tips it and its drink runs out there, the key let go it stands upright, and it is put back on the felt", () => {
    const { systems } = makeSystems({ playerByHands: true });
    const engine = createEngine({ seed: 2, systems });
    const world = engine.world;
    const mouse = mouseHands(config, tablePort);
    engine.setSource(mouse);
    for (let i = 0; i < hz * 120 && !(world.game.pending?.actor === "You"); i++) engine.step(1);
    expect(world.game.pending?.actor).toBe("You");
    // the hands' mouth is the table's mouth
    expect(USE.underEyesM).toBe(PEANUT.mouthUnderEyesM);
    expect(dist(mouthOf(world.hands.head), tableMouthOf(world))).toBeLessThan(1e-9);

    const id = "glass.You";
    const glass = () => world.things.list.find((t) => t.id === id)!;
    const fill0 = Number(glass().data.fill);
    expect(fill0).toBeGreaterThan(0);
    const spills: { tick: number; at: Vec3; fromMouth: number }[] = [];
    const run = (n: number) => {
      for (let i = 0; i < n; i++) {
        engine.step(1);
        for (const e of world.things.happened) if (e.what === "spill" && e.id === id) spills.push({ tick: world.tick, at: e.at as Vec3, fromMouth: dist(e.at as Vec3, mouthOf(world.hands.head)) });
      }
    };
    let x = 0, y = -0.2;
    const to = (point: Vec3, ticks: number) => {
      const s = mouse.screenOf(point)!;
      const x0 = x, y0 = y;
      for (let i = 1; i <= ticks; i++) {
        x = x0 + ((s[0] - x0) * i) / ticks;
        y = y0 + ((s[1] - y0) * i) / ticks;
        mouse.push(world.tick, { type: "move", x, y });
        run(1);
      }
    };
    const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: codeOf(what), down });
    const tap = (what: MouseDo) => {
      key(what, true);
      run(2);
      key(what, false);
    };

    for (const ticks of [18, 9, 6]) {
      to(tablePort.shape(world, id)!.p, ticks);
      run(12);
    }
    mouse.push(world.tick, { type: "down" });
    for (let i = 0; i < 300 && world.hands.right.holds !== id && world.hands.left.holds !== id; i++) run(1);
    const side = world.hands.right.holds === id ? "right" : "left";
    expect(world.hands[side].holds).toBe(id);
    run(40);
    expect(spills).toEqual([]);

    // turned to him: at his mouth, upright, nothing lost
    tap("turn");
    run(90);
    const atMouth = dist(glass().p, mouthOf(world.hands.head));
    expect(atMouth).toBeLessThanOrEqual(PEANUT.mouthM);
    expect(tiltDeg(glass().q)).toBeLessThan(2);
    expect(Number(glass().data.fill)).toBe(fill0);

    // the tip key held: it tips, and what it leans past runs out at his mouth, tick by tick
    key("tip", true);
    let most = 0;
    for (let i = 0; i < 2 * hz; i++) {
      run(1);
      most = Math.max(most, tiltDeg(glass().q));
    }
    expect(world.hands[side].holds).toBe(id);
    expect(most).toBeGreaterThan(90);
    expect(Number(glass().data.fill)).toBeLessThan(0.05);
    expect(spills.length).toBeGreaterThan(5);
    const farthest = Math.max(...spills.map((s) => s.fromMouth));
    expect(farthest).toBeLessThanOrEqual(0.15);
    // (one row a tick while it runs: no tick's row twice)
    expect(new Set(spills.map((s) => s.tick)).size).toBe(spills.length);

    // the key let go: upright again, still in the hand
    key("tip", false);
    run(2 * hz);
    expect(tiltDeg(glass().q)).toBeLessThan(2);
    expect(world.hands[side].holds).toBe(id);

    // turned back down and let go: it stands on the felt
    tap("turn");
    tap("turn");
    tap("turn");
    run(hz);
    mouse.push(world.tick, { type: "up" });
    run(2 * hz);
    expect(world.hands[side].holds).toBeNull();
    expect(glass().where).toBe("table");
    expect(tiltDeg(glass().q)).toBeLessThan(2);
    console.log(`his glass by the unassisted mouse, MEASURED (seed 2, the ${side} hand): at his mouth ${(atMouth * 1000).toFixed(1)} mm from it (the table eats a peanut within ${PEANUT.mouthM * 1000}); tipped ${most.toFixed(1)} degrees at the most; fill ${fill0} to ${Number(glass().data.fill).toFixed(3)}; ${spills.length} rows of spill over ticks ${spills[0]!.tick} to ${spills.at(-1)!.tick}, the farthest ${(farthest * 1000).toFixed(1)} mm from his mouth`);
  }, 120_000);
});
