import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { config } from "../../src/core/config";
import type { World } from "../../src/core/world";
import { startNight } from "../../src/capture/worldtake";
import { sound as pageSound } from "../../src/sound";
import { turnAt } from "../../src/faces";
import {
  HEAD_NUMBERS_STATED,
  LAUGH_PITCH_CAP_EASE_OUT_TICKS,
  LAUGH_PITCH_CAP_EASE_TICKS,
  MAX_DOWN_HEAD_PITCH_DEG,
  downHeadPitchCapDeg,
  laughEnvelope,
  lookAtTick,
} from "../../src/faces/live";
import type { ManName, Seat } from "../../src/faces/types";

const MAN = (process.argv[2] || "Vince") as ManName;
if (MAN !== "Sal" && MAN !== "Vince" && MAN !== "Donnie") {
  console.error("Usage: tsx pipeline/faces/b7144_manifest_step_tally_man.ts <Sal|Vince|Donnie>");
  process.exit(1);
}

const SEATS: Record<ManName, Seat> = {
  Sal: { eyes: [0, 1.29, -0.9], forward: [0, 0, 1], up: [0, 1, 0] },
  Vince: { eyes: [-0.86, 1.29, 0.03], forward: [1, 0, 0], up: [0, 1, 0] },
  Donnie: { eyes: [0.86, 1.29, 0.03], forward: [-1, 0, 0], up: [0, 1, 0] },
};
const SEAT = SEATS[MAN];
const LAUGH_SOUND_ID = `${MAN.toLowerCase()}.laugh`;
const DEG = 180 / Math.PI;

const NIGHTS: Array<{ preset: "night.first" | "night.later"; seed: number }> = [
  { preset: "night.first", seed: 2 },
  { preset: "night.first", seed: 3 },
  { preset: "night.first", seed: 5 },
  { preset: "night.first", seed: 7 },
  { preset: "night.first", seed: 9 },
  { preset: "night.first", seed: 1987 },
  { preset: "night.later", seed: 2 },
  { preset: "night.later", seed: 3 },
  { preset: "night.later", seed: 5 },
  { preset: "night.later", seed: 7 },
  { preset: "night.later", seed: 9 },
  { preset: "night.later", seed: 1987 },
];

const smooth01 = (x: number): number => {
  const c = x <= 0 ? 0 : x >= 1 ? 1 : x;
  return c * c * (3 - 2 * c);
};

const baseLaughCapAt = (
  w: World,
  tick: number,
  laughSoundActive: boolean,
): { active: boolean; ease: number | undefined } => {
  const wm = w.men[MAN];
  const actionLaugh = wm?.action === "laugh";
  if (laughSoundActive || actionLaugh) {
    let winSince = actionLaugh ? wm.actionSince : tick;
    let winUntil = actionLaugh ? wm.actionUntil : tick;
    if (laughSoundActive) {
      for (let i = w.sound.events.length - 1; i >= 0; i--) {
        const e = w.sound.events[i]!;
        if (e.who === MAN && e.id === LAUGH_SOUND_ID && tick >= e.tick && tick < e.tick + e.ticks) {
          winSince = actionLaugh ? Math.min(winSince, e.tick) : e.tick;
          winUntil = actionLaugh ? Math.max(winUntil, e.tick + e.ticks) : e.tick + e.ticks;
          break;
        }
      }
    }
    return {
      active: true,
      ease: winUntil > winSince ? laughEnvelope(tick, winSince, winUntil, LAUGH_PITCH_CAP_EASE_TICKS) : undefined,
    };
  }
  if (
    wm?.cut &&
    wm.cutOf?.action === "laugh" &&
    typeof wm.actionSince === "number" &&
    tick >= wm.actionSince &&
    tick < wm.actionSince + LAUGH_PITCH_CAP_EASE_TICKS
  ) {
    const e = Math.max(1, LAUGH_PITCH_CAP_EASE_TICKS);
    const rampIn = typeof wm.cutOf.since === "number" ? smooth01((wm.actionSince - wm.cutOf.since) / e) : 1;
    const tail = smooth01(1 - (tick - wm.actionSince) / e);
    const ease = rampIn * tail;
    if (ease > 0) return { active: true, ease };
  }
  return { active: false, ease: undefined };
};

const trialLaughCapAt = (
  w: World,
  tick: number,
  laughSoundActive: boolean,
): { active: boolean; ease: number | undefined } => {
  const wm = w.men[MAN];
  const actionLaugh = wm?.action === "laugh";
  if (laughSoundActive || actionLaugh) {
    let winSince = actionLaugh ? wm.actionSince : tick;
    let winUntil = actionLaugh ? wm.actionUntil : tick;
    if (actionLaugh && wm.before?.action === "laugh" && typeof wm.before.since === "number" && wm.before.since < winSince) {
      winSince = wm.before.since;
    }
    if (laughSoundActive) {
      for (let i = w.sound.events.length - 1; i >= 0; i--) {
        const e = w.sound.events[i]!;
        if (e.who === MAN && e.id === LAUGH_SOUND_ID && tick >= e.tick && tick < e.tick + e.ticks) {
          winSince = actionLaugh ? Math.min(winSince, e.tick) : e.tick;
          winUntil = actionLaugh ? Math.max(winUntil, e.tick + e.ticks) : e.tick + e.ticks;
          break;
        }
      }
    }
    return {
      active: true,
      ease:
        winUntil > winSince
          ? tick > winSince && tick < winUntil
            ? smooth01((tick - winSince) / Math.max(1, LAUGH_PITCH_CAP_EASE_TICKS))
            : 0
          : undefined,
    };
  }
  let cutAt: number | null = null;
  let laughSince: number | null = null;
  if (wm?.cut && wm.cutOf?.action === "laugh" && typeof wm.actionSince === "number") {
    cutAt = wm.actionSince;
    laughSince = typeof wm.cutOf.since === "number" ? wm.cutOf.since : null;
  } else if (Array.isArray(wm?.beforesLong)) {
    for (let i = 0; i < wm.beforesLong.length; i++) {
      const prev = wm.beforesLong[i];
      if (prev?.action === "laugh") {
        cutAt = i === 0 ? wm.actionSince : wm.beforesLong[i - 1]!.since;
        laughSince = prev.since;
        break;
      }
    }
  }
  if (cutAt !== null && tick >= cutAt && tick < cutAt + LAUGH_PITCH_CAP_EASE_OUT_TICKS) {
    const eIn = Math.max(1, LAUGH_PITCH_CAP_EASE_TICKS);
    const eOut = Math.max(1, LAUGH_PITCH_CAP_EASE_OUT_TICKS);
    const rampIn = laughSince !== null ? smooth01((cutAt - laughSince) / eIn) : 1;
    const tail = smooth01(1 - (tick - cutAt) / eOut);
    const ease = rampIn * tail;
    if (ease > 0) return { active: true, ease };
  }
  return { active: false, ease: undefined };
};

const applyCap = (rawDeg: number, capDeg: number): number =>
  capDeg < MAX_DOWN_HEAD_PITCH_DEG ? Math.min(rawDeg, capDeg) : rawDeg > 0 ? Math.min(rawDeg, MAX_DOWN_HEAD_PITCH_DEG) : rawDeg;

type Cause = "look-target turn alone" | "laugh-cap's ramp alone" | "both";
type Bucket = "cutTail" | "uncutEnd" | "cutTailBeforesLong" | "uncutTailAfter4";

interface StepRecord {
  night: string;
  tick: number;
  bucket: Bucket;
  cause: Cause;
  absStepDeg: number;
  signedStepDeg: number;
  rawStepDeg: number;
  capShareDeg: number;
  prevPitchDeg: number;
  currPitchDeg: number;
  offsetFromEnd: number;
}

interface SideStats {
  allGt2: number;
  laughEndOrCutGt2: number;
  cutTailGt2: number;
  uncutEndGt2: number;
  cutTailBeforesLongGt2: number;
  uncutTailAfter4Gt2: number;
  nonLaughGt2: number;
  maxAllDeg: number;
  maxCutTailDeg: number;
  maxCutTailInfo: string;
  maxUncutEndDeg: number;
  maxUncutEndInfo: string;
  byCause: Record<Cause, number>;
  cutTailByCause: Record<Cause, number>;
  uncutEndByCause: Record<Cause, number>;
  extraTailByCause: Record<Cause, number>;
  steps: StepRecord[];
}

const makeSideStats = (): SideStats => ({
  allGt2: 0,
  laughEndOrCutGt2: 0,
  cutTailGt2: 0,
  uncutEndGt2: 0,
  cutTailBeforesLongGt2: 0,
  uncutTailAfter4Gt2: 0,
  nonLaughGt2: 0,
  maxAllDeg: 0,
  maxCutTailDeg: 0,
  maxCutTailInfo: "",
  maxUncutEndDeg: 0,
  maxUncutEndInfo: "",
  byCause: { "look-target turn alone": 0, "laugh-cap's ramp alone": 0, both: 0 },
  cutTailByCause: { "look-target turn alone": 0, "laugh-cap's ramp alone": 0, both: 0 },
  uncutEndByCause: { "look-target turn alone": 0, "laugh-cap's ramp alone": 0, both: 0 },
  extraTailByCause: { "look-target turn alone": 0, "laugh-cap's ramp alone": 0, both: 0 },
  steps: [],
});

const classifyCause = (
  prevPitch: number,
  currPitch: number,
  prevRaw: number,
  currRaw: number,
): { cause: Cause; rawStep: number; capShare: number } => {
  const dActual = currPitch - prevPitch;
  const dRaw = currRaw - prevRaw;
  const capShare = dActual - dRaw;
  const capClamped = prevPitch < prevRaw - 1e-4 || currPitch < currRaw - 1e-4;
  if (!capClamped || Math.abs(capShare) <= 1e-4) {
    return { cause: "look-target turn alone", rawStep: dRaw, capShare };
  }
  if (Math.abs(dRaw) <= 1e-4) {
    return { cause: "laugh-cap's ramp alone", rawStep: dRaw, capShare };
  }
  return { cause: "both", rawStep: dRaw, capShare };
};

const main = async () => {
  const t0 = Date.now();
  const manifestPath = resolve(process.cwd(), "public/audio/manifest.json");
  const manifestBytes = readFileSync(manifestPath);
  const origFetch = globalThis.fetch;
  globalThis.fetch = (async (input: string | URL | Request): Promise<Response> => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (url.endsWith("audio/manifest.json")) {
      return new Response(manifestBytes, { status: 200, headers: { "content-type": "application/json" } });
    }
    return new Response(null, { status: 404 });
  }) as typeof fetch;
  const loadedManifest = await pageSound.prepareList();
  globalThis.fetch = origFetch;
  if (!loadedManifest) throw new Error("prepareList() returned null");

  let totalSteps = 0;
  let totalLaughs = 0;
  let totalCutLaughs = 0;
  let totalUncutLaughs = 0;
  let maxVerifyErrDeg = 0;

  const baseStats = makeSideStats();
  const trialStats = makeSideStats();

  for (const { preset, seed } of NIGHTS) {
    const nt0 = Date.now();
    const nightName = `${preset}:${seed}`;
    const played = startNight({ preset, seed, mode: "capture", autoplay: true, captions: false });

    let prevBasePitch: number | null = null;
    let prevTrialPitch: number | null = null;
    let prevRawPitch: number | null = null;

    let activeLaughSince: number | null = null;
    let lastLaughEnd = -1e9;
    let lastLaughWasCut = false;
    let nightLaughs = 0;
    let nightBaseLaughGt2 = 0;
    let nightTrialLaughGt2 = 0;

    while (true) {
      const w = played.engine.world as World;
      const tick = w.tick;
      const wm = w.men[MAN];

      if (wm.action === "laugh") {
        if (activeLaughSince !== wm.actionSince) {
          if (activeLaughSince !== null) {
            totalLaughs++;
            totalCutLaughs++;
            nightLaughs++;
          }
          activeLaughSince = wm.actionSince;
        }
      } else if (activeLaughSince !== null) {
        const wasCut = Boolean(wm.cut && wm.cutOf?.action === "laugh");
        totalLaughs++;
        if (wasCut) totalCutLaughs++;
        else totalUncutLaughs++;
        nightLaughs++;
        lastLaughEnd = tick;
        lastLaughWasCut = wasCut;
        activeLaughSince = null;
      }

      if (tick % 4 === 0) {
        let laughSoundActive = false;
        for (let i = w.sound.events.length - 1; i >= 0; i--) {
          const e = w.sound.events[i]!;
          if (e.who === MAN && e.id === LAUGH_SOUND_ID && tick >= e.tick && tick < e.tick + e.ticks) {
            laughSoundActive = true;
            break;
          }
        }

        const tr = turnAt({ man: MAN, world: w, tick, config, seat: SEAT, stepped: true });
        const trialDeg = tr.head.pitch * DEG;

        const bCap = baseLaughCapAt(w, tick, laughSoundActive);
        const tCap = trialLaughCapAt(w, tick, laughSoundActive);
        const bCapDeg = downHeadPitchCapDeg(MAN, 0, bCap.active, bCap.ease);
        const tCapDeg = downHeadPitchCapDeg(MAN, 0, tCap.active, tCap.ease);

        let rawDeg = trialDeg;
        let baseDeg = trialDeg;
        if (bCapDeg < MAX_DOWN_HEAD_PITCH_DEG || tCapDeg < MAX_DOWN_HEAD_PITCH_DEG) {
          const look = lookAtTick(w, MAN, tick, config, SEAT, HEAD_NUMBERS_STATED);
          const trRaw = turnAt({
            man: MAN,
            world: w,
            tick,
            config,
            stepped: true,
            appliedLook: { headPitch: look.head.pitch, headYaw: look.head.yaw, shouldersYaw: look.shoulders.yaw },
          });
          rawDeg = trRaw.head.pitch * DEG;
          const expectTrial = applyCap(rawDeg, tCapDeg);
          const err = Math.abs(expectTrial - trialDeg);
          if (err > maxVerifyErrDeg) maxVerifyErrDeg = err;
          baseDeg = applyCap(rawDeg, bCapDeg);
        }

        if (prevBasePitch !== null && prevTrialPitch !== null && prevRawPitch !== null) {
          totalSteps++;

          const inCutTail = Boolean(
            wm.cut && wm.cutOf?.action === "laugh" && tick >= wm.actionSince && tick <= wm.actionSince + 100,
          );
          const inUncutEnd = wm.action === "laugh" && tick >= wm.actionUntil - 100 && tick <= wm.actionUntil + 4;
          const justAfterUncut = !lastLaughWasCut && tick >= lastLaughEnd && tick <= lastLaughEnd + 4;
          const inCutTailBeforesLong =
            !inCutTail && lastLaughWasCut && tick >= lastLaughEnd && tick <= lastLaughEnd + 100;
          const inUncutTailAfter4 =
            !inCutTail && !inUncutEnd && !justAfterUncut && !lastLaughWasCut && tick > lastLaughEnd + 4 && tick <= lastLaughEnd + 100;

          const offsetFromEnd =
            inCutTail
              ? tick - wm.actionSince
              : inUncutEnd
                ? tick - wm.actionUntil
                : tick - lastLaughEnd;

          const recordSide = (stats: SideStats, prevP: number, currP: number, isBase: boolean) => {
            const signed = currP - prevP;
            const dDeg = Math.abs(signed);
            if (dDeg > stats.maxAllDeg) stats.maxAllDeg = dDeg;
            if (inCutTail && dDeg > stats.maxCutTailDeg) {
              stats.maxCutTailDeg = dDeg;
              stats.maxCutTailInfo = `${nightName} t=${tick} (cut+${tick - wm.actionSince}t)`;
            }
            if ((inUncutEnd || justAfterUncut) && dDeg > stats.maxUncutEndDeg) {
              stats.maxUncutEndDeg = dDeg;
              stats.maxUncutEndInfo = `${nightName} t=${tick} (off=${offsetFromEnd}t)`;
            }

            if (dDeg > 2.0) {
              stats.allGt2++;
              let bucket: Bucket | null = null;
              if (inCutTail) {
                bucket = "cutTail";
                stats.cutTailGt2++;
                stats.laughEndOrCutGt2++;
                if (isBase) nightBaseLaughGt2++;
                else nightTrialLaughGt2++;
              } else if (inUncutEnd || justAfterUncut) {
                bucket = "uncutEnd";
                stats.uncutEndGt2++;
                stats.laughEndOrCutGt2++;
                if (isBase) nightBaseLaughGt2++;
                else nightTrialLaughGt2++;
              } else if (inCutTailBeforesLong) {
                bucket = "cutTailBeforesLong";
                stats.cutTailBeforesLongGt2++;
                stats.nonLaughGt2++;
              } else if (inUncutTailAfter4) {
                bucket = "uncutTailAfter4";
                stats.uncutTailAfter4Gt2++;
                stats.nonLaughGt2++;
              } else {
                stats.nonLaughGt2++;
              }

              if (bucket !== null) {
                const { cause, rawStep, capShare } = classifyCause(prevP, currP, prevRawPitch!, rawDeg);
                if (bucket === "cutTail") {
                  stats.byCause[cause]++;
                  stats.cutTailByCause[cause]++;
                } else if (bucket === "uncutEnd") {
                  stats.byCause[cause]++;
                  stats.uncutEndByCause[cause]++;
                } else {
                  stats.extraTailByCause[cause]++;
                }
                stats.steps.push({
                  night: nightName,
                  tick,
                  bucket,
                  cause,
                  absStepDeg: Number(dDeg.toFixed(4)),
                  signedStepDeg: Number(signed.toFixed(4)),
                  rawStepDeg: Number(rawStep.toFixed(4)),
                  capShareDeg: Number(capShare.toFixed(4)),
                  prevPitchDeg: Number(prevP.toFixed(4)),
                  currPitchDeg: Number(currP.toFixed(4)),
                  offsetFromEnd,
                });
              }
            }
          };

          recordSide(baseStats, prevBasePitch, baseDeg, true);
          recordSide(trialStats, prevTrialPitch, trialDeg, false);
        }

        prevBasePitch = baseDeg;
        prevTrialPitch = trialDeg;
        prevRawPitch = rawDeg;
      }

      if (w.game.over || tick >= 120_000) break;
      played.engine.step(1);
    }

    const nightSec = Number(((Date.now() - nt0) / 1000).toFixed(2));
    console.log(
      `NIGHT ${MAN} ${nightName} ticks=${played.engine.world.tick} elapsed=${nightSec}s laughs=${nightLaughs} baseLaughGt2=${nightBaseLaughGt2} trialLaughGt2=${nightTrialLaughGt2}`,
    );
  }

  const elapsed_s = Number(((Date.now() - t0) / 1000).toFixed(2));
  const summary = {
    man: MAN,
    elapsed_s,
    totalSteps,
    totalLaughs,
    totalCutLaughs,
    totalUncutLaughs,
    maxVerifyErrDeg: Number(maxVerifyErrDeg.toFixed(6)),
    base: {
      ...baseStats,
      maxAllDeg: Number(baseStats.maxAllDeg.toFixed(4)),
      maxCutTailDeg: Number(baseStats.maxCutTailDeg.toFixed(4)),
      maxUncutEndDeg: Number(baseStats.maxUncutEndDeg.toFixed(4)),
    },
    trial: {
      ...trialStats,
      maxAllDeg: Number(trialStats.maxAllDeg.toFixed(4)),
      maxCutTailDeg: Number(trialStats.maxCutTailDeg.toFixed(4)),
      maxUncutEndDeg: Number(trialStats.maxUncutEndDeg.toFixed(4)),
    },
  };

  const outPath = `/tmp/b7144_tally_${MAN.toLowerCase()}.json`;
  writeFileSync(outPath, JSON.stringify(summary, null, 2));
  console.log(
    JSON.stringify(
      {
        man: MAN,
        elapsed_s,
        totalSteps,
        totalLaughs,
        totalCutLaughs,
        totalUncutLaughs,
        maxVerifyErrDeg: summary.maxVerifyErrDeg,
        base: { ...summary.base, steps: undefined },
        trial: { ...summary.trial, steps: undefined },
      },
      null,
      2,
    ),
  );
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
