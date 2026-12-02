// A pattern of the world's materials on a mesh that bones or morphs move (the lead's word, Dec 2, 2026, 11:51 AM MT:
// the stripe on Sal's sleeve). The pattern is cut from a place and from a normal that picks which of the three faces
// of the pattern a point reads. Both must be the file's own (the rest place, the rest normal): if one of them is
// taken after the bones, the pattern slides or changes as he moves. Checked here without a browser, on the program's
// own text and with three.js's own bone arithmetic: where the lines stand in three.js's vertex program, what they
// read, and that the same point of a skinned mesh gives the same faces' weights at two poses.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { worldMaterial } from "../src/world";
import { AT_VERTEX } from "../src/world/materials";

/** The vertex program of a world material as three.js would compile it, its `#include` lines left as they are. */
const vertexOf = (material: THREE.Material): string => {
  const shader = { uniforms: {}, vertexShader: THREE.ShaderLib.physical.vertexShader, fragmentShader: THREE.ShaderLib.physical.fragmentShader };
  (material.onBeforeCompile as unknown as (s: typeof shader) => void)(shader);
  return shader.vertexShader;
};
/** The weights of the pattern's three faces for a normal, as the fragment program works them out (AT_COLOUR). */
const faceWeights = (n: THREE.Vector3): [number, number, number] => {
  const u = n.clone().normalize();
  const w = [Math.abs(u.x) ** 6, Math.abs(u.y) ** 6, Math.abs(u.z) ** 6];
  const sum = w[0] + w[1] + w[2];
  return [w[0] / sum, w[1] / sum, w[2] / sum];
};

describe("a pattern on a mesh that bones move", () => {
  it("is cut after begin_vertex and before the morphs and the bones move the point", () => {
    for (const name of ["wool", "clay"] as const) {
      const text = vertexOf(worldMaterial(name, "rough"));
      const at = text.indexOf(AT_VERTEX.trim().split("\n")[0]);
      expect(at, name).toBeGreaterThan(text.indexOf("#include <begin_vertex>"));
      expect(at, name).toBeLessThan(text.indexOf("#include <morphtarget_vertex>"));
      expect(at, name).toBeLessThan(text.indexOf("#include <skinning_vertex>"));
    }
  });
  it("reads the file's place and the file's normal, never the normal three.js has turned by the bones", () => {
    // three.js turns `objectNormal` by the morphs and the bones BEFORE begin_vertex: that is why it must not be read.
    const three = THREE.ShaderLib.physical.vertexShader;
    expect(three.indexOf("#include <skinnormal_vertex>")).toBeLessThan(three.indexOf("#include <begin_vertex>"));
    expect(three.indexOf("#include <morphnormal_vertex>")).toBeLessThan(three.indexOf("#include <begin_vertex>"));
    expect(THREE.ShaderChunk.skinnormal_vertex).toContain("objectNormal =");
    expect(THREE.ShaderChunk.begin_vertex).toContain("vec3 transformed = vec3( position );");
    expect(AT_VERTEX).not.toContain("objectNormal");
    expect(AT_VERTEX).toContain("wAt = transformed;");
    expect(AT_VERTEX).toContain("wNormal = vec3(normal);");
    expect(AT_VERTEX).toContain("wNormal = normalize(mat3(modelMatrix) * vec3(normal));");
  });
  it("gives the same point the same faces of the pattern at two poses", () => {
    // A sleeve: one bone along x, a point on its side whose rest normal looks along +y.
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute([0.2, 0.05, 0], 3));
    geometry.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0], 3));
    geometry.setAttribute("skinIndex", new THREE.Uint16BufferAttribute([0, 0, 0, 0], 4));
    geometry.setAttribute("skinWeight", new THREE.Float32BufferAttribute([1, 0, 0, 0], 4));
    const bone = new THREE.Bone();
    const mesh = new THREE.SkinnedMesh(geometry, worldMaterial("wool", "rough"));
    mesh.add(bone);
    mesh.bind(new THREE.Skeleton([bone]));
    const restPlace = new THREE.Vector3().fromBufferAttribute(geometry.getAttribute("position"), 0);
    const restNormal = new THREE.Vector3().fromBufferAttribute(geometry.getAttribute("normal"), 0);
    const atPose = (turnZ: number) => {
      bone.rotation.set(0, 0, turnZ);
      mesh.updateMatrixWorld(true);
      mesh.skeleton.update();
      // What the bones make of the point and of its normal (three.js's own arithmetic, as skinning_vertex does it).
      const moved = mesh.applyBoneTransform(0, restPlace.clone());
      const tip = mesh.applyBoneTransform(0, restPlace.clone().add(restNormal));
      const turned = tip.sub(moved);
      // What the pattern reads: the lines of AT_VERTEX name `transformed` before the bones and `normal`.
      const reads = AT_VERTEX.includes("wNormal = vec3(normal);") ? { place: restPlace.clone(), normal: restNormal.clone() } : { place: restPlace.clone(), normal: turned.clone() };
      return { moved, turned, reads };
    };
    const rest = atPose(0);
    const bent = atPose(Math.PI / 2);
    // The bone did move the point and turn its normal a quarter turn: the faces' weights of the turned normal differ.
    expect(bent.moved.distanceTo(rest.moved)).toBeGreaterThan(0.1);
    expect(faceWeights(rest.turned)[1]).toBeCloseTo(1, 6);
    expect(faceWeights(bent.turned)[0]).toBeCloseTo(1, 6);
    // The pattern's own place and faces are the same at both poses.
    expect(bent.reads.place.toArray()).toEqual(rest.reads.place.toArray());
    expect(faceWeights(bent.reads.normal)).toEqual(faceWeights(rest.reads.normal));
    expect(faceWeights(bent.reads.normal)[1]).toBeCloseTo(1, 6);
  });
  it("changes nothing on a still mesh: there three.js's `objectNormal` is the file's `normal`", () => {
    expect(THREE.ShaderChunk.beginnormal_vertex).toContain("vec3 objectNormal = vec3( normal );");
  });
});
