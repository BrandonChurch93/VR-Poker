import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { ShowcaseConfig, Tier } from "../../../core/config";
import { jpegProfile } from "../../../core/jpeg-profile";
import { bodyOf, mountHead } from "../../../faces/body";
import { headFile, headOf, headSetOf } from "../../../faces/head";
import { shippedHeadUrl } from "../../../faces/names";
import type { ManName } from "../../../game/events";
import { wearWorld as salWear } from "../../../scenes/sal/built/wear";
import { wearWorld as vinceWear } from "../../../scenes/vince/built/wear";
import { wearWorld as donnieWear } from "../../../scenes/donnie/built/wear";
import { expression, panels, stand } from "./pose";

const lineup: ManName[] = ["Vince", "Sal", "Donnie"]; // L, from left to right
const wear = { Sal: salWear, Vince: vinceWear, Donnie: donnieWear };
const grey = 0xbdbdbd;

function bounds(root: T.Object3D) {
  root.updateMatrixWorld(true);
  const box = new T.Box3().setFromObject(root, true);
  if (box.isEmpty() || !Number.isFinite(box.min.y + box.max.y)) throw new Error("Invalid actor bounds");
  return box;
}

// Independent GLTF loads: never borrow a live Skeleton, face, animation
// mixer, prefetch entry or scene. The only files accepted are the shipped
// body and Tripo head of this actor and tier, never another model.
async function load(man: ManName, config: ShowcaseConfig, tier: Tier, base: string, owned: T.Object3D[]) {
  const id = man.toLowerCase();
  const root = (await new GLTFLoader().loadAsync(headFile(base + "assets/men/" + id + "-body", tier))).scene;
  owned.push(root);
  const loader = new GLTFLoader();
  if (man === "Sal") loader.register(jpegProfile);
  const face = (await loader.loadAsync(headFile(shippedHeadUrl(base, man), tier))).scene;
  owned.push(face);
  const head = headOf(man, headSetOf(tier), face);
  if (!head.eyes.left || !head.eyes.right || !["jawOpen", "browDownLeft", "mouthSmileRight"].every(k => head.names.includes(k)))
    throw new Error(man + ": incomplete facial rig");
  const body = bodyOf(man, root, { config });
  const dummy = root.getObjectByName(id + "_standin_head");
  if (dummy) { dummy.removeFromParent(); owned.push(dummy); }
  mountHead(body, head);
  stand(root, man);
  wear[man](root, tier);
  root.traverse(o => {
    if (!(o instanceof T.Mesh)) return;
    if (o instanceof T.SkinnedMesh) o.frustumCulled = false;
    const shadow = o.userData.shadowDraw;
    if (shadow && o.geometry.index && shadow.start + shadow.count <= o.geometry.index.count)
      o.geometry.setDrawRange(0, shadow.start);
  });
  return { root, head };
}

function release(roots: T.Object3D[]) {
  const resources = new Set<{ dispose(): void }>();
  for (const root of roots) root.traverse(o => {
    if (!(o instanceof T.Mesh)) return;
    resources.add(o.geometry);
    if (o instanceof T.SkinnedMesh) resources.add(o.skeleton);
    for (const material of Array.isArray(o.material) ? o.material : [o.material]) {
      resources.add(material);
      for (const value of Object.values(material))
        if (value instanceof T.Texture && !value.name.startsWith("world.layer.")) resources.add(value);
    }
  });
  for (const item of resources) item.dispose();
  roots.length = 0;
}

export async function makeActorStudy(name: string, config: ShowcaseConfig, tier: Tier, base: string) {
  const single = lineup.find(m => [".faces", ".sheet"].some(s => m.toLowerCase() + s === name));
  if (!single && name !== "men.lineup") throw new Error("Unknown actor study: " + name);
  const scene = new T.Scene();
  scene.name = name;
  scene.background = new T.Color(grey);
  const owned: T.Object3D[] = [scene];
  const dispose = () => { release(owned); scene.clear(); };
  const camera = new T.PerspectiveCamera();
  // A distant, level lens approximates a technical elevation. One common
  // projection changes with the output aspect, never with the actor.
  let width = 0, height = 0;
  const frame = (aspect: number) => {
    if (!Number.isFinite(aspect) || aspect <= 0) throw new Error("Invalid study aspect");
    const span = Math.max(height, width / aspect) * 1.055;
    camera.aspect = aspect;
    camera.focus = camera.position.z;
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(span / (2 * camera.position.z)));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
  try {
    const site = base && !base.endsWith("/") ? base + "/" : base;
    const actors = new Map<ManName, Awaited<ReturnType<typeof load>>>();
    for (const man of single ? [single] : lineup) actors.set(man, await load(man, config, tier, site, owned));
    if (single && name.endsWith(".faces")) {
      const { root, head } = actors.get(single)!;
      const order = config.faces.expressions?.order;
      if (order && order.join("|") !== panels.join("|")) throw new Error("Unexpected expression order");
      const faces = panels.map(panel => {
        expression(head, panel, config);
        const box = bounds(root);
        const skull = bounds(head.root);
        const actor = clone(root);
        actor.name = single + "." + panel;
        scene.add(actor);
        return { actor, box, skull };
      });
      const crown = Math.max(...faces.map(f => f.skull.max.y));
      const chin = Math.min(...faces.map(f => f.skull.min.y));
      const reach = Math.max(...faces.map(f => Math.max(-f.box.min.x, f.box.max.x)));
      const row = Math.max((crown - chin) * 1.42, reach * 1.53);
      height = row * 2;
      width = height * 2400 / 1792;
      // A grey sweep behind the near pair conceals the far pair below
      // their shoulders. No geometry cut, alternate camera or image collage.
      const depth = Math.max(...faces.map(f => Math.max(-f.box.min.z, f.box.max.z))) + 0.1;
      faces.forEach(({ actor }, i) => {
        actor.position.set(i % 2 ? width / 4 : -width / 4, (i < 2 ? row : 0) - crown - row * 0.06, i < 2 ? -depth : depth);
      });
      for (const [y,z] of [[0,0],[-row,depth * 2]]) {
        const sweep = new T.Mesh(new T.PlaneGeometry(width * 2, 6), new T.MeshBasicMaterial({ color: grey, toneMapped: false }));
        sweep.position.set(0, y - 3, z);
        scene.add(sweep);
      }
    } else {
      const row = (single ? [single, single, single] : lineup).map((man, index) => {
        const { root, head } = actors.get(man)!;
        expression(head, "neutral", config);
        const actor = clone(root);
        actor.name = man + "." + (single ? ["front", "side", "back"][index] : "lineup");
        actor.rotation.y = single ? [0, (man === "Sal" ? 1 : -1) * Math.PI / 2, Math.PI][index] : 0;
        scene.add(actor);
        const box = bounds(actor);
        const size = box.getSize(new T.Vector3());
        height = Math.max(height, size.y);
        return { actor, box, size };
      });
      const gap = height * 0.043;
      width = row.reduce((n, cell) => n + cell.size.x, 0) + 2 * gap;
      let x = -width / 2;
      for (const { actor, box, size } of row) {
        actor.position.set(x - box.min.x, -box.min.y, 0);
        x += size.x + gap;
      }
      camera.position.y = height / 2;
    }
    camera.position.z = Math.max(width, height) * 60;
    camera.near = camera.position.z - 5;
    camera.far = camera.position.z + 5;
    const key = new T.DirectionalLight(0xffffff, 2.2);
    key.position.set(-3, 5, 4);
    const edge = new T.DirectionalLight(0xffffff, 1.4);
    edge.position.set(3, 4, -2);
    scene.add(key, edge, new T.HemisphereLight(0xffffff, 0xbdbdbd, 1.45));
    scene.updateMatrixWorld(true);
    frame(2400 / 1792);
    return { scene, camera, dispose, frame };
  } catch (error) {
    dispose();
    throw error;
  }
}
