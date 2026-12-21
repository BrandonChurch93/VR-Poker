import { createHash } from "node:crypto";
import { Box3, Object3D, Ray, SkinnedMesh, Vector3 } from "three";
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { readTheList } from "../../src/sound/testing/listread";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import { seatSal } from "../../src/scenes/sal/built/man";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { drawnOnMove } from "../../src/scenes/table/onmove";

// The two hold markers are not the surface. Test actual skinned triangles whose three vertices
// belong to one hand, using their strongest bone. Count a crossing only inside the finite edge.
function hands(root: Object3D) {
  type Triangle = { box: Box3; p: [Vector3, Vector3, Vector3] };
  const left: Triangle[] = [], right: Triangle[] = [];
  const skin: { mesh: SkinnedMesh; i: number; pos: Vector3 }[] = [];
  root.traverse(o => {
    const mesh = o as SkinnedMesh;
    if (!mesh.isSkinnedMesh || !mesh.geometry.index) return;
    const { skinIndex, skinWeight } = mesh.geometry.attributes;
    const side = Array.from({ length: skinIndex!.count }, (_, i) => {
      let best = 0;
      for (let k = 1; k < 4; k++) if (skinWeight!.getComponent(i, k) > skinWeight!.getComponent(i, best)) best = k;
      return /^(?:hand|thumb|index|middle|ring|little)(?:_\d)?_([LR])$/.exec(mesh.skeleton.bones[skinIndex!.getComponent(i, best)]!.name)?.[1];
    });
    const vertices = new Map<number, Vector3>();
    function point(i: number) {
      let pos = vertices.get(i);
      if (!pos) { pos = new Vector3(); vertices.set(i, pos); skin.push({ mesh, i, pos }); }
      return pos;
    }
    const index = mesh.geometry.index;
    for (let i = 0; i < index.count; i += 3) {
      const a = index.getX(i), b = index.getX(i + 1), c = index.getX(i + 2);
      if (side[a] && side[a] === side[b] && side[a] === side[c]) {
        (side[a] === "L" ? left : right).push({ box: new Box3(), p: [point(a), point(b), point(c)] });
      }
    }
  });
  expect(Math.min(left.length, right.length)).toBeGreaterThan(300);
  const ray = new Ray(), hit = new Vector3();
  function pierces(a: Triangle, b: Triangle) {
    for (let i = 0; i < 3; i++) {
      const from = a.p[i]!, to = a.p[(i + 1) % 3]!;
      ray.origin.copy(from);
      ray.direction.subVectors(to, from).normalize();
      if (ray.intersectTriangle(...b.p, false, hit) && hit.distanceTo(from) > 1e-6 && hit.distanceTo(from) < from.distanceTo(to) - 1e-6) return true;
    }
    return false;
  }
  const all = left.concat(right), bounds = new Box3();
  function crosses() {
    for (const { mesh, i, pos } of skin) mesh.getVertexPosition(i, pos).applyMatrix4(mesh.matrixWorld);
    for (const f of all) f.box.setFromPoints(f.p);
    bounds.makeEmpty();
    for (const f of left) bounds.union(f.box);
    const possible = right.filter(f => bounds.intersectsBox(f.box));
    if (!possible.length) return false;
    bounds.makeEmpty();
    for (const f of possible) bounds.union(f.box);
    return left.some(a => bounds.intersectsBox(a.box) && possible.some(b => a.box.intersectsBox(b.box) && (pierces(a, b) || pierces(b, a))));
  }
  const skinGap = (p: Vector3) => Math.sqrt(skin.reduce((best, v) => Math.min(best, p.distanceToSquared(v.pos)), Infinity));
  return { crosses, skinGap };
}

it.each(["rough", "film"] as const)("%s: Sal takes three without the hands crossing on a played night", async tier => {
  await readTheList();
  const man = await joinFromDisk(tier);
  seatSal(man, config);
  const off = registerSalHandSteps(man, config);
  const { crosses, skinGap } = hands(man.root);
  const palm = (side: string) => ["hand", "index_1", "middle_1", "ring_1", "little_1"]
    .map(name => man.root.getObjectByName(name + "_" + side)!);
  const center = (bones: Object3D[]) => bones.reduce((v, b) => v.add(new Vector3().setFromMatrixPosition(b.matrixWorld)), new Vector3()).multiplyScalar(1 / bones.length);
  const l = palm("L"), r = palm("R");
  const { engine } = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: true });
  const w = engine.world, crossings: number[] = [], releases: number[] = [];
  let start = -1, seen = 0, closest = Infinity, riding = 0, swaps = 0;
  const trajectory = createHash("sha256"), dealTrace = createHash("sha256");
  let dealTicks = 0, dealCrossings = 0, maxCard = 0, maxGrip = 0, maxRelease = 0, maxWrist = 0;
  const last = new Map<string, Vector3>(), wrist = new Map<Object3D, Vector3>(), lastRight = new Vector3();
  try {
    while (w.tick < 12000) {
      engine.step(1);
      const s = w.men.Sal;
      for (const e of w.game.happenings) if (e.kind === "cards_swapped" && e.seat === "Sal") swaps += e.count;
      if (s.action !== "dealer draws" && s.action !== "deal") { if (seen) break; continue; }
      const tick = w.tick;
      man.drawAt(w, tick);
      man.root.updateMatrixWorld(true);
      const hit = crosses();
      const cards = w.things.list.filter(t => t.kind === "card" && t.data.mvSeat === "Sal")
        .flatMap(t => {
          const d = drawnOnMove(w, t, tick);
          return d?.part === "rides" ? [{ id: t.id, p: new Vector3().fromArray(d.p) }] : [];
        });
      if (s.action === "deal") {
        dealTicks++;
        if (hit) dealCrossings++;
        dealTrace.update(JSON.stringify([tick, center(l), center(r), cards, hit]));
        continue;
      }
      if (!seen) start = s.actionSince;
      seen++;
      closest = Math.min(closest, center(l).distanceTo(center(r)));
      if (hit) crossings.push(tick - start);
      trajectory.update(JSON.stringify([tick, cards]));
      for (const b of [l[0]!, r[0]!]) {
        const p = new Vector3().setFromMatrixPosition(b.matrixWorld);
        if (wrist.has(b)) maxWrist = Math.max(maxWrist, p.distanceTo(wrist.get(b)!));
        wrist.set(b, p);
      }
      for (const [id, p] of last) if (!cards.some(c => c.id === id)) {
        maxRelease = Math.max(maxRelease, lastRight.distanceTo(p));
        last.delete(id);
      }
      man.body.holds.R.getWorldPosition(lastRight);
      for (const { id, p } of cards) {
        if (last.has(id)) maxCard = Math.max(maxCard, p.distanceTo(last.get(id)!));
        last.set(id, p);
        maxGrip = Math.max(maxGrip, skinGap(p));
      }
      if (cards.length < riding) releases.push(tick - start - 1);
      riding = cards.length;
      if ([20, 32, 40, 56, 72].includes(tick - start)) {
        const mm = (p: Vector3) => p.toArray().map(x => Math.round(x * 1000));
        console.log(tick, "palms L/R, holds L/R and riding cards mm", mm(center(l)), mm(center(r)),
          mm(man.body.holds.L.getWorldPosition(new Vector3())), mm(man.body.holds.R.getWorldPosition(new Vector3())),
          cards.map(d => [d.id, mm(d.p), Math.round(1000 * skinGap(d.p))]));
      }
    }
    console.log(JSON.stringify({ tier, start, swaps, seen, releases, closestMm: closest * 1000, crossings, dealTicks, dealCrossings,
      maxGrip, maxRelease, maxCard, maxWrist, cards: trajectory.digest("hex"), deal: dealTrace.digest("hex") }));
    expect(dealTicks).toBeGreaterThan(0);
    expect([swaps, seen, releases]).toEqual([3, 80, [40, 56, 72]]);
    expect(maxCard).toBeLessThanOrEqual(.060);
    expect(crossings).toEqual([]);
    expect(maxRelease).toBeLessThanOrEqual(.030);
  } finally {
    off();
    man.dispose();
  }
}, 120_000);
