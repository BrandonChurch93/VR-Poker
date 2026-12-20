import { describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { config } from "../../src/core/config";
import { makeGripStudy } from "../../src/capture/studies/grips";
import { PROP_GLB_NAME } from "../../src/scenes/table/draw";
import { HAND, fingerChain } from "../../src/hands/skeleton";
import { kindOf } from "../../src/scenes/table/kinds";
import { loadGlb } from "../../src/core/prefetch";

// Only replace the network. The same GLTFLoader reads the actual hand bones and table meshes on disk.
vi.mock("../../src/core/prefetch", async importOriginal => ({
  ...await importOriginal<typeof import("../../src/core/prefetch")>(),
  loadGlb: vi.fn(async (url: string) => {
    const { parseGlb, repoPath } = await import("../../src/scenes/sal/built/testing");
    return parseGlb(repoPath("public", url.slice("/nested/".length)));
  }),
}));

const hands = {
  "hands.h3": ["open", "pinch", "fan", "glass", "cigar"],
  "hands.h4": ["push", "roll", "lighter", "peanut", "beer_bottle"],
};

describe.each(["rough", "film"] as const)("grip study: %s", tier => {
  it.each(["hands.h3", "hands.h4"] as const)("%s uses the tier's production hands and table", async name => {
    vi.mocked(loadGlb).mockClear();
    const { scene, camera, frame, dispose } = await makeGripStudy(name, config, tier, "/nested/");
    try {
      const urls = vi.mocked(loadGlb).mock.calls.map(([url]) => url);
      expect(urls).toEqual([
        "/nested/models/table/table_props." + tier + ".glb",
        "/nested/models/hands/right-hand." + tier + ".glb",
        ...(name === "hands.h4" ? ["/nested/models/hands/left-hand." + tier + ".glb"] : []),
      ]);
      const roots = scene.children.filter(o => o.name.startsWith("hand."));
      expect(roots.map(o => o.name)).toEqual(hands[name].map(k => "hand." + k));
      const tips = roots.map(r => r.getObjectByName("thumb-tip"));
      expect(tips.every(t => t instanceof THREE.Bone)).toBe(true);
      expect(new Set(tips).size).toBe(5);
      const props = name === "hands.h3" ? ["glass", "liquid", "cigar", "card"] : ["stack", ...hands[name].slice(1)];
      const meshes = props.map(kind => scene.getObjectByName(PROP_GLB_NAME[kind]) as THREE.Mesh);
      for (const m of meshes) {
        expect(m).toBeInstanceOf(THREE.Mesh);
        expect(m.geometry.getAttribute("position").count).toBeGreaterThan(10);
      }
      if (name === "hands.h3") {
        const cards = scene.children.filter(o => o.name === PROP_GLB_NAME.card) as THREE.Mesh[];
        expect(cards.length).toBe(5);
        expect(new Set(cards.map(m => m.geometry)).size).toBe(5);
        expect(new Set(cards.map(m => m.quaternion.toArray().join())).size).toBe(5);
        expect(new Set(cards.map(m => Array.from(m.geometry.attributes.uv.array).join())).size).toBe(5);
      } else {
        const mid = new THREE.Vector3();
        for (const i of [1, 2]) {
          const tip = fingerChain("left", i, i === 1 ? 0.22 : 0.24)[3];
          mid.add(roots[0].localToWorld(new THREE.Vector3(...tip)));
        }
        const contact = meshes[0].worldToLocal(mid.multiplyScalar(0.5));
        expect(contact.y - HAND.tipRadius).toBeCloseTo(kindOf("stack").size[1] / 2, 6);
      }
      const old = camera.projectionMatrix.clone();
      for (const ratio of [1, 2, 2752 / 1536]) {
        frame(ratio);
        expect(camera.aspect).toBe(ratio);
        expect(camera.focus).toBe(camera.position.z);
        for (const o of [...tips, ...meshes]) {
          const p = o!.getWorldPosition(new THREE.Vector3()).project(camera);
          expect(Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z))).toBeLessThan(1);
        }
      }
      expect(camera.projectionMatrix.equals(old)).toBe(true);
      const released = vi.fn();
      meshes[0].geometry.addEventListener("dispose", released);
      dispose();
      dispose();
      expect(released).toHaveBeenCalledTimes(1);
      expect(scene.children.length).toBe(0);
    } finally {
      dispose();
    }
  }, 30000);
});

it("does not substitute another view or missing asset", async () => {
  await expect(makeGripStudy("eyes", config, "rough", "/")).rejects.toThrow("Unknown grip study");
  vi.mocked(loadGlb).mockRejectedValueOnce(new Error("missing built props"));
  await expect(makeGripStudy("hands.h3", config, "rough", "/")).rejects.toThrow("missing built props");
});
