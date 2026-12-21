// WHICH PART OF A MAN THE RUNNING CLIPPERS ARE AT, where a man has more than one (the lead's B11136, Dec 17, 2026:
// "separate contact on Sal's bald crown from his sides and the new hair piece").
//
// script/shop_events.json names two cuts on Sal before the tonic: use.clippers.bald.sal ("the bald top of Sal's
// head") and use.clippers.sides.sal ("the grey at the sides of Sal's head"). Until B11136 the hand's route
// (./hears.ts, zoneOf) said "sides" wherever on his head the blade was, so the bald top was heard as his sides and
// use.clippers.bald.sal came of a press alone. This file is the measure ./hears.ts asks; it reads no world, keeps
// nothing and waits for nothing: the same place gives the same part.
//
// THE MEASURE. The place of the clippers is given in his head's own axes as drawn (world.men.Sal.headDrawn: metres
// from the middle of the skin's box, +x his left, +y up, +z his forward). A place outside the ellipsoid of his
// head is laid on it along the line to its middle (the blade stands off the skin by up to CLIPPERS_BLADE_M); a
// place inside is taken as it lies. Over SAL_GREY_TOP_M it is his bald top, else his sides.
//
// THE LEVEL IS THE PAINT'S, a STATED number over a MEASURED one: the grey the clippers cut is the mask `sides` of
// src/faces/hair.regions.json (src/faces/hair.ts, "sal.sides"). MEASURED Dec 17, 2026, 6:21 PM MT, on his built
// heads in those axes: the highest painted point of the grey lies 0.182 m over the middle on the film head and
// 0.161 m on the rough head, the top of his head 0.243 m. No painted point of the grey is called his bald top, on
// either tier (tests/shop.clipzone.test.ts holds it against the files). Bare scalp lies under the level too,
// between and behind the grey: a blade there is heard as his sides. No headset has measured any of it.
//
// HAIR OR SKIN (the lead's B11140, Dec 17, 2026: "A touch to the cheek or smooth back of head cannot remove grey or
// new hair, nor hair on Vince or Donnie"). Where a man has hair is ./hairmap.json, made by ./hairmap.tool.ts from
// the film heads' own masks and parts: by the direction from the middle of his head as drawn, 12 bands of height by
// 24 round. `hairAt` reads the cell the blade's place lies in. No headset has measured any of it.
import type { Vec3 } from "../core/world";
import type { ManName } from "../game/events";
import hairMap from "./hairmap.json";
import type { ClippersZone } from "./items";

/** Which hair of a man is asked for: Sal's grey before the tonic, the hair the tonic grew, Vince's and Donnie's own. */
export type HairKind = "grey" | "grown" | "hair";
const MAP = hairMap as unknown as { up: number; round: number; men: Record<string, Record<string, string[]>> };
/** The cell of ./hairmap.json a place lies in: `n`, the place in the head's own axes over its half sizes. As ./hairmap.tool.ts files the points. */
export const hairCellOf = (n: Readonly<Vec3>): [number, number] => {
  const len = Math.hypot(n[0], n[1], n[2]) || 1;
  const up = Math.min(MAP.up - 1, Math.max(0, Math.floor(((n[1] / len + 1) / 2) * MAP.up)));
  const round = Math.min(MAP.round - 1, Math.max(0, Math.floor(((Math.atan2(n[0], n[2]) + Math.PI) / (2 * Math.PI)) * MAP.round)));
  return [up, round];
};
/** Whether a man has that hair in the direction of a place: `own`, the place in his head's own axes as drawn, metres from its middle. */
export const hairAt = (man: ManName, kind: HairKind, own: Readonly<Vec3>, halfM: Readonly<Vec3>): boolean => {
  const [up, round] = hairCellOf([own[0] / halfM[0], own[1] / halfM[1], own[2] / halfM[2]]);
  return MAP.men[man]?.[kind]?.[up]?.[round] === "#";
};

/** The top of the grey at the sides of Sal's head, metres over the middle of his head as drawn, in his head's own axes. STATED: 3 mm over the highest painted point of the grey (MEASURED 0.182 m, the film head). */
export const SAL_GREY_TOP_M = 0.185;

// B15438: only after hairAt("Sal", "grown") and the existing one-pass gate.
// Project the blade's direction onto the same ellipsoid as the hair map.
// Sal's headsteps.json middleOwn.x is -2 mm in bone axes. On both tiers
// bone X = 1.55 * scalp X (sal_head_mount; tests/B15438). Split at the
// midpoint of the existing 16–30 mm feather on the unscaled scalp.
export const grownPatchAt = (own: Readonly<Vec3>, half: Readonly<Vec3>): 1 | 2 | 4 => {
  const radius = Math.hypot(own[0] / half[0], own[1] / half[1], own[2] / half[2]) || 1;
  const x = (own[0] / radius - 0.002) / 1.55;
  return Math.abs(x) < 0.023 ? 1 : x < 0 ? 2 : 4;
};

// After the hair and stroke gates only. Both Vince meshes have identity X
// under the head root (tests/B15458). Project the contact direction back
// onto his box ellipsoid, then add middleOwn.x from vince/built/head.json.
// Split at the midpoint of the existing 17–30 mm fade in rest-mesh X.
export const vincePatchAt = (own: Readonly<Vec3>, half: Readonly<Vec3>): 1 | 2 | 4 => {
  const radius = Math.hypot(own[0] / half[0], own[1] / half[1], own[2] / half[2]) || 1;
  const x = own[0] / radius - 0.00002;
  return Math.abs(x) < 0.0235 ? 1 : x < 0 ? 2 : 4;
};

/**
 * The part of Sal's head, before the tonic, a place is at: his bald top or the grey at his sides. `own`: the place
 * in his head's own axes as drawn, metres from its middle; `halfM`: the half sizes of his head as drawn.
 */
export const salsPartAt = (own: Readonly<Vec3>, halfM: Readonly<Vec3>): "bald" | "sides" => {
  const out = Math.hypot(own[0] / halfM[0], own[1] / halfM[1], own[2] / halfM[2]);
  const up = out > 1 ? own[1] / out : own[1];
  return up > SAL_GREY_TOP_M ? "bald" : "sides";
};

/**
 * Whether clippers that were at the part `was` of a man and are now at his part `now`, never off his head between,
 * have come to another part of him, so that the shop hears them there: his hair from his skin, his skin from his
 * hair, one hair of his from another (Donnie's mustache and mullet, Sal's bald top and his sides). Not Sal's new
 * hair from his sides or his bald top: that is the tonic growing it under the blade, and no cut.
 */
export const toAnotherPart = (man: ManName, was: ClippersZone, now: ClippersZone): boolean => {
  if (was === now) return false;
  if (man === "Sal" && now === "newhair" && (was === "sides" || was === "bald")) return false;
  return true;
};
