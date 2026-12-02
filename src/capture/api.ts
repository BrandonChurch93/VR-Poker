// The frame interface (kit/05-ARCHITECTURE.md, The frame interface): one object on window, driven by
// every helper command and every test. In capture nothing is drawn until it is asked for, and a drawn
// frame is a pure function of its take, its frame index, the format, the tier and the committed inputs.
import * as THREE from "three";
import facts from "virtual:vr-poker-facts";
import { clockNumbers, config, look, type Tier } from "../core/config";
import { valueAt } from "../core/random";
import { Sampler } from "../core/sampler";
import { TickClock, tickOfFrame, ticksPerFrame } from "../core/tick";
import { buildPhase0Scene, type AssetSet, type Phase0Scene } from "../scenes/phase0/scene";
import { Phase0Sim, makeTake } from "../scenes/phase0/sim";
import { defaultPreset, presets } from "./presets";
import { parseTake, sha256Hex, takeText, type HandMove, type Take, type TakeInputs, type Vec3 } from "./take";

export type Mode = "live" | "capture";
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
}

const note = (text: string) => console.warn(`VR Poker: ${text}`);

export const createStage = (o: StageOptions) => {
  const clock = clockNumbers();
  const gl = o.canvas.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  if (!gl) throw new Error("no-webgl2");
  const renderer = new THREE.WebGLRenderer({ canvas: o.canvas, context: gl });
  renderer.setPixelRatio(1);
  renderer.setSize(o.width, o.height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.info.autoReset = false;
  const sampler = new Sampler(renderer);

  let { tier, seed, width, height, captions, diagnostic } = o;
  let preset = o.preset;
  let view = o.view;
  let stage: Phase0Scene | null = null;
  const built = new Map<AssetSet, Phase0Scene>();
  let sim = new Phase0Sim(seed, clock);
  sim.setScript(presets[preset].hands(clock));
  let take: Take | null = null;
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

  /** Draws one frame: the men at the whole tick, everything else spread over the open shutter. */
  const draw = (tick: number, viewName: string | null) => {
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
      camera.fov = config.formats.seatFovDegrees;
      camera.up.copy(v.up ?? new THREE.Vector3(0, 1, 0));
      camera.position.copy(v.from);
      camera.lookAt(v.to);
    }
    const samples = config.tiers[tier].samples;
    const open = look.shutterFraction * ticksPerFrame(clock);
    const frame = Math.floor(whole / ticksPerFrame(clock));
    sampler.setSize(width, height);
    renderer.info.reset();
    sampler.render({
      scene: s.scene,
      camera,
      samples,
      grade: { exposure: look.exposure, gain: look.grade.gain as [number, number, number], lift: look.grade.lift as [number, number, number], saturation: look.grade.saturation, toneCurve: diagnostic === "linear" ? "none" : look.toneCurve },
      lens: look.lens,
      rotate: [valueAt(useSeed, 31, frame), valueAt(useSeed, 32, frame), valueAt(useSeed, 33, frame)],
      // The shutter: hands, loose things, smoke, the fan and the light move within the frame. The men do not.
      beforeSample: samples > 1 ? ({ shutter }) => s.applyMoving(useSeed, source, tick + shutter * open) : undefined,
    });
    // Reading one pixel back makes the call wait until the frame is really drawn.
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    const r = renderer.info.render;
    last = { calls: r.calls, triangles: r.triangles, points: r.points, lines: r.lines, samples, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, programs: renderer.info.programs?.length ?? 0 };
  };

  const currentTick = () => (take ? tickOfFrame(clock, frameIndex) : sim.tick);

  const ready = useSet(setOf(tier)).then(() => {
    if (o.mode !== "capture") {
      let before: number | null = null;
      const loop = (ms: number) => {
        // Live play follows real time in whole ticks, at most clock.maxCatchUpTicks for one drawn frame.
        if (!stepped) {
          const owed = before === null ? 0 : liveClock.owed(ms - before);
          for (let i = 0; i < owed; i++) sim.step();
          if (sim.tick >= liveLoopTicks) {
            sim = new Phase0Sim(seed, clock);
            sim.setScript(presets[preset].hands(clock));
          }
        }
        before = ms;
        draw(currentTick(), view === "eyes" ? null : view);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
    return true;
  });

  const api = {
    ready,
    info: () => ({
      name: config.name,
      page: "phase0-test",
      mode: o.mode,
      tier,
      assets: stage?.set ?? setOf(tier),
      samples: config.tiers[tier].samples,
      seed: take ? take.seed : seed,
      preset: take ? take.preset : preset,
      presets: Object.keys(presets),
      take: take ? { ticks: take.ticks, frames: Math.floor(take.ticks / ticksPerFrame(clock)) + 1 } : null,
      format: { width, height },
      tickHz: clock.tickHz,
      captureFps: clock.captureFps,
      puppetStepHz: clock.puppetStepHz,
      faceStepHz: clock.faceStepHz,
      captions,
      diagnostic,
      diagnostics,
      versions: { three: THREE.REVISION, sdk: facts.sdk },
      hashes: { commit: facts.commit, config: facts.configSha256, look: facts.lookSha256 },
      standIns: stage?.standIns ?? Object.keys(config.units),
      views: stage ? Object.keys(stage.views) : [],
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
      return { width, height };
    },
    setTier: async (t: Tier) => {
      if (!tierNames.includes(t)) {
        note(`tier ${String(t)} does not exist; kept ${tier}.`);
        return tier;
      }
      tier = t;
      await useSet(setOf(t));
      return tier;
    },
    setDiagnostic: (name: string) => {
      diagnostic = diagnostics.includes(name) ? name : "none";
      if (diagnostic !== name) note(`diagnostic view ${name} is not built yet; showing none.`);
      stage?.setDiagnostic(diagnostic);
      return diagnostic;
    },
    setCaptions: (on: boolean) => {
      captions = !!on;
      return captions;
    },
    /** Loads a take (the object or its text). Everything it needs is loaded before a frame is drawn. */
    loadTake: async (t: Take | string) => {
      take = typeof t === "string" ? parseTake(t) : parseTake(JSON.stringify(t));
      frameIndex = 0;
      await ready;
      return { preset: take.preset, seed: take.seed, ticks: take.ticks, frames: Math.floor(take.ticks / ticksPerFrame(clock)) + 1 };
    },
    /** Draws one clean frame of the loaded take and resolves when it is drawn. */
    frame: async (index: number) => {
      await ready;
      if (!take) throw new Error("No take is loaded: call loadTake first.");
      const frames = Math.floor(take.ticks / ticksPerFrame(clock)) + 1;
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
      const s = stage;
      if (take && Number.isInteger(index)) frameIndex = Math.min(Math.max(index as number, 0), Math.floor(take.ticks / ticksPerFrame(clock)));
      if (!s) throw new Error("The scene is not loaded yet: wait for vrPoker.ready.");
      let name = viewName;
      if (!s.views[name] && name !== "eyes") {
        note(`view ${String(viewName)} does not exist; drew room.v1.`);
        name = "room.v1";
      }
      view = name;
      draw(currentTick(), name === "eyes" ? null : name);
      return o.canvas.toDataURL("image/png");
    },
    /** The picture now on the canvas, as a PNG data address. */
    png: () => o.canvas.toDataURL("image/png"),
    /** The free camera of capture. With no place, the camera goes back to the player's eyes. */
    setCamera: (place?: Vec3 | null, aim?: Vec3, fieldOfView?: number) => {
      free = place && aim ? { place: [...place] as Vec3, aim: [...aim] as Vec3, fieldOfView: fieldOfView ?? config.formats.seatFovDegrees } : null;
      return free;
    },
    /** For tests: the clock stops following real time and is stepped that many ticks. */
    step: (ticks = 1) => {
      stepped = true;
      take = null;
      const n = Math.max(0, Math.floor(ticks));
      for (let i = 0; i < n; i++) sim.step();
      return sim.state();
    },
    /** Starts the game's state again at tick 0, with a seed and a preset if given. */
    reset: (newSeed?: number, newPreset?: string) => {
      if (Number.isInteger(newSeed) && (newSeed as number) >= 0) seed = newSeed as number;
      if (newPreset && presets[newPreset]) preset = newPreset;
      take = null;
      sim = new Phase0Sim(seed, clock);
      sim.setScript(presets[preset].hands(clock));
      return sim.state();
    },
    state: () => sim.state(),
    events: () => (take ? take.events : sim.events),
    /** Runs a list of scripted hand moves, each at its tick number. */
    hands: (script: HandMove[]) => {
      sim.setScript(script);
      return script.length;
    },
    /** Runs a take through once without drawing and returns its text and hash. */
    makeTake: async (inputs?: Partial<TakeInputs>) => {
      const name = inputs?.preset && presets[inputs.preset] ? inputs.preset : preset;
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
    measure: { part: (name: string, on: boolean) => stage?.setPart(name, on) ?? false },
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
export { defaultPreset };
