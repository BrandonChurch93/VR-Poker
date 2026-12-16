// THE MIX'S PLAN OF SAL'S BODY ON ONE TICK, without three.js: which performance and step he is posed from, the
// walk home of a cut sip, and the chain of poses he is still easing out of, each with its share.
//
// LIFTED FROM `drawAt` OF ./man.ts AS IT STOOD ON DEC 7, 2026 (the walk home: `if (!play) { const rawSipRow ...`
// down to `const own = head.own;`; the chain: `if (!play && !carryingCutSip) {` down to `cutReachShare`), statement
// for statement (the lines wrapped anew), with what reads the body's file handed in (`PlanDeps`). man.ts still runs its own lines today (the
// wrist's builder has a line open across them); tests/scene.sal.head-slice.test.ts holds this file's plan
// against the one `drawAt` shows (`Shown.mix`). Of the cigar's glide from a hand back to his mouth
// the plan says the word (`cigar`, `cigarGlide`: which hand, out of which pose, its share of the way; the lead's
// B3208 (2)); the glide's own matrices, which read three.js, stay in man.ts.
//
// Read by ./headdrawn.ts, which writes world.men.Sal.headDrawn on a machine that holds no file (B2923 (3)).
import type { ManState } from "../../../core/world";
import {
  actFor,
  HOME_PERFORMANCE,
  playedFor,
  playingPose,
  stepTicksOf,
  tellFor,
  type CigarStepsRow,
  type Now,
  type TellSlice,
} from "./played";

export const PLAN_BLEND_STEPS = 9; // man.ts TRANSITION_BLEND_STEPS
export const PLAN_CUT_SIP_EASE_STEPS = 16; // man.ts CUT_SIP_EASE_STEPS
const TRANSITION_BLEND_STEPS = PLAN_BLEND_STEPS;
const CUT_SIP_EASE_STEPS = PLAN_CUT_SIP_EASE_STEPS;
const GLASS_CARRY: readonly number[] = [0.64, 0.4, 0.16];
const CLEAR_EASE_STEPS = 4;
const clearShare = (
  sinceDown: number,
  after: number,
  steps: number,
): number => {
  const ss = (u: number): number => {
    const x = Math.max(0, Math.min(1, u));
    return x * x * (3 - 2 * x);
  };
  return (
    ss(sinceDown / CLEAR_EASE_STEPS) *
    (1 - ss((after - (steps - CLEAR_EASE_STEPS)) / (CLEAR_EASE_STEPS + 1)))
  );
};
const homeShare01 = (t: number): number => {
  const x = Math.max(0, Math.min(1, t));
  const r = 0.25;
  if (x < r) return (x * x) / (2 * r * (1 - r));
  if (x > 1 - r) return 1 - ((1 - x) * (1 - x)) / (2 * r * (1 - r));
  return (x - r / 2) / (1 - r);
};
export const smoothstep01 = (u: number): number => {
  if (!Number.isFinite(u)) return 0;
  const t = Math.max(0, Math.min(1, u));
  const s3 = t * t * (3 - 2 * t);
  const s5 = t * t * t * (t * (t * 6 - 15) + 10);
  return 0.7 * s3 + 0.3 * s5;
};

export interface SipGlassRow {
  grab: number;
  back: number;
  steps: number;
}
export interface SipLipsRow {
  liftStart: number;
  holdStart: number;
  holdEnd: number;
  lowerEnd: number;
}
/** What the plan reads of the body's file and of the tables made from it. */
export interface PlanDeps {
  /** Ticks a puppet step, and ticks a second. */
  k: number;
  tickHz: number;
  names: ReadonlySet<string>;
  /** The steps of a performance, undefined where the file has none of that name. */
  stepsOf(name: string): number | undefined;
  cigar: Readonly<Record<string, CigarStepsRow>>;
  glass: Readonly<Record<string, SipGlassRow>>;
  lips: Readonly<Record<string, SipLipsRow>>;
  /** True where the two poses are the same pose (man.ts `posesMatch`: every bone within 0.1 mm and the same turn). */
  posesMatch(a: Now, b: Now): boolean;
  /** The step between two of a sip at a share of the glass's way (man.ts `arcStepBetween`). */
  arcStepBetween(
    name: string,
    fromStep: number,
    endStep: number,
    frac: number,
  ): number;
}
export interface Plan {
  /** What `performanceAt` names. */
  rawNow: Now;
  /** The pose he is posed from: `rawNow`, or a cut sip's own step on its walk home (its step may be a fraction). */
  now: Now;
  carryingCutSip: boolean;
  /** The pose under the chain, null with no mix. */
  base: Now | null;
  /** The poses laid over `base`, newest first: each is laid over the mix below it by its weight, from the last to the first. */
  chain: { pose: Now; weight: number }[];
  /** Where the drawer has his cigar (man.ts `Shown.cigar`): in his mouth ("head") or in a hand. */
  cigar: "head" | "L" | "R";
  /**
   * The cigar on its way from a hand to his mouth while he eases out of the pose that held it (man.ts
   * `cigarGlide`, the chain's): the pose it was held in, and its share of the way to his mouth (0 in the hand,
   * 1 at his mouth). Null where it is not on that way.
   */
  cigarGlide: { hand: "L" | "R"; from: Now; weight: number } | null;
  /**
   * What the drawer gives `sipRig.clearGlassOnRelease` on this tick (man.ts, the three branches after the sip is
   * applied, in their order): the weight and, where there is one, the eased share. Null where he makes no such
   * call. (The drawer makes none under a serve's or a roll break's plan either: that is not known here.)
   */
  glassClear: { weight: number; eased?: number } | null;
  /** Whether the mix carries his wrists straight home from a cut sip named by a state (man.ts `homeFromSip`, with a mix). */
  homeStraight: boolean;
  /**
   * The tick the glass of a cut sip is back on the felt on its walk home: the first tick his carried step is at or
   * under the sip's `grab` or at or past its `back` (glass.json). Told on every tick his plan names that walk
   * (from the cut on, after the set-down too), the same number each time; null with no cut sip walking home,
   * and for a sip cut with the glass on the felt (it never left it). A whole sip sets its glass down itself and is never told here. A listener asks
   * `cutSipDownAt === tick`, once a tick (asked by the sound's owner; the lead's B9171, Dec 16, 2026).
   */
  cutSipDownAt: number | null;
}

export const planAt = (
  s: Readonly<ManState>,
  rawNow: Now,
  safeTick: number,
  d: PlanDeps,
): Plan => {
  const { k, names, cigar, posesMatch } = d;
  const clock = { tickHz: d.tickHz };
  const SIP_GLASS_WINDOWS = d.glass;
  const SIP_LIPS_WINDOWS = d.lips;
  const clips = {
    get: (name: string): { steps: number } | undefined => {
      const steps = d.stepsOf(name);
      return steps === undefined ? undefined : { steps };
    },
  };
  const safeWorld = null;
  const arcStepBetween = (
    name: string,
    fromStep: number,
    endStep: number,
    frac: number,
    _world: null,
  ): number => d.arcStepBetween(name, fromStep, endStep, frac);
  const play = false;
  const beforeNowAt = (
    b: {
      action: string;
      variant: number;
      since: number;
      line: string | null;
      lineSince: number;
      span?: number;
    },
    atTick: number,
    of: TellSlice,
  ): Now => {
    if (
      b.action === "idle" ||
      !Number.isFinite(atTick) ||
      !Number.isFinite(b.since)
    )
      return { name: HOME_PERFORMANCE, step: 0, as: "HOLD" };
    const prevName =
      actFor(
        {
          action: b.action,
          actionSince: b.since,
          lineId: b.line,
          lineSince: b.lineSince,
          lastLineId: b.line,
        },
        k,
        names,
      ) ??
      tellFor(of, b.action, b.since, names) ??
      playedFor(b.action, b.variant, names).name;
    if (prevName === null)
      return { name: HOME_PERFORMANCE, step: 0, as: "HOLD" };
    const clip = clips.get(prevName);
    const maxStep = clip ? Math.max(0, clip.steps - 1) : 0;
    // A squeezed performance (played.ts) ran its steps faster than k: the step it was left in is read as it
    // was drawn, from the ticks it ran (it ended a step after `atTick`, where the next one began). One that
    // was cut before its end had the game's whole window to run in (handsteps.ts: 0.9 s less 2 ticks), and
    // the state keeps no end for it: that window is taken.
    // B5516 (3): man.ts `beforeNowAt`, the same: an entry that holds the ticks its action was given is read at
    // the pace it was drawn at; one without it by the rule above.
    const given =
      b.span !== undefined && Number.isFinite(b.span) && b.span > 0
        ? b.span
        : Math.max(atTick + k - b.since, Math.round(0.9 * clock.tickHz) - 2);
    const kEff = stepTicksOf(prevName, given, k);
    return playingPose(prevName, Math.floor((Math.floor((atTick - b.since) / k) * k) / kEff), b.action, b.variant, maxStep);
  };
  let now: Now = rawNow;
  let carryingCutSip = false;
  let cutSipCigarReturn = 0;
  let cutSipEase = null as {
    backPose: Now;
    weight: number;
    alone?: boolean;
    eased?: number;
    back?: number[];
    ahead?: number[];
  } | null;
  let homingCutAt = NaN;
  let carriedClear = 0;
  let cutSipDownAt = null as number | null;
  if (!play) {
    const rawSipRow =
      rawNow.as === "PLAYS" ? SIP_GLASS_WINDOWS[rawNow.name] : undefined;
    if (!rawSipRow || clips.get(rawNow.name)?.steps !== rawSipRow.steps) {
      /**
       * The walk home from `prev`, the last step drawn of a sip that the start at `cutAt` cut. With the glass
       * or the cigar off its place: the sip's own steps to where both are home, then the ease. Else (B2105:
       * a sip cut before the glass is lifted or after the cigar is back, his hands far from their rest): the
       * ease alone, from the step he was at. `paced` and `easeSteps` are the walk of a state that does not
       * name the cut sip (`befores` alone, which drops it 9 steps on); a state that names it (`homing`) walks
       * the sip's own steps one a drawn step and eases over CUT_SIP_EASE_STEPS. True when `prev` is such a sip.
       */
      const walkHomeFrom = (
        prev: Now,
        cutAt: number,
        paced: boolean,
        easeSteps: number,
        easeAlone: boolean,
      ): boolean => {
        const gRow =
          prev.as === "PLAYS" ? SIP_GLASS_WINDOWS[prev.name] : undefined;
        const gValid = !!gRow && clips.get(prev.name)?.steps === gRow.steps;
        const cRow = prev.as === "PLAYS" ? cigar[prev.name] : undefined;
        const cValid = !!cRow && clips.get(prev.name)?.steps === cRow.steps;
        const glassOff =
          gValid && prev.step > gRow!.grab && prev.step < gRow!.back;
        const cigarOff =
          cValid && prev.step >= cRow!.out && prev.step < cRow!.back;
        if (!glassOff && !cigarOff) {
          if (!easeAlone || !gValid || prev.step >= gRow!.steps - 1)
            return false;
          const afterCut = Math.floor((safeTick - cutAt) / k) + 1;
          if (
            Number.isFinite(afterCut) &&
            afterCut >= 1 &&
            afterCut <= easeSteps
          ) {
            cutSipEase = {
              backPose: prev,
              weight: homeShare01(afterCut / (easeSteps + 1)),
              alone: true,
              eased: clearShare(afterCut, afterCut, easeSteps),
              back: [],
              ahead: [],
            };
            for (let b = 1; b <= GLASS_CARRY.length && afterCut - b >= 1; b++)
              cutSipEase.back!.push(
                homeShare01((afterCut - b) / (easeSteps + 1)),
              );
            for (
              let b = 1;
              b <= GLASS_CARRY.length && afterCut + b <= easeSteps;
              b++
            )
              cutSipEase.ahead!.push(
                homeShare01((afterCut + b) / (easeSteps + 1)),
              );
          }
          return true;
        }
        const elapsedSinceCut = Math.floor((safeTick - cutAt) / k);
        if (Number.isFinite(elapsedSinceCut) && elapsedSinceCut >= 0) {
          // B707 (2) + B1000 (2) + B1038 (3): walk home past BOTH glass set-down (`grab`/`back`) AND cigar
          // return (`out - 1`/`back`). If cut during the stationary lips hold, start lowering immediately
          // from `holdEnd` so a subsequent cut (e.g. seed 5 tick 16272) cannot evict the sip from `befores`
          // before the glass and cigar finish returning.
          const safeStart =
            gValid && cValid
              ? Math.min(gRow!.grab, cRow!.out - 1)
              : gValid
                ? gRow!.grab
                : Math.max(0, cRow!.out - 1);
          const lipsWin = glassOff ? SIP_LIPS_WINDOWS[prev.name] : undefined;
          const startFrom =
            lipsWin &&
            prev.step >= lipsWin.holdStart &&
            prev.step < lipsWin.holdEnd
              ? lipsWin.holdEnd
              : prev.step;
          // A state that names the cut sip (`paced` false) has the time to walk on to the cigar's own `back`:
          // his hand puts it in his mouth as the sip does, and it is never out of a hand in the air (B2108 (3)).
          const safeEnd =
            paced && glassOff && (!cValid || gRow!.back - startFrom >= 4)
              ? gRow!.back
              : cValid
                ? Math.max(cRow!.back, glassOff ? gRow!.back : 0)
                : gRow!.back;
          const toStart = prev.step - safeStart;
          const toEnd = safeEnd - startFrom;
          const goBack = toStart <= toEnd;
          const dist = goBack ? toStart : toEnd;
          const endStep = goBack ? safeStart : safeEnd;
          // B1197 (1): pace long cut-sip carries home so the glass reaches the felt before a second
          // action can evict the cut sip from `s.befores`, while keeping every step <= 60 mm.
          const pace =
            prev.name === "sal.action.sip.3"
              ? 1.23
              : prev.name === "sal.action.sip.1"
                ? 1.16
                : 1;
          const totalSteps =
            paced && dist > 9 && pace > 1
              ? Math.max(1, Math.ceil(dist / pace))
              : dist;
          const progress = elapsedSinceCut + 1;
          const fromStep = goBack ? prev.step : startFrom;
          // B1264 (5): when pacing a backward cut-sip carry across `cRow.out`, land on `cRow.out`
          // on the penultimate tick before stepping to `cRow.out - 1`, so the cigar never skips
          // over the mouth-contact handoff step (`holds.L` is stationary on the coaster there).
          const landOnCigarOut =
            totalSteps < dist &&
            goBack &&
            cValid &&
            endStep === cRow!.out - 1 &&
            totalSteps >= 2;
          /** His carried step on the `p`th drawn step of the walk, 1 to `totalSteps`. */
          const carriedOn = (p: number): number =>
            landOnCigarOut
              ? p < totalSteps
                ? arcStepBetween(
                    prev.name,
                    fromStep,
                    cRow!.out,
                    p / (totalSteps - 1),
                    safeWorld,
                  )
                : endStep
              : totalSteps < dist
                ? arcStepBetween(prev.name, fromStep, endStep, totalSteps > 0 ? p / totalSteps : 1, safeWorld)
                : goBack
                  ? prev.step - p
                  : startFrom + p;
          // The tick his glass is back on the felt (`Plan.cutSipDownAt`): the first step of the walk on which the
          // carried step is out of the glass's window, by the same steps the walk is drawn by.
          if (glassOff) {
            cutSipDownAt = cutAt + Math.max(0, totalSteps - 1) * k;
            for (let p = 1; p <= totalSteps; p++) {
              const at = carriedOn(p);
              if (goBack ? at <= gRow!.grab : at >= gRow!.back) {
                cutSipDownAt = cutAt + (p - 1) * k;
                break;
              }
            }
          }
          if (progress <= totalSteps) {
            const carriedStep = carriedOn(progress);
            now = { name: prev.name, step: carriedStep, as: "PLAYS" };
            carryingCutSip = true;
            if (!paced && gValid) {
              const down = goBack
                ? gRow!.grab - carriedStep
                : carriedStep - gRow!.back;
              if (down > 0)
                carriedClear = clearShare(down, 0, 2 * CLEAR_EASE_STEPS + 1);
            }
            if (
              !goBack &&
              cValid &&
              safeEnd < cRow!.back &&
              progress >= totalSteps - 3
            ) {
              cutSipCigarReturn = (progress - (totalSteps - 4)) / 4; // 0.25, 0.5, 0.75, 1.0 at safeEnd
            }
          } else {
            const afterEnd = progress - totalSteps;
            if (afterEnd <= easeSteps) {
              cutSipEase = {
                backPose: { name: prev.name, step: endStep, as: "PLAYS" },
                weight: paced
                  ? smoothstep01(afterEnd / (easeSteps + 1))
                  : homeShare01(afterEnd / (easeSteps + 1)),
                ...(paced
                  ? {}
                  : {
                      eased: clearShare(
                        afterEnd +
                          (gValid
                            ? Math.max(
                                0,
                                goBack
                                  ? gRow!.grab - endStep
                                  : endStep - gRow!.back,
                              )
                            : 0),
                        afterEnd,
                        easeSteps,
                      ),
                    }),
                back: [],
                ahead: [],
              };
              for (
                let b = 1;
                b <= GLASS_CARRY.length && afterEnd - b >= 0;
                b++
              ) {
                cutSipEase.back!.push(
                  paced
                    ? smoothstep01((afterEnd - b) / (easeSteps + 1))
                    : homeShare01((afterEnd - b) / (easeSteps + 1)),
                );
              }
              for (
                let b = 1;
                b <= GLASS_CARRY.length && afterEnd + b <= easeSteps;
                b++
              ) {
                cutSipEase.ahead!.push(
                  paced
                    ? smoothstep01((afterEnd + b) / (easeSteps + 1))
                    : homeShare01((afterEnd + b) / (easeSteps + 1)),
                );
              }
            }
          }
        }
        return true;
      };
      // B2108 (1): the state names the cut sip until its walk home is over (`homing`, written by the puppet
      // at the start that cut it, src/scenes/sal/puppet/system.ts); the drawer keeps no memory. A state
      // without the field is walked from `befores` as before.
      const homing = (
        s as {
          homing?: {
            action: string;
            variant: number;
            since: number;
            line: string | null;
            lineSince: number;
            cutAt: number;
          } | null;
        }
      ).homing;
      // A sip cut inside its own ease out of the action before it (its first TRANSITION_BLEND_STEPS steps: the
      // glass is on the felt, the cigar in his mouth) was drawn as a mix with that action, which the field
      // does not name: it is walked from `befores`, which holds both at the cut.
      if (
        homing &&
        Number.isFinite(homing.cutAt) &&
        Number.isFinite(safeTick) &&
        homing.cutAt <= safeTick &&
        homing.cutAt <= s.actionSince &&
        homing.cutAt - homing.since >= TRANSITION_BLEND_STEPS * k &&
        walkHomeFrom(
          beforeNowAt(homing, homing.cutAt - k, s),
          homing.cutAt,
          false,
          CUT_SIP_EASE_STEPS,
          true,
        )
      ) {
        homingCutAt = homing.cutAt;
      } else {
        const history =
          s.befores && s.befores.length > 0
            ? s.befores
            : s.before
              ? [s.before]
              : [];
        let nextStart = s.actionSince;
        for (let hi = 0; hi < history.length; hi++) {
          const entry = history[hi]!;
          if (!Number.isFinite(nextStart) || !Number.isFinite(safeTick)) break;
          if (
            walkHomeFrom(
              beforeNowAt(entry, nextStart - k, s),
              nextStart,
              true,
              TRANSITION_BLEND_STEPS,
              false,
            )
          )
            break;
          nextStart = entry.since;
        }
      }
    }
  }
  // 0. The cigar. Into a hand it is taken at the pose of the step the record names, with the head as the
  // performance leaves it and the cigar at its rest place: so where it sits in the hand does not hang on
  // which frames were drawn before.
  const cigarWanted = (p: Now): "head" | "L" | "R" => {
    const steps = cigar[p.name];
    const clip = clips.get(p.name);
    if (!steps || !clip || clip.steps !== steps.steps || p.as !== "PLAYS")
      return "head";
    return p.step >= steps.out && p.step < steps.back ? steps.hand : "head";
  };
  const want = cutSipCigarReturn >= 1 ? "head" : cigarWanted(now);
  let cigarGlide: Plan["cigarGlide"] = null;
  const blendChain: { pose: Now; weight: number }[] = [];
  let mixTopElapsed = -1;
  let mixTopSteps = TRANSITION_BLEND_STEPS;
  let blendBase: Now | null = null;
  let blendBaseAction: string | null = null;
  if (!play && !carryingCutSip) {
    const named = Number.isFinite(homingCutAt);
    if (cutSipEase && !named) {
      blendBase = cutSipEase.backPose;
      blendChain.push({ pose: now, weight: cutSipEase.weight });
    } else {
      const history =
        s.befores && s.befores.length > 0
          ? s.befores
          : s.before
            ? [s.before]
            : [];
      if (history.length > 0) {
        let curNow = now;
        let curStart = s.actionSince;
        let curTick = safeTick;
        let carryWeight = 1;
        for (let hi = 0; hi < history.length; hi++) {
          if (!Number.isFinite(curStart) || !Number.isFinite(curTick)) break;
          // The start that cut the named sip: his way out of the sip is the walk home, mixed in below.
          if (named && curStart <= homingCutAt) break;
          const curCigar = cigar[curNow.name];
          const blendSteps =
            curNow.as === "PLAYS" &&
            curCigar &&
            clips.get(curNow.name)?.steps === curCigar.steps
              ? Math.min(TRANSITION_BLEND_STEPS, Math.max(1, curCigar.out - 1))
              : TRANSITION_BLEND_STEPS;
          const elapsed = Math.floor((curTick - curStart) / k);
          if (!Number.isFinite(elapsed) || elapsed < 0 || elapsed >= blendSteps)
            break;
          const prev = beforeNowAt(history[hi]!, curStart - k, s);
          if (posesMatch(prev, { name: curNow.name, step: 0, as: curNow.as })) {
            // He began this one in the pose the one before left him in: nothing to ease, UNLESS the one
            // before was itself still easing out of the one before it on that step (a sip cut on its
            // second step by an idle: the drawn pose was still the deal's, 192.1 mm from here; an idle two
            // steps old when "puff his cigar" starts: the drawn pose was still the shuffle's, 210.0 mm from
            // here, tests/scene.sal.idle-start). Then this start is eased as any other, and the chain goes
            // on down.
            const prevCigar = cigar[prev.name];
            const belowSteps =
              prev.as === "PLAYS" &&
              prevCigar &&
              clips.get(prev.name)?.steps === prevCigar.steps
                ? Math.min(
                    TRANSITION_BLEND_STEPS,
                    Math.max(1, prevCigar.out - 1),
                  )
                : TRANSITION_BLEND_STEPS;
            const belowElapsed = Math.floor(
              (curStart - k - history[hi]!.since) / k,
            );
            const below = history[hi + 1];
            if (
              !below ||
              !(belowElapsed >= 0 && belowElapsed < belowSteps) ||
              (named && history[hi]!.since <= homingCutAt)
            )
              break;
            if (
              posesMatch(beforeNowAt(below, history[hi]!.since - k, s), {
                name: prev.name,
                step: 0,
                as: prev.as,
              })
            )
              break;
          }
          // A cut draw keeps the same return ramp as man.ts.
          const weight = (prev.stroke ? homeShare01 : smoothstep01)(
            (elapsed + 1) / (blendSteps + 1),
          );
          if (hi === 0) {
            mixTopElapsed = elapsed;
            mixTopSteps = blendSteps;
          }
          carryWeight *= 1 - weight;
          blendChain.push({ pose: curNow, weight });
          blendBase = prev;
          blendBaseAction = history[hi]!.action;
          if (!cigarGlide && want === "head") {
            const prevHand = cigarWanted(prev);
            if (prevHand !== "head" && cigar[prev.name])
              cigarGlide = {
                hand: prevHand,
                from: prev,
                weight: 1 - carryWeight,
              };
          }
          curNow = prev;
          curTick = curStart - k;
          curStart = history[hi]!.since;
        }
      }
      if (cutSipEase) {
        // The ease out of the named sip, over everything he has started since the cut: the sip's last pose
        // keeps the share 1 - weight, and the starts since the cut (each easing out of the one before it, as
        // above) share the rest as they would without the sip. Written as one chain from the sip's pose:
        // each newer pose is laid over the mix below it with its share of the sum so far.
        const wh = cutSipEase.weight;
        const poses: Now[] = [blendBase ?? now];
        const weights: number[] = [1];
        for (let bi = blendChain.length - 1; bi >= 0; bi--) {
          poses.push(blendChain[bi]!.pose);
          weights.push(blendChain[bi]!.weight);
        }
        blendChain.length = 0;
        blendBase = cutSipEase.backPose;
        blendBaseAction = null;
        let sum = 1 - wh;
        for (let i = 0; i < poses.length; i++) {
          let share = wh * weights[i]!;
          for (let j = i + 1; j < poses.length; j++) share *= 1 - weights[j]!;
          sum += share;
          blendChain.unshift({
            pose: poses[i]!,
            weight: sum > 1e-9 ? share / sum : 1,
          });
        }
      }
    }
  }
  const glassRowNow = now.as === "PLAYS" ? SIP_GLASS_WINDOWS[now.name] : undefined;
  const glassClear: Plan["glassClear"] =
    cutSipEase && (!cutSipEase.alone || cutSipEase.eased !== undefined)
      ? cutSipEase.eased !== undefined
        ? { weight: cutSipEase.weight, eased: cutSipEase.eased }
        : { weight: cutSipEase.weight }
      : carryingCutSip && carriedClear > 0
        ? { weight: 0, eased: carriedClear }
        : carryingCutSip && s.action === "fold" && glassRowNow && (now.step <= glassRowNow.grab || now.step >= glassRowNow.back)
          ? { weight: 0 }
          : null;
  const homeStraight = Number.isFinite(homingCutAt) && !!cutSipEase && !!blendBase && blendChain.length > 0;
  void mixTopElapsed;
  void mixTopSteps;
  void blendBaseAction;
  return {
    rawNow,
    now,
    carryingCutSip,
    base: blendBase,
    chain: blendChain,
    cigar: cigarGlide ? cigarGlide.hand : want,
    cigarGlide,
    glassClear,
    homeStraight,
    cutSipDownAt,
  };
};
