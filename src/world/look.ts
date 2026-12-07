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
 * bounce and the lamp's wide light (0 now that the men's light rig lives in `lightGroups.lamp.men`, Call 242 / M151).
 */
export const liveStrengths = (levels: GroupLevels): { lamp: number; wide: number; neon: number; fill: number; bounce: number } => {
  const lampCfg = look.lightGroups.lamp as typeof look.lightGroups.lamp & { liveScale?: number };
  return {
    lamp: levels.lamp * lampCfg.baked * lampCfg.candelaPerBaked * (lampCfg.liveScale ?? 1),
    wide: levels.lamp * lampCfg.wide.strength,
    neon: levels.neon * look.lightGroups.neon.baked * look.lightGroups.neon.candelaPerBaked,
    fill: look.lightGroups.fill.live,
    bounce: levels.lamp * lampCfg.baked * lampCfg.bounce.strength,
  };
};

export type SeatName = "sal" | "vince" | "donnie";
export const SEAT_NAMES: readonly SeatName[] = ["sal", "vince", "donnie"];
// Fixed unit compass axes from the table centre to the three seats' room-layout positions (room geometry, not look numbers).
export const SEAT_DIRECTIONS: Record<SeatName, readonly [number, number]> = {
  sal: [0, -1],
  vince: [-1, 0],
  donnie: [1, 0],
};

export interface MenSpotSpec {
  dy: number;
  dr: number;
  ty: number;
  tr: number;
  angleDegrees: number;
  softness: number;
  decay: number;
  strength: number;
}

export interface MenRigConfig {
  seats: Record<SeatName, number>;
  top: MenSpotSpec;
  fill: MenSpotSpec;
  swing: {
    perMetre: number;
    min: number;
    max: number;
  };
}

export const menRigConfig = (): MenRigConfig => (look.lightGroups.lamp as unknown as { men: MenRigConfig }).men;

/** Catchlight mirror term on built eyeballs (`config/look.json`, `lightGroups.lamp.eyesPoint`; B532 / M70). */
export interface EyesPointConfig {
  /** Virtual cornea dome radius as a share of the eyeball's radius, strictly in (0, 1). */
  cornea: number;
  /** Minimum roughness (and clearcoatRoughness) of the catchlight mirror term, in (0, 1]. */
  roughness: number;
  /** Specular intensity multiplier scaled by `now.lamp` and `lightGroups.lamp.colour` (0 when lamp is off). */
  strength: number;
  /** Optional `[viewerRight, up]` eyeball-space bias for Sal (B539 allows up to 0.15 iris widths toward F1's side). */
  salBias: readonly [number, number];
  /** Optional per-man `[viewerRight, up]` eyeball-space bias (B1644 (4) / B2737 (1)). */
  biasByMan?: Partial<Record<SeatName, readonly [number, number]>>;
}

const parseBiasPair = (v: unknown): readonly [number, number] | undefined =>
  Array.isArray(v) && typeof v[0] === "number" && typeof v[1] === "number" ? [v[0], v[1]] : undefined;

export const eyesPointConfig = (
  lamp: { eyesPoint?: Partial<EyesPointConfig> } = look.lightGroups.lamp as unknown as { eyesPoint?: Partial<EyesPointConfig> },
): EyesPointConfig | null => {
  const ep = lamp.eyesPoint;
  if (!ep) return null;
  const cornea = ep.cornea ?? 0;
  const strength = ep.strength ?? 0;
  const roughness = Math.min(1, Math.max(0.01, ep.roughness ?? 0.085));
  if (!(cornea > 0 && cornea < 1 && strength > 0)) return null;
  const bx = Array.isArray(ep.salBias) && typeof ep.salBias[0] === "number" ? ep.salBias[0] : 0;
  const by = Array.isArray(ep.salBias) && typeof ep.salBias[1] === "number" ? ep.salBias[1] : 0;
  const rawByMan = ep.biasByMan as Partial<Record<SeatName, unknown>> | undefined;
  const biasByMan: Partial<Record<SeatName, readonly [number, number]>> | undefined = rawByMan
    ? {
        ...(parseBiasPair(rawByMan.sal) ? { sal: parseBiasPair(rawByMan.sal)! } : {}),
        ...(parseBiasPair(rawByMan.vince) ? { vince: parseBiasPair(rawByMan.vince)! } : {}),
        ...(parseBiasPair(rawByMan.donnie) ? { donnie: parseBiasPair(rawByMan.donnie)! } : {}),
      }
    : undefined;
  return { cornea, roughness, strength, salBias: [bx, by], ...(biasByMan ? { biasByMan } : {}) };
};

/**
 * Per-seat intensity multiplier from lamp swing (Call 242, M151 pt 3):
 * 1.00 at rest, rising smoothly as the bulb swings toward the seat and falling as it swings away.
 */
export const menSwingGain = (
  bulb: readonly [number, number, number],
  pivot: readonly [number, number, number],
  seat: SeatName,
  swing = menRigConfig().swing,
): number => {
  const [ux, uz] = SEAT_DIRECTIONS[seat];
  const proj = (bulb[0] - pivot[0]) * ux + (bulb[2] - pivot[2]) * uz;
  return Math.min(swing.max, Math.max(swing.min, 1 + swing.perMetre * proj));
};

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
