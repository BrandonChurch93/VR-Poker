// Browser page for Donnie's in-scene proof bench (src/scenes/donnie/built/bench.html).
import * as THREE from "three";
import { clockNumbers, config, type Tier } from "../../../core/config";
import { createRandom } from "../../../core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../../../core/world";
import { system as roomSystem, eye } from "../../room";
import { system as tableSystem } from "../../table";
import { views } from "../../room/views";
import { gradeNumbers } from "../../../world";
import { shippedDonnieFiles } from "./index";
import { loadBuiltDonnie } from "./load";
import { seatDonnie } from "./man";

const params = new URLSearchParams(window.location.search);
const tier = (params.get("tier") === "rough" ? "rough" : "film") as Tier;

const host = document.getElementById("bench")!;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = gradeNumbers().exposure;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
host.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0a09);
const camera = new THREE.PerspectiveCamera(views.V1.fovDegrees, window.innerWidth / window.innerHeight, 0.05, 40);

const world = emptyWorld(config, 0);
const clock = clockNumbers(config);
const ctx: Ctx = { config, random: createRandom(config.seed), clock };
const root = new THREE.Group();
scene.add(root);
const stage: Stage = {
  root,
  scene,
  camera,
  tier,
  standIn() {},
};

const frame0: FrameInfo = { tick: 0, dt: 1 / clock.tickHz, time: 0, alpha: 0 } as unknown as FrameInfo;

const setView = (name: "V1" | "V2" | "donnie_close"): void => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  if (name === "V1") {
    camera.fov = views.V1.fovDegrees;
    camera.position.set(views.V1.from[0], views.V1.from[1], views.V1.from[2]);
    camera.lookAt(views.V1.to[0], views.V1.to[1], views.V1.to[2]);
  } else if (name === "V2") {
    camera.fov = views.V2.fovDegrees;
    camera.position.set(views.V2.from[0], views.V2.from[1], views.V2.from[2]);
    camera.lookAt(views.V2.to[0], views.V2.to[1], views.V2.to[2]);
  } else {
    // Player's-eye closer portrait of Donnie seated at the poker table (showing hands, props, bomber, stand-in head)
    camera.fov = 38;
    camera.position.set(eye[0] + 0.06, eye[1] - 0.04, eye[2] - 0.14);
    camera.lookAt(0.76, 0.98, -0.02);
  }
  camera.updateProjectionMatrix();
};

const init = async () => {
  roomSystem.init?.(world, ctx);
  tableSystem.init?.(world, ctx);
  await roomSystem.build?.(stage, ctx);
  await tableSystem.build?.(stage, ctx);
  roomSystem.draw?.(world, frame0);
  tableSystem.draw?.(world, frame0);

  const man = await loadBuiltDonnie({
    files: shippedDonnieFiles("/"),
    tier,
    config,
    stepped: true,
  });
  seatDonnie(man, config);
  scene.add(man.root);

  setView("V2");
  const k = Math.round(clock.tickHz / clock.puppetStepHz);
  man.drawAt(world, 0, { play: { name: "donnie.action.idle-at-the-table.1", step: 0 } });
  renderer.render(scene, camera);

  (window as unknown as Record<string, unknown>).bench = {
    ready: {
      tier,
      clips: man.names.size,
      bones: man.bones.length,
      standInHead: Boolean(man.standInHead && man.standInHead.visible),
      head: man.head !== null,
    },
    view(name: "V1" | "V2" | "donnie_close") {
      setView(name);
      return true;
    },
    pose(actionName: string, stepOrFraction: number) {
      const clip = man.clips.get(actionName);
      if (!clip) return { ok: false, error: `Unknown clip: ${actionName}` };
      const step =
        stepOrFraction > 0 && stepOrFraction < 1
          ? Math.floor(clip.steps * stepOrFraction)
          : Math.max(0, Math.min(clip.steps - 1, Math.round(stepOrFraction)));
      const shown = man.drawAt(world, step * k, { play: { name: actionName, step } });
      roomSystem.draw?.(world, frame0);
      tableSystem.draw?.(world, frame0);
      const clearances = man.props.measure(man.standInHead);
      renderer.render(scene, camera);
      return {
        ok: true,
        action: actionName,
        step,
        steps: clip.steps,
        props: shown.props,
        clearances,
      };
    },
    picture() {
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL("image/png");
    },
  };
};

init().catch((err) => {
  console.error("donnie bench init failed:", err);
  (window as unknown as Record<string, unknown>).bench = { error: String(err) };
});
