// SAL'S HAND STEPS (B572 (2), Dec 5, 2026): registers Sal's StepsGiver with src/scenes/table/handsteps.ts
// from the clips' own keys (record.seated.film.json) and the seated built body's sal_hold_L / sal_hold_R tracks.
//
// First slice (B578 order): Sal's deal ("deal", "deal the draw", "dealer draws"), his gathering of the cards
// ("gather the cards"), and his pot moves ("pull in the pot", "push the pot", "take stacks back", "slide stacks back").
// Pure and deterministic: tracks are sampled once when Sal is seated, so answering a HandMove never mutates
// the live rig and always returns the same HandSteps for the same move (even on a still).
import * as THREE from "three";
import { clockNumbers, type ShowcaseConfig } from "../../../core/config";
import type { Vec3 } from "../../../core/world";
import { registerHandSteps, registerOwnBreak, STEPS, type HandMove, type HandSteps, type StepsGiver } from "../../table/handsteps";
import type { BuiltSal } from "./man";
import { HOME_PERFORMANCE, playedFor, stepTicksOf } from "./played";
import { makeSalFineGiver } from "./fine";
import { PAY, paidTrack, payStepsOf } from "./pay";
import { ownCallStepsOf, takesOwnCall } from "./owncall";
import { isSalOwnRollMove, salOwnAnteTakes, salOwnRaiseLyingTakes, salOwnRaiseTakes, salOwnRollStepsOf } from "./ownroll";
import { DRAW_PICK, DRAW_UP, DRAW_SELF, DRAW_TO, drawOf, drawPacket, drawVariant } from "../draw";
import { capDrawHold } from "./drawheight";

export { makeSalFineGiver };
import { backStepsOf, bakeBackReach, type BackReach } from "./back";
import { slideBackStepsOf } from "./slideback";
import { keysStepsOf } from "./keys";
import { CHANGE_OUT, ROLL_IN, makeSalRollHomeGiver, rollBreakStepsOf } from "./rollbreak";
import { REFUND } from "./rollbreak";
import recordData from "./record.seated.film.json";

type HandSide = "L" | "R";

interface CardLeaveKey {
  card: number;
  step: number;
  node: string;
  to: string;
  pose: string;
}

interface PileMeetKey {
  step: number;
  nodes: readonly string[];
  pose: string;
}

interface PerfKeys {
  name: string;
  steps: number;
  held: readonly number[];
  heldNames: readonly string[];
  cardLeaves?: readonly CardLeaveKey[];
  handsMeetThePile?: readonly PileMeetKey[];
}

interface BakedTrack {
  steps: number;
  L: readonly Vec3[];
  R: readonly Vec3[];
}

const TRACKED_PREFIXES = [
  "sal.action.deal.",
  "sal.action.deal-the-draw.",
  "sal.action.gather-the-cards.",
  "sal.action.pull-in-the-pot.",
  "sal.action.push-the-pot.",
  "sal.action.push-a-bet.",
  "sal.action.call.",
  "sal.action.raise.",
  "sal.action.fold.",
  "sal.action.top-up-his-money.",
  "sal.action.ask-for-cards.",
  "sal.action.swap-cards.",
] as const;

const isTrackedClip = (name: string): boolean => TRACKED_PREFIXES.some((p) => name.startsWith(p));

const perfMap = (): ReadonlyMap<string, PerfKeys> => {
  const perfs = (recordData as { actions?: { performances?: PerfKeys[] } }).actions?.performances ?? [];
  const map = new Map<string, PerfKeys>();
  for (const p of perfs) {
    if (p && typeof p.name === "string" && isTrackedClip(p.name)) map.set(p.name, p);
  }
  return map;
};

const PERF_KEYS = perfMap();

const sideOfNode = (node: string): HandSide => (node.endsWith("_R") ? "R" : "L");

const dist3 = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Linearly samples a baked per-step track at a 60 Hz world tick (4 ticks per 15 Hz puppet step). */
const sampleTrack = (pts: readonly Vec3[], actionSince: number, k: number, tick: number): Vec3 => {
  const last = pts.length - 1;
  if (last <= 0) return pts[0] ? [pts[0][0], pts[0][1], pts[0][2]] : [0, 0, 0];
  const f = (tick - actionSince) / k;
  if (f <= 0) return [pts[0][0], pts[0][1], pts[0][2]];
  if (f >= last) return [pts[last][0], pts[last][1], pts[last][2]];
  const i = Math.floor(f);
  const t = f - i;
  const a = pts[i]!;
  const b = pts[i + 1]!;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
};

/** Finds the first held index whose pose name matches `predicate`, or -1. */
const heldIndexOf = (keys: PerfKeys, predicate: (pose: string) => boolean, fromIdx = 0): number => {
  for (let i = fromIdx; i < keys.heldNames.length; i++) {
    if (predicate(keys.heldNames[i]!)) return i;
  }
  return -1;
};

/** Finds the first held step whose pose name matches `predicate`, or -1. */
const heldStepOf = (keys: PerfKeys, predicate: (pose: string) => boolean, fromIdx = 0): number => {
  const idx = heldIndexOf(keys, predicate, fromIdx);
  return idx >= 0 ? keys.held[idx]! : -1;
};

/** Pre-bakes world-space sal_hold_L and sal_hold_R positions for every step of the tracked Sal clips. */
export const bakeSalHoldTracks = (man: BuiltSal): ReadonlyMap<string, BakedTrack> => {
  const tracks = new Map<string, BakedTrack>();
  const vL = new THREE.Vector3();
  const vR = new THREE.Vector3();
  for (const name of man.clips.keys()) {
    if (!isTrackedClip(name)) continue;
    const clip = man.clips.get(name);
    if (!clip) continue;
    const L: Vec3[] = [];
    const R: Vec3[] = [];
    const steps = Math.max(1, clip.steps - 1);
    for (let s = 0; s <= steps; s++) {
      man.pose(name, s);
      man.root.updateMatrixWorld(true);
      man.body.holds.L.getWorldPosition(vL);
      man.body.holds.R.getWorldPosition(vR);
      L.push([vL.x, vL.y, vL.z]);
      R.push([vR.x, vR.y, vR.z]);
    }
    tracks.set(name, { steps, L, R });
  }
  // Restore the home pose cleanly so baking leaves no side effects on the seated rig.
  if (man.clips.has(HOME_PERFORMANCE)) {
    man.pose(HOME_PERFORMANCE, 0);
    man.root.updateMatrixWorld(true);
  }
  return tracks;
};

/** Picks the hand side whose hold at `step` is closer to `target`. */
const closerHand = (track: BakedTrack, step: number, target: Vec3, sides: readonly HandSide[]): HandSide => {
  const s = Math.max(0, Math.min(track.steps, step));
  let best = sides[0] ?? "L";
  let bestD = Infinity;
  for (const side of sides) {
    const p = (side === "L" ? track.L : track.R)[s]!;
    const d = dist3(p, target);
    if (d < bestD) {
      bestD = d;
      best = side;
    }
  }
  return best;
};

/**
 * TUNING. The wad of a top up in his right hand: the farthest it goes in a tick after his hold (under the
 * table's own 60 mm of STEPS.stepMostM; his hold's track steps 114 mm between two steps of the clip).
 */
export const WAD = { stepMostM: 0.055 } as const;

/** Registers his take's giver with the table (the game: ./index.ts). Returns what takes it away again. */
export const registerSalFine = (root: THREE.Object3D, cfg: ShowcaseConfig): (() => void) => {
  root.updateMatrixWorld(true);
  const at = root.getWorldPosition(new THREE.Vector3());
  const z = new THREE.Vector3().setFromMatrixColumn(root.matrixWorld, 2);
  return registerHandSteps("Sal", makeSalFineGiver(cfg, { at: [at.x, at.y, at.z], forward: [z.x, 0, z.z] }));
};

/** Builds Sal's StepsGiver from pre-baked world-space hold tracks and clip keys. */
export const makeSalHandStepsGiver = (tracks: ReadonlyMap<string, BakedTrack>, cfg: ShowcaseConfig, seat?: { at: Vec3; forward: Vec3 }, backReach?: ReadonlyMap<string, BackReach>): StepsGiver => {
  const clk = clockNumbers(cfg);
  const k = Math.max(1, Math.round(clk.tickHz / clk.puppetStepHz));
  const clipNames = new Set(tracks.keys());
  const fineGiver = seat ? makeSalFineGiver(cfg, seat) : null;
  const rollHomeGiver = seat ? makeSalRollHomeGiver(cfg, seat) : null;

  const makeSteps = (
    track: BakedTrack,
    side: HandSide,
    move: Readonly<HandMove>,
    touchStep: number,
    letGoStep: number,
    squeezeTicks?: number,
  ): HandSteps => {
    const pts = side === "L" ? track.L : track.R;
    // B720 / B836 (2): game actions keep their 0.9 s window (`actions.ts`); for clips whose
    // touch/letGo exceeds that window (`call.2` chips_grab@20 / call_set@25, `top-up-his-money.1`
    // wallet_out@16 / chips_grab@24), squeeze `kEff` deterministically from tick 0 so the clip
    // reaches `touch` and `letGo` within the 0.9 s window in lockstep with `performanceAt` in `played.ts`.
    const kEff =
      squeezeTicks !== undefined && squeezeTicks > 0 && letGoStep > 0
        ? Math.min(k, squeezeTicks / letGoStep)
        : k;
    const touch = Math.max(move.first, move.actionSince + Math.floor(touchStep * kEff));
    const letGo = Math.max(touch, move.actionSince + Math.floor(letGoStep * kEff));
    return {
      touch,
      letGo,
      holdAt: (tick: number) => sampleTrack(pts, move.actionSince, kEff, tick),
    };
  };

  /**
   * THE CUT-SHORT PAYMENT (the lead's B10930, Dec 17, 2026: "Track both give and draw to the SAME actual
   * performance window... only for the cut-short ante/bet/call shapes, not a global retime").
   *
   * MEASURED (a12ee0750a, night.first, seed 3, three givers): his ante of 81696 is 52 ticks long and its clip
   * (push-a-bet.2) lets go on step 17, +68; his call of 73056 is 52 ticks and call.3 lets go on step 14, +56.
   * The steps said the clip's let go, the table cut the move on his action's last tick, and the stack left
   * his hand in the middle of the carry (175 mm over the felt) and went on alone while his body was the next
   * action's.
   *
   * Where the move says the tick his action ends and the clip's let go is after it, the let go is the last
   * whole step his body shows of that action, and the carry from the touch to it goes along the clip's own way
   * (the same places, corners and all, at an even pace): the whole of it where the carry's pace allows, else
   * as far as that pace takes it (8 mm a tick: 224 mm in 28 ticks), and the stack is let go there. The touch is the clip's own tick, as before: his reach is not made shorter.
   * A closed form of the move alone. Null where it does not apply (the steps are then as they were): a move
   * that does not say its action's end, a let go inside the action, or no tick left to carry in.
   */
  const makeShortSteps = (pts: readonly Vec3[], move: Readonly<HandMove>, touchStep: number, letGoStep: number): HandSteps | null => {
    const until = (move as { actionUntil?: number }).actionUntil;
    if (typeof until !== "number" || !Number.isFinite(until) || until <= move.actionSince) return null;
    if (!(move.actionSince + letGoStep * k > until)) return null;
    const touch = Math.max(move.first, move.actionSince + touchStep * k);
    const letGo = move.actionSince + Math.floor((until - 1 - move.actionSince) / k) * k;
    const from = touch - move.actionSince;
    if (!(letGo > touch) || !(letGoStep * k > from)) return null;
    // The way from the touch to the clip's let go: the place at the touch, then the place on each of the clip's
    // steps after it (the track is straight between its steps, so these are all of its corners), by distance.
    const way: Vec3[] = [sampleTrack(pts, move.actionSince, k, move.actionSince + from)];
    const gone: number[] = [0];
    for (let step = Math.floor(from / k) + 1; step <= letGoStep; step++) {
      const p = sampleTrack(pts, move.actionSince, k, move.actionSince + step * k);
      gone.push(gone[gone.length - 1]! + dist3(way[way.length - 1]!, p));
      way.push(p);
    }
    // How far along it the carry gets: the whole of it, or as far as its pace takes it in the ticks left. The pace
    // is under both of these:
    //   ./pay.ts, `carryPerTickM` (the headroom under the 60 mm bound on a four-tick wrist step), a hair under it
    //     (one part in 1e9), so ./pay.ts's sharing of a carry with a leap over it, which goes straight between the
    //     ticks' places and so across the way's corners, leaves this even pace as it is;
    //   the table's 30 mm at the hand (`STEPS.touchMostM`): his hand stands on his body's whole steps and the stack
    //     goes on by ticks, so on the last tick before a step the stack is k - 1 ticks of the pace ahead of his
    //     fingers, and `cupM` under them (MEASURED at 11 mm a tick: his fingers' ends 32.8 mm from the stack at +47).
    const pace = Math.min(PAY.carryPerTickM * (1 - 1e-9), k > 1 ? (STEPS.touchMostM - PAY.cupM) / (k - 1) : Infinity);
    const far = Math.min(gone[gone.length - 1]!, pace * (letGo - touch));
    if (!(far > 0)) return null;
    // The place `m` metres along the way: on the way itself, corners and all, at an even pace.
    const along = (m: number): Vec3 => {
      let i = 1;
      while (i < way.length - 1 && gone[i]! < m) i++;
      const a = way[i - 1]!, b = way[i]!;
      const len = gone[i]! - gone[i - 1]!;
      const u = len > 0 ? Math.min(1, Math.max(0, (m - gone[i - 1]!) / len)) : 0;
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    };
    return {
      touch,
      letGo,
      holdAt: (tick: number): Vec3 =>
        tick <= touch ? sampleTrack(pts, move.actionSince, k, tick) : along(tick >= letGo ? far : (far * (tick - touch)) / (letGo - touch)),
    };
  };

  return (move: Readonly<HandMove>): HandSteps | null => {
    if (move.seat !== "Sal") return null;

    // The keys the player staked and lost (./keys.ts; the lead's B9509): his body has no performance of
    // "take the keys", the hold is the plan's own closed form.
    if (move.kind === "keys") return keysStepsOf(move);

    // 0. The take of money owed (`makeSalFineGiver`, below).
    if (move.kind === "fine" || move.kind === "purchase") return fineGiver ? fineGiver(move) : null;

    // His own roll belongs to the payment, never to the dealer's change gesture.
    // A variant we do not perform must also decline the roll, not just its stacks.
    const ownPush = isSalOwnRollMove(move);
    if (move.ownBreak !== undefined && !ownPush) {
      if (move.action !== "call" || move.variant !== 0) return null;
      const name = playedFor(move.action, move.variant, clipNames).name;
      if (name !== "sal.action.call.1") return null;
      const keys = PERF_KEYS.get(name), track = tracks.get(name);
      if (!keys || !track) return null;
      const grab = heldIndexOf(keys, p => p === "chips_grab");
      if (grab < 0) return null;
      const release = heldStepOf(keys, p => p === "call_set", grab + 1);
      if (release <= keys.held[grab]!) return null;
      const base = makeSteps(track, "R", move, keys.held[grab]!, release);
      return ownCallStepsOf(move, k, { ...base, holdAt: paidTrack(base) });
    }

    // 0b. A roll of the player's he breaks and the stacks of its change (./rollbreak.ts): his body has no clip
    // for it, his arm is laid by that plan, and the steps are the plan's.
    if (!ownPush && (move.kind === ROLL_IN || move.kind === CHANGE_OUT)) return rollHomeGiver?.(move) ?? rollBreakStepsOf(move);
    // A price given back out of his hand (table/owedback.ts): his seated "break a roll" with no roll (./rollbreak.ts, REFUND).
    if ((move.kind as string) === REFUND) return rollBreakStepsOf(move);

    // Resolve the clip that Sal's body actually plays for `move.action` / `move.variant`.
    const played = playedFor(move.action, move.variant, clipNames);
    if (!played.name) return null;
    const clipName = played.name;
    const track = tracks.get(clipName);
    const keys = PERF_KEYS.get(clipName);
    if (!track || !keys) return null;

    // 1. DEAL ("deal", "deal the draw", "dealer draws")
    if (move.kind === "deal") {
      const draw = drawOf(move.action, move.variant);
      if (draw) {
        // Older stamps may have only the seat's first variant. The table
        // knows how many fresh cards there are, independently of the clip.
        if (!draw.count || move.of < 1 || move.of > 3 || move.nth < 0 || move.nth >= move.of) return null;
        const ways = move.action === "dealer draws" ? DRAW_SELF : DRAW_TO;
        const d = move.of === draw.count ? draw : ways[drawVariant(ways, [draw.seat, move.of])]!;
        const release = d.releases[move.nth];
        const leaf = keys.cardLeaves?.find((row) => row.to === d.seat && row.step === d.leaf && row.node === "sal_hold_R");
        if (release === undefined || !leaf || heldStepOf(keys, (p) => p === "deck_pick") !== DRAW_PICK) return null;
        const touch = Math.max(move.first, move.actionSince + DRAW_PICK * k);
        const letGo = move.actionSince + release * k;
        if (letGo < touch) return null;
        // Lift the whole packet once in the left hand. Each successive
        // card stays there until its own stroke. Transfer just that card
        // to the throwing hand. Remove the starting offset during the lift:
        // placeOnMove adds it back, so both hands meet the packet itself.
        const pick = track.L[DRAW_PICK]!;
        const right = track.R[leaf.step]!;
        const offset = (p: Vec3): Vec3 => move.fromHand ? p : [
          p[0] - move.from[0] + pick[0],
          p[1] - move.from[1] + pick[1],
          p[2] - move.from[2] + pick[2],
        ];
        const lift = [pick, offset(drawPacket(pick, right))];
        const toss = [lift[1]!, offset(right)];
        const start = letGo - 2 * k;
        // The place the card is carried at is the hold with the start put back (as `offset` took it out).
        const carriedUp = move.fromHand ? 0 : move.from[1] - pick[1];
        return {
          touch, letGo,
          // No higher over the felt than the draw's cap (./drawheight.ts).
          holdAt: (tick) => capDrawHold(tick <= start
            ? sampleTrack(lift, move.actionSince + DRAW_PICK * k, (DRAW_UP - DRAW_PICK) * k, tick)
            : sampleTrack(toss, start, 2 * k, tick), cfg.seat.tableHeightM, carriedUp),
        };
      }
      if (!clipName.startsWith("sal.action.deal.")) return null;
      const pickStep = heldStepOf(keys, (p) => p === "deck_pick");
      const leaves = keys.cardLeaves;
      if (pickStep < 0 || !leaves || leaves.length === 0) return null;
      const total = Math.max(1, move.of);
      const nth = Math.max(0, Math.min(total - 1, move.nth));
      let letGoStep: number;
      if (total <= leaves.length) {
        letGoStep = leaves[nth]!.step;
      } else {
        // Multi-round deal (e.g. 20 cards across 4 throw keys): distribute release steps across the clip's
        // cardLeaves window in deal order while Sal holds the deck in sal_hold_L.
        const firstLeaf = leaves[0]!.step;
        const lastLeaf = leaves[leaves.length - 1]!.step;
        const u = total > 1 ? nth / (total - 1) : 0;
        letGoStep = Math.round(firstLeaf + u * (lastLeaf - firstLeaf));
      }
      return makeSteps(track, "L", move, pickStep, Math.max(pickStep, letGoStep));
    }

    // 2. GATHER ("gather the cards")
    if (move.kind === "gather") {
      if (!clipName.startsWith("sal.action.pull-in-the-pot.") && !clipName.startsWith("sal.action.gather-the-cards.")) return null;
      const meet = keys.handsMeetThePile?.[0];
      const reachStep = meet ? meet.step : heldStepOf(keys, (p) => p === "gather_reach" || p.startsWith("pot_reach"));
      const pullStep = heldStepOf(keys, (p) => p === "gather_pull" || p.startsWith("pot_pull"));
      if (reachStep < 0 || pullStep < reachStep) return null;
      const sides = meet && meet.nodes.length > 0 ? meet.nodes.map(sideOfNode) : (["L", "R"] as const);
      const side = closerHand(track, reachStep, move.from, sides);
      return makeSteps(track, side, move, reachStep, pullStep);
    }

    // 3. POT & TAKE_BACK ("pull in the pot", "push the pot", "take stacks back", "slide stacks back")
    if (move.kind === "pot" || move.kind === "take_back") {
      if (!clipName.startsWith("sal.action.pull-in-the-pot.") && !clipName.startsWith("sal.action.push-the-pot.")) return null;
      // A stack that comes back: his right hand on it where it lies, by the action's own ticks (./back.ts; the lead's B8454).
      const back = backStepsOf(move, k, track.R, backReach?.get(clipName) ?? null, backReach?.get(HOME_PERFORMANCE)?.tips[0] ?? null);
      if (back) return back;
      // The player's extra he slides back (B5.01): his hand is laid by ./slideback.ts, and the stacks ride that hand.
      const extra = slideBackStepsOf(move);
      if (extra) return extra;
      const meet = keys.handsMeetThePile?.[0];
      if (!meet) return null;
      const touchStep = meet.step;
      const letGoStep = clipName.startsWith("sal.action.pull-in-the-pot.")
        ? heldStepOf(keys, (p) => p.startsWith("pot_pull"))
        : heldStepOf(keys, (p) => p.endsWith("_go"));
      if (letGoStep < touchStep) return null;
      const sides = meet.nodes.length > 0 ? meet.nodes.map(sideOfNode) : (["L", "R"] as const);
      const side = closerHand(track, touchStep, move.from, sides);
      return makeSteps(track, side, move, touchStep, letGoStep);
    }

    // 4. ANTE, BET, CALL, RAISE ("ante", "push a bet", "match the keys", "call", "raise")
    if (ownPush || move.kind === "ante" || move.kind === "bet" || move.kind === "call" || move.kind === "raise") {
      if (
        !clipName.startsWith("sal.action.push-a-bet.") &&
        !clipName.startsWith("sal.action.call.") &&
        !clipName.startsWith("sal.action.raise.")
      ) {
        return null;
      }
      const grabIdx = heldIndexOf(keys, (p) => p === "chips_grab");
      if (grabIdx < 0) return null;
      const touchStep = keys.held[grabIdx]!;
      const letGoStep = heldStepOf(
        keys,
        (p) => p === "bet_push" || p === "bet_push_far" || p === "chips_toss" || p === "call_set",
        grabIdx + 1,
      );
      if (letGoStep < touchStep) return null;
      const squeezeTicks = clipName === "sal.action.call.2" ? Math.max(1, Math.round(0.9 * clk.tickHz) - 2) : undefined;
      if (ownPush) return salOwnRollStepsOf(move, makeSteps(track, "R", move, touchStep, letGoStep), k, clipName);
      // THE CUT-SHORT PAYMENT (the lead's B10930, Dec 17, 2026): an ante, a bet or a call whose clip lets go after
      // his action's last tick (push-a-bet.2 at +68 and call.3 at +56 of 52) is given inside the action's own window.
      const short = squeezeTicks === undefined && move.kind !== "raise" ? makeShortSteps(track.R, move, touchStep, letGoStep) : null;
      // His hold is over the stack he takes up, where it lies (./pay.ts; the lead's B8339).
      // THE TOSS ON THE TICK HIS ACTION ENDS (the lead's B11141, R-b and B11141c, Dec 17, 2026). raise.3 ("tosses
      // chips in") has its toss on step 14, +56, the tick his raise of 56 ticks ends: his body never shows that step.
      // MEASURED head 0cc6d2226, seeds 3 and 9: on that tick the stack was drawn at that step's place, 10.3 mm back
      // from where it was a tick before, under a slice that names his rest, and went on from there. A toss whose
      // tick is the tick his action ends leaves his hand on the last tick of that action, from where the stack is
      // held then: the tick ./pay.ts already has his hand on the stack to (min(let go, until - 1)). Every place of
      // the stack and every pose of his to that tick is as it was; nothing of his action, its length or the game is
      // read anew.
      const tossed = heldStepOf(keys, (p) => p === "chips_toss", grabIdx + 1) === letGoStep;
      const lastHeld = move.actionUntil !== undefined && Number.isFinite(move.actionUntil) ? move.actionUntil - 1 : NaN;
      const paid = payStepsOf(short ?? makeSteps(track, "R", move, touchStep, letGoStep, squeezeTicks), move);
      return tossed && paid.letGo === move.actionUntil && lastHeld > paid.touch ? { ...paid, letGo: lastHeld } : paid;
    }

    // 5. FOLD ("fold")
    if (move.kind === "fold") {
      if (!clipName.startsWith("sal.action.fold.")) return null;
      const touchStep = heldStepOf(keys, (p) => p === "cards_low");
      const letGoStep = heldStepOf(keys, (p) => p === "fold_toss" || p === "fold_shove" || p === "fold_lay");
      if (touchStep < 0 || letGoStep < touchStep) return null;
      return makeSteps(track, "L", move, touchStep, letGoStep);
    }

    // 6. TOP_UP ("top up") — stack stays hidden until wallet_out, then rides to chips_grab on Sal's money pile
    if (move.kind === "top_up") {
      if (!clipName.startsWith("sal.action.top-up-his-money.")) return null;
      const touchStep = heldStepOf(keys, (p) => p === "wallet_out");
      const letGoStep = heldStepOf(keys, (p) => p === "chips_grab");
      if (touchStep < 0 || letGoStep < touchStep) return null;
      // THE ACTION'S OWN LENGTH (the table's mail of Dec 15, 2026, 1:56 PM MT, 5; MEASURED night.later of seed
      // 1987: his top up is 24 ticks there, the count below said 54, the touch fell ten ticks after his body had
      // gone on to the push, and 19 stacks showed 197 to 202 mm from his hold with no hand). Where the move
      // says the tick his action ends (`actionUntil`, the table's 4930a5c0a3), the steps are counted as his body
      // counts them (`performanceAt`): the touch is the puppet step on which his body first shows `wallet_out`,
      // and the hold is his hold on the step drawn. A move that does not say it is counted as before.
      //
      // THE WAD (the lead's B8024 (4)(ii), "the stacks drawn through stacks"): the stacks of one top up ride as
      // they will lie. Each is in his hand where it lands (`to`), carried by how far his hold is from where it
      // stands at `chips_grab`, over his piles: so with his hold there each stack is at its own place, the wad is
      // put down whole, and no two of its stacks are ever in one place. The wad goes after his hold by
      // WAD.stepMostM a tick at the most. It is let go on the first tick, from the one his body shows
      // `chips_grab` on, that the wad is at his hold; an action too short to show it lets go on its last tick.
      const until = (move as { actionUntil?: number }).actionUntil;
      if (typeof until === "number" && Number.isFinite(until) && until > move.actionSince) {
        const kEff = stepTicksOf(clipName, until - move.actionSince, k);
        const last = until - 1;
        const stepAt = (tick: number): number => {
          const t = Math.max(move.actionSince, Math.min(last, tick));
          return Math.min(track.steps, Math.floor((Math.floor((t - move.actionSince) / k) * k) / kEff));
        };
        const firstAt = (step: number): number => {
          for (let t = move.actionSince; t < until; t += k) if (stepAt(t) >= step) return t;
          return -1;
        };
        const shows = firstAt(touchStep);
        if (shows < 0) return null;
        const touch = Math.max(move.first, shows);
        const grabs = firstAt(letGoStep);
        const grab = track.R[letGoStep]!;
        // The wad's own place on a tick: at his hold on the touch, then after his hold, a tick at a time.
        const wadAt = (tick: number): Vec3 => {
          const end = Math.min(Math.max(last, touch), tick);
          const first = track.R[stepAt(touch)]!;
          let x = first[0], y = first[1], z = first[2];
          for (let t = touch + 1; t <= end; t++) {
            const h = track.R[stepAt(t)]!;
            const dx = h[0] - x, dy = h[1] - y, dz = h[2] - z;
            const d = Math.hypot(dx, dy, dz);
            const share = d > WAD.stepMostM ? WAD.stepMostM / d : 1;
            x += dx * share;
            y += dy * share;
            z += dz * share;
          }
          return [x, y, z];
        };
        let letGo = Math.max(touch, last);
        if (grabs >= 0)
          for (let t = Math.max(touch, grabs); t <= last; t++)
            if (dist3(wadAt(t), track.R[stepAt(t)]!) < 1e-9) {
              letGo = t;
              break;
            }
        return {
          touch,
          letGo,
          holdAt: (tick: number): Vec3 => {
            const at = wadAt(tick);
            return [at[0] + move.to[0] - grab[0], at[1] + move.to[1] - grab[1], at[2] + move.to[2] - grab[2]];
          },
        };
      }
      const squeezeTicks = Math.max(1, Math.round(0.9 * clk.tickHz) - 2);
      return makeSteps(track, "R", move, touchStep, letGoStep, squeezeTicks);
    }

    // 7. DISCARD ("dealer draws", "ask for cards", "swap cards") — B720 / B735 (2)
    if (move.kind === "discard") {
      if (clipName.startsWith("sal.action.deal-the-draw.")) {
        const touchStep = heldStepOf(keys, (p) => p === "deck_pick");
        const letGoStep = heldStepOf(keys, (p) => p === "deck_hold");
        if (touchStep < 0 || letGoStep < touchStep) return null;
        return makeSteps(track, "L", move, touchStep, letGoStep);
      }
      if (clipName.startsWith("sal.action.ask-for-cards.")) {
        const touchStep = heldStepOf(keys, (p) => p === "cards_low");
        const letGoStep = heldStepOf(keys, (p) => p.startsWith("ask_"));
        if (touchStep < 0 || letGoStep < touchStep) return null;
        return makeSteps(track, "L", move, touchStep, letGoStep);
      }
      if (clipName.startsWith("sal.action.swap-cards.")) {
        const touchStep = heldStepOf(keys, (p) => p === "swap_pick");
        const letGoStep = heldStepOf(keys, (p) => p === "swap_lay");
        if (touchStep < 0 || letGoStep < touchStep) return null;
        return makeSteps(track, "R", move, touchStep, letGoStep);
      }
      return null;
    }

    return null;
  };
};

/** Bakes Sal's hold tracks from the seated built body and registers Sal's StepsGiver. Returns the unregister function. */
export const registerSalHandSteps = (man: BuiltSal, cfg: ShowcaseConfig): (() => void) => {
  const tracks = bakeSalHoldTracks(man);
  // Where he sits, for his take of money owed: his root's place and the way it faces.
  man.root.updateMatrixWorld(true);
  const at = man.root.getWorldPosition(new THREE.Vector3());
  const z = new THREE.Vector3().setFromMatrixColumn(man.root.matrixWorld, 2);
  // How far his right arm goes on each step of the clips a stack comes back by (./back.ts).
  const backReach = new Map<string, BackReach>();
  for (const [action, v] of [["slide stacks back", 1], ["take stacks back", 0]] as const) {
    const name = playedFor(action, v, new Set(tracks.keys())).name;
    const reach = name && !backReach.has(name) ? bakeBackReach(man, name) : null;
    if (name && reach) backReach.set(name, reach);
  }
  if (backReach.size > 0 && man.clips.has(HOME_PERFORMANCE)) {
    // And where the ends of his fingers are in the pose he sits in: his hand's way back ends there. It leaves him posed home.
    const home = bakeBackReach(man, HOME_PERFORMANCE);
    if (home) backReach.set(HOME_PERFORMANCE, home);
    man.pose(HOME_PERFORMANCE, 0);
    man.root.updateMatrixWorld(true);
  }
  const offSteps = registerHandSteps("Sal", makeSalHandStepsGiver(tracks, cfg, { at: [at.x, at.y, at.z], forward: [z.x, 0, z.z] }, backReach));
  const offCall = tracks.has("sal.action.call.1") ? registerOwnBreak("Sal", "call", takesOwnCall) : null;
  const offRaise = tracks.has("sal.action.raise.3")
    ? registerOwnBreak("Sal", "raise", (s) => !s.forKeys && (salOwnRaiseTakes(s) || salOwnRaiseLyingTakes(s)))
    : null;
  const offAnte = tracks.has("sal.action.push-a-bet.3")
    ? registerOwnBreak("Sal", "ante", (s) => !s.forKeys && salOwnAnteTakes(s))
    : null;
  return () => { offAnte?.(); offRaise?.(); offCall?.(); offSteps(); };
};
