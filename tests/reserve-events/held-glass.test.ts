// B14778. Independent of drawnOnMove for positions, visibility and geometry:
// use the actual table drawer's instance rows, including the glass.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { afterEach, expect, it, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import type { Ctx, World } from "../../src/core/world";
import { seatThree } from "../../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import { system } from "../../src/scenes/table";
import { buildTable, disposeTable } from "../../src/scenes/table/draw";
import { hasGiver } from "../../src/scenes/table/handsteps";
import { stepsOnMove } from "../../src/scenes/table/onmove";
import { readTheList } from "../../src/sound/testing/listread";
import { LOADER_GLOBALS } from "../table.helpers";
import { glassGap, type Box } from "./geometry";

const ids = ["stack.You.14", "stack.You.13"];
type Instance = Box & { triangles: THREE.Triangle[] };

afterEach(() => {
  disposeTable();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

// As in floor-cash-visible, replace only file transport and texture decode.
// Use the shipped geometry (including two-sided rough geometry), not boxes.
async function makeDrawer(tier: "rough" | "film") {
  vi.stubGlobal("window", {});
  for (const [key, value] of Object.entries(LOADER_GLOBALS)) vi.stubGlobal(key, value);
  vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async url => {
    const name = url.includes("table_props.") ? "table_props" : "table";
    const bytes = readFileSync(`public/models/table/${name}.${tier}.glb`);
    return new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, "");
  });
  const scene = new THREE.Scene(), root = new THREE.Group();
  scene.add(root);
  await buildTable({ scene, root, tier, camera: new THREE.PerspectiveCamera(), standIn: () => {} },
    { config, clock: clockNumbers() } as Ctx);
  return (w: World) => {
    system.draw!(w, { tick: w.tick, frame: -1, seed: w.seed, tier, diagnostic: "none", shutter: 0, next: null, captions: false });
    const rows = new Map<string, Instance>();
    root.traverseVisible(obj => {
      if (obj.name !== "every stack" && obj.name !== "every glass") return;
      const mesh = obj as THREE.InstancedMesh;
      for (let i = 0; i < mesh.count; i++) {
        const id = mesh.userData.rows[i] as string;
        if (id !== "glass.Donnie" && !ids.includes(id)) continue;
        if (rows.has(id)) throw Error("duplicate instance " + id);
        const matrix = new THREE.Matrix4().fromArray(mesh.userData.place(i));
        const center = new THREE.Vector3(), turn = new THREE.Quaternion();
        matrix.decompose(center, turn, new THREE.Vector3());
        const positions = mesh.geometry.getAttribute("position"), index = mesh.geometry.getIndex();
        const points = Array.from({ length: positions.count }, (_, j) =>
          new THREE.Vector3().fromBufferAttribute(positions, j).applyMatrix4(matrix));
        const vertex = (j: number) => points[index ? index.getX(j) : j]!;
        const triangles: THREE.Triangle[] = [];
        for (let j = 0; j < (index?.count ?? positions.count); j += 3)
          triangles.push(new THREE.Triangle(vertex(j), vertex(j + 1), vertex(j + 2)));
        rows.set(id, { id, center, turn, triangles });
      }
    });
    expect(rows.size, "all three instances " + w.tick).toBe(3);
    return rows;
  };
}

// Strict edge/interior triangle crossing. Coplanar contact, shared edges
// and vertices alone aren't evidence of penetration. Test both directions.
function witness(a: Instance, b: Instance) {
  const ray = new THREE.Ray(), point = new THREE.Vector3(), bary = new THREE.Vector3();
  for (const [i, f] of a.triangles.entries()) for (const [p, q] of [[f.a, f.b], [f.b, f.c], [f.c, f.a]]) {
    const length = p.distanceTo(q);
    if (length <= 1e-9) continue;
    ray.set(p, q.clone().sub(p).normalize());
    for (const [j, t] of b.triangles.entries()) {
      if (!ray.intersectTriangle(t.a, t.b, t.c, false, point)) continue;
      const d = p.distanceTo(point);
      if (d <= 1e-9 || d >= length - 1e-9 || !t.getBarycoord(point, bary) || Math.min(...bary.toArray()) <= 1e-7) continue;
      return { edgeMesh: a.id, i, j, p: point.toArray() };
    }
  }
  return null;
}

for (const tier of ["rough", "film"] as const) it("hand 11: both right-rail stacks clear Donnie's glass, " + tier, async () => {
  await readTheList();
  const seat = await seatThree(tier);
  const off = registerSalHandSteps(seat.men.Sal as Parameters<typeof registerSalHandSteps>[0], config);
  try {
    expect([hasGiver("Sal"), hasGiver("Vince"), hasGiver("Donnie")]).toEqual([true, true, true]);
    const { engine } = startNight({ preset: "night.first", mode: "capture", seed: 3, autoplay: true });
    const w = engine.world as World;
    let first = 0, touch = 0, release = 0;
    let draw: Awaited<ReturnType<typeof makeDrawer>> | undefined;
    const samples = ids.map(id => ({ id, held: 0, proxy: [] as number[], mesh: [] as number[],
      firstHit: null as ReturnType<typeof witness>, next: null as null | { gap: ReturnType<typeof glassGap>; crossing: ReturnType<typeof witness> } }));
    while (!w.game.over) {
      const prior = !first && w.game.view?.handNumber === 11 &&
        ids.every(id => w.things.list.some(o => o.id === id && o.owner === "Donnie" && o.data.spot === "pile" && o.data.pile === 2));
      engine.step(1);
      if (!first && prior && w.game.happenings.some(e => e.kind === "move" && e.hand === 11 && e.seat === "Donnie" &&
          e.move === "call" && e.round === "after_draw" && e.stacks === 2)) first = w.tick;
      if (!first) continue;
      const group = ids.map(id => w.things.list.find(o => o.id === id)!);
      if (!touch) {
        if (!group.every(o => typeof o.data.mvSince === "number")) continue;
        expect(group.every((o, i) => o.owner === null && o.data.spot === "pot" && o.data.mvSeat === "Donnie" &&
          o.data.mvKind === "call" && o.data.mvFirst === first && o.data.mvAction === "call" &&
          o.data.mvNth === i && o.data.mvOf === 2 && o.data.mvSince === w.men.Donnie.actionSince)).toBe(true);
        const times = group.map(o => stepsOnMove(w.things.list, o)!.steps);
        touch = times[0]!.touch;
        release = times[0]!.letGo;
        expect(times.every(s => s.touch === touch && s.letGo === release && touch >= w.tick && release > touch)).toBe(true);
        draw = await makeDrawer(tier);
      }
      if (w.tick < touch) continue;
      const rows = draw!(w), glass = rows.get("glass.Donnie")!;
      for (const sample of samples) {
        const stack = rows.get(sample.id)!;
        const gap = glassGap(stack, glass), crossing = witness(stack, glass) ?? witness(glass, stack);
        if (w.tick === release + 1) sample.next = { gap, crossing };
        else {
          sample.held++;
          if (gap.hit) sample.proxy.push(w.tick);
          if (crossing) {
            sample.mesh.push(w.tick);
            sample.firstHit ??= crossing;
          }
        }
      }
      if (w.tick === release + 1) break;
    }
    console.log("MESH", JSON.stringify({ tier, first, touch, release, samples }));
    expect(first > 0 && touch > first && release > touch).toBe(true);
    expect(samples.every(s => s.held === release - touch + 1 && s.next !== null)).toBe(true);
    expect(samples.map(s => s.mesh), "strict crossings by stack, touch through release").toEqual([[], []]);
  } finally { off(); seat.leave(); }
}, 300_000);
