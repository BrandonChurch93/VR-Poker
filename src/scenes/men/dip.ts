// Donnie folds sideways, away from the table and the player. The drawing,
// the contact shapes and the next-tick prediction read one stepped turn.
// The clock lives on the man, never on a renderer or a sound player.
import type { ManState, Vec3 } from "../../core/world";
import { gestureFree, stroke } from "./gesture";
import { LOSS_ARG, lossAt } from "../donnie/loss";

const spans = {
  "H1.06": [12, 4, 14],
  "G4.16": [13, 15, 17],
  "G4.18": [13, 9, 15],
} as const;

export function noteDip(s: ManState, event: string, tick: number) {
  if (s.dip) return; // a second cue cannot snap a folded man upright
  const id = event === "hands.fist.donnie" ? "H1.06"
    : event === "use.firecrackers.string" ? "G4.16"
    : event === "use.bottle_rocket.launch" ? "G4.18" : null;
  if (id) s.dip = { id, cue: tick };
}

export function stepDip(s: ManState, tick: number, k: number) {
  const dip = s.dip;
  if (!dip) return;
  if (dip.since == null) {
    if (tick - dip.cue > 32 * k) delete s.dip;
    // A physical cue takes priority. Its face and flinch happen immediately;
    // only its sideways fold waits for the interrupted bend to be upright.
    // The original cue tick and expiry are retained, including a queued duck.
    else if (gestureFree(s, tick) && (!s.args?.length || (s.action === "lean back" && s.args[0] === LOSS_ARG)) &&
        !lossAt(s, tick, k)) dip.since = tick;
    return;
  }
  const [down, low, up] = spans[dip.id];
  if (tick >= dip.since + (down + low + up) * k) delete s.dip;
}

// Measured room position of spine_1 on his seated rig. The legs and seat
// do not move. The drawer uses this same centre even on a leaning pose.
export const HIP: Vec3 = [0.854, 0.610, -0.002];
export const FOLD = -1.704;
export function bendAt(s: Readonly<ManState>, tick: number, k: number): number {
  const d = s.dip;
  if (!d || d.since == null || tick < d.since) return 0;
  const [down, low, up] = spans[d.id];
  const step = Math.floor((tick - d.since) / k);
  return FOLD * stroke(Math.min(step / down, (down + low + up - step) / up));
}

export function bentPoint(p: Vec3, angle: number): Vec3 {
  const y = p[1] - HIP[1], z = p[2] - HIP[2];
  const c = Math.cos(angle), s = Math.sin(angle);
  return [p[0], HIP[1] + c * y - s * z, HIP[2] + s * y + c * z];
}
