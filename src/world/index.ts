// The shared look (kit/03-METHOD.md, The clay and the cloth; kit/04-LOOK.md): what other folders read.
//
//   addGroups, groupGains      the three baked light groups added, each with its strength from config/look.json
//   buildLights                the live lights that match the groups, for what moves, with the lamp's shadow
//   gradeNumbers               exposure, tone curve and grade, in one place
//   worldMaterial(name, tier)  the clay, the room's plaster, wood, steel and floor, the cloths
//   eyeMaterial                the eye
//   bakedLight                 the room's baked light, shared by every material that stands still in it
//   buildSmoke                 the smoke under the lamp, a function of the tick and the seed
//   benchAsk                   what a still of the bench asked for in the address (bench/still.mjs); never set in play
export * from "./look";
export * from "./lights";
export * from "./materials";
export { buildBench, CLOTHS, type Bench } from "./bench";
export { buildSmoke, smokeSeconds, smokeShift, type Smoke } from "./smoke";
export { makeLayer, type Layer, type LayerRecipe, type LayerStep } from "./textures";

/**
 * What the page's address asks of the bench: `bench=ball,head,...`, `lamp=0..1`, `neon=0..1`.
 * Room bench stills (`src/scenes/room/shapes.ts`) also read `?fanAngle` (deg), `?lampSwing` (rad),
 * `?lampSwingZ` (rad), and `?lampRimY` (m); play never sets any of these. Nothing outside a browser.
 */
export const benchAsk = (): { things: string[]; lamp: number | null; neon: number | null } => {
  const search = typeof location === "undefined" ? "" : location.search;
  const q = new URLSearchParams(search);
  const level = (key: string) => (q.has(key) && Number.isFinite(Number(q.get(key))) ? Math.min(1, Math.max(0, Number(q.get(key)))) : null);
  return { things: (q.get("bench") ?? "").split(",").filter((s) => s.length > 0), lamp: level("lamp"), neon: level("neon") };
};

import { look } from "../core/config";
import { layerBytes } from "./materials";
import { makeLayer } from "./textures";
// For the bench's own still only (bench/still.mjs): what the layers weigh, and a way to time the making of one.
if (typeof window !== "undefined") {
  const recipes = look.materials as unknown as Record<string, { layer?: { seed: number; steps: never[] } }>;
  (window as unknown as { vrPokerWorld: unknown }).vrPokerWorld = {
    cost: () => layerBytes(),
    names: () => Object.keys(recipes).filter((name) => recipes[name].layer !== undefined),
    make: (name: string) => makeLayer(recipes[name].layer as never, look.materials.pixels.film).px,
    /** The room's build sets the bench here when the address asked for one. */
    bench: null,
    /** The room's build sets the live lights here, for the bench's own stills (bench/trial.mjs); play never reads it. */
    lights: null,
  };
}
/** Lets bench/still.mjs reach the bench (to hand Sal's head in). */
export const showBench = (bench: unknown): void => {
  if (typeof window !== "undefined") (window as unknown as { vrPokerWorld: { bench: unknown } }).vrPokerWorld.bench = bench;
};
/** Lets the bench's stills reach the live lights (to try a light on a page, bench/trial.mjs). Changes no light. */
export const showLights = (lights: unknown): void => {
  if (typeof window !== "undefined") (window as unknown as { vrPokerWorld: { lights: unknown } }).vrPokerWorld.lights = lights;
};
