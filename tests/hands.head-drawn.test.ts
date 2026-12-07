// THE PLAYER'S HAND STOPS AT A MAN'S HEAD AS IT IS DRAWN (the lead's B2928, 3).
//
// The hands' ball of a man's head stands at world.men.<man>.head (tests/hands.head-ball.test.ts). MEASURED Dec 7,
// 2026 (night.later, seed 1987, ticks 1 to 400, both tiers): that slice does not stand on the head as the built man
// is drawn: Sal's lies a mean 185.7 mm from the drawn head's middle (Sal's second's reading), Vince's 61.8 mm and
// Donnie's 60.5 mm, and it moves up to 388, 227 and 228 mm in one tick where the drawn heads move 52, 19 and 16.
//
// THE DRAWN HEAD'S MIDDLE, the same meaning on both tiers and as Sal's second's row takes it: the middle of the box
// of the head's points at rest (Sal: src/scenes/sal/built/places.json, head.centre; Vince, Donnie: the box of the
// head file's meshes "head" and "hair" with no shape on), put once into the head root's own axes and carried each
// tick by the head's root as the built man is drawn on that tick.
//
// THE ROW, each man, both tiers: the right wrist is led in LEAD ticks to PRESS_M inside the drawn head's middle
// (from above and the player's side) and pressed there, the place following the drawn head each tick, for TICKS
// ticks. On every one of them the nearest point of the solid hand (its wrist, palm, tips and knuckles, each with its
// own radius) stands at the surface of the ball round the DRAWN head, within WITHIN_M: no further out, no
// further in. The ball's radius is the port's own for that man.
//
// THE POINT THE BALL IS READ ROUND (the lead's B2942, 2): the men's builders write world.men.<man>.headDrawn
// { p, radiusM }, and the hands' ball reads it by that name (src/hands/table-port.ts). When a man's row carries
// it, the row takes headDrawn.p on the first pressed tick, puts it once into the head root's own axes and carries
// it by the head's root as drawn (so a slice that does not ride the drawn head fails), and asks that it lies
// within OWN_M of the box's middle (the neck in or out moves a box's middle; a point outside the head does not
// pass). While a man's row carries no headDrawn the point is the box's middle and the ball stands on the old
// slice: NOT MET, red, until the men's commits write headDrawn.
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
const MEN: Man[] = ["Sal", "Vince", "Donnie"];
const LEAD = 20;
const TICKS = 400;
const PRESS_M = 0.03;
const WITHIN_M = 0.01;
/** headDrawn.p lies within this of the middle of the box of the head's points, metres. */
const OWN_M = 0.06;
/** The player's eyes in the seat, metres: the press comes from between straight above and this side. */
const SEAT: Vec3 = [0, 1.3, 0.9];
const mm = (m: number): string => (m * 1000).toFixed(1);

interface Drawn {
  root: THREE.Object3D;
  headRoot: THREE.Object3D;
  own: THREE.Vector3;
  drawAt(world: Readonly<World>, tick: number): unknown;
}

const menFile = (man: Man, part: string, tier: Tier): string => repoPath("public", "assets", "men", `${man.toLowerCase()}-${part}.${tier}.glb`);

const join = async (man: Man, tier: Tier): Promise<Drawn> => {
  if (man === "Sal") {
    const sal = await joinFromDisk(tier);
    placesOf(sal, { body: "", head: "" });
    sal.root.updateMatrixWorld(true);
    const own = sal.head.root.worldToLocal(new THREE.Vector3(salPlaces.head.centre[0], salPlaces.head.centre[1], salPlaces.head.centre[2]));
    seatSal(sal, config);
    return { root: sal.root, headRoot: sal.head.root, own, drawAt: (w, t) => sal.drawAt(w as never, t) };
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
  return { root: built.root, headRoot: head.root, own: box.getCenter(new THREE.Vector3()), drawAt: (w, t) => built.drawAt(w, t) };
};

const pressed = async (man: Man, tier: Tier) => {
  const drawnMan = await join(man, tier);
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  const drawn = new THREE.Vector3();
  const draw = (): void => {
    drawnMan.drawAt(world, world.tick);
    drawnMan.root.updateMatrixWorld(true);
    drawn.copy(drawnMan.own).applyMatrix4(drawnMan.headRoot.matrixWorld);
  };
  draw();
  let n = 0;
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      // the place: PRESS_M from the drawn head's middle, toward halfway between straight up and the player's seat
      const s = [SEAT[0] - drawn.x, SEAT[1] - drawn.y, SEAT[2] - drawn.z];
      const sl = Math.hypot(s[0]!, s[1]!, s[2]!) || 1;
      const d = [s[0]! / sl, s[1]! / sl + 1, s[2]! / sl];
      const dl = Math.hypot(d[0]!, d[1]!, d[2]!) || 1;
      const to: Vec3 = [drawn.x + (d[0]! / dl) * PRESS_M, drawn.y + (d[1]! / dl) * PRESS_M, drawn.z + (d[2]! / dl) * PRESS_M];
      const u = Math.min(1, (n + 1) / LEAD);
      const hand = inputs.hands.right;
      const p = hand.wrist.p;
      hand.wrist = { p: [p[0] + (to[0] - p[0]) * u, p[1] + (to[1] - p[1]) * u, p[2] + (to[2] - p[2]) * u], q: hand.wrist.q };
      n++;
      return inputs;
    },
  } as unknown as InputSource;
  night.setSource(source);
  night.engine.step(LEAD);
  draw();
  // headDrawn by name, when his row carries it: its place in the head root's own axes, taken once
  const madeOf = (): { p: Vec3; radiusM: number } | undefined => (world.men[man] as unknown as { headDrawn?: { p: Vec3; radiusM: number } }).headDrawn;
  const first = madeOf();
  const named = first !== undefined;
  let ownOff = 0;
  if (first) {
    const own = drawnMan.headRoot.worldToLocal(new THREE.Vector3(first.p[0], first.p[1], first.p[2]));
    ownOff = own.distanceTo(drawnMan.own);
    drawnMan.own.copy(own);
    draw();
  }
  const ball = tablePort.solids(world).find((x) => x.name === `${man}.head`);
  const r = ball && ball.kind === "ball" ? ball.r : NaN;
  let out = 0;
  let outTick = 0;
  let inn = 0;
  let innTick = 0;
  let sum = 0;
  let off = 0;
  let byHim = 0;
  let sliceFar = 0;
  for (let i = 0; i < TICKS; i++) {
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
    let nearest = Infinity;
    for (const b of balls) nearest = Math.min(nearest, Math.hypot(b.c[0] - drawn.x, b.c[1] - drawn.y, b.c[2] - drawn.z) - b.r);
    const gap = nearest - r;
    sum += Math.abs(gap);
    if (Math.abs(gap) > WITHIN_M) off++;
    if (gap > out) [out, outTick] = [gap, world.tick];
    if (-gap > inn) [inn, innTick] = [-gap, world.tick];
    const h = world.men[man].head;
    if (h) sliceFar = Math.max(sliceFar, Math.hypot(h[0] - drawn.x, h[1] - drawn.y, h[2] - drawn.z));
  }
  return { r, off, out, outTick, inn, innTick, mean: sum / TICKS, byHim, sliceFar, named, ownOff };
};

const onDisk = (tier: Tier): boolean => builtOnDisk(tier);

describe.skipIf(!onDisk("rough") || !onDisk("film"))("a hand pressed at a man's head as it is drawn (night.later, seed 1987)", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: stops at the surface of the ball round the drawn head's middle, within 10 mm, on every one of 400 ticks`, { timeout: 120_000 }, async () => {
      await readTheList();
      const rows: { man: Man; g: Awaited<ReturnType<typeof pressed>> }[] = [];
      for (const man of MEN) rows.push({ man, g: await pressed(man, tier) });
      for (const { man, g } of rows)
        console.log(
          `[head-drawn] ${tier} ${man}: the ball's radius ${g.r.toFixed(4)} m; of ${TICKS} ticks pressed, the hand's nearest point over ${WITHIN_M * 1000} mm from the ball's surface round the drawn middle on ${g.off}; ` +
            `most outside it ${mm(g.out)} mm (tick ${g.outTick}), most inside it ${mm(g.inn)} mm (tick ${g.innTick}), mean ${mm(g.mean)} mm; held back by him on ${g.byHim}; the slice world.men.${man}.head from the drawn point at most ${mm(g.sliceFar)} mm; ` +
            (g.named ? `headDrawn is written, ${mm(g.ownOff)} mm from the box's middle` : "his row carries no headDrawn: the point is the box's middle and the ball stands on the old slice") +
            `: ${g.off === 0 && g.named && g.ownOff <= OWN_M ? "MET" : "NOT MET"}`,
        );
      for (const { man, g } of rows) expect(g.named, `${tier} ${man}: world.men.${man}.headDrawn is written (NOT MET until the men's commits)`).toBe(true);
      for (const { man, g } of rows) expect(g.ownOff, `${tier} ${man}: headDrawn.p from the middle of the box of his head's points, metres`).toBeLessThanOrEqual(OWN_M);
      for (const { man, g } of rows)
        expect(g.off, `${tier} ${man}: ticks of ${TICKS} on which the pressed hand's nearest point is over ${WITHIN_M * 1000} mm from the surface of the ball round his drawn head (most outside ${mm(g.out)} mm at tick ${g.outTick}, most inside ${mm(g.inn)} mm at tick ${g.innTick})`).toBe(0);
    });
  }
});
