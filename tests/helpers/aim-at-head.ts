import type { Vec3, World } from "../../src/core/world";
import { add, rot } from "../../src/hands/math";
import type { MouseHands } from "../../src/hands/sources/mouse";
import { expect } from "vitest";

// Aim at hair on the near side of Vince's part, not at the far side of the
// crown. From the seat the line to the very top crosses his bare temple.
// These are points to look at, never inputs to the contact or grip systems.
export const HAIR_AIM: Record<"Vince" | "Donnie", Vec3> = {
  Vince: [-0.8, Math.sqrt(0.32), -0.2],
  Donnie: [0, 1, 0],
};

/** A mouse target, not a wrist pose. Re-project this point on the moving head
 * through the ordinary seat camera. Components are fractions of its half sizes. */
export const aimAtHead = (world: World, man: "Sal" | "Vince" | "Donnie", fraction: Readonly<Vec3>): Vec3 => {
  const { p, q, halfM } = world.men[man].headDrawn!;
  return add(p, rot(q, [fraction[0] * halfM[0], fraction[1] * halfM[1], fraction[2] * halfM[2]]));
};

/** Looking at the felt leaves the crown above the picture once the player leans.
 * Look toward the man as well: his near temple can cross the edge of the
 * picture as the eyes come forward. Pan across without tilting up a second time.
 * Keep the tool in its hand with Tab, drag on empty space with the other hand,
 * then Tab back and press to carry it again. No camera or world edits. */
export const lookUpHolding = (n: {
  world: World;
  mouse: MouseHands;
  step(ticks: number): void;
  key(what: "switch", down: boolean): void;
  go(x: number, y: number, ticks: number): void;
  down(): void;
  up(): void;
}, man: "Sal" | "Vince" | "Donnie", from?: "Vince" | "Donnie") => {
  const side = n.mouse.active();
  const held = n.world.hands[side].holds;
  expect(held).not.toBeNull();
  const tab = () => {
    n.key("switch", true);
    n.step(2);
    n.key("switch", false);
    n.step(4);
  };
  tab();
  n.up();
  n.step(5);
  const turn = { Vince: -0.24, Sal: 0, Donnie: 0.24 };
  const dx = turn[man] - (from ? turn[from] : 0);
  const start = dx > 0 ? -0.96 : 0.96;
  n.go(start, from ? 0.95 : 0.45, 20);
  n.down();
  n.step(2);
  expect((n.mouse.save() as { s: { looking: boolean } }).s.looking).toBe(true);
  n.go(start + dx, 0.95, 20);
  n.up();
  n.step(5);
  tab();
  n.down();
  n.step(2);
  expect(n.mouse.active()).toBe(side);
  expect(n.world.hands[side].holds).toBe(held);
};
