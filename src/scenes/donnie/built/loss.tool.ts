// node --import tsx src/scenes/donnie/built/loss.tool.ts [1987 2 3]
// Nearest pair of triangles in the actual heads and table, not the centre
// or box of the head, nor an assumed flat top to the padded leather.
import { BufferAttribute, BufferGeometry, Matrix4, Mesh, Vector3 } from "three";
import { MeshBVH } from "three-mesh-bvh";
import { startNight } from "../../../capture/worldtake";
import { clockNumbers } from "../../../core/config";
import type { World } from "../../../core/world";
import { readTheList } from "../../../sound/testing/listread";
import { seatThree, type Tier } from "../../men/nightwrists.tool";
import { parseGlb, repoPath } from "../../sal/built/testing";
import { lossAt } from "../loss";
import type { BuiltDonnie } from "./man";

const k = clockNumbers().tickHz / clockNumbers().puppetStepHz;
const measure = async (tier: Tier) => {
  const seats = await seatThree(tier, false);
  const body = seats.men.Donnie as unknown as BuiltDonnie;
  body.stepped = false; // the page's continuous face, whole body steps
  const { scene } = await parseGlb(repoPath("public", "models", "table", "table." + tier + ".glb"));
  scene.updateMatrixWorld(true);
  const surfaces = ["tablerail", "tablefelt"].map(name => {
    const m = scene.getObjectByName(name) as Mesh;
    const g = m.geometry.clone().applyMatrix4(m.matrixWorld);
    g.computeBoundingBox();
    return { name, top: g.boundingBox!.max.y, tree: new MeshBVH(g) };
  });
  // Refit geometry owned by this reader, never the live mesh. getVertexPosition
  // applies this tick's morph weights, including an interrupted expression.
  const parts: { mesh: Mesh; g: BufferGeometry; tree?: MeshBVH }[] = [];
  body.head!.root.traverseVisible(o => {
    if (!(o instanceof Mesh)) return;
    const g = new BufferGeometry();
    if (o.geometry.index) g.setIndex(o.geometry.index.clone());
    g.setAttribute("position", new BufferAttribute(new Float64Array(o.geometry.attributes.position.count * 3), 3));
    parts.push({ mesh: o, g });
  });
  if (!parts.length) throw new Error("No head geometry");
  const best = new Map<string, { distance: number; seed: number; tick: number; mesh: string; table: number[]; head: number[] }>();
  const identity = new Matrix4(), point = new Vector3();
  return {
    at(world: World) {
      const { tick, seed } = world;
      const s = world.men.Donnie;
      if (!lossAt(s, tick, k)) return;
      const prefix = s.showdownLoss!.short ? "short " : "full ";
      body.drawAt(world, tick);
      body.head!.root.updateWorldMatrix(true, true);
      for (const part of parts) {
        const { mesh, g } = part;
        const a = g.attributes.position;
        let low = Infinity;
        for (let i = 0; i < a.count; i++) {
          mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld);
          a.setXYZ(i, point.x, point.y, point.z);
          low = Math.min(low, point.y);
        }
        let fresh = false;
        for (const surface of surfaces) {
          const key = prefix + surface.name, limit = best.get(key)?.distance ?? Infinity;
          if (low - surface.top >= limit) continue;
          if (!fresh) {
            g.computeBoundingBox();
            if (part.tree) part.tree.refit();
            else Object.assign(g, { boundsTree: part.tree = new MeshBVH(g) });
            fresh = true;
          }
          const table = { point: new Vector3(), distance: 0, faceIndex: 0 };
          const head = { point: new Vector3(), distance: 0, faceIndex: 0 };
          const hit = surface.tree.closestPointToGeometry(g, identity, table, head, 0, limit);
          if (hit && hit.distance < limit) best.set(key, { distance: hit.distance, seed, tick, mesh: mesh.name,
            table: table.point.toArray(), head: head.point.toArray() });
        }
      }
    },
    done() {
      seats.leave();
      console.log(tier, "metres", Object.fromEntries(best));
    },
  };
};

await readTheList();
const rigs = await Promise.all([measure("rough"), measure("film")]);
try {
  const seeds = process.argv.slice(2).map(Number);
  for (const seed of seeds.length ? seeds : [1987, 2, 3]) {
    const { engine } = startNight({ preset: "night.first", mode: "capture", seed, autoplay: true });
    const w = engine.world;
    let starts = 0;
    while (!w.game.over && w.tick < 200_000) {
      engine.step(1);
      if (!w.men.Donnie.showdownLoss) continue;
      if (w.men.Donnie.showdownLoss.since === w.tick) starts++;
      rigs.forEach(r => r.at(w));
    }
    console.log({ seed, ticks: w.tick, starts });
  }
} finally { rigs.forEach(r => r.done()); }
