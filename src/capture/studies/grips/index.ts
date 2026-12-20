// The studio wrists, scale and whole-hand bends come from pipeline/look/bench/hands_tools/run_views.ts.
// Unlike the measurement bench, these sheets draw the actual table meshes in the player's actual grips.
import * as THREE from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { ShowcaseConfig, Tier } from "../../../core/config";
import { loadGlb } from "../../../core/prefetch";
import { emptyWorld, type FiveFingers, type HandSide, type Pose, type Vec3 } from "../../../core/world";
import { builtHandFile } from "../../../hands/built";
import { captureClayHandRest, poseClayHand } from "../../../hands/clay-pose";
import { gripFor, heldAs } from "../../../hands/grips";
import { add, norm, qAxis, qConj, qMul, rot, scale, sub, toRoom } from "../../../hands/math";
import { HAND, fingerChain, qFacing } from "../../../hands/skeleton";
import { SLEEVE_STRAIGHT } from "../../../hands/sleeve";
import { PLAYER_FAN_STEP, tablePort } from "../../../hands/table-port";
import { cardAtlasOffset } from "../../../scenes/table/card-atlas";
import { fanCardPose } from "../../../scenes/table/cards";
import { PROP_GLB_NAME, whiskeyFitOf } from "../../../scenes/table/draw";
import { kindOf } from "../../../scenes/table/kinds";
import { FAN_ID, heldPoseOf } from "../../../scenes/table/queries";
import { makeThing } from "../../../scenes/table/things";

const width = 2752, height = 1536, metres = 0.000291, back = 1.9;
const at = (x: number, y: number): Vec3 => [(x - width / 2) * metres, (height / 2 - y) * metres, 0];
const palm = qFacing([0, 1, 0], [0, 0, 1]);
const thumb = qFacing([0, 1, 0], norm([-1, 0, 0.25]));
const lean: Record<string, number> = { glass: 10.6, roll: 59.1, beer_bottle: 16.1 };
const faces = [51, 46, 44, 21, 48]; // As Kh Kc 7d Ac, back to front

// Each invocation owns its own GLBs. Copies share their image maps, not bone transforms.
const release = (roots: THREE.Object3D[]) => {
  const resources = new Set<{ dispose(): void }>();
  for (const root of roots) root.traverse(o => {
    if (o instanceof THREE.SkinnedMesh) resources.add(o.skeleton);
    if (!(o instanceof THREE.Mesh)) return;
    resources.add(o.geometry);
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      resources.add(m);
      for (const map of Object.values(m)) if (map instanceof THREE.Texture) resources.add(map);
    }
  });
  for (const r of resources) r.dispose();
};

export async function makeGripStudy(name: string, config: ShowcaseConfig, tier: Tier, base: string) {
  if (name !== "hands.h3" && name !== "hands.h4") throw new Error("Unknown grip study: " + name);
  const scene = new THREE.Scene();
  scene.name = name;
  scene.background = new THREE.Color(0xcecccd);
  const camera = new THREE.PerspectiveCamera(12, width / height, 0.1, 4);
  camera.position.z = back;
  const frame = (aspect: number) => {
    if (!(aspect > 0 && Number.isFinite(aspect))) throw new Error("Invalid grip study aspect");
    camera.aspect = aspect;
    camera.focus = back;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(height, width / aspect) * metres / (2 * back)));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
  frame(width / height);
  const loaded: THREE.Object3D[] = [];
  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    release([scene, ...loaded]);
    scene.clear();
    loaded.length = 0;
  };
  const load = async (url: string) => {
    const asset = await loadGlb(url);
    loaded.push(asset.scene);
    return asset.scene;
  };
  try {
    const table = await load(base + "models/table/table_props." + (tier === "film" ? "film" : "rough") + ".glb");
    const right = await load(builtHandFile(base, "right", tier));
    const left = name === "hands.h4" ? await load(builtHandFile(base, "left", tier)) : null;
    const world = emptyWorld(config, config.seed);
    const key = new THREE.DirectionalLight(0xfff2e5, 2.1);
    key.position.set(-2, 4, 3);
    const fill = new THREE.DirectionalLight(0xf0f4ff, 1.15);
    fill.position.set(3, 1, 2);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xc6bcba, 1.4), key, fill);

    function hand(label: string, side: HandSide, wrist: Pose, pinch: number, curl: FiveFingers,
                  around = 0, sleeve: Pose = SLEEVE_STRAIGHT) {
      const template = side === "right" ? right : left;
      if (!template) throw new Error("Missing " + side + " hand");
      const root = clone(template);
      root.name = "hand." + label;
      scene.add(root);
      // The production poser folds the rough shadow mesh into the skin and configures the sleeve.
      root.traverse(o => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry = o.geometry.clone();
        o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone();
      });
      const rig = captureClayHandRest(root);
      const tips = poseClayHand(rig, side, wrist, pinch, curl, around, sleeve);
      if (Object.keys(tips).length !== 5) throw new Error("Incomplete " + side + " hand rig");
    }

    function prop(kind: string, pose: Pose) {
      const key = PROP_GLB_NAME[kind];
      // GLTFLoader removes dots from node names.
      const source = table.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(key));
      if (!(source instanceof THREE.Mesh)) throw new Error("Missing built table mesh: " + key);
      const mesh = source.clone();
      mesh.name = key;
      mesh.position.fromArray(pose.p);
      mesh.quaternion.fromArray(pose.q).normalize();
      scene.add(mesh);
      return mesh;
    }

    function hold(kind: string, x: number, y: number) {
      const p = at(x, y);
      const shape = kind === "fan"
        ? { id: FAN_ID, kind, p, q: palm, radius: 0.06, halfHeight: 0.002, flat: true, where: "hand" as const, count: faces.length, step: PLAYER_FAN_STEP }
        : tablePort.shape(world, makeThing(world.things, kind, p).id);
      if (!shape) throw new Error("No hand shape for " + kind);
      const grip = gripFor("right", shape);
      if (!grip.core) throw new Error("No authored grip for " + kind);
      const wrist: Pose = { p, q: kind === "peanut" ? thumb : palm };
      let sleeve = SLEEVE_STRAIGHT;
      if (grip.reach === "side" && kind in lean) {
        const turn = THREE.MathUtils.degToRad(90 - lean[kind]);
        const bent = qMul(qAxis([0, 0, 1], turn), palm);
        const axis = rot(qMul(bent, grip.thingInHand.q), [0, 1, 0]);
        wrist.q = qMul(qAxis(axis, THREE.MathUtils.degToRad(25)), bent);
        wrist.p = add(p, scale([0.035, 0.055, 0], Math.sin(turn)));
        const inv = qConj(wrist.q);
        sleeve = { p: rot(inv, sub(p, wrist.p)), q: qMul(inv, palm) };
      }
      const held = heldAs(grip, wrist.q);
      hand(kind, "right", wrist, grip.pinch, held.curl, grip.around, sleeve);
      const item = { p: toRoom(wrist, held.thingInHand.p), q: qMul(wrist.q, held.thingInHand.q) };
      if (kind === "fan") {
        const pivot = heldPoseOf(world.things, FAN_ID, item);
        faces.forEach((face, i) => {
          const card = prop("card", fanCardPose(pivot, i, faces.length, PLAYER_FAN_STEP));
          // Bake the production per-instance face offset into the study's private UVs. Leave backs alone.
          card.geometry = card.geometry.clone();
          const uv = card.geometry.getAttribute("uv");
          const [u, v] = cardAtlasOffset(face);
          for (let j = 0; j < uv.count; j++) if (uv.getY(j) > 0.33)
            uv.setXY(j, uv.getX(j) + u, uv.getY(j) - 0.66 * v);
        });
      } else {
        const mesh = prop(kind, item);
        if (kind === "glass") {
          const fit = whiskeyFitOf(kind)!;
          const half = kindOf(kind).size[1] / 2;
          const bottom = fit.bottom + fit.floor;
          const tall = half - bottom;
          const liquid = prop("liquid", item);
          mesh.add(liquid);
          liquid.quaternion.identity();
          liquid.position.set(0, bottom + tall / 2 - half, 0);
          liquid.scale.set(fit.rad, tall, fit.rad);
        }
      }
    }

    if (name === "hands.h3") {
      hand("open", "right", { p: at(330, 965), q: palm }, 0, [0, 0, 0, 0, 0]);
      hand("pinch", "right", { p: at(850, 965), q: thumb }, 1, [0.35, 0.35, 0.14, 0.18, 0.22]);
      hold("fan", 1360, 965);
      hold("glass", 1870, 975);
      hold("cigar", 2380, 975);
    } else {
      const p = at(490, 1020);
      const curl: FiveFingers = [0.2, 0.22, 0.24, 0.27, 0.3];
      const q = qFacing(norm([0.84, -0.46, 0.28]), norm([0.42, -0.9, 0.05]));
      const tip = scale(add(fingerChain("left", 1, curl[1])[3], fingerChain("left", 2, curl[2])[3]), 0.5);
      const target = add(p, [0.01, kindOf("stack").size[1] / 2 + HAND.tipRadius, 0]);
      hand("push", "left", { p: sub(target, rot(q, tip)), q }, 0, curl);
      prop("stack", { p, q: qAxis([0, 1, 0], 0.35) });
      hold("roll", 960, 900);
      hold("lighter", 1500, 895);
      hold("peanut", 1970, 900);
      hold("beer_bottle", 2490, 915);
    }
    scene.updateMatrixWorld(true);
    return { scene, camera, frame, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}
