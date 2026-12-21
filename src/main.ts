// The page. In Phase 2 it shows the whole game as the folders' own flagged stand-ins (the room, the men,
// the table, the hands, the lettering), behind the frame interface the helper commands drive
// (kit/05-ARCHITECTURE.md). A phase0 preset still shows the Phase 0 test scene alone.
// The start, in order (kit/02-SUBJECT.md; kit/addenda/005, road A):
//   1. the page of src/ui is mounted at once: the picture of the room, the words, "Sit down";
//   2. the sound's start is asked (no sound plays): a browser that decodes neither set gets the picture
//      and one sentence, and no game; a capture reads only the list of sounds;
//   3. the first view is drawn and stands still at the night's first tick;
//   4. the night starts when "Sit down" is pressed, and the sound with it, from that press.
// Nothing here reads a wall clock or an unseeded random number on the way to a pixel or a decision;
// the one outside draw is the night's seed.
import config from "../config/showcase.json";
import lookFile from "../config/look.json";
import facts from "virtual:vr-poker-facts";
import { copy } from "./copy";
import { ConfigError, assertConfig } from "./core/validate";
import { createStage, defaultGamePreset, defaultPreset, diagnostics, modeNames, stubModeNames, tierNames } from "./capture/api";
import { buildNote, tableLine } from "./capture/pagewords";
import { allPresetNames, isGamePreset } from "./capture/presets";
import { gameViewNames } from "./capture/views";
import { gagNames } from "./shop/gags";
import { isLivePage, readAddress } from "./core/address";
import { canHeadset } from "./core/headset";
import { reserveHeadset } from "./capture/headset";
import type { Page, World } from "./core/world";
import { pokerKeys } from "./hands/shortcuts";
import { NoSoundError, sound, SOUND_IS_SHIPPED, type SoundStart } from "./sound";
import { beginDeferredFaces, deferFaces, facesButtonReady } from "./faces/store";
import { beginDeferredPortraits, deferPortraits, portraitsButtonReady } from "./ui/portraits-defer";
import { wordTimesList } from "./capture/wordtimes";
import { useWordlessStarts } from "./faces/laugh-sound";
import { useWordTimes } from "./talk/captions";
import { LINE } from "./talk/data";
import { mouseKeys, mouseTakesKey } from "./hands/sources/mouse";
import { heldMouseKeys, mouseCode } from "./hands/desktop-letters";
import { mountPage, noteFrame, showFailedStart, showGameFrame, showNoSound, showNoWebgl } from "./ui";
import { waitForSeat } from "./ui/page/seat-ready";
import { watchSeatVisibility } from "./ui/page/seat-visibility";
import { faceViewerLoader, mountFace, readFaceAsk } from "./ui/faceview";
import { prefetchGlbs } from "./core/prefetch";
import { onPageShutdown, pageShutDown, prefetchDeferredPacks } from "./core/packs";
import { preloadBakedPictures } from "./world/baked";

// The headset emulator, for tests only (tools/emulator/README.md): reached by a dynamic import, only when the
// address says ?xr=emulator, so a visitor's page never fetches it; a build made with VITE_XR_EMULATOR=off has
// no emulator in it at all. It must be in place before the page asks whether a headset is there.
// The emulator is not a headset.
const emulated: Promise<unknown> | null =
  new URLSearchParams(location.search).get("xr") === "emulator" && import.meta.env.VITE_XR_EMULATOR !== "off" ? import("./capture/emulated").then((m) => m.installEmulated()) : null;

const noteBox = document.getElementById("note") as HTMLDivElement;
const fail = (text: string, error: unknown) => {
  if (noteBox) noteBox.textContent = text;
  const ready = Promise.reject(new Error(text));
  ready.catch(() => {});
  (window as unknown as { vrPoker: unknown }).vrPoker = { ready, failed: text };
  throw error;
};

// Startup validation: a bad config stops the page here, with every problem named.
try {
  assertConfig(config, { files: facts.files, look: lookFile });
} catch (e) {
  fail(e instanceof ConfigError ? e.message : String(e), e);
}

// The face viewer (?mode=face) is the face player's own (src/faces/viewer.ts). Where that file is not in this
// build, `face` stays a stub: the page says so and shows the game.
const faceViewer = faceViewerLoader();
const stubModes = stubModeNames.filter((m) => m !== "face" || !faceViewer);

// The address (the review menu). A bad value is repaired to the nearest good one with a console note; it never fails a visitor.
const address = readAddress(location.search, {
  modes: faceViewer ? [...modeNames, "face"] : modeNames,
  stubModes,
  tiers: tierNames,
  presets: allPresetNames(),
  views: diagnostics,
  cameras: ["eyes", ...gameViewNames()],
  lines: [...LINE.keys()],
  gags: gagNames(),
  defaults: { mode: "live", tier: "rough", preset: defaultGamePreset, view: "none", camera: "eyes", seed: config.seed, width: config.formats.preview.width, height: config.formats.preview.height, captions: config.captions.on },
});
for (const line of address.notes) console.warn(line);
const { mode, tier } = address;
const livePage = isLivePage(mode);
const opening = livePage && SOUND_IS_SHIPPED ? new AbortController() : null;
const checkSeat = () => {
  if (pageShutDown()) throw new DOMException("Page closed", "AbortError");
  opening?.signal.throwIfAborted();
};
// With no preset named, a visitor gets the game; a capture gets the test scene the helper commands were written against.
const preset = address.presetNamed ? address.preset : mode === "capture" ? defaultPreset : defaultGamePreset;
// The night's seed: named in the address, or, outside capture, drawn once from the browser's own random
// source. That one draw is the only outside randomness. In capture it is the config's seed or the take's.
const drawnSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
const seed = address.seed ?? (mode === "capture" ? config.seed : drawnSeed());

// The mouse has its own keys. Other desktop poker keys belong to one live player prompt only.
const shortcuts = pokerKeys();
let world: World | null = null;
/** Who is told when a headset session ends (Page.onSessionEnd): the page of src/ui. */
const sessionEnded: (() => void)[] = [];

const canvas = document.getElementById("view") as HTMLCanvasElement;
type Api = ReturnType<typeof createStage>;
let shown = false;
let unwatchSeat: (() => void) | undefined;
const leaveSound = () => {
  unwatchSeat?.();
  unwatchSeat = undefined;
  sound.standUp();
};
if (livePage) onPageShutdown(leaveSound);

/** Makes the stage and the frame interface. The sound's start has answered before this is called. */
const makeStage = (): Api => {
  const disableTrial = (window as unknown as { __vrPokerFirstFrameTrial?: boolean }).__vrPokerFirstFrameTrial === false;
  const api = createStage({
    canvas,
    mode,
    tier,
    seed,
    seedNamed: address.seed !== null,
    presetNamed: address.presetNamed,
    cards: address.cards,
    line: address.line,
    gag: address.gag,
    preset,
    width: address.width,
    height: address.height,
    view: address.camera,
    captions: address.captions,
    diagnostic: address.view,
    continuousIdle: address.stats || mode === "probe",
    ...(disableTrial ? { checkShaderErrors: true, compileAhead: false, syncLiveFrames: true } : {}),
    onHeadsetEnd: () => {
      shortcuts.clear();
      leaveSound();
      // The page is told (Page.onSessionEnd): it shows "Sit down" again.
      for (const told of sessionEnded) told();
    },
    onFirstDrawFailed: (error) => {
      if (pageShutDown()) return;
      leaveSound();
      opening?.abort(error);
      showFailedStart();
      if (noteBox) noteBox.textContent = copy.page.failedStart;
    },
    onFencedAdvance: (w) => {
      if (!noteBox.hidden && !address.stats && w === world && !pageShutDown()) writeNote(w);
    },
    onDrawn: (w, stampMs) => {
      if (livePage && pageShutDown()) return;
      world = w;
      // Each drawn frame's own stamp, for ?stats=1 and ?mode=probe (in a headset the page's own frames stop).
      noteFrame(stampMs);
      if (!w) return;
      // The first view is drawn: the page's stand-in picture gives way to the game's own.
      if (!shown) {
        shown = true;
        showGameFrame();
        if (livePage && !opening?.signal.aborted) {
          sound.beginLoading();
          void beginDeferredPortraits();
          void beginDeferredFaces();
        }
      }
      writeNote(w);
    },
  });
  // A desktop decision or mark can change between pictures. Refresh the
  // existing note without counting a frame or running first-draw work.
  function writeNote(w: World) {
    // The first line says what is drawn, from the page's own state (B2246 (2)): nothing when no stand-in is drawn.
    const drawn = api.drawn();
    const label = stubModes.includes(mode) ? copy.seated.stub(mode) : drawn ? buildNote(drawn.built, drawn.standIns) : null;
    const lines = [...(label === null ? [] : [label]), tableLine(w, config.game.stackValue, shortcuts.marks(w))];
    lines.push(w.game.over ? copy.seated.over : w.hands.autoplay ? copy.seated.autopilot : copy.seated.keys);
    if (address.stats) {
      const cost = api.stats();
      lines.push(`tick ${w.tick}, seed ${w.seed}, ${cost.calls} draws, ${cost.triangles} triangles, ${cost.samples} samples`);
      lines.push(SOUND_IS_SHIPPED ? sound.statsLine() : `${sound.statsLine()} [the game runs silent: the sound files are not on main yet, so none is asked for]`);
    }
    const text = lines.join("\n");
    if (noteBox.textContent !== text) {
      noteBox.textContent = text;
      if (noteBox.hidden) console.info("[vr-poker]", text);
    }
  }
  (window as unknown as { vrPoker: Api }).vrPoker = api;
  if (mode !== "capture") {
    // B2821 (2): Builder's text is off the player-facing page by default (sent to console and behind `),
    // shown immediately only when ?stats=1 or ?mode=probe is requested.
    let noteOpen = address.stats || mode === "probe";
    noteBox.hidden = !noteOpen;
    noteBox.style.whiteSpace = "pre-line";
    // The note is words only and sits under the picture (index.html), never on it. It takes no pointer, so a
    // press that ends on it is never the note's own.
    noteBox.style.pointerEvents = "none";
    // Its rows: the three lines of the note take five rows at 1280 wide; ?stats=1 adds two lines, three rows.
    noteBox.style.setProperty("--note-rows", address.stats ? "8" : "5");
    noteBox.textContent = isGamePreset(preset) ? copy.seated.stillBeingBuilt : copy.phase0Note;
    if (isGamePreset(preset)) {
      // A control of the page (a button, a link, a field) has the keyboard's focus: the key is the page's then.
      const focused = () => {
        const a = document.activeElement;
        return !!a && a !== document.body && a !== canvas &&
          ((a as HTMLElement).isContentEditable || /^(BUTTON|A|INPUT|TEXTAREA|SELECT|SUMMARY)$/.test(a.tagName));
      };
      const held = heldMouseKeys(mouseKeys.keys.find(k => k.do === "lean")!.codes);
      window.addEventListener("keydown", (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey || !api.seated() || !world) return;
        if (e.code === "Backquote" && !e.repeat && !focused()) {
          e.preventDefault();
          noteOpen = !noteOpen;
          noteBox.hidden = !noteOpen;
          if (noteOpen && mode === "live" && !address.stats && !api.headset.state().on && !api.contextHold.state().lost) writeNote(world);
          cancelIfShifted();
          return;
        }
        // Plain Tab switches hands. Let Shift+Tab leave the game natively,
        // with a tab stop to return to even when the lobby buttons are hidden.
        if (e.code === "Tab" && e.shiftKey && livePage && !api.headset.state().on && !focused()) {
          canvas.tabIndex = 0;
          canvas.focus({ preventScroll: true });
          return;
        }
        const code = mouseCode(e);
        if (livePage && !api.headset.state().on && mouseTakesKey(world, code, focused())) {
          // A key of the mouse hands: the page's own doing of it (Tab moving the focus, Space scrolling) is stopped.
          e.preventDefault();
          if (!e.repeat && api.mouse({ type: "key", code, down: true, shift: e.shiftKey })) held.down(e, code);
          return;
        }
        // Draw digits change the selection before api.press can reject input during context loss.
        if (e.repeat || focused() || !livePage || api.headset.state().on || api.contextHold.state().lost) return;
        const press = shortcuts.press(world, e.key);
        if (press) api.press(press);
        if (noteOpen && mode === "live" && !address.stats && /^[1-5]$/.test(e.key) &&
            world.game.pending?.what === "draw" && world.game.pending.actor === "You") writeNote(world);
      });
      window.addEventListener("keyup", (e) => {
        // Releasing either half of Shift+E ends the lean. Shift itself is
        // never claimed, and ordinary E does not change if Shift comes later.
        const code = held.up(e);
        if (code) api.mouse({ type: "key", code, down: false });
      });
      // The page loses the keyboard with a key down (another window, another tab): no keyup comes, so every held key
      // of the mouse hands is let go here (a held lean sits back, a held tip rights itself).
      let pointer: { id: number; box: DOMRect } | null = null;
      // An up is a play (it can bet or fold). Losing the pointer is not.
      const cancelInput = () => {
        pointer = null;
        api.mouse({ type: "cancel" });
      };
      const cancelPointer = () => {
        if (pointer !== null) cancelInput();
      };
      // A stationary pointer can lose its target without a move. The note can
      // translate the picture without resizing it. Never play an up on shifted felt.
      const cancelIfShifted = () => {
        if (!pointer) return;
        const was = pointer.box, now = canvas.getBoundingClientRect();
        if (was.left !== now.left || was.top !== now.top || was.width !== now.width || was.height !== now.height) cancelPointer();
      };
      const letGoAll = () => {
        for (const code of held.releaseAll()) api.mouse({ type: "key", code, down: false });
        // A release can still be finishing and W or H can be queued after pointerup.
        // Discard those requests on focus loss, never on normal loss of capture after up.
        cancelInput();
      };
      window.addEventListener("blur", letGoAll);
      window.addEventListener("pagehide", letGoAll);
      document.addEventListener("visibilitychange", () => void (document.hidden && letGoAll()));
      if (livePage) {
        // The mouse hands: the pointer over the picture, -1 to 1 across and -1 (bottom) to 1 (top).
        const point = (e: PointerEvent | WheelEvent) => {
          const box = canvas.getBoundingClientRect();
          if (box.width > 0 && box.height > 0) {
            const position = (p: MouseEvent) => ({
              x: ((p.clientX - box.left) / box.width) * 2 - 1,
              y: 1 - ((p.clientY - box.top) / box.height) * 2,
            });
            // Keep a single move for aim and dragging. A held watch pad also
            // needs the path before the endpoint, even on a slow frame.
            let padPath: ReturnType<typeof position>[] | undefined;
            if (pointer && e.type === "pointermove" && "getCoalescedEvents" in e) {
              const samples = e.getCoalescedEvents?.();
              if (samples?.length) {
                const last = samples[samples.length - 1];
                const repeatsEnd = last.clientX === e.clientX && last.clientY === e.clientY;
                const count = repeatsEnd ? samples.length - 1 : samples.length;
                if (count) padPath = samples.slice(0, count).map(position);
              }
            }
            api.mouse({ type: "move", ...position(e), ...(padPath && { padPath }) });
          }
          return box;
        };
        window.addEventListener("resize", cancelIfShifted);
        canvas.addEventListener("webglcontextlost", letGoAll);
        canvas.addEventListener("pointermove", (e) => {
          if (pointer !== null && pointer.id !== e.pointerId) return;
          if (!(e.buttons & 1)) cancelPointer();
          if (api.seated()) point(e);
        });
        canvas.addEventListener("pointerdown", (e) => {
          if (e.button !== 0 || !api.seated() || (pointer !== null && pointer.id !== e.pointerId)) return;
          cancelPointer();
          e.preventDefault();
          canvas.setPointerCapture?.(e.pointerId);
          const box = point(e);
          if (api.mouse({ type: "down", shift: e.shiftKey })) {
            pointer = { id: e.pointerId, box };
            // preventDefault also stops the browser returning keyboard focus from an outer page.
            if (e.isPrimary) {
              canvas.tabIndex = -1;
              canvas.focus({ preventScroll: true });
            }
          }
        });
        canvas.addEventListener("pointerup", (e) => {
          if (e.pointerId !== pointer?.id) return;
          if (!api.seated()) return cancelPointer();
          cancelIfShifted();
          if (!pointer) return;
          pointer = null;
          point(e);
          api.mouse({ type: "up" });
        });
        const interrupted = (e: PointerEvent) => {
          if (e.pointerId === pointer?.id) cancelPointer();
        };
        canvas.addEventListener("pointercancel", interrupted);
        canvas.addEventListener("lostpointercapture", interrupted);
        canvas.addEventListener(
          "wheel",
          (e) => {
            if (!api.seated() || e.ctrlKey || e.metaKey) return;
            // Shift can put a wheel turn on the horizontal axis. Plain lift stays vertical.
            const dy = e.shiftKey && e.deltaY === 0 ? e.deltaX : e.deltaY;
            if (!Number.isFinite(dy) || dy === 0) return;
            e.preventDefault();
            api.mouse({ type: "wheel", dy, shift: e.shiftKey });
          },
          { passive: false },
        );
        canvas.style.touchAction = "none";
      }
    }
  }
  return api;
};

/**
 * The checked word times of the voice files (kit/addenda/009, section 4), asked of the sound before a night
 * or a take starts, so a caption's parts change on the words' own times in live play and in a take alike.
 * The sound has read the list of sounds once (sound.prepare, or sound.prepareList in a capture); each line's
 * timing is asked of it by `sound.lineTiming(lineId)`, and the list is not fetched a second time. A line the
 * sound has no timing for, and every line when the sound read no list, is shared out by characters.
 */
const loadWordTimes = (): void => {
  const list = wordTimesList(LINE.keys(), (lineId) => sound.lineTiming(lineId));
  useWordTimes(list);
  useWordlessStarts(list);
};

/** The start. Resolves with the frame interface once the first view can be drawn; rejects when no game may run here. */
const start = async (): Promise<Api> => {
  // Where the game cannot be drawn nothing of the sound is made: the page says so and stops (kit/02).
  const probe = document.createElement("canvas").getContext("webgl2");
  if (!probe) {
    showNoWebgl();
    throw new Error("no-webgl2");
  }
  probe.getExtension("WEBGL_lose_context")?.loseContext();
  // B6920 (1) scratch trial: let mountPage(page) mount the Sit down button and still before 3D prefetches start.
  if (livePage) {
    await new Promise<void>((r) => setTimeout(r, 0));
    checkSeat();
  }
  // B2599 (2): Start pre-baked pictures and the tier's 11 .glb fetches in parallel beside sound.prepare();
  // buildGameScene() awaits them in the exact same deterministic system order.
  let modelsDownloaded: Promise<void> | undefined;
  if (isGamePreset(preset)) {
    void preloadBakedPictures(tier);
    modelsDownloaded = prefetchGlbs(tier, import.meta.env.BASE_URL);
  }
  let audioSet: SoundStart["set"] = null;
  if (!SOUND_IS_SHIPPED) {
    // The buyer's sound files are not on main yet (src/sound/tuning.ts): the site holds no list of sounds, and
    // the page asks for no file that is not there. The game runs silent; the stats line says so.
  } else if (mode === "capture") {
    // A capture plays no sound and makes no audio context; it reads the list so a line lasts what it lasts in live play.
    await sound.prepareList();
    loadWordTimes();
  } else {
    // Which set of sound files this browser decodes (kit/addenda/005, road A). Nothing plays before "Sit down".
    // In live mode (B2200 (2)), queued voice/sfx clips and face performance files wait until after the first drawn frame.
    const began = await sound.prepare(livePage ? { deferLoad: true } : undefined);
    if (livePage) checkSeat();
    if (sound.mustFail(began)) {
      if (began.state === "cannot-decode") showNoSound();
      else showFailedStart();
      throw new NoSoundError(began);
    }
    audioSet = began.set;
    loadWordTimes();
  }
  if (livePage) {
    deferFaces(true);
    deferPortraits(true);
  }
  let api: Api;
  try {
    api = makeStage();
  } catch (e) {
    if (e instanceof Error && e.message === "no-webgl2") showNoWebgl();
    throw e;
  }
  // B3131: as soon as both the decoder probe and the model downloads finish,
  // use the network while the CPU builds the room. The first draw never
  // waits for these bytes; onDrawn still starts face parsing and audio decode.
  if (opening && modelsDownloaded) {
    void modelsDownloaded.then(() => {
      if (!opening.signal.aborted && !pageShutDown() && !shown) {
        return prefetchDeferredPacks(import.meta.env.BASE_URL, "first-night", audioSet);
      }
    });
  }
  await api.ready;
  return api;
};

/**
 * ?mode=face (kit/14-FACES.md, section 9): the viewer alone, no game, no night and no sound of the game.
 * The viewer makes its own canvas and its own panel, and starts a row's sound itself from a press of
 * "Play with sound"; the page gives it a place, the man, the row and stepped or smooth from the address,
 * and takes it down on leaving. window.vrPoker tells a tool the mode and when the viewer is loaded.
 */
const showFace = (load: NonNullable<typeof faceViewer>): void => {
  const ask = readFaceAsk(location.search, address.line, (id) => LINE.get(id)?.speaker ?? null);
  for (const line of ask.notes) console.warn(line);
  for (const id of ["stage", "note"]) document.getElementById(id)?.setAttribute("hidden", "");
  const container = document.createElement("div");
  container.id = "faces";
  container.style.cssText = "position:fixed;inset:0";
  document.body.appendChild(container);
  const mounted = mountFace(load, { container, config, man: ask.man, lineId: ask.lineId, stepped: ask.stepped, url: import.meta.env.BASE_URL });
  const ready = mounted.then(() => undefined);
  ready.catch((e) => {
    const text = `${copy.loadFailed} ${e instanceof Error ? e.message : String(e)}`;
    document.getElementById("note")?.removeAttribute("hidden");
    // No picture is drawn here; the note keeps the corner it had, over the viewer's own box.
    if (noteBox) noteBox.style.cssText = "position:fixed;left:12px;bottom:10px";
    if (noteBox) noteBox.textContent = text;
    console.error(`VR Poker: ${text}`);
  });
  (window as unknown as { vrPoker: unknown }).vrPoker = { mode: "face", ready, face: { man: ask.man, lineId: ask.lineId, stepped: ask.stepped }, viewer: () => mounted };
  window.addEventListener("pagehide", () => void mounted.then((viewer) => viewer.dispose(), () => {}), { once: true });
};
const faceMode = mode === "face" && faceViewer !== null;

// In face mode no game is started: the start never answers, and nothing waits for it.
const started = faceMode ? new Promise<Api>(() => {}) : start();
started.catch((e) => {
  if (pageShutDown()) return;
  const text = e instanceof Error && e.message === "no-webgl2" ? copy.noWebgl2 : e instanceof NoSoundError ? e.message : `${copy.loadFailed} ${e instanceof Error ? e.message : String(e)}`;
  if (noteBox) noteBox.textContent = text;
  // A helper command waits for window.vrPoker: it gets the failure and its words, not a page that never answers.
  const w = window as unknown as { vrPoker?: { ready: Promise<unknown>; failed?: string } };
  if (!w.vrPoker) {
    const ready = Promise.reject(new Error(text));
    ready.catch(() => {});
    w.vrPoker = { ready, failed: text };
  }
  console.error(`VR Poker: ${text}`);
});

// The page of src/ui (in capture, autopilot and face modes it stays the bare picture).
const page: Page = {
  mode,
  stats: address.stats,
  ready: started,
  buttonReady: opening ? waitForSeat(started, opening, sound, facesButtonReady, portraitsButtonReady) : undefined,
  // navigator.xr.isSessionSupported("immersive-vr") (src/core/headset.ts). Never run on a headset: proven in the emulator only.
  canHeadset: async () => {
    if (!livePage) return false;
    if (emulated) await emulated.catch(() => {});
    return canHeadset((navigator as unknown as { xr?: { isSessionSupported(mode: string): Promise<boolean> } }).xr);
  },
  async sitDown(options) {
    checkSeat();
    // In the press itself, before anything is awaited: a browser lets sound start and WebXR sessions open only from a press.
    let sounds = sound.sitDown();
    if (livePage) {
      void beginDeferredFaces();
      void beginDeferredPortraits();
    }
    // Ask in the press, not after loading the room. Release even a late grant if anything
    // fails before the renderer can take it (ready, the next night, or its opening lines).
    const requestedSession = options?.headset ? reserveHeadset(() => navigator.xr) : null;
    const unsubscribe = onPageShutdown(() => {
      requestedSession?.release();
    });
    try {
      const api = await started;
      checkSeat();
      page.readyForLobby = api.readyForLobby;
      // B8399: the night before is over (its farewell said): this press starts a fresh one, before its opening lines are
      // decoded and before the session starts. A seed named in the address is played again; else a new one is drawn, as a
      // reload draws one. A night in progress (a session lost and asked for again) goes on where it stopped.
      if (api.again(address.seed ?? drawnSeed())) world = api.state() as World;
      // The press came before the sound's start had answered: asked again, still inside the browser's allowance for that press.
      if (!sounds) sounds = sound.sitDown();
      // With no sound files on main nothing was asked of the sound, and the game runs silent.
      if (!sounds && mode !== "capture" && SOUND_IS_SHIPPED) {
        throw new NoSoundError(sound.started() ?? { state: "cannot-decode", set: null, reason: "the sound's start has not answered", probes: [] });
      }
      // B2250 (3), B2309 (3)-(4): Sit down waits until the button's share of both sound and face files is in,
      // and until started or coming opening lines finish decoding (inside the button's own bound).
      if (opening) await waitForSeat(started, opening, sound, facesButtonReady, portraitsButtonReady, "press");
      checkSeat();
      let refused = false;
      if (requestedSession) {
        // The session was asked for from the press. Where the browser refuses it the night is played on the page, with mouse hands.
        try {
          await api.headset.start(requestedSession);
          if (pageShutDown()) void api.headset.end();
        } catch (e) {
          checkSeat();
          console.warn(`VR Poker: ${copy.seated.noSession} ${e instanceof Error ? e.message : String(e)}`);
          refused = true;
        }
      }
      checkSeat();
      api.sit();
      unwatchSeat?.();
      if (livePage) unwatchSeat = watchSeatVisibility(
        () => !pageShutDown() && api.seated() && !api.headset.state().on,
        sound.visibility,
        { canvas, lost: () => api.contextHold.state().lost, xrSeated: () => !pageShutDown() && api.seated() && api.headset.state().on },
      );
      const w = api.state() as World;
      world = w; // Accept input at the seated boundary, even before the first onDrawn.
      // When resuming a farewell, talk.memory already counts this night.
      const nightNumber = w.game.view?.nightNumber ?? (w.talk?.memory.nightsPlayed ?? 0) + 1;
      return { seed: w.seed, nightNumber, sessionRefused: refused };
    } catch (error) {
      leaveSound();
      throw error;
    } finally {
      unsubscribe();
      requestedSession?.release();
    }
  },
  onSessionEnd(listener) {
    sessionEnded.push(listener);
  },
  standUp() {
    canvas.removeAttribute("tabindex");
    shortcuts.clear();
    leaveSound();
    void started.then(
      (api) => {
        api.stand();
        // The night ended while a headset session ran: the session ends with it.
        void api.headset.end();
      },
      () => {},
    );
  },
  world: () => {
    if (!world) throw new Error("VR Poker: the night has not been drawn yet.");
    return world;
  },
};
if (faceMode) showFace(faceViewer);
else mountPage(page);
