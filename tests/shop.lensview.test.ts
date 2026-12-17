// The lens's view: what stands outside it is left out of the lens's draw (the lead's B5574 (5), 8:06 PM MT,
// Dec 9, 2026): "the lens's draw leaves out what stands outside its view by sphere or box ...; the proof is the
// lens's picture the same px for px before and after. ... Shapes hidden behind others are not left out by a list."
// The bars are LV1 to LV5 in kit/notes/shop/PRINT-PICTURE-BARS.md on the shop's notes branch, pushed before any
// line. Here, with a renderer that stands in (it draws nothing and writes down which shapes are shown while the
// lens's draw is made):
//
//   LV2. ONLY WHAT IS OUTSIDE. Left out: a shape wholly beyond one of the lens's six planes by its sphere; a shape
//        inside by its sphere and wholly beyond one plane by the eight corners of its box; a skinned shape that is
//        outside in the pose it is drawn in, whatever its pose at rest; an instanced shape every one of whose drawn
//        instances is outside. Drawn: a shape inside the view; a shape inside the view behind another; a shape
//        that cuts a plane; a skinned shape that is inside in the pose it is drawn in though outside at rest; an
//        instanced shape with one instance inside; a shape outside with a shape under it in the tree, and the
//        shape under it.
//   LV3. PUT BACK. When the lens's draw has ended every shape is shown as it was before it, a shape not shown
//        before is not shown after, and a skinned shape's own sphere is what it was; so too when the draw throws.
//
//   LV6a (B5589 (4), 8:16 PM MT: the walk of a skinned shape's corners cost more on this machine than the leaving
//        out saved, so it is not carried). A SKINNED SHAPE IS NOT READ AND IS NEVER LEFT OUT, whatever its sphere
//        at rest says and wherever it is drawn; nothing of it is touched. This takes the place of LV2's two lines
//        on the skinned shape.
//
//   LV2b (a fault of the second build, found 8:44 PM MT by the print of its lens's draw: Sal's head, 11,709
//        triangles, wholly outside by its sphere, was drawn, because its geometry held no sphere and the eight
//        corners of its box cut a plane). A PLAIN SHAPE THAT HOLDS NO SPHERE is read by the sphere of its own
//        corners all the same: wholly beyond a plane by that sphere, it is left out though its box's corners cut
//        the plane; and no sphere and no box is left on its geometry.
//
//   LV7 (the lead's B9681, 9:11 PM MT, Dec 16, 2026: "Exempt only the shape(s) where the written bounds do not
//        describe the visible geometry, avoid a general culling change"; found by the held print's 268 px: the
//        room's smoke threads, a plain shape of an instanced geometry whose shader places its instances, read by
//        a flat box at the room's middle and left out of the lens's draw). A PLAIN SHAPE OF AN INSTANCED GEOMETRY
//        IS NOT READ AND IS NEVER LEFT OUT, wherever its geometry's sphere and box lie; a plain shape of a plain
//        geometry at the same place is left out as before, and so is an instanced shape all of whose instances
//        are outside.
//
// LV1, LV4 and LV5 are the picture's own page rows (tests/shop.printpicture.browser.test.ts: P1, P12, P8, P14).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Thing, type World } from "../src/core/world";
import { lensOf } from "../src/shop/printpicture";
import { buildPrintPictures } from "../src/shop/printpicture3d";
import { tableStandIn } from "./shop.things-helper";

const OWN_PLACED = "a plain shape of an instanced geometry (its shader places its instances), its box behind the lens";
const PLAIN_THERE = "a plain shape of a plain geometry at the same place behind the lens";
const BALL = "a ball that holds no sphere (outside by its corners' sphere, its box cuts the near plane)";
interface Laid { name: string; o: THREE.Object3D; want: boolean; before: boolean }

const stand = (throws = false) => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  const drawer = buildPrintPictures(root, config);
  const world: World = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  world.shop.bought = [{ uid: "bought.1", item: "camera", tick: 10 }];
  tableStandIn(world);
  const camera = world.things.list.find((x) => x.kind === "camera") as Thing;
  const lens = lensOf(camera)!;
  const q = new THREE.Quaternion(...lens.q);
  /** A place by the lens: x to its right, y up, `ahead` along its line, metres. */
  const at = (x: number, y: number, ahead: number): THREE.Vector3 => new THREE.Vector3(x, y, -ahead).applyQuaternion(q).add(new THREE.Vector3(...lens.p));
  const laid: Laid[] = [];
  const material = new THREE.MeshBasicMaterial();
  /** A box of the sides given (along the lens's right, up and line), its middle at the place; `want`: shown while the lens's draw is made. */
  const box = (name: string, want: boolean, place: THREE.Vector3, sides: [number, number, number] = [0.1, 0.1, 0.1], parent: THREE.Object3D = root): THREE.Mesh => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...sides), material);
    mesh.name = name;
    mesh.frustumCulled = false;
    mesh.position.copy(parent === root ? place : parent.worldToLocal(place.clone()));
    mesh.quaternion.copy(q);
    parent.add(mesh);
    laid.push({ name, o: mesh, want, before: true });
    return mesh;
  };
  const shownNow = (o: THREE.Object3D): boolean => {
    for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false;
    return true;
  };
  const run = () => {
    world.shop.prints = [{ id: "print_1", tick: 600, developedAt: 840, subject: null }];
    world.tick = 601;
    scene.updateMatrixWorld(true);
    for (const l of laid) l.before = l.o.visible;
    const seen: Record<string, boolean> = {};
    let draws = 0;
    const renderer = {
      info: { autoReset: true, render: { calls: 0, triangles: 0, points: 0, lines: 0 } },
      xr: { enabled: false },
      shadowMap: { autoUpdate: true },
      getRenderTarget: () => null, getActiveCubeFace: () => 0, getActiveMipmapLevel: () => 0,
      setRenderTarget: () => undefined, clear: () => undefined,
      render: () => {
        draws++;
        for (const l of laid) seen[l.name] = shownNow(l.o);
        if (throws) throw new Error("the draw threw");
      },
    };
    drawer.draw(world, undefined);
    let threw = "";
    try {
      (scene.onAfterRender as unknown as (...a: unknown[]) => void)(renderer, scene, new THREE.PerspectiveCamera());
    } catch (err) {
      threw = String((err as Error).message);
    }
    const after: Record<string, boolean> = {};
    for (const l of laid) after[l.name] = l.o.visible;
    return { seen, after, draws, threw };
  };
  return { root, at, box, laid, run, q, material, lensAt: new THREE.Vector3(...lens.p), dispose: () => drawer.dispose() };
};

/** The shapes of LV2 and LV3, laid by the lens. */
const lay = (s: ReturnType<typeof stand>) => {
  s.box("inside", true, s.at(0, 0, 1));
  s.box("inside, behind another", true, s.at(0, 0, 2), [0.05, 0.05, 0.05]);
  s.box("cuts the right plane", true, s.at(0.4142, 0, 1));
  // These two carry their geometry's sphere, as a shape three.js has read once does; the rest carry none and are read by their box.
  s.box("behind the lens (outside by its sphere)", false, s.at(0, 0, -1)).geometry.computeBoundingSphere();
  s.box("far to the left (outside by its sphere)", false, s.at(-3, 0, 1)).geometry.computeBoundingSphere();
  // A rod 2 m long along the lens's line, 0.9 m to the right: its sphere reaches into the view, its box does not.
  s.box("a rod beside the view (inside by its sphere, outside by its box)", false, s.at(0.9, 0, 1), [0.02, 0.02, 2]);
  // A ball 0.2 m in radius that holds no sphere, 0.21 m behind the lens, turned so that a corner of its box points
  // down the lens's line: its farthest corner is 0.01 m behind the lens, its box's corner 0.1 m and more before it.
  {
    const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 2), s.material);
    ball.name = BALL;
    ball.frustumCulled = false;
    ball.position.copy(s.at(0, 0, -0.21));
    ball.quaternion.copy(s.q).multiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 1, 1).normalize(), new THREE.Vector3(0, 0, -1)));
    s.root.add(ball);
    s.laid.push({ name: BALL, o: ball, want: false, before: true });
  }
  const over = s.box("outside, with a shape under it", true, s.at(0, 0, -1));
  s.box("the shape under it, inside", true, s.at(0, 0.1, 1), [0.05, 0.05, 0.05], over);
  s.box("inside, not shown before", false, s.at(0.1, 0.1, 1)).visible = false;
  s.box("outside, not shown before", false, s.at(0, 0, -2)).visible = false;
  // Instanced: both outside; one inside; none drawn.
  const instanced = (name: string, want: boolean, places: THREE.Vector3[], count = places.length): void => {
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), s.material, Math.max(1, places.length));
    mesh.name = name;
    mesh.frustumCulled = false;
    for (const [i, p] of places.entries()) mesh.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p.x, p.y, p.z));
    mesh.count = count;
    s.root.add(mesh);
    s.laid.push({ name, o: mesh, want, before: true });
  };
  instanced("instanced, both outside", false, [s.at(0, 0, -1), s.at(-3, 0, 1)]);
  instanced("instanced, one inside", true, [s.at(0, 0, -1), s.at(0.1, -0.1, 1)]);
  // LV7: the same flat sheet twice at one place behind the lens, wholly outside by sphere and by box: once as an
  // instanced geometry on a plain shape (three instances, as the room's smoke threads), once as a plain geometry.
  {
    const sheet = new THREE.PlaneGeometry(1, 1);
    const many = new THREE.InstancedBufferGeometry();
    many.index = sheet.index;
    many.setAttribute("position", sheet.attributes.position);
    many.setAttribute("offset", new THREE.InstancedBufferAttribute(new Float32Array(9), 3));
    many.instanceCount = 3;
    for (const [name, geometry, want] of [[OWN_PLACED, many, true], [PLAIN_THERE, sheet, false]] as [string, THREE.BufferGeometry, boolean][]) {
      const mesh = new THREE.Mesh(geometry, s.material);
      mesh.name = name;
      mesh.frustumCulled = false;
      mesh.position.copy(s.at(0, 0, -2));
      mesh.quaternion.copy(s.q);
      s.root.add(mesh);
      s.laid.push({ name, o: mesh, want, before: true });
    }
  }
  // Skinned: one bone carries every corner. At rest inside and drawn outside; at rest outside and drawn inside.
  const skinned = (name: string, want: boolean, rest: THREE.Vector3, drawn: THREE.Vector3): THREE.SkinnedMesh => {
    const geometry = new THREE.BoxGeometry(0.1, 0.1, 0.1);
    const n = geometry.attributes.position.count;
    geometry.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(new Uint16Array(n * 4), 4));
    const weights = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) weights[i * 4] = 1;
    geometry.setAttribute("skinWeight", new THREE.Float32BufferAttribute(weights, 4));
    const mesh = new THREE.SkinnedMesh(geometry, s.material);
    mesh.name = name;
    mesh.frustumCulled = false;
    mesh.position.copy(rest);
    const bone = new THREE.Bone();
    mesh.add(bone);
    s.root.add(mesh);
    mesh.updateMatrixWorld(true);
    mesh.bind(new THREE.Skeleton([bone]));
    bone.position.copy(drawn).sub(rest);
    s.laid.push({ name, o: mesh, want, before: true });
    return mesh;
  };
  const a = skinned("skinned, inside at rest and drawn outside", true, s.at(0, 0, 1.5), s.at(0, 0, -1.5));
  const b = skinned("skinned, outside at rest and drawn inside", true, s.at(0, 0, -1.5), s.at(0, -0.1, 1.5));
  return { skinned: [a, b] };
};

describe("the lens's view: what stands outside it is left out of the lens's draw (B5574 (5))", () => {
  it("LV2: only a shape wholly beyond one of the lens's planes by its sphere or by its box is left out; a shape inside the view behind another, a shape that cuts a plane and a shape with a shape under it are drawn", () => {
    const s = stand();
    lay(s);
    const r = s.run();
    s.dispose();
    const wrong = s.laid.filter((l) => r.seen[l.name] !== l.want).map((l) => `${l.name}: ${r.seen[l.name] ? "drawn" : "left out"}`);
    console.log(`MEASURED: one lens's draw (${r.draws}); shown while it is made: ${s.laid.map((l) => `${l.name} ${r.seen[l.name] ? "yes" : "no"}`).join("; ")}`);
    expect(r.draws, "one draw of the scene through the lens").toBe(1);
    expect(wrong, "shapes drawn or left out against the bar").toEqual([]);
  });

  it("LV2b: a plain shape that holds no sphere, wholly beyond a plane by the sphere of its corners though its box's corners cut the plane, is left out, and nothing is left on its geometry", () => {
    const s = stand();
    lay(s);
    const ball = s.laid.find((l) => l.name === BALL)!.o as THREE.Mesh;
    // The row is not on nothing: by three's own reading the ball's sphere is wholly behind the near plane and its box is not.
    const probe = ball.geometry.clone();
    probe.computeBoundingSphere();
    probe.computeBoundingBox();
    const b = probe.boundingBox!;
    ball.updateMatrixWorld(true);
    const back = new THREE.Quaternion().copy(s.q).invert();
    const ahead = (v: THREE.Vector3): number => -v.clone().sub(s.lensAt).applyQuaternion(back).z;
    const corners = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ahead(new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(ball.matrixWorld)));
    const middle = ahead(probe.boundingSphere!.center.clone().applyMatrix4(ball.matrixWorld));
    probe.dispose();
    const r = s.run();
    s.dispose();
    console.log(`MEASURED: the ball: its sphere's farthest ${((middle + 0.2) * 1000).toFixed(1)} mm ahead of the lens (the near plane at 50.0), its box's farthest corner ${(Math.max(...corners) * 1000).toFixed(1)} mm ahead; ${r.seen[BALL] ? "DRAWN" : "left out"} in the lens's draw; on its geometry after: sphere ${ball.geometry.boundingSphere ? "held" : "none"}, box ${ball.geometry.boundingBox ? "held" : "none"}`);
    expect(middle + 0.2, "the ball's sphere lies behind the near plane").toBeLessThan(0.05);
    expect(Math.max(...corners), "a corner of the ball's box lies before the near plane").toBeGreaterThan(0.05);
    expect(r.seen[BALL], "the ball is drawn").toBe(false);
    expect(ball.geometry.boundingSphere, "the sphere left on the ball's geometry").toBeNull();
    expect(ball.geometry.boundingBox, "the box left on the ball's geometry").toBeNull();
  });

  it("LV6a: a skinned shape is not read and is never left out: no walk of its corners is made in the lens's draw", () => {
    const s = stand();
    const { skinned } = lay(s);
    let walks = 0;
    for (const m of skinned) {
      const own = m.computeBoundingSphere.bind(m);
      m.computeBoundingSphere = () => { walks++; own(); };
      const box = m.computeBoundingBox.bind(m);
      m.computeBoundingBox = () => { walks++; box(); };
    }
    const r = s.run();
    s.dispose();
    const leftOut = skinned.filter((m) => r.seen[m.name] === false).map((m) => m.name);
    console.log(`MEASURED: the skinned shapes left out of the lens's draw: ${leftOut.length} (${leftOut.join("; ") || "none"}); walks of a skinned shape's corners made in it: ${walks}`);
    expect(leftOut, "skinned shapes left out").toEqual([]);
    expect(walks, "walks of a skinned shape's corners").toBe(0);
  });

  it("LV7: a plain shape of an instanced geometry, whose shader places its instances, is not read and is never left out; a plain shape of a plain geometry at the same place is left out", () => {
    const s = stand();
    lay(s);
    const own = s.laid.find((l) => l.name === OWN_PLACED)!.o as THREE.Mesh;
    const plain = s.laid.find((l) => l.name === PLAIN_THERE)!.o as THREE.Mesh;
    // The row is not on nothing: by three's own reading both shapes' boxes lie wholly behind the lens.
    const back = new THREE.Quaternion().copy(s.q).invert();
    const ahead = (v: THREE.Vector3): number => -v.clone().sub(s.lensAt).applyQuaternion(back).z;
    const farthest = (m: THREE.Mesh): number => {
      const g = m.geometry.clone();
      g.computeBoundingBox();
      const b = g.boundingBox!;
      m.updateMatrixWorld(true);
      const most = Math.max(...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ahead(new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(m.matrixWorld))));
      g.dispose();
      return most;
    };
    const far = [farthest(own), farthest(plain)];
    const r = s.run();
    s.dispose();
    console.log(`MEASURED: the farthest corner of the box ahead of the lens: instanced geometry on a plain shape ${(far[0] * 1000).toFixed(1)} mm, plain geometry ${(far[1] * 1000).toFixed(1)} mm (the near plane at 50.0); in the lens's draw: the first ${r.seen[OWN_PLACED] ? "drawn" : "LEFT OUT"}, the second ${r.seen[PLAIN_THERE] ? "DRAWN" : "left out"}, instanced with both outside ${r.seen["instanced, both outside"] ? "DRAWN" : "left out"}`);
    expect(far[0], "the instanced geometry's box lies behind the near plane").toBeLessThan(0.05);
    expect(far[1], "the plain geometry's box lies behind the near plane").toBeLessThan(0.05);
    expect(r.seen[OWN_PLACED], "the plain shape of an instanced geometry is drawn").toBe(true);
    expect(r.seen[PLAIN_THERE], "the plain shape of a plain geometry is drawn").toBe(false);
    expect(r.seen["instanced, both outside"], "an instanced shape with every instance outside is drawn").toBe(false);
    expect(r.after[OWN_PLACED], "shown after the draw as before").toBe(true);
  });

  it("LV3: when the lens's draw has ended every shape is shown as it was before it and a skinned shape's own sphere is what it was; so too when the draw throws", () => {
    for (const throws of [false, true]) {
      const s = stand(throws);
      const { skinned } = lay(s);
      const spheres = skinned.map((m) => m.boundingSphere);
      const r = s.run();
      s.dispose();
      const leftOut = s.laid.filter((l) => l.before && r.seen[l.name] === false).length;
      const wrong = s.laid.filter((l) => r.after[l.name] !== l.before).map((l) => `${l.name}: ${r.after[l.name] ? "shown" : "not shown"} after, ${l.before ? "shown" : "not shown"} before`);
      console.log(`MEASURED: the draw ${throws ? `threw ("${r.threw}")` : "ended"}; ${leftOut} shapes left out while it was made; not as before after it: ${wrong.length}`);
      expect(r.threw, "the draw's throw comes through").toBe(throws ? "the draw threw" : "");
      expect(leftOut, "shapes left out while the draw was made").toBeGreaterThan(0);
      expect(wrong, "shapes not as they were before the lens's draw").toEqual([]);
      expect(skinned.map((m) => m.boundingSphere), "the skinned shapes' own spheres").toEqual(spheres);
    }
  });
});
