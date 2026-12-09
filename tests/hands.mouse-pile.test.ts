// A MOUSE PRESS ON A STACK THAT LIES UNDER ANOTHER TAKES THE TOP STACK OF THAT PILE (the lead's B4120 and
// B4132, Dec 8, 2026: "a press on a lower stack of a pile moves another thing up to 113.6 mm before the hand
// holds ... Both mends the table's builder sees lie in your file src/hands/sources/mouse.ts").
//
// The table's row of the same fault is tests/table.mousepress.test.ts (night.later, seed 1987, every thing read
// against the night with no press). This is the hands' own row of it, on the real engine and the real table as
// tests/hands.mouse-press.test.ts sets them up (seed 2, the first ante asked of the player):
//   for each of the player's stacks that has another of his stacks over it, the pointer is put on its middle and
//   the button is pressed and kept down:
//   1. a hand comes to hold a stack within 300 ticks, and the stack it holds is the top one of that pile;
//   2. from the button to the hold, no other stack of the player's lies more than 1 mm from where it lay when
//      the button went down (the stack the hand takes is left out, as in the table's row).
// And a press on a pile's top stack takes that stack, as it did.
// RED when written, before the mend: the hand takes the stack the pointer is on, a lower one too, and comes in
// level, so it goes through the stacks over it.
// MEASURED in Node; Headset: UNKNOWN (this is the mouse's hand; a tracked hand is not read here).
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Vec3 } from "../src/core/world";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";

const hz = config.clock.tickHz;
const BAR_M = 0.001;
const DOWN = 300;
const flat = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[2]! - b[2]!);
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

const bench = () => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 2, systems });
  const world = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  for (let i = 0; i < hz * 120 && !(world.game.pending?.actor === "You"); i++) engine.step(1);
  expect(world.game.pending).toEqual({ actor: "You", what: "ante" });
  let x = 0;
  let y = -0.2;
  /** The pointer to the thing's middle over `seconds`, then 12 ticks still; three times, as the press's row does. */
  const aim = (id: string) => {
    for (const seconds of [0.3, 0.15, 0.1]) {
      const s = mouse.screenOf(tablePort.shape(world, id)!.p);
      expect(s && Math.abs(s[0]) <= 1 && Math.abs(s[1]) <= 1, `${id} is in the picture`).toBe(true);
      const steps = Math.max(1, Math.round(seconds * hz));
      const x0 = x;
      const y0 = y;
      for (let i = 1; i <= steps; i++) {
        x = x0 + (s![0] - x0) * (i / steps);
        y = y0 + (s![1] - y0) * (i / steps);
        mouse.push(world.tick, { type: "move", x, y });
        engine.step(1);
      }
      engine.step(12);
    }
  };
  const money = () => tablePort.playerMoney(world).map((m) => ({ id: m.id, p: [m.p[0], m.p[1], m.p[2]] as Vec3 }));
  return { engine, world, mouse, aim, money };
};

describe("a mouse press on a stack that lies under another takes the top stack of that pile (B4120, B4132)", () => {
  it("each of the player's stacks pressed in turn, the button kept down: the hand comes to hold the top stack of the pressed pile within 300 ticks, and until it holds no other stack of his lies more than 1 mm from where it lay", () => {
    const laid = bench().money();
    const pileOf = (id: string) => {
      const at = laid.find((m) => m.id === id)!.p;
      return laid.filter((m) => flat(m.p, at) < 0.03).sort((a, b) => b.p[1] - a.p[1]);
    };
    const lower = laid.filter((m) => pileOf(m.id)[0]!.id !== m.id);
    expect(laid.length, "the player's stacks as the table lays them").toBeGreaterThan(1);
    expect(lower.length, "his stacks that have another of his over them").toBeGreaterThan(0);
    const lines: string[] = [];
    const read: { id: string; top: string; held: string | null; worstM: number; who: string }[] = [];
    for (const m of laid) {
      const b = bench();
      const pile = pileOf(m.id);
      const top = pile[0]!.id;
      b.aim(m.id);
      const lay = new Map(b.world.things.list.filter((t) => laid.some((s) => s.id === t.id)).map((t) => [t.id, [t.p[0], t.p[1], t.p[2]] as Vec3]));
      b.mouse.push(b.world.tick, { type: "down" });
      let held: string | null = null;
      let heldAt = -1;
      const most = new Map<string, number>();
      for (let k = 1; k <= DOWN && held === null; k++) {
        b.engine.step(1);
        held = b.world.hands.left.holds ?? b.world.hands.right.holds;
        if (held !== null) heldAt = k;
        for (const t of b.world.things.list) {
          const was = lay.get(t.id);
          if (was) most.set(t.id, Math.max(most.get(t.id) ?? 0, far(t.p, was)));
        }
      }
      let worstM = 0;
      let who = "";
      for (const [id, d] of most) if (id !== held && d > worstM) { worstM = d; who = id; }
      lines.push(`${m.id} (${pile.findIndex((s) => s.id === m.id)} over it, the pile's top ${top}): ${held === null ? "NO HAND HOLDS A STACK" : `${held} held ${heldAt} ticks after the button`}; before that another stack of his lay ${(worstM * 1000).toFixed(1)} mm at most from where it lay${worstM > 0 ? ` (${who})` : ""}; the held stack itself ${(((held && most.get(held)) || 0) * 1000).toFixed(1)} mm`);
      read.push({ id: m.id, top, held, worstM, who });
    }
    console.log(`MEASURED a mouse press on each of the player's stacks (seed 2, the first ante asked, ${laid.length} stacks, ${lower.length} with another over them):\n  ${lines.join("\n  ")}`);
    for (const r of read) expect(r.held, `${r.id}: the stack a hand holds within ${DOWN} ticks of the button (the top of its pile is ${r.top})`).toBe(r.top);
    for (const r of read) expect(r.worstM, `${r.id}: before the hold, the farthest another stack of his (${r.who}) lay from where it lay at the button, metres`).toBeLessThanOrEqual(BAR_M);
  }, 120_000);
});
