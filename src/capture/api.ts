// The frame interface (kit/05-ARCHITECTURE.md, The frame interface): one object on window, driven by
// every helper command and every test. In capture nothing is drawn until it is asked for, and a drawn
// frame is a pure function of its take, its frame index, the format, the tier and the committed inputs.
import { createContextHold, type HoldTimers } from "../core/contexthold";
import { createFenceGate } from "./fencegate";
import { syncFencedSound } from "./fencedsound";
import { createRendererLabel } from "./rendererlabel";
import * as THREE from "three";
import facts from "virtual:vr-poker-facts";
import { isLivePage } from "../core/address";
import { clockNumbers, config, look, type Tier } from "../core/config";
import { playOnly } from "../core/release";
import { valueAt } from "../core/random";
import { Sampler } from "../core/sampler";
import { sendBonesIfChanged } from "../core/sendonce";
import { TickClock, tickOfFrame, ticksPerFrame } from "../core/tick";
import { buildPhase0Scene, type AssetSet, type Phase0Scene } from "../scenes/phase0/scene";
import { Phase0Sim, makeTake } from "../scenes/phase0/sim";
import { scriptedSource, cleanScript, type ScriptRow } from "../core/inputs";
import { browserStore } from "../core/storage";
import { onPageShutdown, pageShutDown } from "../core/packs";
import { stillInputs, type InputSource, type Inputs, type Mode, type World, type WristsAt } from "../core/world";
import { headsetSource, type HeadsetSource } from "../core/headset";
import { useHeadsetGrade } from "../core/headsetgrade";
import { mouseHands, tablePort, type MouseEvent, type MouseHands } from "../hands";
import { bodyLeftTake, bodyWithTakeHead } from "./takebody";
import { sessionInputs, startHeadsetSession, xrListenerHead, type HeadsetSession } from "./headset";
import { lensForEyes } from "./focus";
import type { Card } from "../game/events";
import { buildGameScene, type GameScene } from "./gamescene";
import { assetsOf, builtUnits, manInfoOf, registerOf, standInStatusOf, standInUnitsOf, type ManInfo, type StandInStatus } from "./meninfo";
import { mouthsIn, type Mouth } from "./mouths";
import { plateBoxesIn, platesIn, type PlateBox } from "./plates";
import { tierScenes } from "./tierscenes";
import * as studyLibrary from "./studies";
import { builtState } from "../scenes/sal/built";
import { builtState as builtVinceState } from "../scenes/vince/built";
import { builtDonnieState } from "../scenes/donnie/built";
import { menDrawn } from "../scenes/sal/puppet/limit";
import { gradeNumbers } from "../world";
import { desktopEyesInput, desktopSubmissions, eyesFovDegrees, gameViews, horizontalFovDegrees, type ViewNumbers } from "./views";
import { allPresetNames, defaultGamePreset, defaultPreset, gamePresets, isGamePreset, presets } from "./presets";
import { parseTake, sha256Hex, takeText, type HandMove, type Take, type TakeInputs, type Vec3 } from "./take";
import { nightKeeper, readyForLobby, startsAgain } from "./remember";
import { isWorldTake, makeWorldTake, parseWorldTake, startNight, worldAt, worldTakeText, wristsBeforeAt, type StartedNight, type TakeOptions, type WorldTake } from "./worldtake";
import { captionsForView } from "../ui/system";
import type { SeatView } from "../ui/placer";

const cameraSeatView = (camera: THREE.PerspectiveCamera): SeatView => {
  camera.updateMatrixWorld(true);
  const q = camera.quaternion;
  const fovYDegrees = camera.fov;
  const fovXDegrees = horizontalFovDegrees(fovYDegrees, camera.aspect);
  return {
    eye: [camera.position.x, camera.position.y, camera.position.z],
    q: [q.x, q.y, q.z, q.w],
    fovYDegrees,
    fovXDegrees,
  };
};

export type { Mode };
/** The modes of kit/05. `face` is a stub when the face viewer is not in the build: it says so and shows the game. */
export const modeNames: Mode[] = ["live", "autopilot", "capture", "probe"];
export const stubModeNames: Mode[] = ["face"];
export const tierNames: Tier[] = playOnly() ? ["rough"] : ["rough", "preview", "film"];
/** The diagnostic views built so far; the full list is kit/04-LOOK.md, section 9. */
export const diagnostics = ["none", "standins", "normals", "linear"];

// Use the build's literal here, not a runtime call: the player must not package
// the optional model loaders or their study chunks, even as lazy imports.
declare const __VR_POKER_PLAY_ONLY__: boolean;
const captureStudies = typeof __VR_POKER_PLAY_ONLY__ !== "undefined" && __VR_POKER_PLAY_ONLY__ ? null : studyLibrary;

export interface StageOptions {
  canvas: HTMLCanvasElement;
  mode: Mode;
  tier: Tier;
  seed: number;
  preset: string;
  width: number;
  height: number;
  view: string;
  captions: boolean;
  diagnostic: string;
  /** True when the address named a seed. In capture a game preset with a seed of its own uses that one otherwise. */
  seedNamed?: boolean;
  /** True when the address named a preset: then the preset decides the memory of earlier nights, not the browser's storage. */
  presetNamed?: boolean;
  /** The player's first five cards (the address's `cards`). */
  cards?: Card[] | null;
  /** A row of the script to say at the preset's start (the address's `line`). */
  line?: string | null;
  /** A gag of the shop to play from the preset's start (the address's `gag`). */
  gag?: string | null;
  /** Called after each frame drawn in live play, with the game's world (null on the Phase 0 test scene) and the frame's own time stamp. */
  onDrawn?: (world: World | null, stampMs: number) => void;
  /** A seated desktop turn advanced behind a pending picture. Not a drawn frame. */
  onFencedAdvance?: (world: World) => void;
  /** Called if the first frame cannot be drawn (uncaught throw on first draw, or WebGL context lost before frame 0 and unrecovered past the hold bound; B2633 (2)). */
  onFirstDrawFailed?: (error: unknown) => void;
  /** Called when a headset session has ended, by the night's end, by the player leaving, or by the headset's own button. */
  onHeadsetEnd?: () => void;
  /** An immersive action may retry an owned audio wake, without entering the game's inputs. */
  onHeadsetWake?: () => void;
  /** The timer the hold on a lost WebGL context counts with (M45). Absent: the window's own. */
  holdTimers?: HoldTimers;
  /** Called once, before the page's scene is built (a capture reads the list of sounds here, so a line lasts what it lasts in live play). */
  beforeBuild?: () => Promise<unknown>;
  /** When true (e.g. ?stats=1 or ?mode=probe), keeps drawing every animation frame before Sit down. Otherwise a live night draws frozen tick 0 once and again only on resize or a picture-changing update (B2353 (2)). */
  continuousIdle?: boolean;
  /** B2523 (2): defaults to false on live play (true in capture/tests) so synchronous shader info-log checks do not stall live startup. */
  checkShaderErrors?: boolean;
  /** B2523 (2): defaults to true on live play so scene programs pre-compile asynchronously during the load screen. */
  compileAhead?: boolean;
  /** B2523 (3): defaults to false so live animation-loop frames omit the 1 px gl.readPixels sync stall; capture and still() always keep it. */
  syncLiveFrames?: boolean;
}

const note = (text: string) => console.warn(`VR Poker: ${text}`);

/** Shape of a Three.js render list item passed to WebGLRenderer.setOpaqueSort (B1246 / B1259 1). */
export interface SolidRenderItem {
  groupOrder: number;
  renderOrder: number;
  material: { name?: string };
  materialVariant?: number;
  z: number;
  object: THREE.Object3D;
}

const opaquePathCache = new WeakMap<THREE.Object3D, string>();
const opaqueObjectPath = (obj: THREE.Object3D): string => {
  const hit = opaquePathCache.get(obj);
  if (hit !== undefined) return hit;
  const parts: string[] = [];
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    let seg = cur.name ?? "";
    if (cur.parent) {
      let dup = !seg;
      if (!dup) {
        const ch: THREE.Object3D[] = cur.parent.children;
        for (let i = 0; i < ch.length; i++) {
          if (ch[i] !== cur && ch[i].name === seg) {
            dup = true;
            break;
          }
        }
      }
      if (dup) seg = `${seg}#${cur.parent.children.indexOf(cur)}`;
    }
    parts.push(seg);
    cur = cur.parent;
  }
  const full = parts.reverse().join("/");
  opaquePathCache.set(obj, full);
  return full;
};

/**
 * Deterministic solid-shape sort (B1246 / B1259 1): group order, render order, material name,
 * three's materialVariant, depth, mesh name, and the mesh's path of names (never a numeric id).
 */
export const opaqueSortByName = (x: SolidRenderItem, y: SolidRenderItem): number => {
  if (x.groupOrder !== y.groupOrder) return x.groupOrder - y.groupOrder;
  if (x.renderOrder !== y.renderOrder) return x.renderOrder - y.renderOrder;
  const mx = x.material?.name ?? "";
  const my = y.material?.name ?? "";
  if (mx !== my) return mx < my ? -1 : 1;
  const vx = x.materialVariant ?? 0;
  const vy = y.materialVariant ?? 0;
  if (vx !== vy) return vx - vy;
  if (x.z !== y.z) return x.z - y.z;
  const nx = x.object?.name ?? "";
  const ny = y.object?.name ?? "";
  if (nx !== ny) return nx < ny ? -1 : 1;
  const px = x.object ? opaqueObjectPath(x.object) : "";
  const py = y.object ? opaqueObjectPath(y.object) : "";
  if (px !== py) return px < py ? -1 : 1;
  return 0;
};

export const createStage = (o: StageOptions) => {
  const clock = clockNumbers();
  // B767 (2): the flat-screen canvas only receives the final graded fullscreen quad (samples are paid for once
  // inside Sampler's msaaSample target, never twice on the default framebuffer).
  const gl = o.canvas.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  if (!gl) throw new Error("no-webgl2");
  const renderer = new THREE.WebGLRenderer({ canvas: o.canvas, context: gl });
  const rendererLabel = createRendererLabel(gl);
  // B4797 (3), a trial: a skeleton's bones are sent only when they are not the bytes last sent.
  sendBonesIfChanged();
  // B2523 (2): turn off synchronous shader error checks on the live page's path; capture mode and tests keep it on.
  const liveLike = isLivePage(o.mode);
  renderer.debug.checkShaderErrors = o.checkShaderErrors ?? !liveLike;
  renderer.setPixelRatio(1);
  renderer.setSize(o.width, o.height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.info.autoReset = false;
  // B1246 / B1259 (1)/(2): deterministic solid sort by name and path (never id) across capture,
  // live flat-screen play, and both headset cameras (all share this one renderer).
  renderer.setOpaqueSort(opaqueSortByName);
  const sampler = new Sampler(renderer);

  let { tier, seed, width, height, captions, diagnostic } = o;
  let preset = o.preset;
  let view = o.view;
  let stage: Phase0Scene | null = null;
  const built = new Map<AssetSet, Phase0Scene>();
  let sim = new Phase0Sim(seed, clock);
  if (presets[preset]) sim.setScript(presets[preset].hands(clock));
  let take: Take | null = null;

  // ---- the game (Phase 2): the engine's world, drawn by every system's own build() and draw() ----
  // A game preset runs the engine and is drawn in the game's scene (src/capture/gamescene.ts). A phase0
  // preset runs the test scene's own small sim and is drawn in the Phase 0 test scene, as before.
  let night: StartedNight | null = null;
  let worldTake: WorldTake | null = null;
  let gameScene: GameScene | null = null;
  const studies = captureStudies && o.mode === "capture"
    ? captureStudies.studySlot(captureStudies.loadStudy, config, new URL(import.meta.env.BASE_URL, document.baseURI).href)
    : null;
  if (studies) onPageShutdown(studies.clear);
  const canStudy = () => Boolean(studies && (worldTake || (night && !take)) && gameScene);
  /** `info().plates`: set by every capture frame's draw; null before the first. */
  let platesDrawn: number | null = null;
  /** `info().plateBoxes`: where each plate lay in the last capture frame, px, and the share of it inside the frame; null before the first. */
  let plateBoxesDrawn: PlateBox[] | null = null;
  /** `info().mouths`: each seen head's jawOpen as the mesh of the last capture frame held it; null before the first. */
  let mouthsDrawn: Mouth[] | null = null;
  /** What info() says of the men of the scene in use (B208, 4c). */
  let gameMen: Record<string, ManInfo> | null = null;
  /** The register's totals as the build counted them; null where the build had no register. */
  const register = registerOf(facts);
  const standInStatus = (): StandInStatus => standInStatusOf({ units: Object.keys(config.units), register, flagged: gameScene ? gameScene.standIns() : [], men: gameMen });
  /** Live play (and ?mode=probe) waits for "Sit down" (kit/02): the first view is drawn, and no tick is stepped until sit(). Autopilot plays by itself. */
  let seated = !liveLike;
  /** True once the frozen tick-0 view has been drawn on a live night; cleared on resize or any picture-changing update (B2353 (2)). */
  let idleDrawn = false;
  let restLinkedFor: GameScene | null = null;
  /** True once after a headset session ends so the single post-session idle frame drains before teardown (B2931). */
  let drainNextIdle = false;
  /** True while async shader pre-compilation is running so the live loop does not draw concurrently (B2523 (2)). */
  let compiling = false;
  const markIdleDirty = () => {
    idleDrawn = false;
  };
  if (typeof window !== "undefined") window.addEventListener("resize", markIdleDirty);
  /** Presses waiting for the next tick: the keys of live play, and press() from a test. */
  const pressed: string[] = [];
  const keysSource: InputSource = { name: "keys", at: (tick) => ({ ...stillInputs(tick, config), presses: pressed.splice(0) }) };
  const engineMode: Mode = liveLike || stubModeNames.includes(o.mode) ? "live" : o.mode;
  // ---- the hands of live play (kit/05-ARCHITECTURE.md, Modes) ----
  // The page's live night is played by hands: the real hands and the real move reader of src/hands are in
  // its list. Its inputs are the headset's (tracked hands or controllers) while a session runs, and the mouse
  // hands on a flat screen. The presses by name (press(), the watch's, a move a key names) ride on either.
  const liveByHands = engineMode === "live";
  // Only ordinary play owns the visitor's history. A review starts from the preset
  // and has no keeper, even for a stepped farewell or a pagehide during it.
  let keeper = engineMode === "live" && !o.presetNamed && preset === defaultGamePreset
    ? nightKeeper(engineMode, browserStore) : null;
  const rememberNight = () => void (night && keeper?.keep(night.engine.world));
  // A page reload can fall between settlement and the end of the farewell.
  // Save synchronously. Never treat a blur, context loss or headset pause as
  // leaving the page. Read the current night, not the first one the page ran.
  if (o.mode === "live" && typeof window !== "undefined") {
    window.addEventListener("pagehide", () => {
      if (night) keeper?.keep(night.engine.world, "pagehide");
    });
  }
  let mouse: MouseHands | null = null;
  const desktop = desktopSubmissions();
  let headset: HeadsetSession | null = null;
  let headsetHands: HeadsetSource | null = null;
  /** Asked for once: the picture on the canvas at the end of the next frame of the session (a session's picture is gone after its frame). */
  let wantStill: ((png: string) => void) | null = null;
  let seatedAgainAt = -1;
  // B8022 (b), B8649: "Set my seat again" pressed and not yet handed to the session. Observed on every stepped
  // tick (liveSource.at + after follow/step) so multi-tick catch-up frames never lose watch.seat before the next XR frame.
  let seatAgainOwed = false;
  const noteSeatAgain = (world: Readonly<World> | null | undefined) => {
    if (!world || !headset || headset.ended()) return;
    if (world.hands.presses.includes("watch.seat") && seatedAgainAt !== world.tick) {
      seatedAgainAt = world.tick;
      seatAgainOwed = true;
    }
  };
  const liveSource = sessionInputs({
    get name() {
      return headset && headsetHands ? headsetHands.name : ("mouse" as const);
    },
    at: (tick, world): Inputs => {
      // During the live fade the hands hold their last pose. The headset's
      // view follows the head, but a new press cannot play into another night.
      if (world.game.over && !stepped && night?.engine.lastInputs) {
        const last = desktopEyesInput(night.engine.lastInputs, tick, width, height, false);
        return { ...last, tick, head: headset?.latest()?.head ?? last.head, presses: [] };
      }
      noteSeatAgain(world);
      const sample = headset && headsetHands && headset.latest() ? headsetHands.at(tick, world) : mouse ? mouse.at(tick, world) : stillInputs(tick, config);
      // A headset without a current frame can fall back to the mouse. Only the
      // desktop eyes draw with the centred projection of drawGame's g.aim(null).
      const from = desktopEyesInput(sample, tick, width, height,
        !!mouse && !headset && !free && view === "eyes" && !take && !worldTake && !world.game.over);
      if (headset) {
        const eligible = headsetHands && !seatAgainOwed && !world.game.over && !stepped && !take && !worldTake;
        from.stereoView = eligible ? headset.stereoAt(from, tick) : null;
      } else if (mouse && liveLike) {
        from.desktopView = seated && !stepped ? desktop.at(from, tick) : null;
      }
      return pressed.length ? { ...from, presses: [...from.presses, ...pressed.splice(0)] } : from;
    },
    // The headset's own sample of the tick after a session ended. The page's queued presses and the mouse
    // are left as they are; the live fade (above) reads no hand.
    observe: (tick, world) => {
      if (world.game.over && !stepped && night?.engine.lastInputs) return;
      if (headset && headsetHands && headset.latest()) headsetHands.at(tick, world);
    },
  }, () => headset?.latest() ?? null);
  const startGame = (name: string, useSeed: number | null) => {
    desktop.clear();
    const memory = keeper?.start();
    night = startNight({ preset: name, seed: useSeed, mode: engineMode, cards: o.cards ?? null, line: o.line ?? null, gag: o.gag ?? null, captions, memory, byHands: liveByHands ? true : undefined });
    for (const line of night.notes) console.warn(line);
    // The mouse hands see the picture the eyes' camera draws: the same angle, the same shape of frame.
    // Their eyes start on room.v1, the view straight ahead from the seat, so the seated picture at a desktop
    // holds the three men's heads as the capture's does (MEASURED Dec 2, 2026: on the line to the middle of
    // the table, 30.5 degrees down, the tops of all three heads were above the picture's top edge).
    const v1 = gameViews["room.v1"];
    const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
    mouse = liveByHands ? mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, width / height), aspect: width / height, ahead }) : null;
    headset?.discardView();
    headsetHands = null;
    // A new night has no hands to recover from the previous one.
    liveSource.endSession(null);
    if (engineMode !== "capture") night.setSource(liveByHands ? liveSource : keysSource);
    // Autoplay and a scripted override bypass liveSource. While XR owns
    // the display their scripted heads are not evidence of a desktop view.
    const hands = night.handsSource;
    if (liveByHands && hands) night.engine.setSource({
      name: hands.name,
      at(tick, world) {
        const sample = hands.at(tick, world);
        return headset && sample.stereoView === undefined ? { ...sample, stereoView: null } : sample;
      },
    });
    preset = night.preset;
    seed = night.seed;
    worldTake = null;
    bodyLeftTake();
    pressed.length = 0;
    seatedAgainAt = -1;
    seatAgainOwed = false;
  };
  if (isGamePreset(preset)) startGame(preset, o.seedNamed === false && o.mode === "capture" ? null : seed);
  /** The world to draw at a tick: read from the loaded take, or the engine's own. Null on the test scene. */
  const gameAt = (tick: number): { world: World; sceneTick: number } | null => {
    if (worldTake) {
      const world = worldAt(worldTake, Math.floor(tick));
      // the drawn shoulders go with the take's head, as they do with the mouse's lean at the page (./takebody.ts)
      bodyWithTakeHead(world, config);
      return { world, sceneTick: worldTake.startTick + tick };
    }
    if (night && !take) return { world: night.engine.world, sceneTick: night.engine.world.tick };
    return null;
  };
  const framesOf = (ticks: number) => Math.floor(ticks / ticksPerFrame(clock)) + 1;
  let frameIndex = 0;
  let stepped = o.mode === "capture";
  let free: { place: Vec3; aim: Vec3; fieldOfView: number } | null = null;
  let last = { calls: 0, triangles: 0, points: 0, lines: 0, samples: 0, geometries: 0, textures: 0, programs: 0 };
  const liveClock = new TickClock(clock);
  const liveLoopTicks = Math.round(8 * clock.tickHz);

  const setOf = (t: Tier): AssetSet => (t === "rough" ? "rough" : "film");
  const useSet = async (set: AssetSet) => {
    let s = built.get(set);
    if (!s) {
      s = await buildPhase0Scene(set);
      built.set(set, s);
    }
    s.setDiagnostic(diagnostic);
    stage = s;
    return s;
  };
  /**
   * The game's scene, built at the tier in use (B208, 2a): build() of every system, in the fixed order, with
   * that tier on the stage. It is built again when the tier in use is no longer the tier it was built at
   * (tierscenes.ts says why not one scene kept for each tier). The systems draw from the world they are given,
   * so one set serves every night and every take of the page until the next build.
   */
  const games = tierScenes(
    async (t: Tier) => {
      const from = night ?? startNight({ preset: defaultGamePreset, seed, mode: engineMode, captions });
      const scene = await buildGameScene(from.engine.systems, from.engine.ctx, t);
      // Each scene's and the puppet's own word of which man this build drew (the built one, or the stand-in his
      // files fell back to, and why), read before another build changes it. All three men (B8065).
      return {
        scene,
        men: {
          Sal: manInfoOf(builtState(), menDrawn("Sal")),
          Vince: manInfoOf(builtVinceState(), menDrawn("Vince")),
          Donnie: manInfoOf(builtDonnieState(), menDrawn("Donnie")),
        },
      };
    },
    (old) => {
      // The scene that is no longer drawn gives back its shapes and its programs; a picture shared with the next scene is loaded again when it is used.
      old.scene.scene.traverse((thing) => {
        const mesh = thing as THREE.Mesh;
        mesh.geometry?.dispose();
        for (const m of Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : []) m.dispose();
      });
    },
  );
  /** The game's scene of the tier in use: built now if there is none, or if the one there was built at another tier. */
  const useGame = async (): Promise<GameScene> => {
    const built = await games.use(tier);
    const now = games.current() ?? built;
    gameScene = now.scene;
    gameMen = now.men;
    // B2523 (2): on the live page's path, compile scene programs ahead during the load screen with compileAsync.
    if ((o.compileAhead ?? liveLike) && night) {
      const world = night.engine.world;
      const g = now.scene;
      g.aim(null, world, width / height);
      g.draw(world, { tick: world.tick, shutter: 0, next: null, frame: -1, seed: world.seed, tier, diagnostic, captions, wristsBefore: night.wristsBefore() });
      const unpaint = g.paint(diagnostic);
      sampler.setSize(width, height);
      compiling = true;
      try {
        await sampler.compileAsync(g.scene, g.camera, tier === "rough" ? config.tiers.rough.samples : 0);
      } finally {
        compiling = false;
        unpaint();
      }
    }
    return now.scene;
  };
  // The grade's numbers come from the one place every folder reads them (src/world, kit/REQUESTS.md row 5).
  const grade = () => {
    const g = gradeNumbers();
    return { exposure: g.exposure, gain: g.gain, lift: g.lift, saturation: g.saturation, toneCurve: diagnostic === "linear" ? "none" : g.toneCurve };
  };
  const count = (samples: number, sync = true) => {
    // Reading one pixel back makes the call wait until the frame is really drawn.
    // B2523 (3): omitted on live animation-loop frames alone; capture frames and still() keep it.
    if (sync) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    const r = renderer.info.render;
    last = { calls: r.calls, triangles: r.triangles, points: r.points, lines: r.lines, samples, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, programs: renderer.info.programs?.length ?? 0 };
  };

  // A study has its own camera and static poses. Do not apply free/seat camera placement,
  // live captions or shutter-time game movement to a layout authored by the study builder.
  const drawStudy = (name: string) => {
    if (!studies || !canStudy()) throw new Error(`Study ${name} needs a game preset in capture mode.`);
    if (diagnostic !== "none" && diagnostic !== "linear") throw new Error(`Study ${name} does not support diagnostic ${diagnostic}.`);
    const study = studies.get(name, tier);
    study.frame(width / height);
    const { scene, camera } = study;
    const samples = tier === "rough" ? 1 : config.tiers[tier].samples;
    const useSeed = worldTake?.seed ?? seed;
    sampler.setSize(width, height);
    renderer.info.reset();
    sampler.render({
      scene, camera, samples,
      msaaSamples: tier === "rough" ? config.tiers.rough.samples : 0,
      grade: grade(),
      lens: { ...look.lens, focusM: camera.focus },
      rotate: [valueAt(useSeed, 31, frameIndex), valueAt(useSeed, 32, frameIndex), valueAt(useSeed, 33, frameIndex)],
    });
    platesDrawn = platesIn(scene);
    plateBoxesDrawn = plateBoxesIn(scene, camera, width, height);
    mouthsDrawn = mouthsIn(scene);
    count(samples);
  };

  /** Draws one frame of the game: every system's draw() for every sample, each at its place in the open shutter. */
  const drawGame = (game: { world: World; sceneTick: number; next: World | null; frame: number; wristsBefore?: readonly WristsAt[] }, viewName: string | null, sync = true) => {
    // A failed draw cannot certify either picture. A skipped draw never gets here.
    desktop.clear();
    const g = gameScene;
    if (!g) throw new Error("The game's scene is not built yet: wait for vrPoker.ready.");
    const world = game.world;
    const named: ViewNumbers | null = free ? { from: free.place, aim: free.aim, up: [0, 1, 0], fovDegrees: free.fieldOfView } : viewName && g.views[viewName] ? g.views[viewName] : null;
    g.aim(named, world, width / height);
    // B2099 (2): When drawing from a camera other than the player's eyes, place captions against the drawn camera
    // without mutating `world.ui.captions`; live play and the eyes view (`named === null`) stay untouched to the bit.
    const drawWorld: World =
      named && captions && world.ui.captionsOn && world.ui.captions.length > 0
        ? { ...world, ui: { ...world.ui, captions: captionsForView(world, cameraSeatView(g.camera), config) } }
        : world;
    const samples = tier === "rough" ? 1 : config.tiers[tier].samples;
    const msaaSamples = tier === "rough" ? config.tiers.rough.samples : 0;
    const info = { tick: world.tick, shutter: 0, next: game.next, frame: game.frame, seed: world.seed, tier, diagnostic, captions };
    g.draw(drawWorld, { ...info, wristsBefore: game.wristsBefore });
    // The plates of the page's words this frame is drawn with, read from the scene (info().plates; B1730 (1)).
    platesDrawn = platesIn(g.scene);
    let unpaint = g.paint(diagnostic);
    const turn = Math.max(0, Math.floor(world.tick / ticksPerFrame(clock)));
    sampler.setSize(width, height);
    renderer.info.reset();
    sampler.render({
      scene: g.scene,
      camera: g.camera,
      samples,
      msaaSamples,
      grade: grade(),
      lens: named ? look.lens : lensForEyes(world, look.lens),
      rotate: [valueAt(world.seed, 31, turn), valueAt(world.seed, 32, turn), valueAt(world.seed, 33, turn)],
      beforeSample:
        samples > 1
          ? ({ shutter }) => {
              unpaint();
              g.draw(drawWorld, { ...info, shutter, wristsBefore: game.wristsBefore });
              unpaint = g.paint(diagnostic);
            }
          : undefined,
    });
    unpaint();
    // Where each plate lies in this frame and how much of it is inside the frame (info().plateBoxes; B1856 (2)); read after the draw, when the world matrices are current.
    plateBoxesDrawn = plateBoxesIn(g.scene, g.camera, width, height);
    // Each seen head's jaw as the mesh this frame was drawn with holds it (info().mouths; B1856 (4)).
    mouthsDrawn = mouthsIn(g.scene);
    count(samples, sync);
    if (liveLike && seated && mouse && !headset && !stepped && !named && view === "eyes" &&
        !take && !worldTake && !world.game.over && !world.hands.autoplay && last.calls > 0 &&
        !contextHold.lost() && !gl.isContextLost()) {
      // A level identity input can be aimed down at the table by GameScene.
      // Read the actual eyes camera without updating its matrices or changing the draw.
      const { position: p, quaternion: q, fov, aspect } = g.camera;
      desktop.submitted({ head: { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] },
        fovXDegrees: horizontalFovDegrees(fov, aspect), fovYDegrees: fov });
    }
  };

  /**
   * Draws one frame of a headset session: straight to the headset's two cameras (the renderer swaps them in
   * for the game's camera and sets them from the headset's pose in room space). One sample, no lens and no
   * shutter: the tone curve, the exposure and the grade's gain, lift and saturation run at the end of every
   * material for the session (src/core/headsetgrade.ts).
   */
  const drawHeadset = (world: World, session: HeadsetSession) => {
    const g = gameScene;
    if (!g) return false;
    g.aim(null, world, width / height);
    // The eyes can move between ticks. Use this callback's room-space viewer, not the tick camera.
    g.draw(world, { tick: world.tick, shutter: 0, next: null, frame: -1, seed: world.seed, tier, diagnostic, captions, wristsBefore: night?.wristsBefore(),
      xrListenerHead: xrListenerHead(session.latest(), { seated, stepped, playingTake: !!take || !!worldTake }) });
    const unpaint = g.paint(diagnostic);
    renderer.info.reset();
    renderer.render(g.scene, g.camera);
    unpaint();
    const r = renderer.info.render;
    last = { calls: r.calls, triangles: r.triangles, points: r.points, lines: r.lines, samples: 1, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, programs: renderer.info.programs?.length ?? 0 };
    return r.calls > 0;
  };

  /** Draws one frame: the men at the whole tick, everything else spread over the open shutter. */
  const draw = (tick: number, viewName: string | null, sync = true) => {
    const game = gameAt(tick);
    if (game) {
      // A capture's frame has a number; a live or autopilot frame has -1 (src/core/world.ts, FrameInfo).
      const frame = worldTake ? Math.floor(tick / ticksPerFrame(clock)) : o.mode === "capture" ? Math.floor(game.world.tick / ticksPerFrame(clock)) : -1;
      const next = worldTake && Math.floor(tick) + 1 <= worldTake.ticks ? worldAt(worldTake, Math.floor(tick) + 1) : null;
      // The wrists of the ticks before this one, for the hands' drawing: read from the take, or kept by the night as it steps.
      const wristsBefore = worldTake ? wristsBeforeAt(worldTake, Math.floor(tick)) : night?.wristsBefore();
      drawGame({ ...game, next, frame, wristsBefore }, viewName, sync);
      return;
    }
    const s = stage;
    if (!s) throw new Error("The scene is not loaded yet: wait for vrPoker.ready.");
    const source = take ?? sim.asTake(preset);
    const useSeed = take ? take.seed : seed;
    const whole = Math.floor(tick);
    s.applyStepped(useSeed, whole);
    s.applyMoving(useSeed, source, tick);
    const camera = s.camera;
    const v = free ? null : viewName && s.views[viewName] ? s.views[viewName] : s.views["eyes"] ?? s.views["room.v1"];
    if (free) {
      camera.fov = free.fieldOfView;
      camera.up.set(0, 1, 0);
      camera.position.set(...free.place);
      camera.lookAt(...free.aim);
    } else if (v) {
      camera.fov = eyesFovDegrees(config, camera.aspect);
      camera.up.copy(v.up ?? new THREE.Vector3(0, 1, 0));
      camera.position.copy(v.from);
      camera.lookAt(v.to);
    }
    const samples = tier === "rough" ? 1 : config.tiers[tier].samples;
    const msaaSamples = tier === "rough" ? config.tiers.rough.samples : 0;
    const open = look.shutterFraction * ticksPerFrame(clock);
    const frame = Math.floor(whole / ticksPerFrame(clock));
    sampler.setSize(width, height);
    renderer.info.reset();
    sampler.render({
      scene: s.scene,
      camera,
      samples,
      msaaSamples,
      grade: grade(),
      lens: look.lens,
      rotate: [valueAt(useSeed, 31, frame), valueAt(useSeed, 32, frame), valueAt(useSeed, 33, frame)],
      // The shutter: hands, loose things, smoke, the fan and the light move within the frame. The men do not.
      beforeSample: samples > 1 ? ({ shutter }) => s.applyMoving(useSeed, source, tick + shutter * open) : undefined,
    });
    count(samples, sync);
  };

  const currentTick = () => (take || worldTake ? tickOfFrame(clock, frameIndex) : night ? night.engine.world.tick : sim.tick);

  /** Builds the scene the page needs now: the game's for a game preset or a take of the game, the Phase 0 test scene otherwise. */
  const useNeeded = async () => {
    if (night || worldTake) await useGame();
    else await useSet(setOf(tier));
  };
  let ready: Promise<boolean> = (o.beforeBuild ? o.beforeBuild() : Promise.resolve()).then(useNeeded).then(() => {
    if (o.mode !== "capture") {
      let before: number | null = null;
      // A hidden tab may receive no more frames until it is shown again. Drop
      // its time origin on the event itself as well as on any background frame.
      const desktopSeat = () => liveLike && seated && !headset;
      if (liveLike) {
        const reset = () => {
          desktop.clear();
          if (desktopSeat()) before = null;
        };
        document.addEventListener("visibilitychange", reset);
        onPageShutdown(() => document.removeEventListener("visibilitychange", reset));
      }
      // Non-blocking WebGL2 fence bounding live non-XR frames to at most 1 in flight (B2523 (3), B2806):
      // gated by drawn frame time (on above 50 ms mean over last 8 drawn frames, off below 33 ms) so
      // a player whose frames come on time makes 0 fenceSync calls, while slow/unthrottled software
      // loops stay bounded to 1 frame in flight.
      let liveFence: WebGLSync | null = null;
      const fenceGate = createFenceGate();
      let lastLiveDrawEnd: number | null = null;
      const forgetLostFrame = () => {
        liveFence = null;
        fenceGate.reset();
        lastLiveDrawEnd = null;
        before = null;
      };
      if (liveLike) {
        // Loss and restoration can both happen between callbacks. The old
        // context's fence must not be queried or deleted in its replacement.
        const lost = () => { if (desktopSeat()) forgetLostFrame(); };
        o.canvas.addEventListener("webglcontextlost", lost);
        onPageShutdown(() => o.canvas.removeEventListener("webglcontextlost", lost));
      }
      // One loop for the page and for a headset session: the renderer calls it from the window's frames, and
      // from the session's own frames (with the session's frame) while a session runs.
      const loop = (ms: number, xrFrame?: unknown) => {
        if (firstDrawFailed) return;
        if (desktopSeat() && document.hidden) {
          before = null;
          return;
        }
        // M45: while the WebGL context is lost the night holds. No tick is stepped, nothing is drawn, and the
        // frame is not handed to the session; the time that passes is not caught up at the restore.
        if (contextHold.lost() || compiling) {
          desktop.clear();
          headset?.discardView();
          if (contextHold.lost()) forgetLostFrame();
          else before = null;
          return;
        }
        const session = headset && !headset.ended() && renderer.xr.isPresenting ? headset : null;
        if (headset && !session) {
          headset.discardView();
          return;
        }
        if (session) {
          // "Set my seat again" on the watch (src/hands, watch.seat): the room is placed again from the head now.
          noteSeatAgain(night?.engine.world);
          // No tick is stepped and nothing is drawn until the room is placed under the player's own eyes.
          // B8022 (b): the ask is handed over on the first frame the session gives; from then on the session
          // keeps it until a frame has a head (src/capture/headset.ts).
          const handOver = !!xrFrame && seatAgainOwed;
          if (handOver) seatAgainOwed = false;
          if (!session.frame(xrFrame, handOver)) {
            before = ms;
            return;
          }
        }
        const frozenIdle = !!night && !seated && !stepped && !session && !o.continuousIdle;
        if (frozenIdle && idleDrawn) return;
        // Live play follows real time in whole ticks, at most clock.maxCatchUpTicks per callback.
        let followed = 0;
        if (night) {
          if (!stepped && seated && before !== null) {
            followed = night.engine.follow(ms - before);
            noteSeatAgain(night.engine.world);
          }
          // The night's end is remembered once, in the browser's storage (never in capture).
          rememberNight();
        } else if (!stepped) {
          const owed = before === null ? 0 : liveClock.owed(ms - before);
          for (let i = 0; i < owed; i++) sim.step();
          if (sim.tick >= liveLoopTicks) {
            sim = new Phase0Sim(seed, clock);
            sim.setScript(presets[preset].hands(clock));
          }
        }
        const firstTick = before === null;
        before = ms;
        if (session && night) {
          lastLiveDrawEnd = null;
          const drawn = drawHeadset(night.engine.world, session);
          if (drawn && seated && !stepped && !seatAgainOwed && !worldTake && !take &&
              !night.engine.world.game.over && !night.engine.world.hands.autoplay && !contextHold.lost()) session.drawn();
          else session.discardView();
          if (wantStill) {
            wantStill(o.canvas.toDataURL("image/png"));
            wantStill = null;
          }
          // Match the desktop. A player ending a session by hand still leaves immediately.
          if (readyForLobby(night.engine.world, stepped)) void session.end();
        } else {
          // Stats and probe draw continuously in the lobby, then measure the regular seated game.
          const useFence = !o.syncLiveFrames && (!o.continuousIdle ||
            (liveLike && seated && !stepped && !!night && !take && !worldTake));
          if (!frozenIdle && useFence && liveFence) {
            if (gl.getSyncParameter(liveFence, gl.SYNC_STATUS) === gl.UNSIGNALED) {
              // The night advanced even though the previous picture is still in flight.
              // Never wait for the GPU to hear a short line, and never submit a second picture.
              if (night && desktopSeat() && !take && !worldTake) {
                syncFencedSound(night.engine, followed, { tier, diagnostic, captions });
                if (followed > 0 && !stepped && o.mode === "live" && !night.engine.world.hands.autoplay) {
                  o.onFencedAdvance?.(night.engine.world);
                }
              }
              return;
            }
            gl.deleteSync(liveFence);
            liveFence = null;
          }
          const drawStart = performance.now();
          if (!firstDrawn) {
            try {
              draw(currentTick(), view === "eyes" ? null : view, Boolean(o.syncLiveFrames));
              firstDrawn = true;
            } catch (err) {
              firstDrawFailed = true;
              renderer.setAnimationLoop(null);
              console.error(err);
              o.onFirstDrawFailed?.(err);
              return;
            }
          } else {
            draw(currentTick(), view === "eyes" ? null : view, Boolean(o.syncLiveFrames));
          }
          if (frozenIdle) {
            if (drainNextIdle) {
              drainNextIdle = false;
              if (!contextHold.lost()) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
            }
            idleDrawn = true;
            lastLiveDrawEnd = null;
            // B4561 (2), a trial: the lobby's frame is drawn; what the scene holds hidden is linked now, once a scene.
            if (gameScene && restLinkedFor !== gameScene && (o.compileAhead ?? liveLike)) {
              restLinkedFor = gameScene;
              const unpaintRest = gameScene.paint(diagnostic);
              try {
                sampler.compileRest(gameScene.scene, gameScene.camera, tier === "rough" ? config.tiers.rough.samples : 0);
              } finally {
                unpaintRest();
              }
            }
          } else if (useFence) {
            const drawEnd = performance.now();
            const drawMs = drawEnd - drawStart;
            const frameMs = lastLiveDrawEnd === null ? drawMs : Math.max(drawMs, drawEnd - lastLiveDrawEnd);
            lastLiveDrawEnd = drawEnd;
            if (fenceGate.record(frameMs)) {
              liveFence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
              if (liveFence) gl.flush();
            }
          }
          if (firstTick) before = Math.max(ms, performance.now());
        }
        o.onDrawn?.(gameAt(currentTick())?.world ?? null, ms);
      };
      if (renderer.getContext().isContextLost() && !contextHold.lost()) contextHold.lose();
      renderer.setAnimationLoop(loop);
    }
    return true;
  });

  let firstDrawn = false;
  let firstDrawFailed = false;

  // ---- a lost WebGL context (the manager's call M45; src/core/contexthold.ts) ----
  // The canvas says when the context is lost and when it is back. Lost: the night holds (the loop above).
  // Still lost after CONTEXT_LOST_ENDS_AFTER_SECONDS: the session ends by the road a session's end takes
  // today: with a headset session the session is ended (its own end makes the player stand up and tells the
  // page); at a desktop page with mouse hands the player stands up and the page is told the same way.
  const contextHold = createContextHold({
    timers: o.holdTimers ?? { set: (run, ms) => window.setTimeout(run, ms), clear: (handle) => window.clearTimeout(handle as number) },
    end: () => {
      const stoodUp = () => {
        // As at XR session end, retire unstepped presses. The same prompt
        // can still be current on reseat. A short loss never reaches here.
        pressed.length = 0;
        api.stand();
        o.onHeadsetEnd?.();
      };
      if (headset && !headset.ended()) void headset.end().catch(stoodUp);
      else if (liveLike && seated) stoodUp();
      else if (liveLike && !firstDrawn && !firstDrawFailed) {
        firstDrawFailed = true;
        renderer.setAnimationLoop(null);
        const err = new Error("WebGL context lost before the first frame");
        console.error(err);
        o.onFirstDrawFailed?.(err);
      }
    },
  });
  o.canvas.addEventListener("webglcontextlost", (e) => {
    // Without this the browser never gives the context back.
    e.preventDefault();
    // A short loss can begin and end without a single animation callback.
    desktop.clear();
    headset?.discardView();
    rendererLabel.reset();
    contextHold.lose();
  });
  o.canvas.addEventListener("webglcontextrestored", () => {
    desktop.clear();
    headset?.discardView();
    rendererLabel.reset();
    contextHold.restore();
    markIdleDirty();
  });

  const api = {
    /** The hold on a lost WebGL context (M45): its state, and for a test the timer's end now. */
    contextHold: { state: () => contextHold.state(), fire: () => contextHold.fire() },
    /** Resolves when the scene the page needs is built. After reset() to the other kind of preset it is a new promise. */
    get ready() {
      return ready;
    },
    /**
     * What the game's scene in use draws, for the note under the picture (M53, B8065). Null with no game's scene.
     *   built     the men drawn from their built files now (any of "sal", "vince", "donnie"), by info().men;
     *   fellBack  the men whose files fell back to the stand-in (the reason is in info().men and info().standInStatus);
     *   flagged   how many parts a code path of this page flagged as a stand-in since it loaded (info().standIns);
     *   standIns  how many parts are still a stand-in: the register's stand-in rows (parts/PARTS.json, counted by
     *             the build) and the flagged ids together, an id counted once. With no register in the build it is
     *             the flags alone and `registerKnown` is false. No count and no name is written here by hand.
     *   continuing  whether anything is still a stand-in: `standIns` above 0, or a man fell back, or the build
     *             had no register (B8068); the last two hold it true even when `standIns` is 0.
     */
    drawn: (): { built: string[]; fellBack: string[]; flagged: number; standIns: number; registerKnown: boolean; continuing: boolean } | null => {
      if (!((night || worldTake) && gameScene)) return null;
      const status = standInStatus();
      return { built: builtUnits(gameMen), fellBack: status.fellBack.map((f) => f.man), flagged: status.flagged.length, standIns: status.total, registerKnown: status.registerKnown, continuing: status.continuing };
    },
    info: () => ({
      name: config.name,
      page: night || worldTake ? "game-stand-ins" : "phase0-test",
      mode: o.mode,
      modes: modeNames,
      /** A mode that is named in the plan and not built yet says so here. */
      stub: stubModeNames.includes(o.mode) ? `mode=${o.mode} is not built yet; the page shows the live game.` : null,
      game: night && !take ? { startTick: night.startTick, tick: night.engine.world.tick, autoplay: night.engine.world.hands.autoplay, over: night.engine.world.game.over, standInSystems: night.set.standIns } : null,
      tier,
      /** The set the men in the game's scene were really loaded from (B208, 2b); with no built man in it, the set of the tier. */
      assets: (night || worldTake) && gameScene ? assetsOf(gameMen, setOf(tier)) : (stage?.set ?? setOf(tier)),
      /** The tier the scene in use was built at (B208, 2a), and which Sal it draws and why (B208, 4c). Null with no game's scene. */
      sceneTier: (night || worldTake) && gameScene ? games.currentTier() : null,
      men: (night || worldTake) && gameScene ? gameMen : null,
      /** What is still a stand-in, from the register and this page's flags (meninfo.ts, `StandInStatus`). Null with no game's scene. */
      standInStatus: (night || worldTake) && gameScene ? standInStatus() : null,
      samples: config.tiers[tier].samples,
      seed: worldTake ? worldTake.seed : take ? take.seed : seed,
      preset: worldTake ? worldTake.preset : take ? take.preset : preset,
      presets: allPresetNames(),
      take: worldTake ? { ticks: worldTake.ticks, frames: framesOf(worldTake.ticks), startTick: worldTake.startTick } : take ? { ticks: take.ticks, frames: framesOf(take.ticks) } : null,
      format: { width, height },
      tickHz: clock.tickHz,
      captureFps: clock.captureFps,
      puppetStepHz: clock.puppetStepHz,
      faceStepHz: clock.faceStepHz,
      captions,
      /** How many plates of the page's words the last capture frame was drawn with (src/capture/plates.ts); null before any. */
      plates: platesDrawn,
      /** Each such plate's box in the frame, px from the top left, and the share of its area inside the frame (src/capture/plates.ts); null before any. */
      plateBoxes: plateBoxesDrawn,
      /** Each seen head's `jawOpen` (0 to 1) as the mesh of the last capture frame held it (src/capture/mouths.ts); null before any. */
      mouths: mouthsDrawn,
      diagnostic,
      diagnostics,
      versions: { three: THREE.REVISION, sdk: facts.sdk },
      hashes: { commit: facts.commit, config: facts.configSha256, look: facts.lookSha256 },
      standIns: (night || worldTake) && gameScene ? gameScene.standIns() : (stage?.standIns ?? Object.keys(config.units)),
      /** Units of config.units drawn as stand-ins at this moment; empty list when all 7 are built (B1333 (4)). */
      standInUnits: standInUnitsOf({
        units: Object.keys(config.units),
        hasGameScene: Boolean((night || worldTake) && gameScene),
        stageStandIns: stage?.standIns ?? null,
        men: gameMen,
        standInSystems: night ? night.set.standIns : (worldTake?.standIns ?? null),
      }),
      views: (night || worldTake) && gameScene
        ? [...Object.keys(gameScene.views), ...(canStudy() && captureStudies ? captureStudies.studyViews : [])]
        : stage ? Object.keys(stage.views) : [],
      headFile: stage?.headFile,
      shapes: stage?.shapes,
      built: stage?.built,
      renderer: rendererLabel.read(),
    }),
    /** A named format of the config, or a width and a height. */
    setFormat: (w: number | string, h?: number) => {
      const named = typeof w === "string" ? (config.formats as unknown as Record<string, { width: number; height: number }>)[w] : null;
      const nw = named ? named.width : Number(w);
      const nh = named ? named.height : Number(h);
      if (!Number.isInteger(nw) || !Number.isInteger(nh) || nw < 16 || nh < 16 || nw > 8192 || nh > 8192) {
        note(`format ${String(w)} ${String(h)} is not usable; kept ${width}x${height}.`);
        return { width, height };
      }
      desktop.clear();
      width = nw;
      height = nh;
      renderer.setSize(width, height, false);
      markIdleDirty();
      return { width, height };
    },
    setTier: async (t: Tier) => {
      if (!tierNames.includes(t)) {
        note(`tier ${String(t)} does not exist; kept ${tier}.`);
        return tier;
      }
      if (t !== tier) studies?.clear();
      tier = t;
      // What the systems build reads the tier (the look's materials, a built man's files): the game's scene
      // is built again at this tier if it was built at another (B208, 2a).
      if (stage) await useSet(setOf(t));
      if (games.current()) await useGame();
      markIdleDirty();
      return tier;
    },
    setDiagnostic: (name: string) => {
      diagnostic = diagnostics.includes(name) ? name : "none";
      if (diagnostic !== name) note(`diagnostic view ${name} is not built yet; showing none.`);
      stage?.setDiagnostic(diagnostic);
      markIdleDirty();
      return diagnostic;
    },
    setCaptions: (on: boolean) => {
      captions = !!on;
      // The switch of capture (captions.captureSwitch) and of the review menu: it sets the ui's own flag from outside.
      if (night) night.engine.world.ui.captionsOn = captions;
      markIdleDirty();
      return captions;
    },
    /** Requests one redraw of the frozen tick-0 view before Sit down (e.g. after a picture-changing file arrives, B2353 (2)). */
    redraw: markIdleDirty,
    /** Loads a take (the object or its text). Everything it needs is loaded before a frame is drawn. */
    loadTake: async (t: Take | WorldTake | string) => {
      desktop.clear();
      const given: unknown = typeof t === "string" ? JSON.parse(t) : t;
      studies?.clear();
      frameIndex = 0;
      if (isWorldTake(given)) {
        // A take of the game: every frame is read from it and from nothing else.
        bodyLeftTake();
        worldTake = parseWorldTake(JSON.stringify(given));
        take = null;
        await ready;
        await useGame();
        return { preset: worldTake.preset, seed: worldTake.seed, ticks: worldTake.ticks, frames: framesOf(worldTake.ticks) };
      }
      worldTake = null;
      bodyLeftTake();
      take = parseTake(JSON.stringify(given));
      await ready;
      await useSet(setOf(tier));
      return { preset: take.preset, seed: take.seed, ticks: take.ticks, frames: Math.floor(take.ticks / ticksPerFrame(clock)) + 1 };
    },
    /** Draws one clean frame of the loaded take and resolves when it is drawn. */
    frame: async (index: number) => {
      await ready;
      const loaded = worldTake ?? take;
      if (!loaded) throw new Error("No take is loaded: call loadTake first.");
      const frames = framesOf(loaded.ticks);
      let i = Math.floor(Number(index));
      if (!Number.isFinite(i) || i < 0 || i >= frames) {
        const fixed = Math.min(Math.max(Number.isFinite(i) ? i : 0, 0), frames - 1);
        note(`frame ${String(index)} is outside the take (0 to ${frames - 1}); drew ${fixed}.`);
        i = fixed;
      }
      frameIndex = i;
      const tick = tickOfFrame(clock, i);
      draw(tick, null);
      return { index: i, tick };
    },
    /** Before still("sal.sheet"), for example, await prepareStudy("sal.sheet") once at this tier. */
    prepareStudy: async (name: string) => {
      await ready;
      if (!studies || !canStudy()) throw new Error(`Study ${name} needs a game preset in capture mode.`);
      await studies.prepare(name, tier);
    },
    /** Draws a fixed view at the current tick and returns it as a PNG data address. */
    still: (viewName: string, index?: number) => {
      const s = night || worldTake ? gameScene : stage;
      const loaded = worldTake ?? take;
      if (loaded && Number.isInteger(index)) frameIndex = Math.min(Math.max(index as number, 0), Math.floor(loaded.ticks / ticksPerFrame(clock)));
      if (!s) throw new Error("The scene is not loaded yet: wait for vrPoker.ready.");
      let name = viewName;
      const study = captureStudies?.studyViews.includes(name);
      if (!study && !s.views[name] && name !== "eyes") {
        note(`view ${String(viewName)} does not exist; drew room.v1.`);
        name = "room.v1";
      }
      if (!study) view = name;
      // B5093 (3): a frame that is not drawn is not handed on as a picture. A draw asked while the context is lost
      // draws nothing (three's render returns at once), and a context lost in the middle of a draw leaves a canvas
      // that is not the frame; the canvas would still give a PNG. So the call throws, with the frame's number, and
      // returns none. A draw of 0 calls throws as well: every still ends in the grade's quad drawn to the canvas
      // (src/core/sampler.ts), so a drawn still holds 1 call at the least. No second try and no wait here.
      const lostNow = () => renderer.getContext().isContextLost();
      if (lostNow()) throw new Error(`still(): frame ${frameIndex} is not drawn: the WebGL context is lost. No picture is returned.`);
      if (study) drawStudy(name);
      else draw(currentTick(), name === "eyes" ? null : name);
      if (lostNow()) throw new Error(`still(): frame ${frameIndex} is not drawn whole: the WebGL context was lost during its draw. No picture is returned.`);
      if (last.calls === 0) throw new Error(`still(): frame ${frameIndex} is not drawn: its draw made 0 draw calls. No picture is returned.`);
      return o.canvas.toDataURL("image/png");
    },
    /** The picture now on the canvas, as a PNG data address. */
    png: () => o.canvas.toDataURL("image/png"),
    /** The free camera of capture. With no place, the camera goes back to the player's eyes. */
    setCamera: (place?: Vec3 | null, aim?: Vec3, fieldOfView?: number) => {
      desktop.clear();
      free = place && aim ? { place: [...place] as Vec3, aim: [...aim] as Vec3, fieldOfView: fieldOfView ?? eyesFovDegrees(config, o.canvas.width / Math.max(1, o.canvas.height)) } : null;
      markIdleDirty();
      return free;
    },
    /** For tests: the clock stops following real time and is stepped that many ticks. */
    step: (ticks = 1) => {
      desktop.clear();
      stepped = true;
      take = null;
      worldTake = null;
      bodyLeftTake();
      const n = Math.max(0, Math.floor(ticks));
      if (night) {
        const world = night.engine.step(n);
        noteSeatAgain(world);
        rememberNight();
        return world;
      }
      for (let i = 0; i < n; i++) sim.step();
      return sim.state();
    },
    /** Starts the game's state again at tick 0, with a seed and a preset if given. */
    reset: (newSeed?: number, newPreset?: string) => {
      studies?.clear();
      markIdleDirty();
      if (Number.isInteger(newSeed) && (newSeed as number) >= 0) seed = newSeed as number;
      take = null;
      worldTake = null;
      bodyLeftTake();
      const named = newPreset && (presets[newPreset] || isGamePreset(newPreset)) ? newPreset : null;
      // Seed-only resets (including again) retain the current preset's isolation.
      if (named) keeper = null;
      const wanted = named ?? preset;
      if (isGamePreset(wanted)) {
        startGame(wanted, Number.isInteger(newSeed) || !gamePresets[wanted].seed || wanted === preset ? seed : null);
        if (!gameScene) ready = ready.then(useNeeded).then(() => true);
        return night!.engine.world;
      }
      night = null;
      preset = wanted;
      sim = new Phase0Sim(seed, clock);
      sim.setScript(presets[preset].hands(clock));
      if (!stage) ready = ready.then(useNeeded).then(() => true);
      return sim.state();
    },
    /** The whole state as data: the game's world, or the test scene's small state. */
    state: () => gameAt(currentTick())?.world ?? sim.state(),
    /** Every sound event so far, in tick order. */
    events: () => gameAt(currentTick())?.world.sound.events ?? (take ? take.events : sim.events),
    /** Runs a list of scripted inputs, each at its tick number counted from the preset's start (the game), or scripted hand moves (the test scene). */
    hands: (script: HandMove[] | ScriptRow[]) => {
      desktop.clear();
      if (night) {
        headset?.discardView();
        const rows = cleanScript(script as ScriptRow[]);
        const from = night.startTick;
        night.setSource(scriptedSource(rows.map((row) => ({ ...row, tick: row.tick + from })), config));
        return rows.length;
      }
      sim.setScript(script as HandMove[]);
      return script.length;
    },
    /** A press by name on the next tick ("watch.help", "watch.leave", or "move:" and the JSON of a move). Live play's keys use it. */
    press: (name: string) => {
      // M45: nothing is done unseen while the context is lost.
      if (contextHold.lost()) return pressed.length;
      pressed.push(String(name));
      return pressed.length;
    },
    /** An event of the mouse or of a key for the mouse hands of live play, at the next tick (src/hands, MouseEvent). False where no mouse hands play. */
    mouse: (event: MouseEvent) => {
      if (!mouse || !night || headset) return false;
      // A key released (also on blur) cancels an existing hold on the first
      // restored tick. Mouse up can lay down or throw a thing, so keep it blocked.
      if (contextHold.lost() && event.type !== "cancel" && !(event.type === "key" && !event.down)) return false;
      mouse.push(night.engine.world.tick, event);
      return true;
    },
    /** Where a point of the room is in the mouse hands' picture (-1 to 1 each way), or null. For a test that points at a thing. */
    mouseAt: (point: [number, number, number]) => (mouse ? mouse.screenOf(point) : null),
    /** The headset session (src/capture/headset.ts). Proven in the emulator only; the emulator is not a headset. */
    headset: {
      /** Asks for the session, from the press of "Sit down". Resolves once the renderer has it; rejects where the browser refuses. */
      start: async (xr: { requestSession(mode: string, init: unknown): Promise<unknown> }) => {
        if (headset && !headset.ended()) return api.headset.state();
        if (!liveByHands || !night) throw new Error("A headset session plays the live game only.");
        await ready;
        const tone = { mapping: renderer.toneMapping, exposure: renderer.toneMappingExposure };
        const started: HeadsetSession = await startHeadsetSession({
          xr,
          renderer,
          config,
          audioWake: o.onHeadsetWake && o.mode === "live" ? {
            live: () => !pageShutDown(),
            seated: () => seated && headset !== null && headset === started,
            held: () => contextHold.lost() || gl.isContextLost(),
            retry: o.onHeadsetWake,
          } : undefined,
          onEnd: () => {
            liveSource.endSession(night?.engine.lastInputs ?? null);
            pressed.length = 0;
            headset = null;
            headsetHands = null;
            seatAgainOwed = false;
            renderer.toneMapping = tone.mapping;
            renderer.toneMappingExposure = tone.exposure;
            // Drain any pending stereo GPU commands before returning to flat-screen rendering or teardown.
            if (!contextHold.lost()) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
            // The session's end is the player standing up: the ticks stop (the page is told through onHeadsetEnd).
            drainNextIdle = true;
            api.stand();
            o.onHeadsetEnd?.();
          },
        });
        // The session draws straight to the headset, so the grade runs at the end of every material there
        // (src/core/headsetgrade.ts): the tone curve at the exposure, then gain, lift and saturation, as the
        // Sampler runs them on the page. The numbers are the world's (src/world, kit/REQUESTS.md row 5).
        // No lens in a headset (kit/04, section 4). One sample a frame: whether a session wants the shutter's
        // samples is not said in the kit. FOR NOW for that one point.
        // Open item for the Look lock (Phase 3): the look in the headset, seen in a headset.
        const g = gradeNumbers();
        useHeadsetGrade(renderer, { exposure: g.exposure, toneCurve: g.toneCurve, gain: [g.gain[0], g.gain[1], g.gain[2]], lift: [g.lift[0], g.lift[1], g.lift[2]], saturation: g.saturation });
        // B767 (2): release flat-screen sampler targets at headset session start (drawHeadset renders straight to XR);
        // they are reallocated on demand when flat-screen drawing resumes after the session ends.
        sampler.releaseTargets();
        headsetHands = headsetSource(() => started.latest(), night.engine.lastInputs ?? stillInputs(night.engine.world.tick, config));
        desktop.clear();
        headset = started;
        // A watch press still on the frozen world belonged to the old space.
        seatedAgainAt = night.engine.world.tick;
        seatAgainOwed = false;
        return api.headset.state();
      },
      /** Ends the session; the player stands up. */
      end: async () => {
        await headset?.end();
        return api.headset.state();
      },
      state: () => ({
        on: !!headset && !headset.ended(),
        presenting: renderer.xr.isPresenting,
        seat: headset?.seat() ?? null,
        ...(headset?.counts() ?? { frames: 0, seated: 0 }),
        hands: headsetHands?.kinds() ?? null,
        head: headset?.latest()?.head ?? null,
        field: headset?.latest()?.headsetField ?? null,
      }),
      /** The picture on the canvas at the end of the next frame of the session, as a PNG data address. */
      still: () => new Promise<string>((resolve) => (wantStill = resolve)),
    },
    /** "Sit down" was pressed: live play steps from the next drawn frame. Before it the first view stands still at the night's first tick. */
    sit: () => {
      seated = true;
      markIdleDirty();
      // M45: sat down on a context still lost: the count starts again.
      contextHold.again();
      return night ? night.engine.world.tick : 0;
    },
    /**
     * B8399: "Sit down" pressed after a night that is over: a fresh night at tick 0, on `newSeed` if given (else the
     * same seed), from what the ended night left. True when it started one. A night in progress is never started again.
     */
    again: (newSeed?: number) => {
      if (!liveLike || !startsAgain(night ? night.engine.world : null)) return false;
      rememberNight();
      api.reset(Number.isInteger(newSeed) ? newSeed : seed);
      return true;
    },
    /** The night is over or the player left the table: the ticks stop. */
    stand: () => {
      desktop.clear();
      headset?.discardView();
      rememberNight();
      seated = !liveLike;
      if (liveLike) stepped = false;
      markIdleDirty();
    },
    /** Has "Sit down" been pressed (always true outside live play). */
    seated: () => seated,
    readyForLobby: () => !!night && readyForLobby(night.engine.world, stepped),
    /** True: the made-up player plays the player's moves from the next tick. */
    setAutoplay: (on: boolean) => {
      if (night && night.engine.world.hands.autoplay !== !!on) desktop.clear();
      if (night && night.engine.world.hands.autoplay !== !!on) headset?.discardView();
      if (night) night.engine.world.hands.autoplay = !!on;
      return night ? night.engine.world.hands.autoplay : false;
    },
    /** Runs a take through once without drawing and returns its text and hash. */
    makeTake: async (inputs?: Partial<TakeInputs> & Partial<TakeOptions>) => {
      const asked = inputs?.preset ?? preset;
      if (isGamePreset(asked) || (!presets[asked] && night)) {
        const gameName = isGamePreset(asked) ? asked : preset;
        const made = makeWorldTake({ ...inputs, preset: gameName, seed: inputs?.seed ?? (gameName === preset ? seed : null), cards: inputs?.cards ?? o.cards ?? null, line: inputs?.line ?? o.line ?? null, gag: inputs?.gag ?? o.gag ?? null, captions: inputs?.captions ?? captions });
        const text = worldTakeText(made);
        return { text, sha256: await sha256Hex(text), ticks: made.ticks, bytes: text.length };
      }
      const name = inputs?.preset && presets[inputs.preset] ? inputs.preset : presets[preset] ? preset : defaultPreset;
      const full: TakeInputs = {
        preset: name,
        seed: inputs?.seed ?? seed,
        ticks: inputs?.ticks ?? Math.round(presets[name].seconds * clock.tickHz),
        hands: inputs?.hands ?? presets[name].hands(clock),
      };
      const text = takeText(makeTake(full, clock));
      return { text, sha256: await sha256Hex(text), ticks: full.ticks, bytes: text.length };
    },
    /** For `npm run budget` only: hides or shows one part of the test scene to learn what it costs. */
    measure: {
      part: (name: string, on: boolean) => stage?.setPart(name, on) ?? false,
      /**
       * For `npm run draws`: the count of draws by part of the game's scene as it was last drawn (one plain
       * drawing a row, no samples and no lens), then the picture is drawn again as it was. Null with no game.
       */
      draws: () => {
        const g = gameScene;
        if (!g || !(night || worldTake)) return null;
        const rows = g.draws(renderer);
        draw(currentTick(), view === "eyes" ? null : view);
        return rows;
      },
    },
    /** What the last drawn frame cost: draws and triangles for the whole frame and for one sample of it. */
    stats: () => ({
      ...last,
      perSample: { calls: last.samples ? (last.calls - last.samples - 1) / last.samples : 0, triangles: last.samples ? (last.triangles - 2 * (last.samples + 1)) / last.samples : 0 },
      built: stage?.built,
    }),
  };
  return api;
};

export type FrameInterface = ReturnType<typeof createStage>;
export { defaultPreset, defaultGamePreset };
