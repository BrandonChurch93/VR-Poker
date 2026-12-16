// THE INSIDE OF ?mode=face (kit/14-FACES.md, section 9, "A viewer"). The head alone: any row on any
// man, stepped or smooth, every shape on a slider, and the row's sound started by the page (a press
// of Play, so the browser lets it sound). The engine's owner mounts it; this file edits nothing of
// the engine. It plays the performance file and the tick, and reads no letter time.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { copy } from "../copy";
import { shapeNames } from "../core/config";
import type { ShowcaseConfig, Tier } from "../core/config";
import { emptyWorld } from "../core/world";
import { viewerSound } from "./viewer-sound";
import type { World } from "../core/world";
import type { ManName } from "../game/events";
import { faceAt } from "./face";
import { applyFace, headFile, loadHead } from "./head";
import type { Head } from "./head";
import { MEN, shippedHeadUrl } from "./names";
import { loadFaceIndex, loadPerformance } from "./store";
import type { FaceIndex } from "./store";
import type { Face, Performance, Seat } from "./types";
import { shapesView } from "./views";

export interface FaceViewerOptions {
  /** The element the viewer fills. */
  container: HTMLElement;
  /** The engine's renderer. Left out: the viewer makes its own on a canvas inside the container. */
  renderer?: THREE.WebGLRenderer;
  config: ShowcaseConfig;
  man: ManName;
  /** The row to show first, or null. */
  lineId: string | null;
  stepped: boolean;
  /** The base of the site, ending in "/": performance files are read from `<url>faces/`, sound from `<url>audio/`. */
  url: string;
  /** Where a man's head file is, without ".film.glb". Left out: `<url>assets/men/<man>-head`, the man in small letters (kit/14, section 3; ruling B91). */
  headUrl?: (man: ManName) => string;
  /** The folder of the performance files. Left out: `<url>faces`. */
  facesUrl?: string;
  /** The night's seed for the live layer. Left out: 1. */
  seed?: number;
  /** Which head file: the rough one for the tier "rough", the film one for every other. Left out: the film one. */
  tier?: Tier;
}

export interface FaceViewer {
  /** Done when the first head and row are loaded. */
  ready: Promise<void>;
  setMan(man: ManName): Promise<void>;
  setLine(id: string | null): Promise<void>;
  setStepped(stepped: boolean): void;
  /** Holds a shape at a value, whatever the face says. null lets it go. */
  setShape(name: string, value: number | null): void;
  /** Shows the row at a second of its length and holds there. */
  at(second: number): void;
  /** Plays the row from its start, with its sound when it has one. Call it from a press on the page. */
  play(): Promise<void>;
  stop(): void;
  /** The face on the head now, with the held shapes on it. */
  face(): Face | null;
  /** Draws one picture. The viewer's own loop calls it when the viewer made the renderer; else the engine does. */
  draw(): void;
  dispose(): void;
}

const SEAT: Seat = { eyes: [0, 0, 0], forward: [0, 0, 1], up: [0, 1, 0] };

export const mountFaceViewer = (options: FaceViewerOptions): FaceViewer => {
  const { container, config: c } = options;
  const tickHz = c.clock.tickHz;
  const base = options.url.endsWith("/") ? options.url : `${options.url}/`;
  const facesUrl = options.facesUrl ?? `${base}faces`;
  const headUrl = options.headUrl ?? ((man: ManName) => shippedHeadUrl(base, man));

  // ---- the picture ----
  const ownRenderer = !options.renderer;
  const renderer = options.renderer ?? new THREE.WebGLRenderer({ antialias: true });
  if (ownRenderer) {
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    container.appendChild(renderer.domElement);
  }
  if (getComputedStyle(container).position === "static") container.style.position = "relative";
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x202326);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x404040, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(0.4, 0.5, 1);
  scene.add(key);
  const camera = new THREE.PerspectiveCamera(24, 1, 0.01, 10);
  camera.position.set(0, -0.02, 0.85);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, -0.03, 0);
  controls.update();
  const holder = new THREE.Group();
  scene.add(holder);

  // ---- what is shown ----
  let man: ManName = options.man;
  let stepped = options.stepped;
  let head: Head | null = null;
  let file: Performance | null = null;
  let lineId: string | null = options.lineId;
  let index: FaceIndex | null = null;
  let shown: Face | null = null;
  let disposed = false;
  let loadNote = "";
  const held = new Map<string, number>();
  const world: World = emptyWorld(c, options.seed ?? 1, "face");
  const tier: Tier = options.tier ?? "film";
  // The clock of the viewer: ticks since it was mounted. A row plays from the tick Play was pressed.
  const began = performance.now();
  let playingSince: number | null = null;
  let heldAt: number | null = null;
  const voice = viewerSound(base);
  let lineRequest = 0;
  let headRequest = 0;
  let linePending = false;
  let headPending = false;
  let soundNote = "";
  const clockTick = () => Math.floor(((performance.now() - began) / 1000) * tickHz);
  // A row with no file still plays (a resting mouth, the state "no-file") for the length the index
  // gives it, or for two seconds when the index does not know the row.
  const lineTicks = () => (file ? Math.ceil(((file.frames - 1) * tickHz) / file.hz) : Math.ceil((index?.rows[lineId ?? ""]?.seconds ?? 2) * tickHz));

  const setWorld = (tick: number) => {
    for (const name of MEN) {
      const m = world.men[name];
      m.lookAt = "You";
      m.lookPoint = [camera.position.x, camera.position.y, camera.position.z];
      m.lookFromPoint = m.lookPoint;
      m.lineId = null;
    }
    const m = world.men[man];
    const since = heldAt !== null ? 0 : playingSince;
    if (lineId && since !== null && tick < since + lineTicks() + 1) {
      m.lineId = lineId;
      m.lineSince = since;
      m.lineUntil = since + lineTicks() + 1;
    }
  };

  const tickNow = (): number => {
    if (heldAt !== null) return heldAt;
    // With sound, the sound's own clock says where the row is.
    const sound = voice.audio;
    if (sound && playingSince !== null && !sound.paused) return playingSince + Math.round(sound.currentTime * tickHz);
    return clockTick();
  };

  // ---- the panel ----
  const panel = document.createElement("div");
  panel.style.cssText = "position:absolute;top:0;right:0;bottom:0;width:320px;overflow:auto;background:rgba(16,18,20,0.88);color:#e8e8e8;font:12px/1.4 system-ui,sans-serif;padding:10px;box-sizing:border-box";
  container.appendChild(panel);
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, parent: HTMLElement, text = ""): HTMLElementTagNameMap[K] => {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    parent.appendChild(e);
    return e;
  };
  const rowOf = (label: string): HTMLDivElement => {
    const r = el("div", panel);
    r.style.cssText = "display:flex;gap:6px;align-items:center;margin:4px 0";
    const l = el("label", r, label);
    l.style.cssText = "width:70px;flex:none";
    return r;
  };
  const manSelect = el("select", rowOf("Man"));
  for (const name of MEN) el("option", manSelect, name).value = name;
  manSelect.value = man;
  const lineRow = rowOf("Row");
  const lineInput = el("input", lineRow);
  lineInput.style.cssText = "flex:1;min-width:0";
  lineInput.value = lineId ?? "";
  lineInput.setAttribute("list", "faces-viewer-rows");
  const lineList = el("datalist", lineRow);
  lineList.id = "faces-viewer-rows";
  const steppedRow = rowOf("Stepped");
  const steppedBox = el("input", steppedRow);
  steppedBox.type = "checkbox";
  steppedBox.checked = stepped;
  el("span", steppedRow, `${c.faces.stepHz} steps a second when on, smooth when off`);
  const playRow = rowOf("Play");
  const playButton = el("button", playRow, "Play with sound");
  const stopButton = el("button", playRow, "Stop");
  const scrubRow = rowOf("Second");
  const scrub = el("input", scrubRow);
  scrub.type = "range";
  scrub.min = "0";
  scrub.max = "1";
  scrub.step = "0.001";
  scrub.value = "0";
  scrub.style.flex = "1";
  const status = el("pre", panel);
  status.style.cssText = "white-space:pre-wrap;margin:6px 0;font:11px/1.35 ui-monospace,monospace;color:#b8c4cc";
  const letGo = el("button", panel, "Let go of all held shapes");
  const sliders = el("div", panel);
  const sliderOf = new Map<string, { input: HTMLInputElement; value: HTMLSpanElement; name: HTMLSpanElement }>();
  const buildSliders = () => {
    sliders.textContent = "";
    sliderOf.clear();
    for (const name of shapeNames(man, c)) {
      const r = el("div", sliders);
      r.style.cssText = "display:flex;gap:6px;align-items:center";
      const label = el("span", r, name);
      label.style.cssText = "width:128px;flex:none;overflow:hidden;text-overflow:ellipsis";
      const input = el("input", r);
      input.type = "range";
      input.min = "0";
      input.max = String(c.faces.checks.maxShapeValue);
      input.step = "0.01";
      input.value = "0";
      input.style.cssText = "flex:1;min-width:0";
      const value = el("span", r, "0.00");
      value.style.cssText = "width:34px;flex:none;text-align:right";
      input.addEventListener("input", () => api.setShape(name, Number(input.value)));
      label.title = "Press the name to let this shape go";
      label.addEventListener("click", () => api.setShape(name, null));
      sliderOf.set(name, { input, value, name: label });
    }
  };

  // ---- loading ----
  // Fetch the three independent resources together. Only the live selection can
  // unlock its transport; an older response may arrive after a change of man.
  const syncTransport = () => {
    if (disposed) return;
    const busy = linePending || headPending;
    playButton.disabled = busy || !lineId;
    scrub.disabled = busy || !lineId;
    playRow.setAttribute("aria-busy", String(busy));
  };
  const showRows = () => {
    lineList.textContent = "";
    if (index) for (const id of Object.keys(index.rows)) if (index.rows[id]!.man === man) el("option", lineList).value = id;
  };
  const loadMan = async () => {
    const request = ++headRequest;
    headPending = true;
    syncTransport();
    holder.clear();
    head = null;
    loadNote = `loading the head of ${man}`;
    try {
      const loaded = await loadHead({ man, tier, url: headUrl(man) });
      if (disposed || request !== headRequest || loaded.man !== man) return;
      head = loaded;
      holder.add(head.root);
      loadNote = "";
    } catch (error) {
      if (disposed || request !== headRequest) return;
      loadNote = `no head file for ${man} at ${headFile(headUrl(man), tier)} (${String((error as Error)?.message ?? error)})`;
    }
    buildSliders();
    headPending = false;
    syncTransport();
  };
  const loadLine = async () => {
    const request = ++lineRequest;
    linePending = !!lineId;
    syncTransport();
    file = null;
    scrub.value = "0";
    scrub.max = "1";
    heldAt = null;
    soundNote = "";
    const next = lineId ? await loadPerformance(facesUrl, lineId) : null;
    if (disposed || request !== lineRequest) return;
    file = next;
    scrub.max = String(file ? (file.frames - 1) / file.hz : 1);
    playingSince = null;
    heldAt = null;
    linePending = false;
    syncTransport();
  };

  const api: FaceViewer = {
    ready: Promise.resolve(),
    async setMan(next) {
      api.stop();
      if (next !== man && lineId && index?.rows[lineId]?.man !== next) {
        lineId = null;
        lineInput.value = "";
        void loadLine();
      }
      man = next;
      manSelect.value = next;
      held.clear();
      showRows();
      await loadMan();
    },
    async setLine(id) {
      api.stop();
      lineId = id && id.length > 0 ? id : null;
      lineInput.value = lineId ?? "";
      await loadLine();
    },
    setStepped(next) {
      stepped = next;
      steppedBox.checked = next;
    },
    setShape(name, value) {
      if (value === null) held.delete(name);
      else held.set(name, Math.max(0, Math.min(c.faces.checks.maxShapeValue, value)));
    },
    at(second) {
      if (disposed || linePending || headPending) return;
      api.stop();
      heldAt = Math.max(0, Math.round(second * tickHz));
    },
    async play() {
      if (!lineId || disposed || linePending || headPending) return;
      api.stop();
      heldAt = null;
      // The sound is the row's shipped file, as public/audio/manifest.json names it: the first set,
      // and the second if the first does not play.
      if (file && !file.silent) {
        const result = await voice.play(lineId);
        if (result === "cancelled" || disposed) return;
        soundNote = result === "playing" ? "" : "this row's sound did not start: it plays without sound";
      } else soundNote = file ? "a silent row: no sound to play" : "";
      playingSince = clockTick();
    },
    stop() {
      voice.stop();
      playingSince = null;
    },
    face: () => shown,
    draw() {
      if (disposed) return;
      // The size of the picture: the container's when the canvas is the viewer's own; the canvas's when it is the engine's.
      const canvas = renderer.domElement;
      const width = ownRenderer || canvas.clientWidth === 0 ? container.clientWidth : canvas.clientWidth;
      const height = ownRenderer || canvas.clientHeight === 0 ? container.clientHeight : canvas.clientHeight;
      if (ownRenderer && width > 0 && height > 0) {
        const size = renderer.getSize(new THREE.Vector2());
        if (size.x !== width || size.y !== height) renderer.setSize(width, height, false);
      }
      const pictureWidth = Math.max(1, width - panel.clientWidth);
      camera.aspect = pictureWidth / Math.max(1, height);
      camera.setViewOffset(width, height, panel.clientWidth / 2, 0, width, height);
      camera.updateProjectionMatrix();
      const tick = tickNow();
      setWorld(tick);
      const face = faceAt({ man, world, tick, config: c, performance: file, lastPerformance: file, seat: SEAT, stepped, head: head?.numbers });
      for (const [name, value] of held) if (name in face.shapes) face.shapes[name] = value;
      shown = face;
      if (head) {
        applyFace(head, face);
        // In the game the man's scene turns the head; here the viewer does, so the nods and the look show.
        head.root.rotation.set(face.head.pitch, face.head.yaw + face.shoulders.yaw, face.head.roll, "YXZ");
      }
      // The panel.
      for (const [name, s] of sliderOf) {
        const v = face.shapes[name] ?? 0;
        // Write to the page only what changed: 68 rows a frame is a lot of work for nothing.
        const text = v.toFixed(2);
        if (s.value.textContent !== text) {
          s.value.textContent = text;
          if (document.activeElement !== s.input) s.input.value = String(v);
        }
        const color = held.has(name) ? "#ffd27a" : head && !head.names.includes(name) ? "#8a8a8a" : "";
        if (s.name.style.color !== color) s.name.style.color = color;
      }
      const second = file && face.line.frame >= 0 ? face.line.frame / file.hz : 0;
      if (document.activeElement !== scrub && scrub.value !== String(second)) scrub.value = String(second);
      const top = shapesView(face).slice(0, 6).map((r) => `${r.name} ${r.value.toFixed(2)}`).join(", ");
      const statusText = [
        loadNote,
        soundNote,
        `tick ${tick}  step ${face.step}  ${stepped ? "stepped" : "smooth"}`,
        `row ${lineId ?? "none"}: ${linePending ? copy.loadingPerformance : lineId && !file ? "NO FILE (resting mouth)" : face.line.state}${file ? `, frame ${Math.round(face.line.frame)} of ${file.frames - 1}` : ""}`,
        file ? `silent ${file.silent}, timing from ${file.timing.from}, checked ${file.timing.checked}, mood ${face.line.mood ?? "none"}${face.line.closed ? ", LIPS CLOSED" : ""}` : "",
        `mouth: ${face.layers.mouth}, lids: ${face.layers.lids}, blink ${face.blink.toFixed(2)}`,
        head ? `head: ${head.set}, ${head.names.length} shapes by name, eye numbers ${head.numbersFrom}${head.missing.length ? `, lacks ${head.missing.join(", ")}` : ""}` : "",
        head?.own
          ? `${head.own.node.name}: ${head.own.rideM ? `rides ${Object.keys(head.own.rideM).length} shapes (file), now ${[0, 1, 2].map((i) => ((head!.own!.node.position.getComponent(i) - head!.own!.rest[i]!) * 1000).toFixed(1)).join(", ")} mm from rest` : "no ride in the head file: it keeps its place"}`
          : "",
        `largest: ${top}`,
        held.size ? `held by hand: ${[...held.keys()].join(", ")}` : "",
      ].filter((line) => line.length > 0).join("\n");
      if (status.textContent !== statusText) status.textContent = statusText;
      renderer.render(scene, camera);
    },
    dispose() {
      disposed = true;
      api.stop();
      controls.dispose();
      panel.remove();
      if (ownRenderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
    },
  };

  manSelect.addEventListener("change", () => void api.setMan(manSelect.value as ManName));
  lineInput.addEventListener("change", () => void api.setLine(lineInput.value.trim()));
  steppedBox.addEventListener("change", () => api.setStepped(steppedBox.checked));
  playButton.addEventListener("click", () => void api.play());
  stopButton.addEventListener("click", () => api.stop());
  scrub.addEventListener("input", () => api.at(Number(scrub.value)));
  letGo.addEventListener("click", () => held.clear());

  api.ready = Promise.all([
    loadMan(),
    loadLine(),
    loadFaceIndex(facesUrl).then(rows => {
      if (disposed) return;
      index = rows;
      showRows();
    }),
  ]).then(() => {
    // The ready promise must not leave a previous frame's "loading" readout
    // on screen while the first requestAnimationFrame is still queued.
    if (ownRenderer && !disposed) api.draw();
  });
  if (ownRenderer) {
    const loop = () => {
      if (disposed) return;
      api.draw();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  return api;
};
