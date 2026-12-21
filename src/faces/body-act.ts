// The six unvoiced directions which already have a physical clock. Read the
// same action, variant, interruption and visible tell as the puppet; never
// schedule a line, a sound, an extra action, or a second round of the clip.
import type { ShowcaseConfig } from "../core/config";
import type { ManName } from "../game/events";
import { drummingAt } from "../scenes/donnie/built/drum-cue";
import { TELL_SETTLE_STEPS } from "../scenes/men/drawn";
import { tellShowedAt } from "../scenes/sal/built/played";
import { SIP_LIPS_WINDOWS } from "../scenes/sal/built/sip-windows";
import { HOME_PERFORMANCE, ownDrawnAt, SIPS, TELL_WORD } from "../scenes/vince/built/played";
import { ACT_SECONDS, PUFF_ACTION, actFileOf, firstRowSince, gestureSample, hitsKnown } from "./acts";
import { liveOf } from "./live";
import type { FaceWorld } from "./types";

// Share the physical clock, not a threshold on the sampled facial curves:
// the first frame can be at rest. Reading it never starts an action.
export function bodyActClock(world: Readonly<FaceWorld>, man: ManName, tick: number, c: ShowcaseConfig) {
  const s = world.men[man];
  if (!s || !Number.isFinite(s.actionSince) || tick < s.actionSince) return null;
  const k = c.clock.tickHz / c.clock.puppetStepHz;
  const length = Math.max(1, Math.round(ACT_SECONDS * c.clock.tickHz));
  const age = tick - s.actionSince;

  if (man === "Donnie") {
    if (!actFileOf("F1.44") || !drummingAt(world, tick)) return null;
    return { id: "F1.44", since: s.actionSince, phase: age / (s.actionUntil - s.actionSince), weight: 1 };
  }

  // An idle's actionUntil only times the short transition home. His rest
  // continues until the next action. Play once after he has settled, never
  // over his swap, his tell, or a tell that just ended in this window.
  if (man === "Vince" && s.action === "idle") {
    const start = s.actionSince + TELL_SETTLE_STEPS * k;
    if (tick <= start || tick >= start + length || !actFileOf("F1.28") ||
        s.tells?.includes(TELL_WORD) || s.tellSince?.[TELL_WORD] != null ||
        (s.tellUntil?.[TELL_WORD]?.until ?? -Infinity) > start ||
        s.lineId || s.faceLineId || s.gesture || s.counter || s.catchMotion ||
        s.carried?.length || s.lineUntil > start || firstRowSince(world, man, start, tick) !== null ||
        hitsKnown(world, man, tick, length).length ||
        ownDrawnAt(s, tick, k).name !== HOME_PERFORMANCE) return null;
    return { id: "F1.28", since: start + 1, phase: (tick - start) / length, weight: 1 };
  }
  if (tick >= s.actionUntil) return null;
  let id: string, start = s.actionSince, span = length;
  if (man === "Sal" && s.action === PUFF_ACTION) {
    if (!tellShowedAt(s, s.actionSince)) return null;
    id = "F1.13";
    span = 24 * k; // played steps 4, 11 and 18, not the source clip's four peaks
  } else if (man === "Sal" && s.action === "sip") {
    const window = SIP_LIPS_WINDOWS[`sal.action.sip.${s.variant + 1}`];
    if (!window) return null;
    id = "F1.14";
    start += window.holdEnd * k;
  } else if (man === "Sal" && s.action === "shuffle") {
    id = "F1.15";
    span = Math.min(length, s.actionUntil - start);
  } else if (man === "Vince" && s.action === "sip" && actFileOf("F1.30")) {
    // The previous play may still be going home. Use the actual glass
    // performance and the drawn step, not a guessed wall-clock offset.
    const drawn = ownDrawnAt(s, tick, k), sip = SIPS[drawn.name];
    if (!sip || drawn.step < sip.lowers) return null;
    id = "F1.30";
    start += age - (age % k) - (drawn.step - sip.lowers) * k;
  } else return null;

  if (tick < start || tick >= start + span || !actFileOf(id)) return null;
  // An interruption can only take expression away. Hold the current pose
  // through its short release rather than continuing to pulse under speech.
  const row = firstRowSince(world, man, start, tick);
  const hit = hitsKnown(world, man, tick, span).find(t => t >= start);
  const cut = Math.min(row ?? Infinity, hit ?? Infinity);
  const ease = Math.max(1, Math.round(liveOf(c).lineEaseSeconds * c.clock.tickHz));
  const t = Math.max(0, Math.min(1, (s.actionUntil - tick) / ease, 1 - (tick - cut) / ease));
  return { id, since: start, phase: (Math.min(tick, cut) - start) / span, weight: t * t * (3 - 2 * t), cut };
}

export function bodyActAt(world: Readonly<FaceWorld>, man: ManName, tick: number, c: ShowcaseConfig) {
  const a = bodyActClock(world, man, tick, c);
  return a && gestureSample(a.id, man, a.phase, a.weight, c);
}
