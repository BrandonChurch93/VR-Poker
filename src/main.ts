// The page. In Phase 2 it shows the whole game on plain stand-in shapes, laid into the Phase 0 test scene
// (three test heads, as heavy as the game's heaviest), behind the frame interface the helper commands
// drive (kit/05-ARCHITECTURE.md). A phase0 preset still shows the test scene alone.
// Nothing here reads a wall clock or an unseeded random number on the way to a pixel or a decision;
// the one outside draw is the night's seed.
import config from "../config/showcase.json";
import lookFile from "../config/look.json";
import facts from "virtual:vr-poker-facts";
import { copy } from "./copy";
import { ConfigError, assertConfig } from "./core/validate";
import { createStage, defaultGamePreset, defaultPreset, diagnostics, modeNames, stubModeNames, tierNames } from "./capture/api";
import { pageWords, tableLine } from "./capture/pagewords";
import { allPresetNames, isGamePreset } from "./capture/presets";
import { readAddress } from "./core/address";
import type { World } from "./core/world";
import type { PlayerInput } from "./game/game";
import { LINE } from "./talk/data";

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

// The address (the review menu). A bad value is repaired to the nearest good one with a console note; it never fails a visitor.
const address = readAddress(location.search, {
  modes: modeNames,
  stubModes: stubModeNames,
  tiers: tierNames,
  presets: allPresetNames(),
  views: diagnostics,
  cameras: ["eyes", "room.v1", "sal.seat", "vince.seat", "donnie.seat", "table.top", "hands.seat", "shop.things", "head.close"],
  lines: [...LINE.keys()],
  gags: [],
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
if (address.line) console.warn(`VR Poker: line=${address.line} is a row of the script, but playing a chosen line needs a way into src/talk that is not built yet; no line is played.`);

// Live play on stand-ins: the keys stand in for the hands until src/hands is joined. Each key names a move outright.
const marked: number[] = [];
let world: World | null = null;
const moveOf = (key: string): PlayerInput | "help" | "leave" | null => {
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
    case "k":
      return { do: "knock" };
    case "f":
      return { do: "cards_past_line", cards: [0, 1, 2, 3, 4] };
    case "d": {
      const cards = [...marked].sort();
      marked.length = 0;
      return cards.length ? { do: "cards_past_line", cards } : { do: "knock" };
    }
    case "s":
      return { do: "show" };
    case "y":
      return { do: "stake_keys" };
    case "l":
      return "leave";
    case "h":
      return "help";
    default:
      return null;
  }
};

const canvas = document.getElementById("view") as HTMLCanvasElement;
try {
  const api = createStage({
    canvas,
    mode,
    tier,
    seed,
    seedNamed: address.seed !== null,
    presetNamed: address.presetNamed,
    cards: address.cards,
    preset,
    width: address.width,
    height: address.height,
    view: address.camera,
    captions: address.captions,
    diagnostic: address.view,
    onDrawn: (w) => {
      world = w;
      if (!w) return;
      const lines = [stubModeNames.includes(mode) ? pageWords.stub(mode) : pageWords.gameNote, tableLine(w, config.game.stackValue, marked)];
      lines.push(w.game.over ? pageWords.over : w.hands.autoplay ? pageWords.autopilot : pageWords.keys);
      if (address.stats) {
        const cost = api.stats();
        lines.push(`tick ${w.tick}, seed ${w.seed}, ${cost.calls} draws, ${cost.triangles} triangles, ${cost.samples} samples`);
      }
      const text = lines.join("\n");
      if (noteBox.textContent !== text) noteBox.textContent = text;
    },
  });
  (window as unknown as { vrPoker: typeof api }).vrPoker = api;
  if (mode !== "capture") {
    noteBox.style.whiteSpace = "pre-line";
    noteBox.textContent = isGamePreset(preset) ? pageWords.gameNote : copy.phase0Note;
    if (isGamePreset(preset))
      window.addEventListener("keydown", (e) => {
        if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
        const move = moveOf(e.key);
        if (move === "help") api.press("watch.help");
        else if (move === "leave") api.press("watch.leave");
        else if (move) api.press(`move:${JSON.stringify(move)}`);
      });
  }
  api.ready.catch((e) => {
    noteBox.textContent = `${copy.loadFailed} ${e instanceof Error ? e.message : String(e)}`;
  });
} catch (e) {
  fail(e instanceof Error && e.message === "no-webgl2" ? copy.noWebgl2 : String(e), e);
}
