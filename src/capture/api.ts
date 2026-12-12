// The frame interface (kit/05-ARCHITECTURE.md, The frame interface): one object on window, driven by
// every helper command and every test. In capture nothing is drawn until it is asked for, and a drawn
// frame is a pure function of its take, its frame index, the format, the tier and the committed inputs.
import { createContextHold, type HoldTimers } from "../core/contexthold";
import { createFenceGate } from "./fencegate";
import * as THREE from "three";
import facts from "virtual:vr-poker-facts";
import { clockNumbers, config, look, type Tier } from "../core/config";
import { valueAt } from "../core/random";
import { Sampler } from "../core/sampler";
import { sendBonesIfChanged } from "../core/sendonce";
import { TickClock, tickOfFrame, ticksPerFrame } from "../core/tick";
import { buildPhase0Scene, type AssetSet, type Phase0Scene } from "../scenes/phase0/scene";
import { Phase0Sim, makeTake } from "../scenes/phase0/sim";
import { scriptedSource, cleanScript, type ScriptRow } from "../core/inputs";
import { browserStore, loadMemory, saveMemory } from "../core/storage";
import { stillInputs, type InputSource, type Inputs, type Mode, type World, type WristsAt } from "../core/world";
import { headsetSource, type HeadsetSource } from "../core/headset";
import { useHeadsetGrade } from "../core/headsetgrade";
import { mouseHands, tablePort, type MouseEvent, type MouseHands } from "../hands";
import { startHeadsetSession, type HeadsetSession } from "./headset";
import { lensForEyes } from "./focus";
import type { Card } from "../game/events";
import { buildGameScene, type GameScene } from "./gamescene";
import { assetsOf, builtUnits, manInfoOf, standInUnitsOf, type ManInfo } from "./meninfo";
import { mouthsIn, type Mouth } from "./mouths";
import { plateBoxesIn, platesIn, type PlateBox } from "./plates";
import { tierScenes } from "./tierscenes";
import { builtState } from "../scenes/sal/built";
import { menDrawn } from "../scenes/sal/puppet/limit";
import { gradeNumbers } from "../world";
import { eyesFovDegrees, gameViews, type ViewNumbers } from "./views";
import { allPresetNames, defaultGamePreset, defaultPreset, gamePresets, isGamePreset, presets } from "./presets";
import { parseTake, sha256Hex, takeText, type HandMove, type Take, type TakeInputs, type Vec3 } from "./take";
import { isWorldTake, makeWorldTake, parseWorldTake, startNight, worldAt, worldTakeText, wristsBeforeAt, type StartedNight, type TakeOptions, type WorldTake } from "./worldtake";
import { captionsForView } from "../ui/system";
import type { SeatView } from "../ui/placer";
import { shopFacesIn, whenShopFacesIn } from "../shop/typeface";

export type LobbyWarmReason = "signalled" | "timeout" | "no-fence" | "context-lost" | "not-live";
export interface LobbyWarmResult {
  readonly signalled: boolean;
  readonly reason: LobbyWarmReason;
}
const LOBBY_FENCE_BOUND_MS = 15_000;

const cameraSeatView = (camera: THREE.PerspectiveCamera): SeatView => {
  camera.updateMatrixWorld(true);
  const q = camera.quaternion;
  const fovYDegrees = camera.fov;
  const fovXDegrees = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fovYDegrees) / 2) * camera.aspect));
  return {
    eye: [camera.position.x, camera.position.y, camera.position.z],
    q: [q.x, q.y, q.z, q.w],
    fovYDegrees,
    fovXDegrees,
  };
};

export type { Mode };
/** The modes of kit/05. `probe` and `face` are stubs in Phase 2: they say so and show the game. */
export const modeNames: Mode[] = ["live", "autopilot", "capture"];
export const stubModeNames: Mode[] = ["probe", "face"];
export const tierNames: Tier[] = ["rough", "preview", "film"];
/** The diagnostic views built so far; the full list is kit/04-LOOK.md, section 9. */
export const diagnostics = ["none", "standins", "normals", "linear"];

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
  /** Called if the first frame cannot be drawn (uncaught throw on first draw, or WebGL context lost before frame 0 and unrecovered past the hold bound; B2633 (2)). */
  onFirstDrawFailed?: (error: unknown) => void;
  /** Called when a headset session has ended, by the night's end, by the player leaving, or by the headset's own button. */
  onHeadsetEnd?: () => void;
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
  // B4797 (3), a trial: a skeleton's bones are sent only when they are not the bytes last sent.
  sendBonesIfChanged();
  // B2523 (2): turn off synchronous shader error checks on the live page's path; capture mode and tests keep it on.
  renderer.debug.checkShaderErrors = o.checkShaderErrors ?? o.mode !== "live";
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
  let remembered = false;
  let gameScene: GameScene | null = null;
  /** `info().plates`: set by every capture frame's draw; null before the first. */
  let platesDrawn: number | null = null;
  /** `info().plateBoxes`: where each plate lay in the last capture frame, px, and the share of it inside the frame; null before the first. */
  let plateBoxesDrawn: PlateBox[] | null = null;
  /** `info().mouths`: each seen head's jawOpen as the mesh of the last capture frame held it; null before the first. */
  let mouthsDrawn: Mouth[] | null = null;
  /** What info() says of the men of the scene in use (B208, 4c). */
  let gameMen: Record<string, ManInfo> | null = null;
  /** Live play waits for "Sit down" (kit/02): the first view is drawn, and no tick is stepped until sit(). Autopilot plays by itself. */
  let seated = o.mode !== "live";
  /** True once the frozen tick-0 view has been drawn on a live night; cleared on resize or any picture-changing update (B2353 (2)). */
  let idleDrawn = false;
  let restLinkedFor: GameScene | null = null;
  let shopFaceWarmed = false;
  let shopFaceListening = false;
  let lobbyWarmArmed = false;
  let lobbyWarmResult: LobbyWarmResult | null = null;
  let resolveLobbyWarm: ((r: LobbyWarmResult) => void) | null = null;
  const lobbyWarmPromise: Promise<LobbyWarmResult> =
    o.mode === "live" && !o.continuousIdle
      ? new Promise<LobbyWarmResult>((res) => {
          resolveLobbyWarm = (r) => {
            if (!lobbyWarmResult) {
              lobbyWarmResult = r;
              res(r);
            }
          };
        })
      : Promise.resolve((lobbyWarmResult = { signalled: true, reason: "not-live" }));
  const armLobbyFence = () => {
    if (lobbyWarmArmed) return;
    lobbyWarmArmed = true;
    if (!resolveLobbyWarm) return;
    if (contextHold.lost()) {
      resolveLobbyWarm({ signalled: false, reason: "context-lost" });
      return;
    }
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!fence) {
      resolveLobbyWarm({ signalled: false, reason: "no-fence" });
      return;
    }
    gl.flush();
    const startMs = performance.now();
    const poll = () => {
      if (lobbyWarmResult) {
        gl.deleteSync(fence);
        return;
      }
      if (contextHold.lost()) {
        gl.deleteSync(fence);
        resolveLobbyWarm?.({ signalled: false, reason: "context-lost" });
        return;
      }
      if (gl.getSyncParameter(fence, gl.SYNC_STATUS) === gl.SIGNALED) {
        gl.deleteSync(fence);
        resolveLobbyWarm?.({ signalled: true, reason: "signalled" });
        return;
      }
      if (performance.now() - startMs >= LOBBY_FENCE_BOUND_MS) {
        gl.deleteSync(fence);
        resolveLobbyWarm?.({ signalled: false, reason: "timeout" });
        return;
      }
      setTimeout(poll, 16);
    };
    setTimeout(poll, 16);
  };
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
  const engineMode: Mode = stubModeNames.includes(o.mode) ? "live" : o.mode;
  // ---- the hands of live play (kit/05-ARCHITECTURE.md, Modes) ----
  // The page's live night is played by hands: the real hands and the real move reader of src/hands are in
  // its list. Its inputs are the headset's (tracked hands or controllers) while a session runs, and the mouse
  // hands on a flat screen. The presses by name (press(), the watch's, a move a key names) ride on either.
  const liveByHands = engineMode === "live";
  let mouse: MouseHands | null = null;
  let headset: HeadsetSession | null = null;
  let headsetHands: HeadsetSource | null = null;
  /** Asked for once: the picture on the canvas at the end of the next frame of the session (a session's picture is gone after its frame). */
  let wantStill: ((png: string) => void) | null = null;
  let seatedAgainAt = -1;
  const liveSource: InputSource = {
    get name() {
      return headset && headsetHands ? headsetHands.name : ("mouse" as const);
    },
    at: (tick, world): Inputs => {
      const from = headset && headsetHands && headset.latest() ? headsetHands.at(tick, world) : mouse ? mouse.at(tick, world) : stillInputs(tick, config);
      return pressed.length ? { ...from, presses: [...from.presses, ...pressed.splice(0)] } : from;
    },
  };
  const startGame = (name: string, useSeed: number | null) => {
    // In live play with no preset named, what is remembered comes from the browser's storage; never in capture.
    const memory = engineMode === "capture" || o.presetNamed ? undefined : loadMemory(engineMode, browserStore());
    night = startNight({ preset: name, seed: useSeed, mode: engineMode, cards: o.cards ?? null, line: o.line ?? null, gag: o.gag ?? null, captions, memory, byHands: liveByHands ? true : undefined });
    for (const line of night.notes) console.warn(line);
    // The mouse hands see the picture the eyes' camera draws: the same angle, the same shape of frame.
    // Their eyes start on room.v1, the view straight ahead from the seat, so the seated picture at a desktop
    // holds the three men's heads as the capture's does (MEASURED Dec 2, 2026: on the line to the middle of
    // the table, 30.5 degrees down, the tops of all three heads were above the picture's top edge).
    const v1 = gameViews["room.v1"];
    const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
    mouse = liveByHands ? mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, width / height), aspect: width / height, ahead }) : null;
    headsetHands = null;
    if (engineMode !== "capture") night.setSource(liveByHands ? liveSource : keysSource);
    preset = night.preset;
    seed = night.seed;
    worldTake = null;
    remembered = false;
    pressed.length = 0;
  };
  if (isGamePreset(preset)) startGame(preset, o.seedNamed === false && o.mode === "capture" ? null : seed);
  /** The world to draw at a tick: read from the loaded take, or the engine's own. Null on the test scene. */
  const gameAt = (tick: number): { world: World; sceneTick: number } | null => {
    if (worldTake) return { world: worldAt(worldTake, Math.floor(tick)), sceneTick: worldTake.startTick + tick };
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
      // The scene's and the puppet's own word of which Sal this build drew, read before another build changes it.
      return { scene, men: { Sal: manInfoOf(builtState(), menDrawn("Sal")) } };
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
    if ((o.compileAhead ?? o.mode === "live") && night) {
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

  /** Draws one frame of the game: every system's draw() for every sample, each at its place in the open shutter. */
  const drawGame = (game: { world: World; sceneTick: number; next: World | null; frame: number; wristsBefore?: readonly WristsAt[] }, viewName: string | null, sync = true) => {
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
  };

  /**
   * Draws one frame of a headset session: straight to the headset's two cameras (the renderer swaps them in
   * for the game's camera and sets them from the headset's pose in room space). One sample, no lens and no
   * shutter: the tone curve, the exposure and the grade's gain, lift and saturation run at the end of every
   * material for the session (src/core/headsetgrade.ts).
   */
  const drawHeadset = (world: World) => {
    const g = gameScene;
    if (!g) return;
    g.aim(null, world, width / height);
    g.draw(world, { tick: world.tick, shutter: 0, next: null, frame: -1, seed: world.seed, tier, diagnostic, captions, wristsBefore: night?.wristsBefore() });
    const unpaint = g.paint(diagnostic);
    renderer.info.reset();
    renderer.render(g.scene, g.camera);
    unpaint();
    const r = renderer.info.render;
    last = { calls: r.calls, triangles: r.triangles, points: r.points, lines: r.lines, samples: 1, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, programs: renderer.info.programs?.length ?? 0 };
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
  type LiveFenceLogEntry = {
    armedAtMs: number;
    firstUnsignaledAtMs: number | null;
    signalledAtMs: number;
    polls: number;
    mode: "on" | "off";
    drew: boolean;
    byRaf: boolean;
    timedOut?: boolean;
  };
  const liveFenceTimerOn =
    typeof window !== "undefined" && new URLSearchParams(window.location?.search ?? "").get("liveFenceTimer") === "1";
  let liveFence: WebGLSync | null = null;
  let liveFenceArmedAt: number | null = null;
  let liveFenceFirstUnsignaledAt: number | null = null;
  let liveFencePolls = 0;
  let liveFenceTimer: ReturnType<typeof setTimeout> | null = null;
  const liveFenceLog: LiveFenceLogEntry[] = [];
  const clearLiveFenceTimer = (dropFence = false) => {
    if (liveFenceTimer !== null) {
      clearTimeout(liveFenceTimer);
      liveFenceTimer = null;
    }
    if (dropFence && liveFence) {
      if (!renderer.getContext().isContextLost()) gl.deleteSync(liveFence);
      liveFence = null;
      liveFenceArmedAt = null;
      liveFenceFirstUnsignaledAt = null;
      liveFencePolls = 0;
    }
  };

  let ready: Promise<boolean> = (o.beforeBuild ? o.beforeBuild() : Promise.resolve()).then(useNeeded).then(() => {
    if (o.mode !== "capture") {
      let before: number | null = null;
      // Non-blocking WebGL2 fence bounding live non-XR frames to at most 1 in flight (B2523 (3), B2806):
      // gated by drawn frame time (on above 50 ms mean over last 8 drawn frames, off below 33 ms) so
      // a player whose frames come on time makes 0 fenceSync calls, while slow/unthrottled software
      // loops stay bounded to 1 frame in flight.
      const fenceGate = createFenceGate();
      let lastLiveDrawEnd: number | null = null;
      // One loop for the page and for a headset session: the renderer calls it from the window's frames, and
      // from the session's own frames (with the session's frame) while a session runs.
      const loop = (ms: number, xrFrame?: unknown) => {
        if (firstDrawFailed) return;
        // M45: while the WebGL context is lost the night holds. No tick is stepped, nothing is drawn, and the
        // frame is not handed to the session; the time that passes is not caught up at the restore.
        if (contextHold.lost() || compiling) {
          clearLiveFenceTimer(false);
          if (contextHold.lost()) {
            liveFence = null;
            liveFenceArmedAt = null;
            liveFenceFirstUnsignaledAt = null;
            liveFencePolls = 0;
            fenceGate.reset();
            lastLiveDrawEnd = null;
          }
          before = null;
          return;
        }
        const session = headset && !headset.ended() && renderer.xr.isPresenting ? headset : null;
        if (headset && !session) {
          clearLiveFenceTimer(true);
          return;
        }
        if (session) {
          clearLiveFenceTimer(true);
          // "Set my seat again" on the watch (src/hands, watch.seat): the room is placed again from the head now.
          const world = night?.engine.world;
          const again = !!world && world.hands.presses.includes("watch.seat") && seatedAgainAt !== world.tick;
          if (again) seatedAgainAt = world.tick;
          // No tick is stepped and nothing is drawn until the room is placed under the player's own eyes.
          if (!xrFrame || !session.frame(xrFrame, again)) {
            before = ms;
            return;
          }
        }
        const frozenIdle = !!night && !seated && !stepped && !session && !o.continuousIdle;
        if (frozenIdle && idleDrawn) return;
        // Live play follows real time in whole ticks, at most clock.maxCatchUpTicks for one drawn frame.
        if (night) {
          if (!stepped && seated && before !== null) night.engine.follow(ms - before);
          // The night's end is remembered once, in the browser's storage (never in capture).
          if (night.engine.world.game.over && !remembered) {
            remembered = true;
            saveMemory(engineMode, browserStore(), night.engine.world.talk.memory);
          }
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
          drawHeadset(night.engine.world);
          if (wantStill) {
            wantStill(o.canvas.toDataURL("image/png"));
            wantStill = null;
          }
          // The night is over, or the player left the table: the session ends, and with it the player stands up.
          if (night.engine.world.ui.screen === "over") void session.end();
        } else {
          if (!frozenIdle && !stepped && !o.continuousIdle && !o.syncLiveFrames && liveFence) {
            if (gl.getSyncParameter(liveFence, gl.SYNC_STATUS) === gl.UNSIGNALED) {
              if (liveFenceFirstUnsignaledAt === null) liveFenceFirstUnsignaledAt = performance.now();
              if (liveFenceTimer === null) {
                const mode: "on" | "off" = liveFenceTimerOn ? "on" : "off";
                const startedAt = performance.now();
                const pollFence = () => {
                  liveFenceTimer = null;
                  if (!liveFence || contextHold.lost() || compiling || firstDrawFailed || headset || stepped || frozenIdle) {
                    clearLiveFenceTimer(contextHold.lost() || Boolean(headset));
                    return;
                  }
                  liveFencePolls++;
                  const status = gl.getSyncParameter(liveFence, gl.SYNC_STATUS);
                  const now = performance.now();
                  if (status === gl.SIGNALED) {
                    liveFenceLog.push({
                      armedAtMs: liveFenceArmedAt ?? startedAt,
                      firstUnsignaledAtMs: liveFenceFirstUnsignaledAt,
                      signalledAtMs: now,
                      polls: liveFencePolls,
                      mode,
                      drew: mode === "on",
                      byRaf: false,
                    });
                    if (mode === "on") {
                      gl.deleteSync(liveFence);
                      liveFence = null;
                      liveFenceArmedAt = null;
                      liveFenceFirstUnsignaledAt = null;
                      liveFencePolls = 0;
                      loop(now);
                    }
                    return;
                  }
                  if (now - startedAt >= 15000) {
                    liveFenceLog.push({
                      armedAtMs: liveFenceArmedAt ?? startedAt,
                      firstUnsignaledAtMs: liveFenceFirstUnsignaledAt,
                      signalledAtMs: now,
                      polls: liveFencePolls,
                      mode,
                      drew: false,
                      byRaf: false,
                      timedOut: true,
                    });
                    clearLiveFenceTimer(mode === "on");
                    return;
                  }
                  liveFenceTimer = setTimeout(pollFence, 16);
                };
                liveFenceTimer = setTimeout(pollFence, 16);
              }
              return;
            }
            clearLiveFenceTimer(false);
            if (liveFenceFirstUnsignaledAt !== null) {
              liveFenceLog.push({
                armedAtMs: liveFenceArmedAt ?? performance.now(),
                firstUnsignaledAtMs: liveFenceFirstUnsignaledAt,
                signalledAtMs: performance.now(),
                polls: liveFencePolls,
                mode: liveFenceTimerOn ? "on" : "off",
                drew: false,
                byRaf: true,
              });
            }
            gl.deleteSync(liveFence);
            liveFence = null;
            liveFenceArmedAt = null;
            liveFenceFirstUnsignaledAt = null;
            liveFencePolls = 0;
          }
          const drawStart = performance.now();
          if (!firstDrawn) {
            try {
              draw(currentTick(), view === "eyes" ? null : view, Boolean(o.syncLiveFrames));
              firstDrawn = true;
            } catch (err) {
              firstDrawFailed = true;
              resolveLobbyWarm?.({ signalled: false, reason: "context-lost" });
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
            // B4561 (2), B6592 (2): the lobby's frame is drawn; link hidden meshes, hidden shadow casters, and warm unlit words batch once a scene.
            if (gameScene && restLinkedFor !== gameScene && (o.compileAhead ?? o.mode === "live")) {
              restLinkedFor = gameScene;
              const unpaintRest = gameScene.paint(diagnostic);
              try {
                sampler.compileRest(gameScene.scene, gameScene.camera, tier === "rough" ? config.tiers.rough.samples : 0);
              } finally {
                unpaintRest();
              }
            }
            // B6592 (2)(b)-(c): ensure shop house card face is drawn & uploaded in the lobby, then lay a non-blocking fence.
            if (!shopFaceWarmed) {
              if (shopFacesIn()) {
                shopFaceWarmed = true;
                armLobbyFence();
              } else if (!shopFaceListening) {
                shopFaceListening = true;
                void whenShopFacesIn().then(() => {
                  if (shopFaceWarmed) return;
                  shopFaceWarmed = true;
                  if (!seated && !contextHold.lost()) {
                    markIdleDirty();
                  } else {
                    armLobbyFence();
                  }
                });
              }
            } else {
              armLobbyFence();
            }
          } else if (!o.continuousIdle && !o.syncLiveFrames) {
            const drawEnd = performance.now();
            const drawMs = drawEnd - drawStart;
            const frameMs = lastLiveDrawEnd === null ? drawMs : Math.max(drawMs, drawEnd - lastLiveDrawEnd);
            lastLiveDrawEnd = drawEnd;
            if (!stepped && fenceGate.record(frameMs)) {
              liveFence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
              if (liveFence) {
                liveFenceArmedAt = performance.now();
                liveFenceFirstUnsignaledAt = null;
                liveFencePolls = 0;
                gl.flush();
              }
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
        api.stand();
        o.onHeadsetEnd?.();
      };
      if (headset && !headset.ended()) void headset.end().catch(stoodUp);
      else if (o.mode === "live" && seated) stoodUp();
      else if (o.mode === "live" && !firstDrawn && !firstDrawFailed) {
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
    clearLiveFenceTimer(false);
    liveFence = null;
    contextHold.lose();
  });
  o.canvas.addEventListener("webglcontextrestored", () => {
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
     * What the game's scene in use draws, for the note under the picture (M53): the units whose built shape is
     * drawn, and how many stand-in parts are flagged. Null with no game's scene.
     */
    drawn: (): { built: string[]; standIns: number } | null => ((night || worldTake) && gameScene ? { built: builtUnits(gameMen), standIns: gameScene.standIns().length } : null),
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
      views: (night || worldTake) && gameScene ? Object.keys(gameScene.views) : stage ? Object.keys(stage.views) : [],
      headFile: stage?.headFile,
      shapes: stage?.shapes,
      built: stage?.built,
      renderer: (() => {
        const dbg = gl.getExtension("WEBGL_debug_renderer_info");
        return dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "unknown";
      })(),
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
      const given: unknown = typeof t === "string" ? JSON.parse(t) : t;
      frameIndex = 0;
      if (isWorldTake(given)) {
        // A take of the game: every frame is read from it and from nothing else.
        worldTake = parseWorldTake(JSON.stringify(given));
        take = null;
        await ready;
        await useGame();
        return { preset: worldTake.preset, seed: worldTake.seed, ticks: worldTake.ticks, frames: framesOf(worldTake.ticks) };
      }
      worldTake = null;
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
    /** Draws a fixed view at the current tick and returns it as a PNG data address. */
    still: (viewName: string, index?: number) => {
      clearLiveFenceTimer(false);
      const s = night || worldTake ? gameScene : stage;
      const loaded = worldTake ?? take;
      if (loaded && Number.isInteger(index)) frameIndex = Math.min(Math.max(index as number, 0), Math.floor(loaded.ticks / ticksPerFrame(clock)));
      if (!s) throw new Error("The scene is not loaded yet: wait for vrPoker.ready.");
      let name = viewName;
      if (!s.views[name] && name !== "eyes") {
        note(`view ${String(viewName)} does not exist; drew room.v1.`);
        name = "room.v1";
      }
      view = name;
      // B5093 (3): a frame that is not drawn is not handed on as a picture. A draw asked while the context is lost
      // draws nothing (three's render returns at once), and a context lost in the middle of a draw leaves a canvas
      // that is not the frame; the canvas would still give a PNG. So the call throws, with the frame's number, and
      // returns none. A draw of 0 calls throws as well: every still ends in the grade's quad drawn to the canvas
      // (src/core/sampler.ts), so a drawn still holds 1 call at the least. No second try and no wait here.
      const lostNow = () => renderer.getContext().isContextLost();
      if (lostNow()) throw new Error(`still(): frame ${frameIndex} is not drawn: the WebGL context is lost. No picture is returned.`);
      draw(currentTick(), name === "eyes" ? null : name);
      if (lostNow()) throw new Error(`still(): frame ${frameIndex} is not drawn whole: the WebGL context was lost during its draw. No picture is returned.`);
      if (last.calls === 0) throw new Error(`still(): frame ${frameIndex} is not drawn: its draw made 0 draw calls. No picture is returned.`);
      return o.canvas.toDataURL("image/png");
    },
    /** The picture now on the canvas, as a PNG data address. */
    png: () => o.canvas.toDataURL("image/png"),
    /** The free camera of capture. With no place, the camera goes back to the player's eyes. */
    setCamera: (place?: Vec3 | null, aim?: Vec3, fieldOfView?: number) => {
      free = place && aim ? { place: [...place] as Vec3, aim: [...aim] as Vec3, fieldOfView: fieldOfView ?? eyesFovDegrees(config, o.canvas.width / Math.max(1, o.canvas.height)) } : null;
      markIdleDirty();
      return free;
    },
    /** For tests: the clock stops following real time and is stepped that many ticks. */
    step: (ticks = 1) => {
      stepped = true;
      clearLiveFenceTimer(true);
      take = null;
      worldTake = null;
      const n = Math.max(0, Math.floor(ticks));
      if (night) return night.engine.step(n);
      for (let i = 0; i < n; i++) sim.step();
      return sim.state();
    },
    /** Starts the game's state again at tick 0, with a seed and a preset if given. */
    reset: (newSeed?: number, newPreset?: string) => {
      markIdleDirty();
      if (Number.isInteger(newSeed) && (newSeed as number) >= 0) seed = newSeed as number;
      take = null;
      worldTake = null;
      const wanted = newPreset && (presets[newPreset] || isGamePreset(newPreset)) ? newPreset : preset;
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
      if (night) {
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
      if (!mouse || !night || headset || contextHold.lost()) return false;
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
        const started = await startHeadsetSession({
          xr,
          renderer,
          config,
          onEnd: () => {
            headset = null;
            headsetHands = null;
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
        clearLiveFenceTimer(true);
        sampler.releaseTargets();
        headsetHands = headsetSource(() => started.latest(), night.engine.lastInputs ?? stillInputs(night.engine.world.tick, config));
        headset = started;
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
    /** The night is over or the player left the table: the ticks stop. */
    stand: () => {
      clearLiveFenceTimer(true);
      seated = o.mode !== "live";
      if (o.mode === "live") stepped = false;
      markIdleDirty();
    },
    /** Has "Sit down" been pressed (always true outside live play). */
    seated: () => seated,
    /** B6592 (2)(c): resolves once the lobby warm fence is signalled (non-blocking poll) or the bound/fallback fires. */
    lobbyWarmReady: () => lobbyWarmPromise,
    /** B6592 (2)(c): current lobby warm fence status (null while still polling). */
    lobbyWarmStatus: () => lobbyWarmResult,
    /** B6677 (3): non-blocking liveFence poll log and switch state. */
    liveFenceLog: () => liveFenceLog.slice(),
    liveFenceTimerOn: () => liveFenceTimerOn,
    /** True: the made-up player plays the player's moves from the next tick. */
    setAutoplay: (on: boolean) => {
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
