// The look builder's bench: a test ball, a row of cloth balls, Sal's head (handed in by bench/still.mjs), in front of
// a plain grey card, hung under the lamp's live light. Drawn only when the page's address asks (bench=...): never in
// play, and nothing of it ships a file. Every number is config/look.json's (bench).
// With `men` among the things (bench/still.mjs --heads-at men) the bench hangs no card and hides nothing: a head
// handed in then stands at a place of the room, turned, beside the table and the men's bodies as the game draws them.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { look } from "../core/config";
import type { MaterialName } from "./look";
import { eyeMaterial, worldMaterial, type Tier } from "./materials";

export const CLOTHS: readonly MaterialName[] = ["wool", "leather", "satin", "knit", "denim"];

export interface Bench {
  group: THREE.Group;
  /** True when the still shows the room and the bench alone; false when it asked for `men` (heads at the men's places). */
  alone: boolean;
  /**
   * Sal's head as pipeline/blender/look built it (the file's bytes): the clay on the head, the eye on the eyeballs.
   * With `at` the head's own origin (between its eyes) stands at that point of the room, turned `turnY` radians
   * about the upright (its face looks along +Z at 0); without it the head hangs at the bench's place.
   */
  addHead(bytes: ArrayBuffer, at?: readonly [number, number, number], turnY?: number): Promise<{ meshes: string[]; triangles: number }>;
}

/** A ball whose UVs cover the same length across and down (half its girth), so a weave is square on it. */
const ball = (radius: number): THREE.SphereGeometry => {
  const g = new THREE.SphereGeometry(radius, 96, 64);
  const uv = g.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 2);
  return g;
};

/** Whether a closed shape about its own origin has its first triangle facing the middle. */
const insideOut = (g: THREE.BufferGeometry): boolean => {
  const p = g.getAttribute("position");
  const at = (i: number) => new THREE.Vector3().fromBufferAttribute(p, g.index ? g.index.getX(i) : i);
  const [a, b, c] = [at(0), at(1), at(2)];
  return b.clone().sub(a).cross(c.clone().sub(a)).dot(a.clone().add(b).add(c)) < 0;
};

export const buildBench = (parent: THREE.Object3D, tier: Tier, things: readonly string[]): Bench => {
  const b = look.bench;
  const group = new THREE.Group();
  group.name = "world.bench";
  group.position.set(b.at[0], b.at[1], b.at[2]);
  parent.add(group);
  const lit = (mesh: THREE.Mesh): THREE.Mesh => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };
  const alone = !things.includes("men");
  // The card: plain grey behind the bench, so that nothing of the room is read into the test.
  if (alone) {
    const card = new THREE.Mesh(new THREE.PlaneGeometry(b.card.wide, b.card.high), worldMaterial("backdrop", tier, { name: "world.bench.card" }));
    card.position.set(0, 0, -b.card.behindM);
    card.receiveShadow = true;
    group.add(card);
  }
  if (things.includes("ball")) {
    const mesh = lit(new THREE.Mesh(ball(b.ballRadiusM), worldMaterial("clay", tier, { name: "world.bench.clay" })));
    mesh.name = "world.bench.ball";
    group.add(mesh);
  }
  if (things.includes("cloths")) {
    CLOTHS.forEach((name, i) => {
      // The ball's UVs cover half its girth: that many metres for the weave.
      const mesh = lit(new THREE.Mesh(ball(b.clothRadiusM), worldMaterial(name, tier, { space: "uv", uvMetres: Math.PI * b.clothRadiusM, name: `world.bench.${name}` })));
      mesh.name = `world.bench.${name}`;
      mesh.position.set((i - (CLOTHS.length - 1) / 2) * b.clothGapM, 0, 0);
      group.add(mesh);
    });
  }
  let heads = 0;
  const addHead = async (bytes: ArrayBuffer, at?: readonly [number, number, number], turnY = 0) => {
    const gltf = await new GLTFLoader().parseAsync(bytes, "");
    const meshes: string[] = [];
    let triangles = 0;
    const clay = worldMaterial("clay", tier, { name: "world.bench.head" });
    // One eye material for each eyeball, painted about that ball's own middle (the file's eyeballs are not at their own origin).
    const eyes = new Map<THREE.Object3D, THREE.Material>();
    const eyeOf = (mesh: THREE.Mesh): THREE.Material => {
      const ball = mesh.parent ?? mesh;
      let eye = eyes.get(ball);
      if (!eye) {
        const box = new THREE.Box3();
        for (const child of ball === mesh ? [mesh] : ball.children) {
          const g = (child as THREE.Mesh).geometry;
          if (!g) continue;
          g.computeBoundingBox();
          box.union(g.boundingBox!);
        }
        const made = eyeMaterial();
        // Sal's file has its eyeballs inside out today (triangles and normals face the middle): the bench then draws
        // their backs turned, so the eye is seen as it will be once the file is put right. It never changes the file.
        const first = (ball === mesh ? mesh : (ball.children[0] as THREE.Mesh)).geometry;
        if (first && insideOut(first)) made.side = THREE.BackSide;
        box.getCenter((made as unknown as { uniforms: { wMiddle: { value: THREE.Vector3 } } }).uniforms.wMiddle.value);
        eye = made;
        eyes.set(ball, eye);
      }
      return eye;
    };
    gltf.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const under = `${mesh.name} ${mesh.parent?.name ?? ""}`;
      meshes.push(mesh.name);
      const g = mesh.geometry;
      triangles += (g.index ? g.index.count : g.getAttribute("position").count) / 3;
      if (under.includes("eyeball")) mesh.material = eyeOf(mesh);
      else if (under.includes("head")) {
        // The head's painted colours (brows, lips) are the file's; the clay goes over them.
        if (g.getAttribute("color")) {
          clay.vertexColors = true;
          clay.color.set(0xffffff);
        }
        mesh.material = clay;
      }
      lit(mesh);
    });
    gltf.scene.name = heads === 0 ? "world.bench.sal-head" : `world.bench.sal-head.${heads}`;
    heads += 1;
    if (at) {
      // The bench's group has no turn and no scale: a point of the room is that point less the group's place.
      gltf.scene.position.set(at[0] - group.position.x, at[1] - group.position.y, at[2] - group.position.z);
      gltf.scene.rotation.y = turnY;
    }
    group.add(gltf.scene);
    return { meshes, triangles };
  };
  return { group, alone, addHead };
};
