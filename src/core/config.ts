// The config, read once (kit/05-ARCHITECTURE.md, The config). Every number, id, name and path the kit
// sets lives in config/showcase.json; the look's numbers live in config/look.json. Nothing else repeats them.
import raw from "../../config/showcase.json";
import lookRaw from "../../config/look.json";
import type { ClockNumbers } from "./tick";

export type ShowcaseConfig = typeof raw;
export type LookConfig = typeof lookRaw;
export type Tier = "rough" | "preview" | "film";
export const config: ShowcaseConfig = raw;
export const look: LookConfig = lookRaw;

export const clockNumbers = (c: ShowcaseConfig = config): ClockNumbers => ({
  tickHz: c.clock.tickHz,
  physicsSubsteps: c.clock.physicsSubsteps,
  puppetStepHz: c.clock.puppetStepHz,
  captureFps: c.clock.captureFps,
  maxCatchUpTicks: c.clock.maxCatchUpTicks,
  faceStepHz: c.faces.stepHz,
});

export const men = (c: ShowcaseConfig = config) => Object.keys(c.elevenlabs.voices) as ("Sal" | "Vince" | "Donnie")[];

/** Every face shape a man's head carries, in one fixed order: the 52, the 15, then his own. */
export const shapeNames = (man: string, c: ShowcaseConfig = config): string[] => [
  ...c.faces.shapes.arkit,
  ...c.faces.shapes.visemes,
  ...((c.faces.shapes.extras as Record<string, string[]>)[man] ?? []),
];
