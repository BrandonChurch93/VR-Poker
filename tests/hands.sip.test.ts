// SIP OR SPILL (the lead's B8093, B8109, B8110). The table tells a sip from a spill (table twentyone, pour.ts): drink
// that leaves a held vessel while the lowest point of its mouth is within 0.09 m of the lip point (the head moved
// 0.09 m along its own down) is drunk. This file holds the HANDS' side of that: on the tick of each of the table's
// "spill" rows, where the mouse's hold has the vessel's opening (its middle, and the lowest point of its rim), with
// the real mouse (no scripted hand): the bottle taken leaning (held E), then
//   - tipped (T) with the pointer on his own glass: every row is a spill, none a sip, and on each the low point of
//     the bottle's mouth is over the glass's rim, within the glass's own mouth of its middle (the table's stream falls
//     straight from that point: STATED by table twentyone, POUR.mouthM.glass 0.033 m); the glass is not moved;
//   - tipped over bare felt: the same point is NOT over any glass (a missed pour);
//   - turned to him (F) and tipped (T) at his mouth: every row is a sip;
// and his glass taken from the seat, F and T: every row is a sip. Asserted by ticks and rows; distances are printed.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Vec3, World } from "../src/core/world";
import { gripFor, heldAs } from "../src/hands/grips";
import { add, dist, dot, len, qAxis, qConj, qMul, rot, scale, sub } from "../src/hands/math";
import { USE, mouthOf, mouthPose } from "../src/hands/poses";
import { HAND, handPoints } from "../src/hands/skeleton";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { kindOf } from "../src/scenes/table/kinds";
import { PEANUT } from "../src/scenes/table/peanut";
import { mouthPointOf, POUR } from "../src/scenes/table/pour";

/** The table's bar (STATED by table twentyone, POUR.atMouthM): how near the lip point the mouth's low point is, m. */
const SIP = { nearM: 0.09 };
/** The table's bar for a stream that a glass takes (STATED by table twentyone, POUR.mouthM.glass), m. */
const GLASS_MOUTH_M = 0.033;
/** How far across the felt the low point of a vessel's mouth is from the middle of a glass's rim, and how far over it, mm. */
const overGlass = (world: World, id: string, glass: string): { acrossMm: number; overMm: number } => {
  const t = world.things.list.find((x) => x.id === id)!;
  const g = world.things.list.find((x) => x.id === glass)!;
  const axis = rot(t.q, [0, 1, 0]);
  const middle = add(t.p, scale(axis, kindOf(t.kind).size[1] / 2));
  const flat = sub([0, -1, 0], scale(axis, dot([0, -1, 0], axis)));
  const low = len(flat) > 1e-6 ? add(middle, scale(flat, (t.kind === "glass" ? kindOf(t.kind).size[0] / 2 : USE.neckM) / len(flat))) : middle;
  const rim = add(g.p, rot(g.q, [0, kindOf(g.kind).size[1] / 2, 0]));
  return { acrossMm: Math.hypot(low[0] - rim[0], low[2] - rim[2]) * 1000, overMm: (low[1] - rim[1]) * 1000 };
};
/** Where a held vessel's opening is against the player's mouth: its middle, and the lowest point of its rim. */
const sipOf = (world: World, id: string): { sip: boolean; mm: number; lowMm: number } => {
  const t = world.things.list.find((x) => x.id === id)!;
  const size = kindOf(t.kind).size;
  const axis = rot(t.q, [0, 1, 0]);
  const middle = add(t.p, scale(axis, size[1] / 2));
  const radius = t.kind === "glass" ? size[0] / 2 : USE.neckM;
  const flat = sub([0, -1, 0], scale(axis, dot([0, -1, 0], axis)));
  const low = len(flat) > 1e-6 ? add(middle, scale(flat, radius / len(flat))) : middle;
  const mouth = mouthOf(world.hands.head);
  const lowMm = dist(low, mouth) * 1000;
  return { sip: (t.heldBy === "left" || t.heldBy === "right") && lowMm <= SIP.nearM * 1000, mm: dist(middle, mouth) * 1000, lowMm };
};

const hz = config.clock.tickHz;
const night = () => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 2, systems });
  const world = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  for (let i = 0; i < hz * 120 && world.game.pending?.actor !== "You"; i++) engine.step(1);
  const thing = (id: string) => world.things.list.find((t) => t.id === id)!;
  const code = (d: MouseDo) => mouseKeys.keys.find((k) => k.do === d)!.codes[0];
  const key = (d: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(d), down });
  /** Every "spill" row since the last clear, with what sipOf said on its tick. */
  let rows: { id: string; sip: boolean; mm: number; lowMm: number; acrossMm: number; overMm: number }[] = [];
  const run = (n: number) => {
    for (let i = 0; i < n; i++) {
      engine.step(1);
      for (const r of world.things.happened) if (r.what === "spill") rows.push({ id: r.id, ...sipOf(world, r.id), ...overGlass(world, r.id, "glass.You") });
    }
  };
  let x = 0;
  let y = -0.2;
  const to = (point: Vec3, ticks: number) => {
    const s = mouse.screenOf(point);
    if (!s) return;
    const [x0, y0] = [x, y];
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((s[0] - x0) * i) / ticks;
      y = y0 + ((s[1] - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      run(1);
    }
  };
  const take = (id: string, lean: boolean) => {
    to(thing(id).p, 24);
    run(10);
    if (lean) {
      key("lean", true);
      run(hz);
      to(thing(id).p, 18);
      run(10);
    }
    mouse.push(world.tick, { type: "down" });
    for (let i = 0; i < 150 && world.hands.right.holds !== id; i++) run(1);
    run(20);
    if (lean) key("lean", false);
    run(90);
  };
  /** T held for `ticks`, or (with `stopAt`) until that many "spill" rows were said. */
  const tip = (ticks: number, stopAt = Number.POSITIVE_INFINITY) => {
    key("tip", true);
    for (let i = 0; i < ticks && rows.length < stopAt; i++) run(1);
    key("tip", false);
    run(80);
  };
  const toMouth = () => {
    key("turn", true);
    run(2);
    key("turn", false);
    run(90);
  };
  return { world, mouse, thing, run, to, take, tip, toMouth, clear: () => (rows = []), rows: () => rows };
};
const span = (r: { mm: number; lowMm: number }[]) =>
  `middle ${Math.min(...r.map((e) => e.mm)).toFixed(1)} to ${Math.max(...r.map((e) => e.mm)).toFixed(1)} mm, rim's low point ` +
  `${Math.min(...r.map((e) => e.lowMm)).toFixed(1)} to ${Math.max(...r.map((e) => e.lowMm)).toFixed(1)} mm`;

describe("the tumbler at the desktop camera (B10043)", () => {
  // Do not test depth alone. A wrist below or beside the view can be behind the near plane.
  // Test the points of the real grip against a box enclosing the first 50 mm of the view.
  const near = 0.05; // gamescene.ts
  const rad = Math.PI / 180;
  const sy = Math.tan(config.formats.seatFovDegrees * rad / 2);
  const sx = sy * 16 / 9;
  const clearance = ([x, y, z]: Vec3) => Math.hypot(
    Math.max(0, Math.abs(x) - near * sx), Math.max(0, Math.abs(y) - near * sy), Math.max(0, -z - near),
  );
  for (const side of ["left", "right"] as const) {
    it(`keeps the ${side} hand clear, the rim within drinking distance and the glass in the normal seat view`, () => {
      const { systems } = makeSystems({ playerByHands: true });
      const { world } = createEngine({ seed: 2, systems });
      const glass = world.things.list.find(t => t.id === "glass.You")!;
      const shape = tablePort.shape(world, glass.id)!;
      const grip = gripFor(side, shape);
      const sign = side === "right" ? 1 : -1;
      let handGap = Infinity, glassGap = Infinity, wristSide = Infinity, lowestTop = Infinity, farthest = 0;
      for (const pitch of [-61, -60, -55, -50, -45, -40, -35, -30, -25, -20, -15, -10, -5, 0]) {
        const head = { p: world.hands.head.p, q: qMul(qAxis([0, 1, 0], sign * 21 * rad), qAxis([1, 0, 0], pitch * rad)) };
        const view = (p: Vec3) => rot(qConj(head.q), sub(p, head.p));
        for (let i = 0; i <= 115; i++) {
          const wrist = mouthPose(side, config, shape, head, USE.mostRad * i / 115);
          const held = heldAs(grip, wrist.q);
          wristSide = Math.min(wristSide, sign * view(wrist.p)[0]);
          const points = handPoints(side, wrist, wrist.pinch, held.curl, grip.around);
          for (const p of [...points.knuckles, ...points.tips, points.wrist, points.palmPoint]) {
            handGap = Math.min(handGap, clearance(view(p)));
          }
          const p = add(wrist.p, rot(wrist.q, held.thingInHand.p));
          const q = qMul(wrist.q, held.thingInHand.q);
          if (i === 0) expect(dist(mouthOf(head), p)).toBeLessThanOrEqual(PEANUT.mouthM);
          farthest = Math.max(farthest, dist(mouthPointOf({ ...glass, p, q }), mouthOf(head)));
          // Sample the actual vessel dimensions, not the smaller hole the drink flows through.
          let top = -Infinity;
          for (let j = 0; j < 24; j++) {
            const a = j * Math.PI / 12;
            for (const h of [-shape.halfHeight, shape.halfHeight]) {
              const v = view(add(p, rot(q, [shape.radius * Math.cos(a), h, shape.radius * Math.sin(a)])));
              glassGap = Math.min(glassGap, clearance(v));
              if (-v[2] > near && Math.abs(v[0]) < -v[2] * sx) top = Math.max(top, v[1] / (-v[2] * sy));
            }
          }
          if (pitch === -10) lowestTop = Math.min(lowestTop, top);
        }
      }
      expect(handGap).toBeGreaterThan(HAND.tipRadius);
      expect(glassGap).toBeGreaterThan(0);
      expect(wristSide).toBeGreaterThan(shape.radius);
      expect(farthest).toBeLessThanOrEqual(POUR.atMouthM);
      expect(lowestTop).toBeGreaterThan(-1);
    });
  }
});

describe("sip or spill, read at the opening", () => {
  it("the bottle tipped over his glass spills; turned to him and tipped at his mouth it is drunk", () => {
    const n = night();
    n.take("whiskey_bottle", true);
    expect(n.world.hands.right.holds).toBe("whiskey_bottle");
    const full = Number(n.thing("whiskey_bottle").data.fill);
    for (let i = 0; i < 6; i++) n.mouse.push(n.world.tick, { type: "wheel", dy: -mouseKeys.numbers.wheelUnitsPerNotch });
    n.run(30);
    // a missed pour: bare felt on his right, clear of his things
    n.to([0.3, n.thing("glass.You").p[1], 0.36], 40);
    n.run(40);
    n.clear();
    n.tip(150, 2);
    const missed = n.rows();
    expect(missed.length).toBeGreaterThan(0);
    expect(missed.every((r) => !r.sip && r.acrossMm > GLASS_MOUTH_M * 1000)).toBe(true);
    const glassAt: Vec3 = [...n.thing("glass.You").p];
    n.to(glassAt, 40);
    n.run(40);
    n.clear();
    n.tip(150, 2);
    const over = n.rows();
    // into his glass: the mouth's low point over the rim and within the glass's mouth of its middle; the glass stands where it stood
    expect(over.every((r) => r.acrossMm <= GLASS_MOUTH_M * 1000 && r.overMm > 0)).toBe(true);
    expect(dist(n.thing("glass.You").p, glassAt)).toBeLessThan(0.001);
    expect(rot(n.thing("glass.You").q, [0, 1, 0])[1]).toBeGreaterThan(0.999);
    const left = Number(n.thing("whiskey_bottle").data.fill);
    expect(over.length).toBeGreaterThan(0);
    expect(left).toBeGreaterThan(0);
    expect(left).toBeLessThan(full);
    expect(over.every((r) => r.id === "whiskey_bottle" && !r.sip)).toBe(true);
    n.clear();
    n.toMouth();
    expect(n.rows().length).toBe(0);
    n.tip(120);
    const at = n.rows();
    expect(at.length).toBeGreaterThan(0);
    expect(at.every((r) => r.id === "whiskey_bottle" && r.sip)).toBe(true);
    expect(Number(n.thing("whiskey_bottle").data.fill)).toBeLessThan(left);
    expect(n.world.hands.right.holds).toBe("whiskey_bottle");
    console.log(
      `sip or spill, MEASURED (seed 2, at his ante, the real mouse): the bottle's fill ${full}; over bare felt ${missed.length} spill rows, the mouth's low point ` +
        `${Math.min(...missed.map((r) => r.acrossMm)).toFixed(1)} mm or more from the middle of his glass's rim; pointed at his glass ${over.length} spill rows, the low point ` +
        `${Math.max(...over.map((r) => r.acrossMm)).toFixed(1)} mm at the most across from the middle of the rim (the bar ${GLASS_MOUTH_M * 1000}) and ` +
        `${Math.min(...over.map((r) => r.overMm)).toFixed(1)} mm or more over it; ` +
        `fill to ${left.toFixed(3)}, the opening ${span(over)} from his mouth (none a sip, the bar ${SIP.nearM * 1000} mm); at his mouth ` +
        `${at.length} rows, fill to ${Number(n.thing("whiskey_bottle").data.fill).toFixed(3)}, the opening ${span(at)} from his mouth (every one a sip)`,
    );
  }, 120_000);

  it("his glass taken from the seat, turned to him and tipped: every row is a sip", () => {
    const n = night();
    n.take("glass.You", false);
    expect(n.world.hands.right.holds).toBe("glass.You");
    const full = Number(n.thing("glass.You").data.fill);
    n.clear();
    n.toMouth();
    expect(n.rows().length).toBe(0);
    n.tip(120);
    const at = n.rows();
    expect(at.length).toBeGreaterThan(0);
    expect(at.every((r) => r.id === "glass.You" && r.sip)).toBe(true);
    console.log(`his glass, MEASURED: fill ${full} to ${Number(n.thing("glass.You").data.fill).toFixed(3)}, ${at.length} rows, the opening ${span(at)} from his mouth (every one a sip)`);
  }, 120_000);
});
