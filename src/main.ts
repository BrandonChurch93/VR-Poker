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
import { readAddress } from "./core/address";
import { canHeadset } from "./core/headset";
import { reserveHeadset } from "./capture/headset";
import type { Page, World } from "./core/world";
import type { PlayerInput } from "./game/game";
import { NoSoundError, sound, SOUND_IS_SHIPPED } from "./sound";
import { beginDeferredFaces, deferFaces, facesButtonReady } from "./faces/store";
import { beginDeferredPortraits, deferPortraits, portraitsButtonReady } from "./ui/portraits-defer";
import { wordTimesList } from "./capture/wordtimes";
import { useWordlessStarts } from "./faces/laugh-sound";
import { useWordTimes } from "./talk/captions";
import { LINE } from "./talk/data";
import { mouseKeys, mouseTakesKey } from "./hands/sources/mouse";
import { mountPage, noteFrame, showFailedStart, showGameFrame, showNoSound, showNoWebgl } from "./ui";
import { waitForButtonLines } from "./ui/page/button-decode";
import { faceViewerLoader, mountFace, readFaceAsk } from "./ui/faceview";
import { prefetchGlbs } from "./core/prefetch";
import { noteDecodeProgress, prefetchDeferredPacks } from "./core/packs";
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
// With no preset named, a visitor gets the game; a capture gets the test scene the helper commands were written against.
const preset = address.presetNamed ? address.preset : mode === "capture" ? defaultPreset : defaultGamePreset;
// The night's seed: named in the address, or, outside capture, drawn once from the browser's own random
// source. That one draw is the only outside randomness. In capture it is the config's seed or the take's.
const drawnSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
const seed = address.seed ?? (mode === "capture" ? config.seed : drawnSeed());

// Live play: the hands are the mouse hands of src/hands (or the headset's). FOR NOW a few keys still name a
// move outright, beside the hands, while the table is stand-ins: A, B, D, S, Y and 1 to 5. The keys the mouse
// hands own (src/hands/mouse-keys.json: Tab or Q, Space or K, F, the arrows, W, H, R, L) go to the mouse hands.
const marked: number[] = [];
let world: World | null = null;
/** Who is told when a headset session ends (Page.onSessionEnd): the page of src/ui. */
const sessionEnded: (() => void)[] = [];
const moveOf = (key: string): PlayerInput | null => {
  const view = world?.game.view;
  if (!view) return null;
  const k = key.toLowerCase();
  if (k >= "1" && k <= "5") {
    const place = Number(k) - 1;
    const at = marked.indexOf(place);
    if (at >= 0) marked.splice(at, 1);
    else marked.push(place);
    return null;
  }
  switch (k) {
    case "a":
      return { do: "push_stacks", stacks: view.stage === "ante" || view.toCallStacks === 0 ? config.game.anteStacks : view.toCallStacks };
    case "b":
      return { do: "push_stacks", stacks: view.toCallStacks + view.betStacks };
    case "d": {
      const cards = [...marked].sort();
      marked.length = 0;
      return cards.length ? { do: "cards_past_line", cards } : { do: "knock" };
    }
    case "s":
      return { do: "show" };
    case "y":
      return { do: "stake_keys" };
    default:
      return null;
  }
};

const canvas = document.getElementById("view") as HTMLCanvasElement;
type Api = ReturnType<typeof createStage>;
let shown = false;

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
      marked.length = 0;
      sound.standUp();
      // The page is told (Page.onSessionEnd): it shows "Sit down" again.
      for (const told of sessionEnded) told();
    },
    onFirstDrawFailed: () => {
      showFailedStart();
      if (noteBox) noteBox.textContent = copy.page.failedStart;
    },
    onDrawn: (w, stampMs) => {
      world = w;
      // Each drawn frame's own stamp, for ?stats=1 and ?mode=probe (in a headset the page's own frames stop).
      noteFrame(stampMs);
      if (!w) return;
      // The first view is drawn: the page's stand-in picture gives way to the game's own.
      if (!shown) {
        shown = true;
        showGameFrame();
        if (mode === "live") {
          sound.beginLoading();
          void beginDeferredPortraits();
          void beginDeferredFaces();
        }
      }
      // The first line says what is drawn, from the page's own state (B2246 (2)): nothing when no stand-in is drawn.
      const drawn = api.drawn();
      const label = stubModes.includes(mode) ? copy.seated.stub(mode) : drawn ? buildNote(drawn.built, drawn.standIns) : null;
      const lines = [...(label === null ? [] : [label]), tableLine(w, config.game.stackValue, marked)];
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
    },
  });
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
        return !!a && a !== document.body && a !== canvas && /^(BUTTON|A|INPUT|TEXTAREA|SELECT|SUMMARY)$/.test(a.tagName);
      };
      const held = new Set<string>();
      const leanCodes = mouseKeys.keys.find(k => k.do === "lean")!.codes;
      let shiftedLean: string | null = null;
      window.addEventListener("keydown", (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey || !api.seated() || !world) return;
        if (e.code === "Backquote" && !e.repeat && !focused()) {
          e.preventDefault();
          noteOpen = !noteOpen;
          noteBox.hidden = !noteOpen;
          return;
        }
        if (mode === "live" && mouseTakesKey(world, e.code, focused())) {
          // A key of the mouse hands: the page's own doing of it (Tab moving the focus, Space scrolling) is stopped.
          e.preventDefault();
          if (!e.repeat && api.mouse({ type: "key", code: e.code, down: true, shift: e.shiftKey })) {
            held.add(e.code);
            if (e.shiftKey && leanCodes.includes(e.code)) shiftedLean = e.code;
          }
          return;
        }
        if (e.repeat || focused()) return;
        const move = moveOf(e.key);
        if (move) api.press(`move:${JSON.stringify(move)}`);
      });
      window.addEventListener("keyup", (e) => {
        // Releasing either half of Shift+E ends the lean. Shift itself is
        // never claimed, and ordinary E does not change if Shift comes later.
        const code = shiftedLean && e.key === "Shift" && !e.shiftKey ? shiftedLean : e.code;
        if (code === shiftedLean) shiftedLean = null;
        if (held.delete(code)) api.mouse({ type: "key", code, down: false });
      });
      // The page loses the keyboard with a key down (another window, another tab): no keyup comes, so every held key
      // of the mouse hands is let go here (a held lean sits back, a held tip rights itself).
      let pointer: number | null = null;
      // An up is a play (it can bet or fold). Losing the pointer is not.
      const cancelPointer = () => {
        if (pointer === null) return;
        pointer = null;
        api.mouse({ type: "cancel" });
      };
      const letGoAll = () => {
        for (const code of held) api.mouse({ type: "key", code, down: false });
        held.clear();
        shiftedLean = null;
        cancelPointer();
      };
      window.addEventListener("blur", letGoAll);
      window.addEventListener("pagehide", letGoAll);
      document.addEventListener("visibilitychange", () => void (document.hidden && letGoAll()));
      if (mode === "live") {
        // The mouse hands: the pointer over the picture, -1 to 1 across and -1 (bottom) to 1 (top).
        const point = (e: PointerEvent | WheelEvent) => {
          const box = canvas.getBoundingClientRect();
          if (box.width > 0 && box.height > 0) api.mouse({ type: "move", x: ((e.clientX - box.left) / box.width) * 2 - 1, y: 1 - ((e.clientY - box.top) / box.height) * 2 });
        };
        canvas.addEventListener("webglcontextlost", cancelPointer);
        canvas.addEventListener("pointermove", (e) => {
          if (pointer !== null && pointer !== e.pointerId) return;
          if (!(e.buttons & 1)) cancelPointer();
          if (api.seated()) point(e);
        });
        canvas.addEventListener("pointerdown", (e) => {
          if (e.button !== 0 || !api.seated() || (pointer !== null && pointer !== e.pointerId)) return;
          cancelPointer();
          e.preventDefault();
          canvas.setPointerCapture?.(e.pointerId);
          point(e);
          if (api.mouse({ type: "down" })) pointer = e.pointerId;
        });
        canvas.addEventListener("pointerup", (e) => {
          if (e.pointerId !== pointer) return;
          if (!api.seated()) return cancelPointer();
          pointer = null;
          point(e);
          api.mouse({ type: "up" });
        });
        const interrupted = (e: PointerEvent) => {
          if (e.pointerId === pointer) cancelPointer();
        };
        canvas.addEventListener("pointercancel", interrupted);
        canvas.addEventListener("lostpointercapture", interrupted);
        canvas.addEventListener(
          "wheel",
          (e) => {
            if (!api.seated()) return;
            e.preventDefault();
            api.mouse({ type: "wheel", dy: e.deltaY, shift: e.shiftKey });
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
  if (mode === "live") await new Promise<void>((r) => setTimeout(r, 0));
  // B2599 (2): Start pre-baked pictures and the tier's 11 .glb fetches in parallel beside sound.prepare();
  // buildGameScene() awaits them in the exact same deterministic system order.
  if (isGamePreset(preset)) {
    void preloadBakedPictures(tier);
    prefetchGlbs(tier, import.meta.env.BASE_URL);
  }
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
    const began = await sound.prepare(mode === "live" ? { deferLoad: true } : undefined);
    if (sound.mustFail(began)) {
      if (began.state === "cannot-decode") showNoSound();
      else showFailedStart();
      throw new NoSoundError(began);
    }
    loadWordTimes();
  }
  if (mode === "live") {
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
  await api.ready;
  // B3131 (1): First-frame asset requests have ended; start fetching deferred packs (faces + audio-1..3)
  // so the wire stays busy during first-frame shader compile/draw, while JSON parse and audio decode still
  // wait until after firstDrawEnd in onDrawn.
  if (mode === "live" && SOUND_IS_SHIPPED && isGamePreset(preset)) {
    prefetchDeferredPacks(import.meta.env.BASE_URL);
  }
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
  ready: started,
  buttonReady:
    mode === "live" && SOUND_IS_SHIPPED
      ? (() => {
          const poll = setInterval(() => {
            const l = sound.stats().loader;
            if (!l || l.files <= 0) return;
            if (l.buttonDone) {
              noteDecodeProgress(1);
              return;
            }
            const done = l.loaded;
            const estButton = Math.max(1, Math.round((l.files - l.onShelf) * 0.56));
            noteDecodeProgress(Math.min(0.98, done / estButton));
          }, 100);
          return started.then(async (api) => {
            try {
              await Promise.all([sound.buttonReady(), facesButtonReady(), portraitsButtonReady()]);
              const w = api.state() as World | null;
              if (w) await waitForButtonLines(w, sound);
              noteDecodeProgress(1);
            } finally {
              clearInterval(poll);
            }
          });
        })()
      : undefined,
  // navigator.xr.isSessionSupported("immersive-vr") (src/core/headset.ts). Never run on a headset: proven in the emulator only.
  canHeadset: async () => {
    if (mode !== "live") return false;
    if (emulated) await emulated.catch(() => {});
    return canHeadset((navigator as unknown as { xr?: { isSessionSupported(mode: string): Promise<boolean> } }).xr);
  },
  async sitDown(options) {
    // In the press itself, before anything is awaited: a browser lets sound start and WebXR sessions open only from a press.
    let sounds = sound.sitDown();
    if (mode === "live") {
      void beginDeferredFaces();
      void beginDeferredPortraits();
    }
    // Ask in the press, not after loading the room. Release even a late grant if anything
    // fails before the renderer can take it (ready, the next night, or its opening lines).
    const requestedSession = options?.headset ? reserveHeadset(() => navigator.xr) : null;
    try {
      const api = await started;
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
      if (mode === "live" && SOUND_IS_SHIPPED) {
        await Promise.all([sound.buttonReady(), facesButtonReady(), portraitsButtonReady()]);
        const wBeforeSit = api.state() as World | null;
        if (wBeforeSit) await waitForButtonLines(wBeforeSit, sound);
      }
      let refused = false;
      if (requestedSession) {
        // The session was asked for from the press. Where the browser refuses it the night is played on the page, with mouse hands.
        try {
          await api.headset.start(requestedSession);
        } catch (e) {
          console.warn(`VR Poker: ${copy.seated.noSession} ${e instanceof Error ? e.message : String(e)}`);
          refused = true;
        }
      }
      api.sit();
      const w = api.state() as World;
      // When resuming a farewell, talk.memory already counts this night.
      const nightNumber = w.game.view?.nightNumber ?? (w.talk?.memory.nightsPlayed ?? 0) + 1;
      return { seed: w.seed, nightNumber, sessionRefused: refused };
    } finally {
      requestedSession?.release();
    }
  },
  onSessionEnd(listener) {
    sessionEnded.push(listener);
  },
  standUp() {
    marked.length = 0;
    sound.standUp();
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
