// The page. In Phase 0 it shows the test scene: plain stand-in shapes and three test heads, as heavy as
// the game's heaviest, behind the frame interface the helper commands drive (kit/05-ARCHITECTURE.md).
// Nothing here reads a wall clock or an unseeded random number on the way to a pixel or a decision;
// the one outside draw is the night's seed.
import config from "../config/showcase.json";
import lookFile from "../config/look.json";
import facts from "virtual:vr-poker-facts";
import { copy } from "./copy";
import { ConfigError, assertConfig } from "./core/validate";
import { createStage, defaultPreset, diagnostics, tierNames, type Mode } from "./capture/api";
import { presets } from "./capture/presets";
import type { Tier } from "./core/config";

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

// The address. A bad value is repaired to the nearest good one with a console note; it never fails a visitor.
const params = new URLSearchParams(location.search);
const repair = (name: string, given: string | null, used: string | number) => console.warn(`VR Poker: ${name}=${given} is not usable; using ${used}.`);
const builtModes: Mode[] = ["live", "capture"];
const laterModes = ["autopilot", "probe", "face"];
let mode = (params.get("mode") ?? "live") as Mode;
if (!builtModes.includes(mode)) {
  console.warn(laterModes.includes(mode) ? `VR Poker: mode=${mode} is not built yet (Phase 0 test page); using live.` : `VR Poker: mode=${mode} is not usable; using live.`);
  mode = "live";
}
let tier = (params.get("tier") ?? "rough") as Tier;
if (!tierNames.includes(tier)) {
  repair("tier", params.get("tier"), "rough");
  tier = "rough";
}
const whole = (name: string, fallback: number, low: number, high: number) => {
  const given = params.get(name);
  if (given === null) return fallback;
  const v = Number(given);
  if (!Number.isFinite(v)) {
    repair(name, given, fallback);
    return fallback;
  }
  const fixed = Math.min(high, Math.max(low, Math.round(v)));
  if (fixed !== v) repair(name, given, fixed);
  return fixed;
};
// The night's seed: named in the address, or, in live play, drawn once from the browser's own random
// source. That one draw is the only outside randomness. In capture it is the config's seed or the take's.
const drawnSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
const seed = params.has("seed") ? whole("seed", config.seed, 0, 4294967295) : mode === "live" ? drawnSeed() : config.seed;
const width = whole("w", config.formats.preview.width, 16, 8192);
const height = whole("h", config.formats.preview.height, 16, 8192);
let preset = params.get("preset") ?? defaultPreset;
if (!presets[preset]) {
  repair("preset", params.get("preset"), defaultPreset);
  preset = defaultPreset;
}
let diagnostic = params.get("view") ?? "none";
if (!diagnostics.includes(diagnostic)) {
  repair("view", params.get("view"), "none");
  diagnostic = "none";
}
const captions = params.get("captions") !== "0" && config.captions.on;

const canvas = document.getElementById("view") as HTMLCanvasElement;
try {
  const api = createStage({ canvas, mode, tier, seed, preset, width, height, view: params.get("camera") ?? "eyes", captions, diagnostic });
  (window as unknown as { vrPoker: typeof api }).vrPoker = api;
  if (mode !== "capture") noteBox.textContent = copy.phase0Note;
  api.ready.catch((e) => {
    noteBox.textContent = `${copy.loadFailed} ${e instanceof Error ? e.message : String(e)}`;
  });
} catch (e) {
  fail(e instanceof Error && e.message === "no-webgl2" ? copy.noWebgl2 : String(e), e);
}
