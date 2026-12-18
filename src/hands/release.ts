// THE HAND LETS GO OF WHAT IT HOLDS: the one place where a hold ends.
//
// The hands' system (src/hands/system.ts) calls it when the player opens the hand, names another thing, or the thing
// is no longer there. It stands in a file of its own, as it was written there, so that the shop can call the same
// lines on the step it launches a rocket out of a hand (the lead's B9158 and B9184; src/shop/engine.ts, syncWorld):
// the shop steps after the hands, and a spent thing would otherwise stay in the hand until the hands' next step but
// one. Nothing else may call it: a hold is the hands' to end.
import type { FiveFingers, HandState } from "../core/world";
import type { HandMore } from "./state";

/** Ends the hold of the hand `st` on `tick`: the hand holds nothing and its memory `m` says when and what it let go. */
export const releaseHold = (st: HandState, m: HandMore, tick: number): void => {
  m.lastHeld = st.holds;
  m.letGoAt = tick;
  // (a level hold is left over the blend's ticks, not in one: below, the fingers leave a level hold)
  m.openFrom = m.levelHeld === true ? { curl: [...st.curl] as FiveFingers, pinch: st.pinch, at: tick } : undefined;
  clearGrip(st, m, tick);
};

// The table confirmed another hand took this stack on this very tick.
// The fingers did close (the shop hears that); no hold or throw occurred.
// Consume this squeeze instead of assigning a neighbouring stack next tick.
export const refuseCashGrip = (st: HandState, m: HandMore, tick: number): void => {
  clearGrip(st, m, tick);
  m.grabbedAt = -1;
  m.awaitingOpen = true;
};

const clearGrip = (st: HandState, m: HandMore, tick: number): void => {
  m.levelHeld = false;
  st.holds = null;
  st.grip = null;
  st.gripBlend = 0;
  // the thumb stays as it held until the hand next moves (below: the thumb gets ready)
  m.wrapped = false;
  m.stage = 0;
  m.stageSince = tick;
  m.thing = null;
  m.thingInHand = null;
  m.thingFrom = null;
  if (m.stackPickup) delete m.stackPickup;
  m.twoStage = false;
  if (m.byStroke !== undefined) delete m.byStroke;
  if (m.curlFrom !== undefined) delete m.curlFrom;
};
