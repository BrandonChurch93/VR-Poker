// A TOP UP'S STACKS (the lead's B8025 item 4 (ii) and (iii), Dec 15, 2026): no banded stack is drawn in the
// air, and a top up lands where a hand can reach it (agreed with the men's builder: on the seat's own two
// piles, the lower first; his hand lets go over the middle of the two spots).
//
// Held here, on the two test nights, the world alone and the table built on a stage with no browser and no
// man's scene (the puppet can still give steps for roll change):
//   (ii)  on every tick on which a stack is in a man's hand as the world has it (where "man": made, its way not
//         begun), the table draws none without steps; compare any actual change ride to both built tiers;
//   (iii) every stack made in a man's hand goes to a place on one of its seat's two piles (the spot of
//         `moneySpots(seat).stacks`, within the piles' scatter), and of two of one bringing that go to the
//         same pile the earlier made lands first: a stack lands before the one that lies on it;
//   (a)   the men's builder's ask (Dec 15): the height a stack bound for a pile will land at is the same on
//         every tick of its way, and it is where the stack lies on the tick after its way's end (every way to
//         a pile in the night, a top up's or a won pot's): a hand may let go of it at that height at any tick.
// Printed as measures: how far each landing is from the middle of the seat's two spots across the felt, and
// from the seat's hold point. Whether a built hand reaches it is the men's to hold. Headset: UNKNOWN.
import * as THREE from "three";
import { MeshBVH } from "three-mesh-bvh";
import { parseGlb } from "../src/scenes/sal/built/testing";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage, Thing, World } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { system as tableSystem } from "../src/scenes/table";
import { holdPointOf, pathAt, pathEnd } from "../src/scenes/table/cards";
import { TABLE, moneySpots } from "../src/scenes/table/layout";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { hasGiver } from "../src/scenes/table/handsteps";
import type { SeatName } from "../src/game/events";

/** A pile's stack lies this near its spot at the most: the scatter's round (money.ts, PILE_SCATTER_M) and a hair. */
const ON_PILE_M = 0.003 + 1e-9;

const frame = (tick: number): FrameInfo => ({ tick, shutter: 0, next: null, frame: -1, seed: 0, tier: "rough", diagnostic: "none", captions: false });
const build = async (tier: "rough" | "film" = "rough"): Promise<THREE.Group> => {
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  await tableSystem.build!(stage, ctx);
  return root;
};
/** The ids of the stacks the table drew on its last draw. */
const drawnStacks = (root: THREE.Object3D): string[] => {
  const mesh = root.getObjectByName("every stack") as THREE.InstancedMesh | undefined;
  return mesh ? (mesh.userData.rows as string[]).slice(0, mesh.count) : [];
};
const inHisHand = (t: Thing): boolean => t.kind === "stack" && t.where === "man";

// The puppet can supply Sal's roll-home steps with no man built (sal/puppet/system.ts).
// A stamp by itself is not evidence. Require the active ride, its actual matrix and,
// on the same snapshots with men attached, the same matrix and the hand that carries it.
type Sample = { world: World; shown: Map<string, THREE.Matrix4> };
const matrixOf = (root: THREE.Object3D, id: string): THREE.Matrix4 | null => {
  const mesh = root.getObjectByName("every stack") as THREE.InstancedMesh | undefined;
  if (!mesh) return null;
  const ids = (mesh.userData.rows as string[]).slice(0, mesh.count);
  const row = ids.indexOf(id);
  if (row < 0) return null;
  if (ids.lastIndexOf(id) !== row) throw Error("duplicate stack " + id);
  const at = new THREE.Matrix4();
  mesh.getMatrixAt(row, at);
  mesh.updateWorldMatrix(true, false);
  return at.premultiply(mesh.matrixWorld);
};
const checkRide = (w: World, t: Thing, at: THREE.Matrix4 | null, on = drawnOnMove(w, t, w.tick)) => {
  const s = stepsOnMove(w.things.list, t);
  const why = t.id + " at " + w.tick;
  if (!at || !on || on.hidden || on.part !== "rides" || !s || s.alone ||
    t.data.mvSeat !== "Sal" || t.data.mvKind !== "change_out" || t.data.mvFromHand !== true ||
    t.data.mvAction !== "break a roll" || w.men.Sal.action !== t.data.mvAction ||
    w.men.Sal.actionSince !== t.data.mvSince || t.data.mvCut != null ||
    w.tick < s.steps.touch || w.tick > s.steps.letGo) throw Error("not a live ride: " + why);
  const p = new THREE.Vector3(...s.steps.holdAt(w.tick));
  const expected = new THREE.Matrix4().compose(p, new THREE.Quaternion(...on.q), new THREE.Vector3(1, 1, 1));
  if (!at.elements.every((x, i) => Math.abs(x - expected.elements[i]!) < 1e-6)) throw Error("off the hold: " + why);
};
// Triangles with a corner whose leading joint belongs to the right hand, posed in room space.
const handSurface = (root: THREE.Object3D, bones: THREE.Object3D[]) => {
  const points: (() => THREE.Vector3)[] = [], indices: number[] = [];
  root.traverseVisible(o => {
    if (!(o instanceof THREE.SkinnedMesh)) return;
    const { skinIndex: si, skinWeight: sw } = o.geometry.attributes;
    const index = o.geometry.index;
    const hand = Array.from({ length: si.count }, (_, i) => {
      let k = 0;
      for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j;
      return sw.getComponent(i, k) > 0 && bones.includes(o.skeleton.bones[si.getComponent(i, k)]);
    });
    const used = new Map<number, number>();
    for (let i = 0; i < (index?.count ?? si.count); i += 3) {
      const tri = [i, i + 1, i + 2].map(j => index ? index.getX(j) : j);
      if (!tri.some(j => hand[j])) continue;
      for (const j of tri) {
        if (!used.has(j)) used.set(j, points.push(() => o.getVertexPosition(j, new THREE.Vector3()).applyMatrix4(o.matrixWorld)) - 1);
        indices.push(used.get(j)!);
      }
    }
  });
  const g = new THREE.BufferGeometry().setIndex(indices);
  return () => {
    g.setFromPoints(points.map(p => p()));
    g.computeBoundingBox();
    return g;
  };
};
const verify = async (samples: Sample[]) => {
  expect(samples.length, "exercise the roll-change ride").toBeGreaterThan(0);
  for (const tier of ["rough", "film"] as const) {
    const seated = await seatThree(tier);
    const off = registerSalHandSteps(seated.men.Sal as never, config);
    try {
      const root = await build(tier);
      for (const man of Object.values(seated.men)) root.add(man.root);
      const bones: THREE.Object3D[] = [];
      seated.bones.Sal.R.traverse(b => { if ((b as THREE.Bone).isBone) bones.push(b); });
      const surface = handSurface(seated.men.Sal.root, bones);
      const left: THREE.Object3D[] = [];
      seated.bones.Sal.L.traverse(b => { if ((b as THREE.Bone).isBone) left.push(b); });
      const wrongHand = handSurface(seated.men.Sal.root, left);
      const props = await parseGlb("public/models/table/table_props." + tier + ".glb");
      const shape = props.scene.getObjectByName("tablethingbanded-stack") as THREE.Mesh;
      const stack = new MeshBVH(shape.geometry);
      let worst = 0, count = 0, direct = 0, checkedLink = false;
      for (const { world: w, shown } of samples) {
        for (const man of Object.values(seated.men)) man.drawAt(w, w.tick);
        tableSystem.draw!(w, { ...frame(w.tick), tier });
        root.updateMatrixWorld(true);
        const skin = surface();
        const touches = (at: THREE.Matrix4, hand = skin) => stack.intersectsGeometry(hand, at.clone().invert());
        const linked = (id: string, at: THREE.Matrix4, first: number, tick: number, hand = skin) => {
          if (tick !== w.tick || !Number.isSafeInteger(first)) return false;
          for (const [other, adj] of shown) {
            const peer = w.things.list.find(t => t.id === other)!;
            if (other === id || peer.data.mvFirst !== first) continue;
            checkRide(w, peer, adj);
            if (touches(adj, hand) && stack.intersectsGeometry(shape.geometry, at.clone().invert().multiply(adj))) return true;
          }
          return false;
        };
        for (const [id, original] of shown) {
          const t = w.things.list.find(g => g?.id === id)!;
          const at = matrixOf(root, id);
          checkRide(w, t, at);
          expect(at!.equals(original), id + " stage mismatch " + w.tick).toBe(true);
          const mid = new THREE.Vector3().setFromMatrixPosition(at!);
          // The inherited awardride 60 mm bone rule is a reach check, not skin contact.
          const closest = Math.min(...bones.map(b => b.getWorldPosition(new THREE.Vector3()).distanceTo(mid)));
          expect(closest, id + " detached " + w.tick).toBeLessThanOrEqual(0.06);
          const first = Number(t.data.mvFirst);
          if (touches(at!)) direct++;
          else {
            expect(linked(id, at!, first, w.tick), id + " detached from hand and wad " + w.tick).toBe(true);
            if (!checkedLink) {
              expect(linked(id, at!, first + 1, w.tick)).toBe(false);
              expect(linked(id, at!, first, w.tick + 1)).toBe(false);
              expect(linked(id, at!, first, w.tick, wrongHand())).toBe(false);
              checkedLink = true;
            }
          }
          if (direct === 1 && touches(at!)) expect(touches(at!, wrongHand())).toBe(false);
          worst = Math.max(worst, closest);
          if (!count++) {
            const displaced = at!.clone(); displaced.elements[12] += 0.3;
            expect(touches(displaced) || linked(id, displaced, first, w.tick)).toBe(false);
            expect(() => checkRide(w, t, displaced)).toThrow("off the hold");
            expect(() => checkRide(w, t, null)).toThrow("not a live ride");
            expect(() => checkRide(w, t, at, { ...drawnOnMove(w, t, w.tick)!, part: "goes" })).toThrow("not a live ride");
          }
        }
      }
      expect(direct).toBeGreaterThan(0);
      if (tier === "rough") expect(checkedLink, "exercise the disconnected wad controls").toBe(true);
      console.log(tier + ": " + count + " matching Sal rides; worst bone mm " + worst * 1000 + "; direct " + direct + "; via " + (count - direct));
    } finally { off(); seated.leave(); }
  }
  // Control on the identical ticks, with neither Sal's scene nor his puppet giver.
  const root = await build();
  expect(hasGiver("Sal")).toBe(false);
  for (const { world: w, shown } of samples) {
    tableSystem.draw!(w, frame(w.tick));
    for (const id of shown.keys()) expect(matrixOf(root, id), "visible without steps: " + id).toBeNull();
  }
};


const NIGHTS: [string, number][] = [
  ["night.first", 2],
  ["night.later", 1987],
];

describe("a top up's stacks: none drawn in the air, each lands on its seat's piles (B8025 4 ii, iii)", () => {
  for (const [preset, seed] of NIGHTS)
    it(`${preset}, seed ${seed}: no stack in a man's hand is drawn with no hand's steps; each goes to its seat's pile, the lower made first`, async () => {
      const root = await build();
      const n = startNight({ preset, seed, mode: "capture", autoplay: true });
      const world: World = n.engine.world;
      const seen = new Map<string, { seat: SeatName; pile: number; made: number; end: number; to: [number, number] }>();
      const samples: Sample[] = [];
      let ticks = 0;
      let handTicks = 0;
      let drawnInHand = 0;
      let firstDrawn = "";
      let draws = 0;
      let offPile = 0;
      let outOfOrder = 0;
      let farMid = 0;
      let farHold = 0;
      const toThePot = new Set<string>();
      const firstShows = new Map<string, number>();
      let showsOverFelt = 0;
      const lastOf = new Map<string, { made: number; end: number }>();
      // (a) The height a stack bound for a pile will land at, as its way's end has it, on every tick of its way.
      const foretold = new Map<string, { first: number; last: number; end: number }>();
      let ways = 0;
      let heightMoved = 0;
      let landedOther = 0;
      let firstOther = "";
      for (let i = 0; i < 400000 && !world.game.over; i++) {
        n.engine.step(1);
        ticks += 1;
        for (const t of world.things.list) {
          if (!t || t.kind !== "stack") continue;
          const f = foretold.get(t.id);
          if (t.data.path === true && t.data.spot === "pile" && t.heldBy === null) {
            const end = pathEnd(t);
            const y = pathAt(world.things.list, t, end).p[1];
            if (!f || f.end !== end) {
              foretold.set(t.id, { first: y, last: y, end });
              ways += 1;
            } else {
              if (Math.abs(y - f.last) > 1e-9) heightMoved += 1;
              f.last = y;
            }
          } else if (f) {
            // Its way is over: where it lies on the first tick after, beside what its way's first tick said.
            if (t.where === "table" && t.heldBy === null && world.tick <= f.end + 1 && Math.abs(t.p[1] - f.first) > 1e-9) {
              landedOther += 1;
              if (!firstOther) firstOther = `${t.id} at tick ${world.tick}: lies at ${(t.p[1] * 1000).toFixed(1)} mm, its way's first tick said ${(f.first * 1000).toFixed(1)}`;
            }
            foretold.delete(t.id);
          }
        }
        const held = world.things.list.filter((t) => t && inHisHand(t));
        if (held.length === 0) continue;
        handTicks += held.length;
        for (const t of held) {
          if (seen.has(t.id) || toThePot.has(t.id)) continue;
          // One made for a push that his piles were short of goes from his hand to the pot: no pile's.
          // Where it first shows: at the place the world made it, on the tick its way begins (a measure).
          const whose = t.data.spot === "pot" || t.owner === null ? "to the pot" : String(t.owner);
          firstShows.set(whose, (firstShows.get(whose) ?? 0) + 1);
          showsOverFelt = Math.max(showsOverFelt, t.p[1] - TABLE.feltY);
          if (t.data.spot === "pot" || t.owner === null) {
            toThePot.add(t.id);
            continue;
          }
          const seat = t.owner as SeatName;
          const pile = Number(t.data.pile);
          const made = Number(t.id.split(".")[2]);
          const to: [number, number] = [Number(t.data.toX), Number(t.data.toZ)];
          const end = pathEnd(t);
          seen.set(t.id, { seat, pile, made, end, to });
          const spots = moneySpots(seat).stacks;
          const spot = spots[pile]!;
          const off = Math.hypot(to[0] - spot.at[0], to[1] - spot.at[1]);
          if (!(off <= ON_PILE_M)) offPile += 1;
          const mid = [(spots[0]!.at[0] + spots[1]!.at[0]) / 2, (spots[0]!.at[1] + spots[1]!.at[1]) / 2];
          farMid = Math.max(farMid, Math.hypot(to[0] - mid[0], to[1] - mid[1]));
          const hold = holdPointOf(seat);
          farHold = Math.max(farHold, Math.hypot(to[0] - hold[0], to[1] - hold[2]));
          // Of two made on one tick for one pile, the earlier made lands first.
          const key = `${seat}.${pile}.${world.tick}`;
          const last = lastOf.get(key);
          if (last && !(last.made < made && last.end < end)) outOfOrder += 1;
          lastOf.set(key, { made, end });
        }
        tableSystem.draw!(world, frame(world.tick));
        draws += 1;
        const drawn = new Set(drawnStacks(root));
        const shown = new Map<string, THREE.Matrix4>();
        for (const t of held) {
          const on = drawnOnMove(world, t, world.tick);
          const ride = stepsOnMove(world.things.list, t);
          if ((on && !on.hidden) || (ride && !ride.alone && ride.steps.touch <= world.tick && world.tick <= ride.steps.letGo)) {
            const at = matrixOf(root, t.id);
            checkRide(world, t, at, on);
            shown.set(t.id, at!);
          } else if (drawn.has(t.id)) {
            drawnInHand += 1;
            if (!firstDrawn) firstDrawn = `${t.id} at tick ${world.tick}, at (${t.p.map((v) => v.toFixed(3)).join(", ")})`;
          }
        }
        if (shown.size) samples.push({ world: structuredClone(world), shown });
      }
      console.log(
        `[top up lands] ${preset} seed ${seed}: ${ticks} ticks; ${seen.size} stacks made in a man's hand for his piles and ${toThePot.size} pushed from it to the pot, ${handTicks} stack-ticks in it, ${draws} ticks drawn; ` +
          `drawn while in his hand with no hand's steps: ${drawnInHand} stack-ticks${firstDrawn ? ` (first ${firstDrawn})` : ""}; off their pile's spot ${offPile}; landing out of order ${outOfOrder}; ` +
          `WORLD creation positions (not draw positions), up to ${(showsOverFelt * 1000).toFixed(0)} mm over the felt (${[...firstShows].map(([k, v]) => `${k} ${v}`).join(", ")}); ` +
          `LANDING HEIGHT (the men's builder's ask (a)): ${ways} ways to a pile; the height at the way's end changed during the way on ${heightMoved} stack-ticks; landed at another height than its way's first tick said: ${landedOther}${firstOther ? ` (first ${firstOther})` : ""}. ` +
          `MEASURES: a landing is at the most ${(farMid * 1000).toFixed(0)} mm from the middle of its seat's two spots and ${(farHold * 1000).toFixed(0)} mm across the felt from the seat's hold point. Headset: UNKNOWN.`
      );
      expect(world.game.over, "night completed").toBe(true);
      expect(seen.size, "stacks were made in a man's hand in this night").toBeGreaterThan(0);
      expect(drawnInHand, `stack-ticks drawn while in a man's hand with no hand's steps${firstDrawn ? ` (first ${firstDrawn})` : ""}`).toBe(0);
      expect(offPile, "stacks sent to a place that is not on their seat's pile").toBe(0);
      expect(outOfOrder, "stacks of one bringing and one pile that land before one made earlier").toBe(0);
      expect(heightMoved, "stack-ticks on which the height a stack will land at changed during its way to a pile").toBe(0);
      expect(landedOther, `stacks that landed on a pile at another height than their way's first tick said${firstOther ? ` (first ${firstOther})` : ""}`).toBe(0);
      await verify(samples);
    }, 600_000);
});
