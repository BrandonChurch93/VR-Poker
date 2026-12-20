// Adversarial unit checks on copies, never on the controller replay itself.
import { expect } from "vitest";
import { config } from "../../src/core/config";
import { stillInputs, type World, type Thing } from "../../src/core/world";
import { createNight } from "../../src/game/night";
import { add, qAxis, scale } from "../../src/hands/math";
import { applyHeldImpact, applyMountedImpact, restoreMountedProps } from "../../src/scenes/table/mounted";
import { stepMountedImpact } from "../../src/shop/impacts/flight";
import { stepHeldImpact } from "../../src/shop/impacts/held";
import { heldContact, sweptContact } from "../../src/shop/impacts/sweep";
import { rocketHeading, rocketPoseAt, shopRocketOf } from "../../src/shop/rocket";

const prop = (w: World, id: string) => w.things.list.find(t => t.id === id)!;
const hz = config.clock.tickHz;

export function checkGuards(before: World, id: string) {
  const tick = before.tick, r = shopRocketOf(before)!, die = prop(before, id);
  expect(before.shop.heldImpact?.hand).toBe("left");
  expect(sweptContact(r, tick, die)).toBe(false);
  stepMountedImpact(before, tick, hz);
  expect(before.shop.mountedImpact).toBeUndefined();
  const pending = structuredClone(before);
  stepHeldImpact(pending, tick, hz);
  const event = pending.shop.heldImpact!;
  expect(event.pending.map(x => x.home.id)).toEqual([id]);
  // The last open segment is live. The sideways snap to the horizontal
  // spent pose must not sweep out another 12 cm of floor.
  const spent = structuredClone(die);
  spent.p = add(rocketPoseAt(r, r.until).p, scale(rocketHeading(r), 0.12));
  spent.p[1] = die.p[1];
  expect(heldContact(event, r, r.until, die)).toBe(true);
  expect(heldContact(event, r, r.until, spent)).toBe(false);
  expect(heldContact(event, r, r.until + 1, die)).toBe(false);

  const refuse: Record<string, (w: World, t: Thing) => void> = {
    "no launch receipt": w => { delete w.shop.heldImpact; },
    "legacy flat": w => { shopRocketOf(w)!.mounted = false; },
    "mounted": w => { shopRocketOf(w)!.mounted = true; },
    "other rocket": w => { shopRocketOf(w)!.thing += ".other"; },
    "stale flight": w => { shopRocketOf(w)!.since--; },
    "changed origin": w => { shopRocketOf(w)!.from.p[0] += 0.001; },
    "new grip": w => { w.hands.left.holds = id; },
    "carried": (_, t) => { t.where = "hand"; t.heldBy = "right"; },
    "released but moving": (_, t) => { t.asleep = false; t.v[1] = -0.1; },
    "Sal's": (_, t) => { t.owner = "Sal"; },
    "retired": w => { w.shop.gone.push(id); },
    "night over": w => { w.game.over = true; },
  };
  for (const kind of ["card", "stack", "bill", "roll", "keys"]) refuse[kind] = (_, t) => { t.kind = kind; };
  for (const [label, change] of Object.entries(refuse)) {
    for (const after of [false, true]) {
      const w = structuredClone(after ? pending : before), t = prop(w, id);
      change(w, t);
      const unchanged = structuredClone(t);
      if (!after) stepHeldImpact(w, tick, hz);
      if (!after) expect(w.shop.heldImpact?.pending ?? [], label).toEqual([]);
      applyHeldImpact(w, tick + 1);
      expect(t, label).toEqual(unchanged);
      expect(w.things.mountedReturns, label).toBeUndefined();
    }
  }
  const stale = structuredClone(pending);
  applyHeldImpact(stale, tick + 2);
  expect(prop(stale, id)).toEqual(die);
  const moved = structuredClone(pending);
  prop(moved, id).p[0] += 0.001;
  applyHeldImpact(moved, tick + 1);
  expect(moved.things.mountedReturns).toBeUndefined();
  // No crossover even if a copy is put on the wrong bus.
  pending.shop.mountedImpact = structuredClone(event);
  applyMountedImpact(pending, tick + 1);
  expect(prop(pending, id)).toEqual(die);
  applyHeldImpact(pending, tick + 1);
  expect(prop(pending, id).asleep).toBe(false);
  Object.assign(prop(pending, id), structuredClone(die));
  applyHeldImpact(pending, tick + 1);
  expect(prop(pending, id)).toEqual(die);
  stepHeldImpact(pending, tick + 1, hz);
  expect(pending.shop.heldImpact?.pending).toEqual([]);
}

export function checkReturn(w: World, home: Thing) {
  const t = prop(w, home.id), moved = [...t.p];
  const input = stillInputs(w.tick, config);
  const hidden = { p: input.head.p, q: qAxis([0, 1, 0], Math.PI) };
  const visible = { p: input.head.p, q: qAxis([0, 1, 0], 0) };
  const tidy = () => restoreMountedProps(w, input, input.tick++);
  w.hands.head = input.head = hidden;
  tidy();
  expect(t.p).toEqual(moved);
  // Drive a separate rules night to its actual first break, not a time delay.
  const night = createNight({ seed: 1987 });
  for (let i = 0; i < 20000; i++) {
    night.step();
    const v = night.game.view();
    if (v.handNumber === 1 && v.stage === "none") { w.game.view = v; break; }
  }
  expect(w.game.view?.stage).toBe("none");
  input.head = visible;
  tidy();
  input.head = hidden;
  w.hands.head = visible;
  tidy();
  expect(t.p).toEqual(moved);
  w.hands.head = hidden;
  const claimed = structuredClone(w);
  claimed.hands.left.holds = t.id;
  restoreMountedProps(claimed, input, input.tick++);
  expect(claimed.things.mountedReturns).toBeUndefined();
  claimed.hands.left.holds = null;
  restoreMountedProps(claimed, input, input.tick++);
  expect(prop(claimed, t.id).p).toEqual(moved);
  tidy();
  expect(t.p).toEqual(home.p);
  expect(t.q).toEqual(home.q);
  expect(t.where).toBe("floor");
  expect(w.things.mountedReturns).toBeUndefined();
  console.log("first break, both poses outside both views: restored", home.id, t.p);
}
