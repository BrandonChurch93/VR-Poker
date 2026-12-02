// EACH MESH'S BOUNDS OVER ALL HIS PERFORMANCES (src/scenes/sal/built/bounds.json, made by `npm run sal:places`;
// the look's builder's request through the lead, Dec 2, 2026). Held here: the file is whole with no built file on
// the machine; a ball is given only to a skinned mesh that no bone at or under the chest moves; and, where the
// built files are on this machine, the file is the tool's own to 1 mm, every point three.js itself skins lies in
// its mesh's ball, and a file with other counts gets no ball. With no built files those parts are SKIPPED and say
// so. A skip is not a pass: build the body and the head first, or name their folders with FACES_BODY_DIR and
// FACES_HEAD_DIR.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { cullByBounds, MARGIN_M, type Bounds, type MeshBounds } from "../src/scenes/sal/built/bounds";
import { seatSal } from "../src/scenes/sal/built/man";
import { boundsOnDisk } from "../src/scenes/sal/built/places.tool";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";

const FILE = "src/scenes/sal/built/bounds.json";
const held = JSON.parse(readFileSync(FILE, "utf8")) as Bounds;
const MM = 0.001;
const built = it.skipIf(!builtOnDisk("film"));
const sets = (b: Bounds): [string, Record<string, MeshBounds>][] => [["film", b.meshes], ...(b.rough ? ([["rough", b.rough]] as [string, Record<string, MeshBounds>][]) : [])];

describe("the built Sal's meshes over all his performances", () => {
  it("bounds.json holds, for every mesh, how low and how high it stands and its count of points; a ball only for a skinned mesh with no bone at or under the chest", () => {
    expect(held.from.body).toMatch(/^[0-9a-f]{64}$/);
    expect(held.performances).toBeGreaterThan(0);
    expect(held.steps).toBeGreaterThan(held.performances);
    expect(held.marginM).toBe(MARGIN_M);
    for (const [set, meshes] of sets(held)) {
      expect(Object.keys(meshes).length, set).toBeGreaterThan(0);
      for (const [name, b] of Object.entries(meshes)) {
        for (const n of [b.points, b.yMinM, b.yMaxM]) expect(Number.isFinite(n), `${set} ${name}`).toBe(true);
        expect(b.yMaxM, `${set} ${name}`).toBeGreaterThanOrEqual(b.yMinM);
        expect(b.highestAt, `${set} ${name}`).toMatch(/ step \d+$/);
        if (!b.ball) continue;
        expect(b.skinned && !b.underChest, `${set} ${name}: a ball is given only to a skinned mesh not under the chest`).toBe(true);
        expect(b.ball.radiusM, `${set} ${name}`).toBeGreaterThan(0);
        for (const n of b.ball.centre) expect(Number.isFinite(n), `${set} ${name}`).toBe(true);
      }
    }
  });

  built("SKIPPED with no built files of Sal on this machine. With them: every number of bounds.json is the tool's own to 1 mm, for the film's file and the rough's", async () => {
    const now = await boundsOnDisk();
    expect(now.from.body, "the body's film file the held numbers were read from is the one on this machine: run `npm run sal:places`").toBe(held.from.body);
    expect([now.performances, now.steps]).toEqual([held.performances, held.steps]);
    expect(sets(now).map((s) => s[0])).toEqual(sets(held).map((s) => s[0]));
    for (const [set, meshes] of sets(now)) {
      const was = set === "film" ? held.meshes : held.rough!;
      expect(Object.keys(meshes).sort(), set).toEqual(Object.keys(was).sort());
      for (const [name, b] of Object.entries(meshes)) {
        const h = was[name]!;
        expect([b.points, b.skinned, b.underChest, b.ball === null], `${set} ${name}`).toEqual([h.points, h.skinned, h.underChest, h.ball === null]);
        expect(Math.abs(b.yMinM - h.yMinM), `${set} ${name} lowest`).toBeLessThan(MM);
        expect(Math.abs(b.yMaxM - h.yMaxM), `${set} ${name} highest`).toBeLessThan(MM);
        if (!b.ball || !h.ball) continue;
        expect(Math.abs(b.ball.radiusM - h.ball.radiusM), `${set} ${name} radius`).toBeLessThan(MM);
        for (let i = 0; i < 3; i++) expect(Math.abs(b.ball.centre[i]! - h.ball.centre[i]!), `${set} ${name} centre`).toBeLessThan(MM);
      }
    }
  }, 60000);

  built("three.js's own skinning: every point of a mesh with a ball lies in its ball, at every step of every fourth performance and of the performance of its highest point; the ball does not move with the pose", async () => {
    const man = await joinFromDisk("film");
    seatSal(man, config);
    const culled = cullByBounds(man, held);
    const withBall = Object.entries(held.meshes).filter(([, b]) => b.ball).map(([name]) => name).sort();
    expect(culled.sort(), "the meshes culled by a ball are the ones bounds.json holds a ball for").toEqual(withBall);
    expect(culled.length).toBeGreaterThan(0);
    const meshes = culled.map((name) => man.root.getObjectByName(name) as THREE.SkinnedMesh);
    const names = [...man.clips.keys()];
    const picked = new Set(names.filter((_, i) => i % 4 === 0));
    for (const name of culled) picked.add(held.meshes[name]!.highestAt.replace(/ step \d+$/, ""));
    const v = new THREE.Vector3();
    const most: Record<string, number> = Object.fromEntries(culled.map((n) => [n, 0]));
    const placed = meshes.map((m) => m.matrixWorld.clone());
    let steps = 0;
    for (const name of picked) {
      for (let step = 0; step < man.clips.get(name)!.steps; step++) {
        man.pose(name, step);
        man.root.updateMatrixWorld(true);
        steps += 1;
        meshes.forEach((mesh, k) => {
          expect(mesh.matrixWorld.equals(placed[k]!), `${mesh.name}: the mesh itself stands still, so its ball does`).toBe(true);
          const ball = mesh.boundingSphere!;
          const n = mesh.geometry.attributes.position!.count;
          for (let i = 0; i < n; i++) {
            const d = mesh.getVertexPosition(i, v).distanceTo(ball.center);
            if (d > most[mesh.name]!) most[mesh.name] = d;
          }
        });
      }
    }
    for (const mesh of meshes) expect(most[mesh.name]!, `${mesh.name}: the farthest point from the ball's centre`).toBeLessThanOrEqual(mesh.boundingSphere!.radius - MARGIN_M + 1e-4);
    console.log(`MEASURED over ${steps} steps of ${picked.size} performances, by three.js's getVertexPosition: ${meshes.map((m) => `${m.name} farthest point ${(most[m.name]! * 1000).toFixed(1)} mm from the ball's centre, the ball ${(m.boundingSphere!.radius * 1000).toFixed(1)} mm`).join("; ")}`);
  }, 120000);

  built("what a picture cut to a level band draws of his body: every skinned mesh before, the meshes without a ball after; a file with other counts gets no ball", async () => {
    const man = await joinFromDisk("film");
    seatSal(man, config);
    const skinned: THREE.SkinnedMesh[] = [];
    man.root.traverse((x) => void ((x as THREE.SkinnedMesh).isSkinnedMesh && skinned.push(x as THREE.SkinnedMesh)));
    // The band is the look's (STATED by its builder: the men's second shadow, 1.06 to 1.53 m above the floor);
    // no number of it is in the config on this branch, so it stands here only as this measure's own box:
    // a camera looking straight down from 1.53 m that sees 0.47 m deep and 6 m wide.
    const BAND = { lowM: 1.06, highM: 1.53 };
    const camera = new THREE.OrthographicCamera(-3, 3, 3, -3, 0, BAND.highM - BAND.lowM);
    camera.position.set(0, BAND.highM, 0);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld(true);
    const frustum = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    // as three.js asks it (WebGLShadowMap, WebGLRenderer): never culled, or its ball meets the box
    const drawn = (): string[] => skinned.filter((m) => !m.frustumCulled || frustum.intersectsObject(m)).map((m) => m.name);
    for (const m of skinned) m.frustumCulled = false; // as load.ts set them before
    const before = drawn();
    // a file with other counts: no ball, all as before
    expect(cullByBounds(man, { ...held, steps: held.steps + 1 })).toEqual([]);
    expect(drawn()).toEqual(before);
    expect(cullByBounds(man, { ...held, meshes: Object.fromEntries(Object.entries(held.meshes).map(([n, b]) => [n, { ...b, points: b.points + 1 }])), rough: undefined })).toEqual([]);
    expect(skinned.every((m) => !m.frustumCulled)).toBe(true);
    const culled = cullByBounds(man, held);
    const after = drawn();
    expect(before.length).toBe(skinned.length);
    expect(after.length).toBe(skinned.length - culled.length);
    for (const name of culled) {
      expect(after, name).not.toContain(name);
      // and the numbers say why: its highest point over all the performances, and its ball's top, are under the band
      const mesh = man.root.getObjectByName(name) as THREE.SkinnedMesh;
      const top = mesh.boundingSphere!.clone().applyMatrix4(mesh.matrixWorld);
      expect(held.meshes[name]!.yMaxM).toBeLessThan(BAND.lowM);
      expect(top.center.y + top.radius).toBeLessThan(BAND.lowM);
    }
    // a mesh that reaches the band in some performance is still drawn
    for (const [name, b] of Object.entries(held.meshes)) if (b.skinned && b.yMaxM >= BAND.lowM) expect(after, name).toContain(name);
    const low = Object.entries(held.meshes).filter(([, b]) => b.skinned && !b.ball && b.yMaxM < BAND.lowM).map(([n, b]) => `${n} (to ${b.yMaxM} m)`);
    console.log(`MEASURED in a box of ${BAND.lowM} to ${BAND.highM} m: ${before.length} of his ${skinned.length} skinned meshes drawn before, ${after.length} after (no longer drawn: ${culled.join(", ")}). Under the band in every performance but never culled, a bone of it being at or under the chest: ${low.join(", ") || "none"}`);
  }, 60000);
});
