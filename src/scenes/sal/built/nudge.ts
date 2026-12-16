import * as THREE from "three";
import type { ManState, Thing } from "../../../core/world";
import { hasKind, kindOf } from "../../table/kinds";
import { TABLE } from "../../table/layout";

// The waiting player's two raps. The check performance has the curl but
// its wrist is over a different patch of table. Stay inside the rail,
// between his money and the deck. At this angle the two tiers' curled
// little knuckles hang the same 89 mm below the wrist.
export const rapWrist = new THREE.Vector3(-0.176, TABLE.feltY + 0.09, -0.522);
// The turn in room axes: the hand at contact must not follow the
// breathing shoulders' tilt. At rest this is (30, -30, 15) on the wrist.
const deg = Math.PI / 180;
export const rapTurn = new THREE.Quaternion().setFromEuler(new THREE.Euler(65 * deg, 151 * deg, 122 * deg, "YXZ"));

// A thing the player left on the spot takes precedence over the mime.
export const rapBlocked = (things: readonly Thing[] | undefined): boolean => !!things?.some(t => {
  if (t.where === "away" || t.where === "floor" || !hasKind(t.kind)) return false;
  const size = kindOf(t.kind).size;
  const radius = Math.hypot(...size) / 2;
  return Math.abs(t.p[0] + 0.16) < radius + 0.065 && Math.abs(t.p[2] + 0.47) < radius + 0.06
    && Math.abs(t.p[1] - (TABLE.feltY + 0.07)) < radius + 0.07;
});

// 12 held steps. The .3 and .7 marks fall inside steps 3 and 8. On a
// cut, release from the last step actually shown; never play a later rap.
export const rapAt = (s: ManState, tick: number, k: number) => {
  const live = s.action === "nudge";
  if (!live && (s.before?.action !== "nudge" || s.action === "serve")) return null;
  const age = Math.floor((tick - s.actionSince) / k);
  if (age < 0 || (!live && age >= 2)) return null;
  const step = live ? age : Math.floor((s.actionSince - 1 - s.before!.since) / k);
  if (step <= 0 || step >= 11) return null;
  const reach = Math.min(1, step / 3, (11 - step) / 3);
  const weight = reach * (live ? 1 : (2 - age) / 3);
  // Clear his roll while the fingers are closing or opening. On a cut,
  // raise them on the same way out rather than touching the felt again.
  const bounce = step > 3 && step < 8 ? (step === 4 || step === 7 ? 0.025 : 0.039) : 0;
  const lift = bounce * weight + Math.min(0.014, 0.033 * (1 - weight));
  return { weight, lift };
};
