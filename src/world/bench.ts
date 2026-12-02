// The look builder's bench: a test ball, a row of cloth balls, Sal's head (handed in by bench/still.mjs), in front of
// a plain grey card, hung under the lamp's live light. Drawn only when the page's address asks (bench=...): never in
// play, and nothing of it ships a file. Every number is config/look.json's (bench).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { look } from "../core/config";
import type { MaterialName } from "./look";
import { eyeMaterial, worldMaterial, type Tier } from "./materials";

export const CLOTHS: readonly MaterialName[] = ["wool", "leather", "satin", "knit", "denim"];

export interface Bench {
  group: THREE.Group;
  /** Sal's head as pipeline/blender/look built it (the file's bytes): the clay on the head, the eye on the eyeballs. */
  addHead(bytes: ArrayBuffer): Promise<{ meshes: string[]; triangles: number }>;
}

/** A ball whose UVs cover the same length across and down (half its girth), so a weave is square on it. */
const ball = (radius: number): THREE.SphereGeometry => {
  const g = new THREE.SphereGeometry(radius, 96, 64);
  const uv = g.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 2);
  return g;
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
  // The card: plain grey behind the bench, so that nothing of the room is read into the test.
  const card = new THREE.Mesh(new THREE.PlaneGeometry(b.card.wide, b.card.high), worldMaterial("backdrop", tier, { name: "world.bench.card" }));
  card.position.set(0, 0, -b.card.behindM);
  card.receiveShadow = true;
  group.add(card);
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
  const addHead = async (bytes: ArrayBuffer) => {
    const gltf = await new GLTFLoader().parseAsync(bytes, "");
    const meshes: string[] = [];
    let triangles = 0;
    const clay = worldMaterial("clay", tier, { name: "world.bench.head" });
    const eye = eyeMaterial();
    gltf.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const under = `${mesh.name} ${mesh.parent?.name ?? ""}`;
      meshes.push(mesh.name);
      const g = mesh.geometry;
      triangles += (g.index ? g.index.count : g.getAttribute("position").count) / 3;
      if (under.includes("eyeball")) mesh.material = eye;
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
    gltf.scene.name = "world.bench.sal-head";
    group.add(gltf.scene);
    return { meshes, triangles };
  };
  return { group, addHead };
};
