// THE PLAYER'S HAND STOPS AT A MAN'S HEAD AS IT IS DRAWN (the lead's B2928 (3), B2948, B2951).
//
// The hands' solid of a man's head stood at world.men.<man>.head (tests/hands.head-ball.test.ts). MEASURED Dec 7,
// 2026 (night.later, seed 1987, ticks 1 to 400, both tiers): that slice does not stand on the head as the built man
// is drawn: Sal's lies a mean 185.7 mm from the drawn head's middle (Sal's second's reading), Vince's 61.8 mm and
// Donnie's 60.5 mm, and it moves up to 388, 227 and 228 mm in one tick where the drawn heads move 52, 19 and 16.
//
// THE FORM (B2948): the men's builders write world.men.<man>.headDrawn = { p, q, halfM }, with radiusM beside them
// as the least half size: the middle of the drawn skin on the tick, the drawn head's turn and the half sizes in the
// head's own axes. Not a ball: an ellipsoid, and the hands' solid reads it by that name (src/hands/table-port.ts,
// src/hands/egg.ts).
//
// THE HEAD AS DRAWN, read here from the built man and from no slice: the box of the head's points at rest (Sal:
// src/scenes/sal/built/places.json, head.centre and head.halfSize, the neck's skirt left out; Vince, Donnie: the
// box of the head file's meshes "head" and "hair" with no shape on, THE NECK IN), put once into the head root's
// own axes and carried each tick by the head's root as the built man is drawn on that tick.
//
// THE ELLIPSOID THE ROWS ARE READ AGAINST: when a man's row carries headDrawn, its p, q and halfM as they stand
// on the first pressed tick are put once into the head root's own axes and carried from there on by the head's
// root as drawn (so a slice that does not ride the drawn head fails); p must lie within OWN_M of the box's
// middle (the neck in or out moves a box's middle; a point outside the head does not pass). While his row carries
// no headDrawn it is the ellipsoid in the box, and the solid stands on the old slice: NOT MET, red, until the
// men's commits write headDrawn.
//
// THE ROWS (B2951 (1)), each man, both tiers, at the crown, at a temple and at the nape (B2948): the right wrist
// is led in LEAD ticks to PRESS_M inside the ellipsoid's skin at that place and pressed there, the place following
// the drawn head each tick, for TICKS ticks. On every one of them, no tick left out, the nearest point of the solid
// hand (its wrist, palm, tips and knuckles, each with its own radius) stands
//   (i)  within WITHIN_M of the skin of the ellipsoid of the TICK BEFORE, as headDrawn's own sum gave it: the
//        hands step before the men (src/core/systems.ts), so the tick before's is the one the hands can know,
//        and this is what the hands can promise. Where the row carries headDrawn.next { p, q } (B2972, 2: the
//        head as drawn one tick on, summed by the man's own system), the tick before's next is that sum: it is
//        what the leaf reads (src/hands/table-port.ts), and the row's print says on how many ticks it was read;
//   (ii) never more than INSIDE_M inside the ellipsoid round the drawn head of THE SAME tick: the cost of that
//        order, as a number. (Sal's drawn head moves up to 52 mm in one tick; when that is mended, B2951 (2),
//        INSIDE_M comes down to 20 mm.)
//
// TWO READINGS, NOT BARS: the same as (i) against the ellipsoid carried by the drawn head of the tick before
// (what the slice's own distance from the draw adds); and how far the ellipsoid's skin stands from the drawn meshes' outermost face along each of
// the three places' lines (a ray from outside toward the middle, at rest): a head is not an ellipsoid.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Vec3, World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { HAND, handPoints } from "../src/hands/skeleton";
import { rot } from "../src/hands/math";
import { scriptedHands } from "../src/hands/sources/scripted";
import type { HandsMore } from "../src/hands/state";
import { tablePort } from "../src/hands/table-port";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { seatSal } from "../src/scenes/sal/built/man";
import salPlaces from "../src/scenes/sal/built/places.json";
import { placesOf } from "../src/scenes/sal/built/places.tool";
import { builtOnDisk, joinFromDisk, lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

type Man = "Sal" | "Vince" | "Donnie";
type Tier = "rough" | "film";
type Place = "crown" | "temple" | "nape";
const MEN: Man[] = ["Sal", "Vince", "Donnie"];
const PLACES: Place[] = ["crown", "temple", "nape"];
const LEAD = 20;
const TICKS = 400;
const PRESS_M = 0.03;
/** (i): the hand's nearest point from the skin of the ellipsoid round the drawn head of the tick before, metres. */
const WITHIN_M = 0.01;
/** (ii): the most the hand's nearest point may stand inside the ellipsoid round the drawn head of the same tick, metres. */
const INSIDE_M = 0.03;
/** headDrawn.p lies within this of the middle of the box of the head's points, metres. */
const OWN_M = 0.06;
/** The player's eyes in the seat, metres: the temple pressed is the one on this side. */
const SEAT: Vec3 = [0, 1.3, 0.9];
const mm = (m: number): string => (m * 1000).toFixed(1);

interface Drawn {
  root: THREE.Object3D;
  headRoot: THREE.Object3D;
  /** The ellipsoid in the head root's own axes: its middle, its turn from the root's, its half sizes in metres. */
  own: THREE.Vector3;
  ownQ: THREE.Quaternion;
  half: THREE.Vector3;
  drawAt(world: Readonly<World>, tick: number): unknown;
}
interface Egg {
  c: THREE.Vector3;
  q: THREE.Quaternion;
  half: THREE.Vector3;
}

const menFile = (man: Man, part: string, tier: Tier): string => repoPath("public", "assets", "men", `${man.toLowerCase()}-${part}.${tier}.glb`);

const rootTurn = (o: THREE.Object3D): { q: THREE.Quaternion; s: THREE.Vector3 } => {
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3();
  o.matrixWorld.decompose(new THREE.Vector3(), q, s);
  return { q, s };
};

const join = async (man: Man, tier: Tier): Promise<Drawn> => {
  if (man === "Sal") {
    const sal = await joinFromDisk(tier);
    placesOf(sal, { body: "", head: "" });
    sal.root.updateMatrixWorld(true);
    const own = sal.head.root.worldToLocal(new THREE.Vector3(salPlaces.head.centre[0], salPlaces.head.centre[1], salPlaces.head.centre[2]));
    // the box of places.json lies along the room's axes with the man at rest
    const ownQ = rootTurn(sal.head.root).q.invert();
    const half = new THREE.Vector3(salPlaces.head.halfSize[0], salPlaces.head.halfSize[1], salPlaces.head.halfSize[2]);
    seatSal(sal, config);
    return { root: sal.root, headRoot: sal.head.root, own, ownQ, half, drawAt: (w, t) => sal.drawAt(w as never, t) };
  }
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const b = await parseGlb(menFile(man, "body", tier));
  const h = await parseGlb(menFile(man, "head", tier));
  const head = headOf(man, tier, h.scene);
  const built = (man === "Donnie"
    ? joinDonnie({ config, body: b.scene, animations: b.animations, head, lines } as never)
    : joinVince({ config, body: b.scene, animations: b.animations, tier, head, lines } as never)) as unknown as { root: THREE.Object3D; drawAt(w: unknown, t: number): unknown };
  if (man === "Donnie") seatDonnie(built as never, config);
  else seatVince(built as never, config);
  built.root.updateMatrixWorld(true);
  const box = new THREE.Box3();
  const p = new THREE.Vector3();
  head.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || (mesh.name !== "head" && mesh.name !== "hair")) return;
    const at = mesh.geometry.getAttribute("position");
    for (let i = 0; i < at.count; i++) box.expandByPoint(head.root.worldToLocal(mesh.localToWorld(p.fromBufferAttribute(at, i))));
  });
  if (box.isEmpty()) throw new Error(`${man} ${tier}: the head file holds no mesh named head`);
  const half = box.getSize(new THREE.Vector3()).multiplyScalar(0.5).multiply(rootTurn(head.root).s);
  return { root: built.root, headRoot: head.root, own: box.getCenter(new THREE.Vector3()), ownQ: new THREE.Quaternion(), half, drawAt: (w, t) => built.drawAt(w, t) };
};

/** The distance from a point to the ellipsoid's skin, the long way (the nearest point of the skin, by halving): under 0 inside. */
const farFromSkin = (egg: Egg, at: Vec3, scratch: THREE.Vector3, back: THREE.Quaternion): number => {
  const l = scratch.set(at[0], at[1], at[2]).sub(egg.c).applyQuaternion(back.copy(egg.q).invert());
  const h = [egg.half.x, egg.half.y, egg.half.z];
  const v = [l.x, l.y, l.z];
  const f = (t: number): number => {
    let s = 0;
    for (let i = 0; i < 3; i++) s += (h[i]! * v[i]!) ** 2 / (t + h[i]! ** 2) ** 2;
    return s - 1;
  };
  const inside = f(0) < 0;
  let lo = inside ? -(Math.min(...h) ** 2) + 1e-12 : 0;
  let hi = inside ? 0 : Math.hypot(v[0]!, v[1]!, v[2]!) * Math.max(...h) + 1;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) > 0) lo = mid;
    else hi = mid;
  }
  const t = (lo + hi) / 2;
  const d = Math.hypot(...[0, 1, 2].map((i) => v[i]! - (h[i]! ** 2 * v[i]!) / (t + h[i]! ** 2)));
  return inside ? -d : d;
};

const pressed = (drawnMan: Drawn, man: Man, place: Place) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  const now: Egg = { c: new THREE.Vector3(), q: new THREE.Quaternion(), half: drawnMan.half };
  const before: Egg = { c: new THREE.Vector3(), q: new THREE.Quaternion(), half: drawnMan.half };
  const draw = (): void => {
    drawnMan.drawAt(world, world.tick);
    drawnMan.root.updateMatrixWorld(true);
    now.c.copy(drawnMan.own).applyMatrix4(drawnMan.headRoot.matrixWorld);
    now.q.copy(rootTurn(drawnMan.headRoot).q).multiply(drawnMan.ownQ);
  };
  draw();
  // the place's line in the ellipsoid's own axes: which axis, and which way along it
  let axis = 0;
  let sign = 1;
  const lineOf = (): THREE.Vector3 => new THREE.Vector3(axis === 0 ? sign : 0, axis === 1 ? sign : 0, axis === 2 ? sign : 0).applyQuaternion(now.q);
  const pick = (): void => {
    const ax = [0, 1, 2].map((i) => new THREE.Vector3(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0).applyQuaternion(now.q));
    const most = (d: THREE.Vector3, of: number[]): number => of.reduce((a, i) => (Math.abs(ax[i]!.dot(d)) > Math.abs(ax[a]!.dot(d)) ? i : a), of[0]!);
    const up = new THREE.Vector3(0, 1, 0);
    const outward = new THREE.Vector3(now.c.x, 0, now.c.z).normalize();
    const seat = new THREE.Vector3(SEAT[0], SEAT[1], SEAT[2]).sub(now.c);
    const crown = most(up, [0, 1, 2]);
    const rest = [0, 1, 2].filter((i) => i !== crown);
    const nape = most(outward, rest);
    const temple = rest.find((i) => i !== nape)!;
    axis = place === "crown" ? crown : place === "nape" ? nape : temple;
    sign = Math.sign(ax[axis]!.dot(place === "crown" ? up : place === "nape" ? outward : seat)) || 1;
  };
  pick();
  let n = 0;
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      // the place: PRESS_M inside the skin of the ellipsoid round the drawn head, on the place's line
      const reach = [now.half.x, now.half.y, now.half.z][axis]! - PRESS_M;
      const to = lineOf().multiplyScalar(reach).add(now.c);
      const u = Math.min(1, (n + 1) / LEAD);
      const hand = inputs.hands.right;
      const p = hand.wrist.p;
      hand.wrist = { p: [p[0] + (to.x - p[0]) * u, p[1] + (to.y - p[1]) * u, p[2] + (to.z - p[2]) * u], q: hand.wrist.q };
      n++;
      return inputs;
    },
  } as unknown as InputSource;
  night.setSource(source);
  night.engine.step(LEAD);
  draw();
  // headDrawn by name, when his row carries it: put once into the head root's own axes
  type Made = { p: Vec3; q?: [number, number, number, number]; halfM?: Vec3; radiusM: number; next?: { p: Vec3; q?: [number, number, number, number] } };
  const first = (world.men[man] as unknown as { headDrawn?: Made }).headDrawn;
  const named = first !== undefined;
  const form = first ? (first.q && first.halfM ? "p, q, halfM" : "p and radiusM alone") : "none";
  let ownOff = 0;
  if (first) {
    const boxMiddle = drawnMan.own.clone().applyMatrix4(drawnMan.headRoot.matrixWorld);
    ownOff = boxMiddle.distanceTo(new THREE.Vector3(first.p[0], first.p[1], first.p[2]));
    drawnMan.own.copy(drawnMan.headRoot.worldToLocal(new THREE.Vector3(first.p[0], first.p[1], first.p[2])));
    if (first.q && first.halfM) {
      drawnMan.ownQ.copy(rootTurn(drawnMan.headRoot).q.invert().multiply(new THREE.Quaternion(first.q[0], first.q[1], first.q[2], first.q[3]).normalize()));
      drawnMan.half.set(first.halfM[0], first.halfM[1], first.halfM[2]);
    } else {
      drawnMan.half.setScalar(first.radiusM);
    }
    draw();
    pick();
  }
  // the reading: the drawn meshes' outermost face on the place's line, against the ellipsoid's skin
  const line = lineOf();
  const ray = new THREE.Raycaster(line.clone().multiplyScalar(1).add(now.c), line.clone().negate(), 0, 1);
  const hit = ray.intersectObject(drawnMan.headRoot, true)[0];
  const skinGap = hit ? [now.half.x, now.half.y, now.half.z][axis]! - (1 - hit.distance) : NaN;
  const solid = tablePort.solids(world).find((x) => x.name === `${man}.head`);
  const r = solid && solid.kind === "ball" ? solid.r : NaN;
  const egg = !!(solid && solid.kind === "ball" && solid.q && solid.half);
  const scratch = new THREE.Vector3();
  const back = new THREE.Quaternion();
  let offBefore = 0;
  let offDrawn = 0;
  let farDrawn = 0;
  const sum: Egg | null = egg ? { c: new THREE.Vector3(), q: new THREE.Quaternion(), half: new THREE.Vector3() } : null;
  let out = 0;
  let outTick = 0;
  let inn = 0;
  let innTick = 0;
  let total = 0;
  let deep = 0;
  let deepTick = 0;
  let overDeep = 0;
  let byHim = 0;
  let nextRead = 0;
  for (let i = 0; i < TICKS; i++) {
    before.c.copy(now.c);
    before.q.copy(now.q);
    // headDrawn's own sum as it stands before the step: the one the hands read on this tick
    const made = (world.men[man] as unknown as { headDrawn?: Made }).headDrawn;
    if (sum && made?.q && made.halfM) {
      // headDrawn.next (B2972, 2), where it is written: the head one tick on, which the leaf reads in their place
      const np = made.next && made.next.p.every((v) => Number.isFinite(v)) ? made.next.p : made.p;
      const nq = made.next && np === made.next.p && made.next.q && made.next.q.every((v) => Number.isFinite(v)) ? made.next.q : made.q;
      if (np !== made.p) nextRead++;
      sum.c.set(np[0], np[1], np[2]);
      sum.q.set(nq[0], nq[1], nq[2], nq[3]).normalize();
      sum.half.set(made.halfM[0], made.halfM[1], made.halfM[2]);
    }
    night.engine.step(1);
    draw();
    const more = (world.hands as unknown as { more: HandsMore }).more.right;
    if (more.blockedBy && more.blockedBy.man === man) byHim++;
    const hand = world.hands.right;
    const pts = handPoints("right", hand.wrist, hand.pinch, hand.curl);
    const palm = rot(hand.wrist.q, HAND.palmCollider);
    const balls: { c: Vec3; r: number }[] = [
      { c: hand.wrist.p, r: HAND.wristRadius },
      { c: [hand.wrist.p[0] + palm[0], hand.wrist.p[1] + palm[1], hand.wrist.p[2] + palm[2]], r: HAND.palmRadius },
      ...pts.tips.map((c) => ({ c, r: HAND.tipRadius })),
      ...pts.knuckles.map((c) => ({ c, r: HAND.knuckleRadius })),
    ];
    let gapBefore = Infinity;
    let gapDrawn = Infinity;
    let gapNow = Infinity;
    for (const b of balls) {
      gapBefore = Math.min(gapBefore, farFromSkin(sum ?? before, b.c, scratch, back) - b.r);
      gapDrawn = Math.min(gapDrawn, farFromSkin(before, b.c, scratch, back) - b.r);
      gapNow = Math.min(gapNow, farFromSkin(now, b.c, scratch, back) - b.r);
    }
    if (Math.abs(gapDrawn) > WITHIN_M) offDrawn++;
    farDrawn = Math.max(farDrawn, Math.abs(gapDrawn));
    total += Math.abs(gapBefore);
    if (Math.abs(gapBefore) > WITHIN_M) offBefore++;
    if (gapBefore > out) [out, outTick] = [gapBefore, world.tick];
    if (-gapBefore > inn) [inn, innTick] = [-gapBefore, world.tick];
    if (-gapNow > deep) [deep, deepTick] = [-gapNow, world.tick];
    if (-gapNow > INSIDE_M) overDeep++;
  }
  return { r, egg, offBefore, out, outTick, inn, innTick, mean: total / TICKS, offDrawn, farDrawn, deep, deepTick, overDeep, byHim, nextRead, named, form, ownOff, skinGap, half: [now.half.x, now.half.y, now.half.z] };
};

const onDisk = (tier: Tier): boolean => builtOnDisk(tier);

describe.skipIf(!onDisk("rough") || !onDisk("film"))("a hand pressed at a man's head as it is drawn (night.later, seed 1987)", () => {
  for (const tier of ["rough", "film"] as const) {
    for (const place of PLACES) {
      it(`${tier}, the ${place}: on every one of 400 ticks within 10 mm of the skin of headDrawn's ellipsoid of the tick before, and never over 30 mm inside the ellipsoid round the drawn head of the same tick (the men's necks in their boxes, Sal's out)`, { timeout: 120_000 }, async () => {
        await readTheList();
        const rows: { man: Man; g: ReturnType<typeof pressed> }[] = [];
        for (const man of MEN) rows.push({ man, g: pressed(await join(man, tier), man, place) });
        for (const { man, g } of rows)
          console.log(
            `[head-drawn] ${tier} ${man} ${place}: headDrawn ${g.named ? `is written (${g.form}), ${mm(g.ownOff)} mm from the box's middle` : "is not written: read against the ellipsoid in the box, the solid on the old slice"}; ` +
              `half sizes ${g.half.map((v) => v.toFixed(4)).join(", ")} m, the hands' solid ${g.egg ? "an ellipsoid" : `a ball of ${g.r.toFixed(4)} m`}; of ${TICKS} ticks pressed, ` +
              `(i) over ${WITHIN_M * 1000} mm from the skin of the tick before's${g.egg ? " as its own sum gave it" : ""} (headDrawn.next read on ${g.nextRead} of ${TICKS}) on ${g.offBefore} (most outside ${mm(g.out)} mm at tick ${g.outTick}, most inside ${mm(g.inn)} mm at tick ${g.innTick}, mean ${mm(g.mean)} mm); ` +
              `(ii) over ${INSIDE_M * 1000} mm inside the same tick's on ${g.overDeep} (most ${mm(g.deep)} mm at tick ${g.deepTick}); held back by him on ${g.byHim}; ` +
              `readings: against the ellipsoid carried by the drawn head of the tick before, over ${WITHIN_M * 1000} mm on ${g.offDrawn}, most ${mm(g.farDrawn)} mm; the ellipsoid's skin stands ${mm(g.skinGap)} mm outside the drawn meshes' outermost face on this line` +
              `: ${g.offBefore === 0 && g.overDeep === 0 && g.named && g.egg && g.ownOff <= OWN_M ? "MET" : "NOT MET"}`,
          );
        for (const { man, g } of rows) expect(g.named, `${tier} ${man}: world.men.${man}.headDrawn is written (NOT MET until the men's commits)`).toBe(true);
        for (const { man, g } of rows) expect(g.egg, `${tier} ${man}: headDrawn carries q and halfM and the hands' solid is the ellipsoid (it carries ${g.form})`).toBe(true);
        for (const { man, g } of rows) expect(g.ownOff, `${tier} ${man}: headDrawn.p from the middle of the box of his head's points, metres`).toBeLessThanOrEqual(OWN_M);
        for (const { man, g } of rows)
          expect(g.offBefore, `${tier} ${man} ${place} (i): ticks of ${TICKS} on which the pressed hand's nearest point is over ${WITHIN_M * 1000} mm from the skin of the ellipsoid of the tick before as headDrawn's own sum gave it (most outside ${mm(g.out)} mm at tick ${g.outTick}, most inside ${mm(g.inn)} mm at tick ${g.innTick})`).toBe(0);
        for (const { man, g } of rows)
          expect(g.overDeep, `${tier} ${man} ${place} (ii): ticks of ${TICKS} on which it is over ${INSIDE_M * 1000} mm inside the ellipsoid round his drawn head of the same tick (most ${mm(g.deep)} mm at tick ${g.deepTick})`).toBe(0);
      });
    }
  }
});
