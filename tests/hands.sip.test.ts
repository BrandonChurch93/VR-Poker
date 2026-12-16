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
import { add, dist, dot, len, rot, scale, sub } from "../src/hands/math";
import { USE, mouthOf } from "../src/hands/poses";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { kindOf } from "../src/scenes/table/kinds";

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
