// WHICH PART OF A MAN THE RUNNING CLIPPERS ARE AT, BY THE HAND (the lead's B11136, Dec 17, 2026: "separate contact
// on Sal's bald crown from his sides and the new hair piece. Ensure Vince and Donnie route correctly"; "real hand
// input and failing witness first").
//
// script/shop_events.json names three cuts on Sal: use.clippers.bald.sal ("pass over the bald top of Sal's head,
// before the tonic has grown his new hair"), use.clippers.sides.sal ("cut the grey at the sides of Sal's head,
// before the tonic") and use.clippers.newhair.sal ("cut a strip of the hair the tonic grew on Sal"). Until B11136
// the hand's route (src/shop/hears.ts, zoneOf) named "sides" wherever on his bald head the blade was: the bald
// top was heard as his sides, and use.clippers.bald.sal came only of a press (src/shop/gags.ts).
//
// Every row is a night played by the hands' own scripted source: the thing is bought by the press a Buy makes,
// served, taken by a hand, switched on by the index finger over the lap, and the wrist is led. No field of the
// world is written by a row. The clippers' place is read back from the hands (world.hands.more.<side>.thing.p)
// and told in the head's own axes as drawn (world.men.<man>.headDrawn). Counts are of ticks.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Vec3, World } from "../src/core/world";
import { rot } from "../src/hands/math";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import regions from "../src/faces/hair.regions.json";
import steps from "../src/scenes/sal/built/headsteps.json";
import { placesOf } from "../src/scenes/sal/built/places.tool";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL_GREY_TOP_M, salsPartAt, toAnotherPart } from "../src/shop/clipzone";
import { kindOf } from "../src/scenes/table/kinds";
import { CLIPPERS_HALF_EDGE_M } from "../src/shop/hears";
import { buildShopKindMesh } from "../src/shop/props3d";

it.each(["rough", "film"])("the cutting width is the metal at the front, not the casing (%s)", (tier) => {
  const kind = kindOf("clippers");
  const model = buildShopKindMesh("clippers", "clippers", kind, tier === "rough")!;
  const box = new THREE.Box3().setFromObject(model);
  const edge = new THREE.Box3();
  const v = new THREE.Vector3();
  model.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    const positions = child.geometry.getAttribute("position");
    for (let i = 0; i < positions.count; i++) {
      v.fromBufferAttribute(positions, i).applyMatrix4(child.matrixWorld);
      if (Math.abs(v.z - box.max.z) < 1e-6) edge.expandByPoint(v);
    }
  });
  const span = (edge.max.x - edge.min.x) * kind.size[2] / (box.max.z - box.min.z);
  expect(span).toBeGreaterThan(0);
  expect(span).toBeLessThan(kind.size[0]);
  expect(CLIPPERS_HALF_EDGE_M * 2).toBeCloseTo(span, 7);
});

type Man = "Sal" | "Vince" | "Donnie";
/**
 * Where the rows mean "his side": this many degrees round from his front, behind his ear. MEASURED Dec 17, 2026
 * (src/shop/hairmap.json, the film head's mask `sides`): Sal's grey lies behind his ears, 90 degrees round and
 * more; his temple before the ear has none.
 */
const BEHIND_EAR_DEG = 135;
/** The row's own bar: the blade is at his head inside the ellipsoid of his head as drawn grown by this, metres. */
const BLADE_BAR_M = 0.06;

/** A night whose inputs are the hands' own scripted source; a press given is pressed once, on the next tick; a path given leads one wrist. */
const nightByHands = () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  const presses: string[] = [];
  let path: { side: HandSide; at: Vec3[]; k: number; pinchFrom: number; pinchTo: number } | null = null;
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      while (presses.length > 0) inputs.presses.push(presses.shift()!);
      if (path && path.k < path.at.length) {
        const hand = inputs.hands[path.side];
        hand.wrist = { p: path.at[path.k]!, q: hand.wrist.q };
        if (path.k >= path.pinchFrom && path.k < path.pinchTo) hand.pinch = 1;
        path.k++;
      }
      return inputs;
    },
  } as unknown as InputSource;
  night.setSource(source);
  return {
    night,
    world,
    hands,
    press: (p: string) => presses.push(p),
    /**
     * One wrist led from where it is through the places given, `ticks[i]` ticks to the i-th at one speed, the turn
     * of the wrist left as the source has it. `pinch`: the index finger closed on the ticks [from, to) of the path.
     */
    lead: (side: HandSide, through: readonly Vec3[], ticks: readonly number[], pinch: readonly [number, number] = [0, 0]) => {
      const at: Vec3[] = [];
      let a: Vec3 = world.hands[side].wrist.p;
      through.forEach((b, i) => {
        for (let k = 1; k <= ticks[i]!; k++) at.push([a[0] + ((b[0] - a[0]) * k) / ticks[i]!, a[1] + ((b[1] - a[1]) * k) / ticks[i]!, a[2] + ((b[2] - a[2]) * k) / ticks[i]!]);
        a = b;
      });
      path = { side, at, k: 0, pinchFrom: pinch[0], pinchTo: pinch[1] };
      return at.length;
    },
  };
};
type Night = ReturnType<typeof nightByHands>;

/** A place of a man's head as drawn: `own` metres from its middle along the head's own axes (+x his left, +y up, +z his forward). */
const onDrawnHead = (world: World, man: Man, own: Vec3): Vec3 => {
  const h = world.men[man].headDrawn;
  expect(h, `world.men.${man}.headDrawn`).toBeDefined();
  const r = rot(h!.q, own);
  return [h!.p[0] + r[0], h!.p[1] + r[1], h!.p[2] + r[2]];
};
/** A place of the room in the axes of a man's head as drawn, metres from its middle. */
const inDrawnHead = (world: World, man: Man, p: readonly number[]): Vec3 => {
  const h = world.men[man].headDrawn!;
  return rot([-h.q[0], -h.q[1], -h.q[2], h.q[3]], [p[0]! - h.p[0], p[1]! - h.p[1], p[2]! - h.p[2]]);
};
/** How far out of his head as drawn, grown by `grow` metres, a place stands: 1 on it. */
const outOf = (world: World, man: Man, p: readonly number[], grow: number): number => {
  const h = world.men[man].headDrawn!;
  const d = inDrawnHead(world, man, p);
  return Math.hypot(d[0] / (h.halfM[0] + grow), d[1] / (h.halfM[1] + grow), d[2] / (h.halfM[2] + grow));
};
/** The place on the ellipsoid of his head as drawn, grown by `off` metres, at `deg` degrees up from his `side` (+1 his left, -1 his right) toward the top, in his head's own axes. */
const onArc = (world: World, man: Man, side: 1 | -1, deg: number, off: number, round = BEHIND_EAR_DEG): Vec3 => {
  const h = world.men[man].headDrawn!;
  const a = (deg * Math.PI) / 180;
  const r = (round * Math.PI) / 180;
  return [side * (h.halfM[0] + off) * Math.cos(a) * Math.sin(r), (h.halfM[1] + off) * Math.sin(a), (h.halfM[2] + off) * Math.cos(a) * Math.cos(r)];
};

/** Buys a thing by the press a Buy makes and plays until it lies still, served: its id. */
const bought = (n: Night, item: string): string => {
  const { night, world } = n;
  const before = new Set(world.things.list.map((t) => t.id));
  night.engine.step(30);
  n.press(`shop.buy:${item}`);
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  expect(id, `the ${item} was not served in 2,400 ticks`).not.toBeNull();
  night.engine.step(120);
  return id!;
};
/** The hand takes the thing by the hands' own take: held within 150 ticks. */
const taken = (n: Night, side: HandSide, id: string): void => {
  n.hands.add([{ do: "take", hand: side, thing: id }]);
  n.night.engine.step(150);
  expect(n.world.hands[side].holds, `the ${side} hand does not hold ${id} 150 ticks after the take was asked`).toBe(id);
};
/** The events the shop raised since `from`, with the tick each was raised on. */
const raisedSince = (n: Night, from: number): string[] => n.night.set.shop.dispatchedEvents().slice(from).map((e) => e.event);

const cutHair = (c: { event: string }): boolean => /^use\.clippers\.(sides|newhair|hair|mullet|mustache)\./.test(c.event);

/**
 * The clippers, held and switched on over the lap, are led so that THEIR MIDDLE (not the wrist) goes through the
 * places given, each a place of the man's head's own axes as drawn, `ticks` ticks a leg, and then back to where
 * the wrist was. What the shop heard of the clippers on the way, each with where the clippers stood in his head's
 * own axes on the tick it was heard.
 */
const ledOver = (n: Night, side: HandSide, id: string, man: Man, through: readonly Vec3[], ticks: number, away = true) => {
  const { night, world } = n;
  const more = world.hands.more as unknown as Record<HandSide, { real?: { p: Vec3 }; thing?: { p: Vec3 } }>;
  const wrist = more[side].real?.p;
  const held = more[side].thing?.p;
  expect(wrist && held, `the ${side} hand's real wrist and the place of the thing it holds (world.hands.more.${side})`).toBeTruthy();
  const off: Vec3 = [held![0] - wrist![0], held![1] - wrist![1], held![2] - wrist![2]];
  const home: Vec3 = [...world.hands[side].wrist.p];
  const places = through.map((own): Vec3 => {
    const p = onDrawnHead(world, man, own);
    return [p[0] - off[0], p[1] - off[1], p[2] - off[2]];
  });
  // Keep the wrist at the last waypoint for the observation window. If the path
  // simply ends, scriptedHands immediately returns it to the lap, even for a
  // pass meant to stay on his skin. In both cases measure the same 30 extra ticks.
  const end = away ? home : places.at(-1)!;
  const total = n.lead(side, [...places, ...(away ? [home] : []), end],
    [...places.map(() => ticks), ...(away ? [ticks] : []), 30]);
  let seen = night.set.shop.dispatchedEvents().length;
  const cuts: { event: string; tick: number; own: Vec3; out: number; part: string }[] = [];
  const soundFrom = world.sound.events.length;
  let leftHead: number | null = null;
  let nearest = Infinity;
  let holds = 0;
  for (let k = 0; k < total; k++) {
    night.engine.step(1);
    if (world.hands[side].holds === id) holds++;
    const p = more[side].thing?.p ?? world.things.list.find((x) => x.id === id)!.p;
    const out = outOf(world, man, p, 0);
    nearest = Math.min(nearest, out);
    const all = night.set.shop.dispatchedEvents();
    for (const e of all.slice(seen)) {
      if (!e.event.startsWith("use.clippers.")) continue;
      const own = inDrawnHead(world, man, p);
      cuts.push({ event: e.event, tick: e.dispatchedTick, own, out: outOf(world, man, p, BLADE_BAR_M), part: man === "Sal" ? salsPartAt(own, world.men.Sal.headDrawn!.halfM) : "-" });
    }
    // A path from the cheek to behind the ear may briefly lose contact with the
    // cheek before it reaches any hair. Only a departure after a cut can stop it.
    if (leftHead === null && cuts.some(cutHair) && outOf(world, man, p, BLADE_BAR_M) > 1) leftHead = world.tick - 1;
    seen = all.length;
  }
  const mm = (v: number) => (v * 1000).toFixed(0);
  const told = `the ${side} hand held the clippers ${holds} of ${total} ticks through t${world.tick - 1}; nearest his head as drawn they stood ${nearest.toFixed(2)} of the way out of it; the shop heard ${cuts.map((c) => `${c.event} t${c.tick} with the clippers at (${c.own.map(mm).join(", ")}) mm in ${man}'s head's own axes, ${c.out.toFixed(2)} of the way out of his head grown by ${BLADE_BAR_M} m${c.part === "-" ? "" : `, his ${c.part}`}`).join("; ") || "no cut"}; first exit after cutting: ${leftHead}`;
  console.log(`MEASURED ${told}`);
  const motor = world.sound.events.filter((e) => e.id === "clip.buzz");
  expect(motor.map((e) => [e.action, e.key, e.loop]), told).toEqual([["play", "clip.buzz", true]]);
  const sound = world.sound.events.slice(soundFrom).filter((e) => e.id === "clip.cut")
    .map(({ action, tick, key, loop }) => ({ action, tick, key, loop }));
  return { cuts, events: cuts.map((c) => c.event), told, sound, leftHead };
};

// Measure the sound in the world's actual play log, not just the shop's internal request.
// The motor is independent. Only a pass through uncut hair should start the second loop.
const expectOneCut = (got: ReturnType<typeof ledOver>) => {
  const log = `${got.told}; contact ${got.cuts.map(c => c.tick)}; left head ${got.leftHead}; clip.cut ${JSON.stringify(got.sound)}`;
  console.log(`MEASURED ${log}`);
  // Bare skin may lie between the crown and the grey. Anchor the sound to the
  // first actual hair contact, never to an assumed index in the crossing.
  const hair = got.cuts.filter(cutHair);
  expect(hair, log).toHaveLength(1);
  const start = hair[0]!.tick;
  const bare = got.cuts.find(c => c.tick > start && /^use\.clippers\.(skin|bald)\./.test(c.event));
  const end = bare && (got.leftHead === null || bare.tick < got.leftHead) ? bare.tick : got.leftHead;
  expect(end, log).not.toBeNull();
  expect(end!, log).toBeGreaterThan(start);
  expect(got.sound, log).toEqual([
    { action: "play", key: "clip.cut", loop: true, tick: start },
    { action: "stop", key: "clip.cut", loop: false, tick: end },
  ]);
};
/** The held clippers switched on over the lap by the index finger closed once: the shop hears the switch and no cut. */
const switchedOn = (n: Night, side: HandSide, id: string): void => {
  const { night, world } = n;
  const from = night.set.shop.dispatchedEvents().length;
  const head = world.hands.head.p;
  const home: Vec3 = [...world.hands[side].wrist.p];
  const lap: Vec3 = [head[0] + (side === "left" ? -0.15 : 0.15), head[1] - 0.3, head[2] - 0.3];
  const total = n.lead(side, [lap, lap, home], [30, 30, 30], [35, 45]);
  night.engine.step(total + 10);
  expect(world.hands[side].holds, "the clippers left the hand while they were switched on").toBe(id);
  const heard = raisedSince(n, from);
  expect(heard.filter((e) => e.startsWith("use.clippers.") && /\.(sal|vince|donnie)$/.test(e)), `switched on over the lap the shop heard ${heard.join(", ") || "nothing"}`).toEqual([]);
  // They run: the sound's log has the switch (clip.on; src/shop/items.ts).
  expect(world.sound.events.filter((e) => e.id === "clip.on").length, "clip.on rows in the sound's log after the index finger closed once on the clippers over the lap").toBe(1);
};
/** A night with the clippers bought, taken by the left hand and switched on over the lap. */
const withRunningClippers = () => {
  const n = nightByHands();
  const id = bought(n, "clippers");
  taken(n, "left", id);
  switchedOn(n, "left", id);
  return { n, id };
};
/** Straight down on the top of his head from `over` metres over it: the clippers pass no other part of him. */
const downOnCrown = (world: World, man: Man, over: number): Vec3[] => {
  const top = world.men[man].headDrawn!.halfM[1];
  return [[0, top + over, 0], [0, top, 0], [0, top + over, 0]];
};
/** In at his side from `out` metres out of it, at `up` metres over the middle of his head: the clippers pass no other part of him. */
const inAtSide = (world: World, man: Man, side: 1 | -1, up: number, out: number): Vec3[] => {
  const deg = (Math.asin(up / world.men[man].headDrawn!.halfM[1]) * 180) / Math.PI;
  return [onArc(world, man, side, deg, out), onArc(world, man, side, deg, 0), onArc(world, man, side, deg, out)];
};
/** In at his face from `out` metres before it: `x` metres to his left of the middle of his face and `up` metres over the middle of his head. */
const inAtFace = (world: World, man: Man, x: number, up: number, out: number): Vec3[] => {
  const h = world.men[man].headDrawn!.halfM;
  const z = h[2] * Math.sqrt(Math.max(0, 1 - (x / h[0]) ** 2 - (up / h[1]) ** 2));
  return [[x, up, z + out], [x, up, z], [x, up, z + out]];
};
// The blade stays on the man after crossing the hairline. Check the independent
// geometric contact trace as well as both sound keys, using dispatch ticks.
const hairThenOff = (n: Night, id: string, man: Man, way: readonly Vec3[], hair: string, off: readonly string[]): void => {
  const got = ledOver(n, "left", id, man, way, 30, false);
  expect(got.events, got.told).toEqual([hair, ...off]);
  expect(n.world.hands.left.holds, got.told).toBe(id);
  expectOneCut(got);
  // We need continuous contact *through the hairline*. A later retreat during
  // the rest of this stroke must neither delay the stop nor start a new cut.
  const skin = got.cuts[1]!;
  expect(got.leftHead === null || got.leftHead > skin.tick, got.told).toBe(true);
  expect(got.sound[1]!.tick, got.told).toBe(skin.tick);
};
/** His side that is nearer the player's head. */
const nearSide = (world: World, man: Man): 1 | -1 => {
  const me = world.hands.head.p;
  const d = (s: 1 | -1) => {
    const p = onDrawnHead(world, man, [s * 0.3, 0, 0]);
    return Math.hypot(p[0] - me[0], p[1] - me[1], p[2] - me[2]);
  };
  return d(1) <= d(-1) ? 1 : -1;
};

describe("the part of Sal's head the clippers are at, by its own measure (src/shop/clipzone.ts)", () => {
  const half: Vec3 = [(steps as unknown as { halfM: Vec3 }).halfM[0], (steps as unknown as { halfM: Vec3 }).halfM[1], (steps as unknown as { halfM: Vec3 }).halfM[2]];
  it.each([
    ["on the top of his head", [0, half[1], 0], "bald"],
    ["a blade's reach (0.06 m) over the top of his head", [0, half[1] + 0.06, 0], "bald"],
    ["on the top of his head, 0.05 m toward his brow", [0, Math.sqrt(1 - (0.05 / half[2]) ** 2) * half[1], 0.05], "bald"],
    ["at his left side, at the height of the middle of his head", [half[0], 0, 0], "sides"],
    ["at his right side, 0.08 m over the middle, a blade's reach out", [-(half[0] + 0.06), 0.08, 0], "sides"],
    ["at the back of his head, 0.05 m over the middle", [0, 0.05, -half[2]], "sides"],
    ["inside his head, at the level of the top of the grey", [0, SAL_GREY_TOP_M, 0], "sides"],
    ["inside his head, 1 mm over the level of the top of the grey", [0, SAL_GREY_TOP_M + 0.001, 0], "bald"],
  ] as const)("%s: his %s", (_where, own, part) => {
    expect(salsPartAt(own as unknown as Vec3, half)).toBe(part);
  });
  it("the clippers are heard again where they come, running, from one part of a man to another: Donnie's mustache and his hair, Sal's bald top and his sides, any man's skin and his hair; not Sal's new hair grown under the blade", () => {
    expect(toAnotherPart("Donnie", "mullet", "mustache")).toBe(true);
    expect(toAnotherPart("Donnie", "mustache", "mullet")).toBe(true);
    expect(toAnotherPart("Donnie", "mullet", "mullet")).toBe(false);
    // B11140: his skin from his hair and his hair from his skin, each man.
    expect(toAnotherPart("Donnie", "skin", "mullet")).toBe(true);
    expect(toAnotherPart("Vince", "skin", "hair")).toBe(true);
    expect(toAnotherPart("Vince", "hair", "skin")).toBe(true);
    expect(toAnotherPart("Sal", "skin", "sides")).toBe(true);
    expect(toAnotherPart("Sal", "skin", "newhair")).toBe(true);
    expect(toAnotherPart("Sal", "skin", "skin")).toBe(false);
    expect(toAnotherPart("Sal", "bald", "sides")).toBe(true);
    expect(toAnotherPart("Sal", "sides", "bald")).toBe(true);
    expect(toAnotherPart("Sal", "sides", "sides")).toBe(false);
    expect(toAnotherPart("Sal", "newhair", "newhair")).toBe(false);
    // The tonic grows his hair while the clippers are at his head: no cut is heard of that alone.
    expect(toAnotherPart("Sal", "sides", "newhair")).toBe(false);
    expect(toAnotherPart("Sal", "bald", "newhair")).toBe(false);
    expect(toAnotherPart("Vince", "hair", "hair")).toBe(false);
  });
  // THE LEVEL IS THE PAINT'S (src/faces/hair.regions.json, the mask `sides` of Sal's head: the grey the clippers
  // cut, src/faces/hair.ts). Each painted point of the grey, put in his head's own axes and laid on the ellipsoid
  // of his head as drawn as the rule lays the blade, stands under SAL_GREY_TOP_M: a blade the rule calls at his
  // bald top is over no grey paint. MEASURED Dec 17, 2026, 6:21 PM MT: the highest grey point laid so stands
  // 0.158 m (rough) and 0.177 m (film) over the middle; as it lies, 0.161 m and 0.182 m.
  describe.skipIf(!builtOnDisk("rough") || !builtOnDisk("film"))("the level of the top of the grey is over every painted point of the grey, on both tiers", () => {
    for (const tier of ["rough", "film"] as const) {
      it(tier, async () => {
        const man = await joinFromDisk(tier);
        try {
          placesOf(man, { body: "", head: "" });
          man.root.updateMatrixWorld(true);
          const skin = man.head.skins[0]!.mesh;
          const back = man.body.head.matrixWorld.clone().invert();
          const count = skin.geometry.attributes.position!.count;
          const row = (regions as unknown as { men: { sal: Record<string, { points: number; sides: string; scalp: string }> } }).men.sal[tier]!;
          expect(row.points, "the mask is of this head's points").toBe(count);
          const bits = (b64: string): Uint8Array => {
            const raw = atob(b64);
            const o = new Uint8Array(count);
            for (let i = 0; i < count; i++) o[i] = (raw.charCodeAt(i >> 3) >> (i & 7)) & 1;
            return o;
          };
          const sides = bits(row.sides);
          const scalp = bits(row.scalp);
          const mid = (steps as unknown as { middleOwn: Vec3 }).middleOwn;
          let grey = 0;
          let greyCalledBald = 0;
          let highestLaid = -Infinity;
          let highest = -Infinity;
          let bare = 0;
          let bareCalledBald = 0;
          for (let i = 0; i < count; i++) {
            if (!sides[i] && !scalp[i]) continue;
            const own = skin.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(skin.matrixWorld).applyMatrix4(back);
            const q: Vec3 = [own.x - mid[0], own.y - mid[1], own.z - mid[2]];
            const out = Math.hypot(q[0] / half[0], q[1] / half[1], q[2] / half[2]);
            if (sides[i]) {
              grey++;
              highest = Math.max(highest, q[1]);
              highestLaid = Math.max(highestLaid, out > 1 ? q[1] / out : q[1]);
              if (salsPartAt(q, half) === "bald") greyCalledBald++;
            } else {
              bare++;
              if (salsPartAt(q, half) === "bald") bareCalledBald++;
            }
          }
          console.log(`MEASURED (${tier}) the grey at the sides of Sal's head: ${grey} painted points, the highest ${highest.toFixed(3)} m over the middle of his head as it lies and ${highestLaid.toFixed(3)} m laid on the ellipsoid; ${greyCalledBald} of them the rule calls his bald top. His scalp with no grey on it: ${bare} points, ${bareCalledBald} of them called his bald top (the others lie between and behind the grey, under its top).`);
          expect(grey).toBeGreaterThan(0);
          expect(greyCalledBald).toBe(0);
          // And the level is not over his head: the bare scalp over it is found.
          expect(bareCalledBald).toBeGreaterThan(0);
        } finally {
          man.dispose();
        }
      });
    }
  });
});

describe("running clippers on Sal, by the hand, before the tonic (script/shop_events.json: use.clippers.bald.sal, use.clippers.sides.sal)", () => {
  it("brought straight down on the bald top of his head: the shop hears use.clippers.bald.sal, once, and no grey is cut (world.shop.hair.salSidesCut stays false)", () => {
    const { n, id } = withRunningClippers();
    const got = ledOver(n, "left", id, "Sal", downOnCrown(n.world, "Sal", 0.3), 60);
    expect(got.events, got.told).toEqual(["use.clippers.bald.sal"]);
    expect(n.world.shop.hair.salSidesCut, got.told).toBe(false);
    expect(got.sound, got.told).toEqual([]);
  });
  it("brought in at the side of his head, under the top of the grey: the shop hears use.clippers.sides.sal, once, and the grey is cut (world.shop.hair.salSidesCut)", () => {
    const { n, id } = withRunningClippers();
    const got = ledOver(n, "left", id, "Sal", inAtSide(n.world, "Sal", nearSide(n.world, "Sal"), 0.08, 0.3), 60);
    expect(got.events, got.told).toEqual(["use.clippers.sides.sal"]);
    expect(n.world.shop.hair.salSidesCut, got.told).toBe(true);
    expectOneCut(got);
  });
  it("brought down on his bald top and then run down over his head to his side, never off his head: the bald top is heard and then his sides, once each", () => {
    const { n, id } = withRunningClippers();
    const side = nearSide(n.world, "Sal");
    const top = n.world.men.Sal.headDrawn!.halfM[1];
    const way: Vec3[] = [[0, top + 0.3, 0], ...[90, 75, 60, 45, 30, 15].map((deg) => onArc(n.world, "Sal", side, deg, 0.02)), onArc(n.world, "Sal", side, 15, 0.3)];
    const got = ledOver(n, "left", id, "Sal", way, 30);
    expect(got.events[0], got.told).toBe("use.clippers.bald.sal");
    expect(got.events.filter(e => e !== "use.clippers.skin.sal"), got.told).toEqual(["use.clippers.bald.sal", "use.clippers.sides.sal"]);
    expect(n.world.shop.hair.salSidesCut, got.told).toBe(true);
    expectOneCut(got);
  });
  it("brought in at his side and then run up over his head to his bald top, never off his head: his sides are heard and then the bald top, once each", () => {
    const { n, id } = withRunningClippers();
    const side = nearSide(n.world, "Sal");
    const top = n.world.men.Sal.headDrawn!.halfM[1];
    const way: Vec3[] = [onArc(n.world, "Sal", side, 15, 0.3), ...[15, 30, 45, 60, 75, 90].map((deg) => onArc(n.world, "Sal", side, deg, 0.02)), [0, top + 0.3, 0]];
    const got = ledOver(n, "left", id, "Sal", way, 30);
    expect(got.events[0], got.told).toBe("use.clippers.sides.sal");
    expect(got.events.filter(e => e !== "use.clippers.skin.sal"), got.told).toEqual(["use.clippers.sides.sal", "use.clippers.bald.sal"]);
    expect(got.leftHead, got.told).toBeGreaterThan(got.cuts.at(-1)!.tick);
    expectOneCut(got);
  });
});

describe("B11140: running clippers run from Sal's hair on to what is no hair, never off his head: the cut's voice ends there and the motor's runs on", () => {
  it("before the tonic, brought in at his grey behind his ear and run up over his head to his bald top: the grey is cut once, then his scalp and his bald top are heard, and clip.cut is stopped where the blade left the grey", () => {
    const { n, id } = withRunningClippers();
    const side = nearSide(n.world, "Sal");
    const up = (Math.asin(0.08 / n.world.men.Sal.headDrawn!.halfM[1]) * 180) / Math.PI;
    const way: Vec3[] = [onArc(n.world, "Sal", side, up, 0.3), onArc(n.world, "Sal", side, up, 0), ...[35, 50, 65, 80, 90].map((deg) => onArc(n.world, "Sal", side, deg, 0.02))];
    hairThenOff(n, id, "Sal", way, "use.clippers.sides.sal", ["use.clippers.skin.sal", "use.clippers.bald.sal"]);
    expect(n.world.shop.hair.salSidesCut).toBe(true);
  });
});

describe("running clippers on Sal, by the hand, after the tonic grew his hair by the hand (use.clippers.newhair.sal)", () => {
  /** The tonic bought, taken by the right hand, opened over the lap and shaken on the top of Sal's head: his hair is grown. Then the clippers, as above, in the left. */
  const grownThenClippers = () => {
    const n = nightByHands();
    const { night, world } = n;
    const tonic = bought(n, "tonic");
    taken(n, "right", tonic);
    const from = night.set.shop.dispatchedEvents().length;
    const head = world.hands.head.p;
    const home: Vec3 = [...world.hands.right.wrist.p];
    const lap: Vec3 = [head[0] + 0.15, head[1] - 0.3, head[2] - 0.3];
    // Opened over the lap: the index finger closed once.
    night.engine.step(n.lead("right", [lap, lap], [30, 30], [35, 45]) + 10);
    // Shaken on his head: the wrist led with the open tonic to the top of his head as drawn, kept there and led
    // back (the shop hears the open tonic come to a man; a closing of the finger there would be a second shake).
    const top = world.men.Sal.headDrawn!.halfM[1];
    const crown = onDrawnHead(world, "Sal", [0, top, 0]);
    night.engine.step(n.lead("right", [crown, crown, home], [40, 60, 40]) + 30);
    const heard = raisedSince(n, from);
    expect(heard.filter((e) => e.startsWith("use.tonic.")), `the tonic worked on the top of Sal's head by the right hand: the shop heard ${heard.join(", ") || "nothing"}`).toEqual(["use.tonic.grow.sal"]);
    expect(world.shop.hair.salBald, "world.shop.hair.salBald after the tonic").toBe(false);
    const id = bought(n, "clippers");
    taken(n, "left", id);
    switchedOn(n, "left", id);
    return { n, id };
  };
  it("brought straight down on the top of his head: the shop hears use.clippers.newhair.sal, once, and neither use.clippers.bald.sal nor use.clippers.sides.sal", () => {
    const { n, id } = grownThenClippers();
    const got = ledOver(n, "left", id, "Sal", downOnCrown(n.world, "Sal", 0.3), 60);
    expect(got.events, got.told).toEqual(["use.clippers.newhair.sal"]);
    expect(n.world.shop.hair.salNewHairCut, got.told).toBe(true);
    expectOneCut(got);
  });
  it("brought down on the top of his head and run down to his side, never off his head: one cut of the new hair, and no second cut where the bald top met the grey", () => {
    const { n, id } = grownThenClippers();
    const side = nearSide(n.world, "Sal");
    const top = n.world.men.Sal.headDrawn!.halfM[1];
    const way: Vec3[] = [[0, top + 0.3, 0], ...[90, 75, 60, 45, 30, 15].map((deg) => onArc(n.world, "Sal", side, deg, 0.02)), onArc(n.world, "Sal", side, 15, 0.3)];
    const got = ledOver(n, "left", id, "Sal", way, 30);
    // B11140: one cut of the new hair; where the blade leaves it for his skin it is heard to slide (use.clippers.skin.sal).
    expect(got.events[0], got.told).toBe("use.clippers.newhair.sal");
    expect(got.events.filter((e) => e !== "use.clippers.newhair.sal" && e !== "use.clippers.skin.sal"), got.told).toEqual([]);
    expect(got.events.filter((e) => e === "use.clippers.newhair.sal").length, got.told).toBe(1);
    expectOneCut(got);
  });
  it("B11140: brought down on the top of his head and run down over his brow to his face, never off his head, after the tonic: the new hair is cut once, his skin is heard after it, and clip.cut is stopped where the blade left the new hair while clip.buzz runs on", () => {
    const { n, id } = grownThenClippers();
    const top = n.world.men.Sal.headDrawn!.halfM[1];
    hairThenOff(n, id, "Sal", [[0, top + 0.3, 0], ...[90, 70, 50, 30, 10, -10].map((deg) => onArc(n.world, "Sal", 1, deg, 0.02, 0))], "use.clippers.newhair.sal", ["use.clippers.skin.sal"]);
    expect(n.world.shop.hair.salNewHairCut).toBe(true);
  });
  it("B11140: brought in at his cheek, after the tonic: the shop hears use.clippers.skin.sal alone and the new hair is not cut (world.shop.hair.salNewHairCut stays false)", () => {
    const { n, id } = grownThenClippers();
    const got = ledOver(n, "left", id, "Sal", inAtFace(n.world, "Sal", 0.08, -0.02, 0.3), 60);
    expect(got.events, got.told).toEqual(["use.clippers.skin.sal"]);
    expect(n.world.shop.hair.salNewHairCut, got.told).toBe(false);
    expect(got.sound, got.told).toEqual([]);
  });
});

describe("B11140: running clippers on a man's skin, by the hand, cut no hair (kit/13-SHOP.md, section 6: \"The clippers cut hair and nothing else: on skin or cloth they buzz, slide off and leave no mark\"; script/shop_events.json: use.clippers.skin.<man>)", () => {
  it("Sal, before the tonic, brought in at his cheek: the shop hears use.clippers.skin.sal alone and the grey is not cut (world.shop.hair.salSidesCut stays false)", () => {
    const { n, id } = withRunningClippers();
    const got = ledOver(n, "left", id, "Sal", inAtFace(n.world, "Sal", 0.08, -0.02, 0.3), 60);
    expect(got.events, got.told).toEqual(["use.clippers.skin.sal"]);
    expect(n.world.shop.hair.salSidesCut, got.told).toBe(false);
    expect(got.sound, got.told).toEqual([]);
  });
  it("Vince, brought in at his cheek: the shop hears use.clippers.skin.vince alone and his hair is not cut (world.shop.hair.vinceHairCut stays false)", () => {
    const { n, id } = withRunningClippers();
    const got = ledOver(n, "left", id, "Vince", inAtFace(n.world, "Vince", nearSide(n.world, "Vince") * 0.06, -0.05, 0.3), 60);
    expect(got.events, got.told).toEqual(["use.clippers.skin.vince"]);
    expect(n.world.shop.hair.vinceHairCut, got.told).toBe(false);
    expect(got.sound, got.told).toEqual([]);
  });
  it("Donnie, brought in at his forehead: the shop hears use.clippers.skin.donnie alone; his mullet is not cut and his mustache is whole", () => {
    const { n, id } = withRunningClippers();
    const got = ledOver(n, "left", id, "Donnie", inAtFace(n.world, "Donnie", 0, 0.06, 0.3), 60);
    expect(got.events, got.told).toEqual(["use.clippers.skin.donnie"]);
    expect(n.world.shop.hair.donnieMulletCut, got.told).toBe(false);
    expect(n.world.shop.hair.donnieMustacheWhole, got.told).toBe(true);
    expect(got.sound, got.told).toEqual([]);
  });
  it("Sal, before the tonic, brought in at his cheek and run round his head to behind his ear, never off his head: his skin is heard first, the grey is cut once, and nothing of his bald top", () => {
    const { n, id } = withRunningClippers();
    const side = nearSide(n.world, "Sal");
    const way: Vec3[] = [onArc(n.world, "Sal", side, 20, 0.3, 30), ...[30, 55, 80, 105, 130].map((round) => onArc(n.world, "Sal", side, 20, 0.02, round)), onArc(n.world, "Sal", side, 20, 0.3, 130)];
    const got = ledOver(n, "left", id, "Sal", way, 30);
    expect(got.events[0], got.told).toBe("use.clippers.skin.sal");
    expect(got.events.filter((e) => e === "use.clippers.sides.sal").length, got.told).toBe(1);
    expect(got.events.filter((e) => e !== "use.clippers.sides.sal" && e !== "use.clippers.skin.sal"), got.told).toEqual([]);
    expect(n.world.shop.hair.salSidesCut, got.told).toBe(true);
    expectOneCut(got);
  });
});

describe("running clippers on Vince and on Donnie, by the hand: each man's own events, and none of Sal's", () => {
  it("B11140, Vince: brought down on the top of his head and run down over his brow to his face, never off his head: his hair is cut once, his skin is heard after it, and the cut's voice (clip.cut) is stopped there while the motor's (clip.buzz) runs on", () => {
    const { n, id } = withRunningClippers();
    const top = n.world.men.Vince.headDrawn!.halfM[1];
    hairThenOff(n, id, "Vince", [[0, top + 0.3, 0], ...[90, 70, 50, 30, 10, -10].map((deg) => onArc(n.world, "Vince", 1, deg, 0.02, 0))], "use.clippers.hair.vince", ["use.clippers.skin.vince"]);
    expect(n.world.shop.hair.vinceHairCut).toBe(true);
  });
  it("B11140, Donnie: brought down on the top of his head and run down to his brow, never off his head: his mullet is cut once, his skin is heard after it, the cut's voice is stopped there, the motor's runs on, and his mustache is whole", () => {
    const { n, id } = withRunningClippers();
    const top = n.world.men.Donnie.headDrawn!.halfM[1];
    hairThenOff(n, id, "Donnie", [[0, top + 0.3, 0], ...[90, 80, 70, 60, 50, 40, 30].map((deg) => onArc(n.world, "Donnie", 1, deg, 0, 0))], "use.clippers.mullet.donnie", ["use.clippers.skin.donnie"]);
    expect(n.world.shop.hair.donnieMustacheWhole).toBe(true);
  });
  it("Vince: brought straight down on the top of his head, the shop hears use.clippers.hair.vince once; taken off his head and brought down again, use.clippers.skin.vince once", () => {
    const { n, id } = withRunningClippers();
    const first = ledOver(n, "left", id, "Vince", downOnCrown(n.world, "Vince", 0.3), 60);
    expect(first.events, first.told).toEqual(["use.clippers.hair.vince"]);
    expectOneCut(first);
    expect(n.world.shop.hair.vinceHairCut, first.told).toBe(true);
    const second = ledOver(n, "left", id, "Vince", downOnCrown(n.world, "Vince", 0.3), 60);
    expect(second.events, second.told).toEqual(["use.clippers.skin.vince"]);
    expect(second.sound, second.told).toEqual([]);
  });
  it("Donnie: brought straight down on the top of his head, the shop hears use.clippers.mullet.donnie once; taken off his head and brought down again, use.clippers.skin.donnie once; his mustache is whole", () => {
    const { n, id } = withRunningClippers();
    const first = ledOver(n, "left", id, "Donnie", downOnCrown(n.world, "Donnie", 0.3), 60);
    expect(first.events, first.told).toEqual(["use.clippers.mullet.donnie"]);
    expectOneCut(first);
    const second = ledOver(n, "left", id, "Donnie", downOnCrown(n.world, "Donnie", 0.3), 60);
    expect(second.events, second.told).toEqual(["use.clippers.skin.donnie"]);
    expect(second.sound, second.told).toEqual([]);
    expect(n.world.shop.hair.donnieMustacheWhole, second.told).toBe(true);
  });
});
