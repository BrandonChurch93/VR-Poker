// THE DECK IN SAL'S LEFT HAND WHILE HE DEALS (the lead's B8572 and B8585, Dec 16, 2026: "interpolating the actual
// drawn deck hand to the table's existing tick, neither late steps nor shifting card release and landings";
// "keep face and rest of the puppet step").
//
// The cards of a deal ride his left hold from the clip's "deck_pick" step to each card's own let go, the last on
// the clip's last `cardLeaves` step (./handsteps.ts, `makeSteps`). The table reads the ride off the baked track of
// `pose(name, step)` and goes the straight line from a step's place to the next step's over the step's ticks
// (`sampleTrack`). His body was drawn on its whole steps alone, so between two steps the deck left his hand.
// MEASURED before this (rough, seed 1987, preset hand.deal, sal.action.deal.3): his left hold 202.4 mm in the
// one tick of step 8, 6 ticks over 60 mm; a riding card's place from his drawn hold changed by up to 155.1 mm
// in a tick.
//
// And on the pick's step his drawn hold was not at the deck: his arm is mixed in from what he did before over
// the clip's first steps (MEASURED the same night: 111.4 mm from the track on the pick's step, 5.6 mm from step
// 8 on).
//
// This file is the window of that ride, by the clip's own keys: how much of the track his left hold is held to on
// a step (`dealRideHeld`) and the share of the way to the next step a tick has (`dealRideShare`). The man
// (./man.ts, at the end of his draw) moves his LEFT arm alone by them: from the deck's lift to the last let go his hold
// is on the table's own line on every tick, his hand's turn with it; before the lift it comes to the track step
// by step (the deck lies still till then), after the last let go it is let back to his draw step by step, on
// his body's steps alone. No step of
// the file moves, no pick and no let go; the table's cards are not read here and are where they were. It reads
// no world and keeps nothing.
import recordData from "./record.seated.film.json";

interface Perf {
  name: string;
  held?: readonly number[];
  heldNames?: readonly string[];
  cardLeaves?: readonly { step: number }[];
}

/** The clips the deck rides his left hold in. */
export const isDealRideClip = (name: string): boolean => name.startsWith("sal.action.deal.");

export interface DealRideWindow {
  /** The clip's "deck_pick" step: the first step his left hold is drawn on every tick from. */
  from: number;
  /** The clip's last `cardLeaves` step: on it and after it his hold goes on his body's steps again. */
  to: number;
}

const windows = ((): ReadonlyMap<string, DealRideWindow> => {
  const map = new Map<string, DealRideWindow>();
  const perfs = (recordData as { actions?: { performances?: Perf[] } }).actions?.performances ?? [];
  for (const p of perfs) {
    if (!p || typeof p.name !== "string" || !isDealRideClip(p.name)) continue;
    const at = p.heldNames?.indexOf("deck_pick") ?? -1;
    const from = at >= 0 ? p.held?.[at] : undefined;
    const leaves = p.cardLeaves ?? [];
    const to = leaves.length > 0 ? leaves[leaves.length - 1]!.step : undefined;
    if (typeof from === "number" && typeof to === "number" && Number.isFinite(from) && Number.isFinite(to) && to > from) map.set(p.name, { from, to });
  }
  return map;
})();

/**
 * TUNING. The way in before the lift goes by this power of the steps gone: over 1 it holds his hand less to the
 * track on the file's early steps (its steps 2 and 3 go 83 and 70 mm) and more on the steps it waits at the deck.
 */
export const DEAL_RIDE_IN_POWER = 3;

/** TUNING. The steps after the last let go over which his hold is let back from the track to his draw. */
export const DEAL_RIDE_OUT_STEPS = 4;

/**
 * How much of the track his left hold is held to on a step of the clip: 0 on its first step, rising a step at a
 * time (`DEAL_RIDE_IN_POWER`) to 1 on `still`, 1 to the last let go's step, and back to 0 over `DEAL_RIDE_OUT_STEPS` steps. `still`: the
 * last step his hold stands at the pick's place before the lift (the man reads it off the track): the deck lies
 * still under his hand to it, so his hand comes to the deck over the steps the file has it wait there.
 */
export const dealRideHeld = (name: string, step: number, still: number): number => {
  const w = windows.get(name);
  if (!w || !Number.isFinite(step) || step <= 0) return 0;
  const whole = Math.max(w.from, Math.min(w.to, still));
  if (step < whole) return Math.pow(step / whole, DEAL_RIDE_IN_POWER);
  if (step <= w.to) return 1;
  return Math.max(0, 1 - (step - w.to) / DEAL_RIDE_OUT_STEPS);
};

/**
 * THE EMPTY REACH. How much of the one straight way from where his left hand stood before the deal to the pick's
 * place his hold has gone on a step before the lift: an even share a step, 0 on the clip's first step, 1 on
 * `still`. The way is one line, so each step is its length over `still` (7 or 8 steps): under 60 mm for any way
 * shorter than 420 mm. Before this the reach was the nine step mix of two poses (MEASURED, rough, preset
 * hand.deal, seed 2, sal.action.deal.2 from his rest: 78.8, 58.9, 107.8 and 71.8 mm on steps 2 to 5).
 */
export const dealReachShare = (step: number, still: number): number => (Number.isFinite(step) && step > 0 && still > 0 ? Math.min(1, step / still) : 0);

/**
 * The furthest a step of the straight reach may move his left hold or wrist, with the guards run on it, for
 * the reach to go the straight way, metres: the men's own 60 mm a tick (nightwrists.tool, BAR_MM).
 */
export const DEAL_REACH_STEP_MOST_M = 0.06;

/**
 * TUNING. The furthest his left collar bone turns toward the deck for his arm to reach it, radians (15 degrees).
 * His chest turns to the man he looks at on any tick (man.ts, `yawOnTop`); turned from his left it takes his
 * left shoulder back (MEASURED, night.first seed 2, the deal since tick 10128: 56 mm) and the pick's place out of
 * his arm's reach (38.7 mm short on the lift's first tick, the cards leaving his hand). His collar bone brings
 * the shoulder forward by what is short and no more; no bone is longer for it.
 */
export const DEAL_COLLAR_MOST_RAD = (15 * Math.PI) / 180;

/**
 * The turn of his collar bone toward a place for his arm to reach it, radians: 0 where the arm reaches it as he
 * stands, else the least turn that brings the shoulder to `reachM` of it, `mostRad` at the most.
 * `collarM`: collar joint to shoulder joint; `farM`: collar joint to the place; `betweenRad`: the angle at the
 * collar joint between the shoulder and the place; `reachM`: the furthest his arm reaches from the shoulder.
 */
export const dealCollarTurn = (collarM: number, farM: number, betweenRad: number, reachM: number, mostRad = DEAL_COLLAR_MOST_RAD): number => {
  if (!(collarM > 1e-6) || !(farM > 1e-6) || !(reachM > 0) || !Number.isFinite(betweenRad)) return 0;
  const now = Math.sqrt(Math.max(0, collarM * collarM + farM * farM - 2 * collarM * farM * Math.cos(betweenRad)));
  if (now <= reachM) return 0;
  const c = (collarM * collarM + farM * farM - reachM * reachM) / (2 * collarM * farM);
  // Out of reach wherever the shoulder stands on its round: the turn that brings it nearest.
  const want = c >= 1 ? betweenRad : betweenRad - Math.acos(Math.max(-1, c));
  return Math.max(0, Math.min(mostRad, want));
};

/** The steps the deck rides his left hold in this clip, or null for a clip it rides in none of. */
export const dealRideWindow = (name: string): DealRideWindow | null => windows.get(name) ?? null;

/**
 * How much of the way from this step's place to the next step's his left hold has gone on a tick: 0 on the tick
 * his body steps and outside the ride, a k-th more on each tick after (the table's `sampleTrack`, the same number).
 * `since`: the action's first tick; `k`: ticks a body step.
 */
export const dealRideShare = (name: string, step: number, tick: number, since: number, k: number): number => {
  const w = windows.get(name);
  if (!w || !(k > 1) || !Number.isFinite(tick) || !Number.isFinite(since)) return 0;
  const f = (tick - since) / k;
  const i = Math.floor(f);
  if (i !== step || i < w.from || i >= w.to) return 0;
  return f - i;
};
