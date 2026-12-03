// The look's numbers as src/world reads them: config/look.json and nothing else (kit/05-ARCHITECTURE.md, The config).
// No number of the look is written in this folder's code. No three.js here.
import { look } from "../core/config";
import type { LayerRecipe } from "./textures";

/** One shared material's numbers (config/look.json, materials.<name>; its note says what each is). */
export interface MaterialNumbers {
  colourA: string;
  colourB: string;
  roughness: [number, number];
  metalness: number;
  tileM: number;
  depthM: number;
  cavity: number;
  stainTileM: number;
  stain: number;
  sheen?: number;
  sheenColour?: string;
  anisotropy?: number;
  bandY?: number;
  bandSoft?: number;
  bandColour?: string;
  /** Where the band is not painted: past `xFrom` across the room and past `zFrom` along it, the end `softM` metres soft. */
  bandOff?: { xFrom: number; zFrom: number; softM: number; note?: string };
  bandOffLeft?: { xTo: number; zFrom: number; softM: number; note?: string };
  layer: LayerRecipe;
}
export type MaterialName = "clay" | "plaster" | "wood" | "steel" | "floor" | "wool" | "leather" | "satin" | "knit" | "denim" | "backdrop" | "plain" | "enamel";
export const materialNumbers = (name: MaterialName): MaterialNumbers => (look.materials as unknown as Record<string, MaterialNumbers>)[name];
export const layerPixels = (tier: "rough" | "preview" | "film"): number => look.materials.pixels[tier];

export interface GroupLevels {
  lamp: number;
  neon: number;
}
/** What brings each baked group to the screen: one number a group, the same number its live light is made from. */
export const groupGains = (): { lamp: number; neon: number; fill: number } => ({
  lamp: look.lightGroups.lamp.baked,
  neon: look.lightGroups.neon.baked,
  fill: look.lightGroups.fill.baked,
});
/**
 * The sum of the three baked groups at one point, by group (kit/03-METHOD.md: the app adds the groups, so the lamp
 * can dim and go out). `value` is the bake's light there; the lamp's and the neon's follow their levels, the fill stays.
 */
export const addGroups = (value: { lamp: number; neon: number; fill: number }, levels: GroupLevels, gains = groupGains()): { lamp: number; neon: number; fill: number } => ({
  lamp: levels.lamp * gains.lamp * value.lamp,
  neon: levels.neon * gains.neon * value.neon,
  fill: gains.fill * value.fill,
});
/**
 * How strong each live light is at these levels: candela for the lamp and the neon, plain strength for the fill, the
 * bounce and the lamp's wide light (the men's light, M46: the lamp's level times its key, out when the lamp is out).
 */
export const liveStrengths = (levels: GroupLevels): { lamp: number; wide: number; neon: number; fill: number; bounce: number } => ({
  lamp: levels.lamp * look.lightGroups.lamp.baked * look.lightGroups.lamp.candelaPerBaked,
  wide: levels.lamp * look.lightGroups.lamp.wide.strength,
  neon: levels.neon * look.lightGroups.neon.baked * look.lightGroups.neon.candelaPerBaked,
  fill: look.lightGroups.fill.live,
  bounce: levels.lamp * look.lightGroups.lamp.baked * look.lightGroups.lamp.bounce.strength,
});

/**
 * The live lamp spot's own cone and shadow focus (Call 207, M119 pt 3): falls back to `angleDegrees`, `softness` and
 * `shadowFocus` when the `live*` keys are absent, so the room bake and smoke keep reading `angleDegrees` and `softness`.
 */
export interface LiveLampCone {
  angleDegrees: number;
  softness: number;
  shadowFocus: number;
}
export const liveLampCone = (lamp: {
  angleDegrees: number;
  softness: number;
  shadowFocus: number;
  liveAngleDegrees?: number;
  liveSoftness?: number;
  liveShadowFocus?: number;
} = look.lightGroups.lamp): LiveLampCone => ({
  angleDegrees: lamp.liveAngleDegrees ?? lamp.angleDegrees,
  softness: lamp.liveSoftness ?? lamp.softness,
  shadowFocus: lamp.liveShadowFocus ?? lamp.shadowFocus,
});

/** The grade's numbers, in one place: exposure, tone curve, gain, lift, saturation. Whoever draws the final picture asks here. */
export interface GradeNumbers {
  exposure: number;
  toneCurve: string;
  gain: [number, number, number];
  lift: [number, number, number];
  saturation: number;
}
export const gradeNumbers = (): GradeNumbers => ({
  exposure: look.exposure,
  toneCurve: look.toneCurve,
  gain: [look.grade.gain[0], look.grade.gain[1], look.grade.gain[2]],
  lift: [look.grade.lift[0], look.grade.lift[1], look.grade.lift[2]],
  saturation: look.grade.saturation,
});
