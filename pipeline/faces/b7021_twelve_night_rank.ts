import { writeFileSync } from "node:fs";
import { config } from "../../src/core/config";
import type { World } from "../../src/core/world";
import { startNight } from "../../src/capture/worldtake";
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
import type { Seat } from "../../src/faces/types";

const DEG = 180 / Math.PI;
const SAL_SEAT: Seat = { eyes: [0, 1.29, -0.9], forward: [0, 0, 1], up: [0, 1, 0] };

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
  const wm = w.men.Sal;
  const actionLaugh = wm?.action === "laugh";
  if (laughSoundActive || actionLaugh) {
    let winSince = actionLaugh ? wm.actionSince : tick;
    let winUntil = actionLaugh ? wm.actionUntil : tick;
    if (laughSoundActive) {
      for (let i = w.sound.events.length - 1; i >= 0; i--) {
        const e = w.sound.events[i]!;
        if (e.who === "Sal" && e.id === "sal.laugh" && tick >= e.tick && tick < e.tick + e.ticks) {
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
  const wm = w.men.Sal;
  const actionLaugh = wm?.action === "laugh";
  if (laughSoundActive || actionLaugh) {
    let winSince = actionLaugh ? wm.actionSince : tick;
    let winUntil = actionLaugh ? wm.actionUntil : tick;
    if (laughSoundActive) {
      for (let i = w.sound.events.length - 1; i >= 0; i--) {
        const e = w.sound.events[i]!;
        if (e.who === "Sal" && e.id === "sal.laugh" && tick >= e.tick && tick < e.tick + e.ticks) {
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

interface LaughRankRow {
  night: string;
  since: number;
  until: number;
  dur: number;
  cut: boolean;
  changedTicks: number;
  peakTick: number;
  peakPhase: "active" | "tail";
  peakBaseDeg: number;
  peakTrialDeg: number;
  peakRawDeg: number;
  peakDeltaDeg: number;
}

const t0 = Date.now();
const allRows: LaughRankRow[] = [];
let maxVerifyErrDeg = 0;
let totalLaughs = 0;

for (const { preset, seed } of NIGHTS) {
  const nightName = `${preset}:${seed}`;
  const played = startNight({ preset, seed, mode: "capture", autoplay: true });

  // Track active laugh or active 96-tick post-cut tail
  let curLaugh: {
    since: number;
    until: number;
    cut: boolean;
    tailEnd: number;
    changedTicks: number;
    peakTick: number;
    peakPhase: "active" | "tail";
    peakBaseDeg: number;
    peakTrialDeg: number;
    peakRawDeg: number;
    peakDeltaDeg: number;
  } | null = null;
  let inActionLaugh = false;

  const flushLaugh = () => {
    if (!curLaugh) return;
    totalLaughs++;
    allRows.push({
      night: nightName,
      since: curLaugh.since,
      until: curLaugh.until,
      dur: curLaugh.until - curLaugh.since,
      cut: curLaugh.cut,
      changedTicks: curLaugh.changedTicks,
      peakTick: curLaugh.peakTick,
      peakPhase: curLaugh.peakPhase,
      peakBaseDeg: Number(curLaugh.peakBaseDeg.toFixed(4)),
      peakTrialDeg: Number(curLaugh.peakTrialDeg.toFixed(4)),
      peakRawDeg: Number(curLaugh.peakRawDeg.toFixed(4)),
      peakDeltaDeg: Number(curLaugh.peakDeltaDeg.toFixed(4)),
    });
    curLaugh = null;
  };

  while (true) {
    const w = played.engine.world as World;
    const tick = w.tick;
    const wm = w.men.Sal;

    if (wm.action === "laugh") {
      if (!inActionLaugh || (curLaugh && curLaugh.since !== wm.actionSince)) {
        if (curLaugh) flushLaugh();
        curLaugh = {
          since: wm.actionSince,
          until: tick,
          cut: false,
          tailEnd: tick,
          changedTicks: 0,
          peakTick: wm.actionSince,
          peakPhase: "active",
          peakBaseDeg: 0,
          peakTrialDeg: 0,
          peakRawDeg: 0,
          peakDeltaDeg: 0,
        };
        inActionLaugh = true;
      }
      if (curLaugh) {
        curLaugh.until = tick;
        curLaugh.tailEnd = tick + LAUGH_PITCH_CAP_EASE_OUT_TICKS;
      }
    } else if (inActionLaugh && curLaugh) {
      curLaugh.until = tick;
      curLaugh.cut = Boolean(wm.cut && wm.cutOf?.action === "laugh");
      curLaugh.tailEnd = tick + LAUGH_PITCH_CAP_EASE_OUT_TICKS;
      inActionLaugh = false;
    }

    if (curLaugh && !inActionLaugh && tick >= curLaugh.tailEnd) {
      flushLaugh();
    }

    if (curLaugh && tick % 4 === 0) {
      let laughSoundActive = false;
      for (let i = w.sound.events.length - 1; i >= 0; i--) {
        const e = w.sound.events[i]!;
        if (e.who === "Sal" && e.id === "sal.laugh" && tick >= e.tick && tick < e.tick + e.ticks) {
          laughSoundActive = true;
          break;
        }
      }
      const tr = turnAt({ man: "Sal", world: w, tick, config, seat: SAL_SEAT, stepped: true });
      const trialDeg = tr.head.pitch * DEG;
      const bCap = baseLaughCapAt(w, tick, laughSoundActive);
      const tCap = trialLaughCapAt(w, tick, laughSoundActive);
      const bCapDeg = downHeadPitchCapDeg("Sal", 0, bCap.active, bCap.ease);
      const tCapDeg = downHeadPitchCapDeg("Sal", 0, tCap.active, tCap.ease);

      let baseDeg = trialDeg;
      let rawDeg = trialDeg;
      if (Math.abs(bCapDeg - tCapDeg) > 1e-6 && trialDeg >= tCapDeg - 1e-4) {
        const look = lookAtTick(w, "Sal", tick, config, SAL_SEAT, HEAD_NUMBERS_STATED);
        const trRaw = turnAt({
          man: "Sal",
          world: w,
          tick,
          config,
          stepped: true,
          appliedLook: { headPitch: look.head.pitch, headYaw: look.head.yaw, shouldersYaw: look.shoulders.yaw },
        });
        rawDeg = trRaw.head.pitch * DEG;
        const expectTrial =
          tCapDeg < MAX_DOWN_HEAD_PITCH_DEG ? Math.min(rawDeg, tCapDeg) : rawDeg > 0 ? Math.min(rawDeg, MAX_DOWN_HEAD_PITCH_DEG) : rawDeg;
        const err = Math.abs(expectTrial - trialDeg);
        if (err > maxVerifyErrDeg) maxVerifyErrDeg = err;

        baseDeg =
          bCapDeg < MAX_DOWN_HEAD_PITCH_DEG ? Math.min(rawDeg, bCapDeg) : rawDeg > 0 ? Math.min(rawDeg, MAX_DOWN_HEAD_PITCH_DEG) : rawDeg;
      }

      const delta = Math.abs(baseDeg - trialDeg);
      if (delta > 1e-4) {
        curLaugh.changedTicks++;
        if (delta > curLaugh.peakDeltaDeg) {
          curLaugh.peakDeltaDeg = delta;
          curLaugh.peakTick = tick;
          curLaugh.peakPhase = inActionLaugh ? "active" : "tail";
          curLaugh.peakBaseDeg = baseDeg;
          curLaugh.peakTrialDeg = trialDeg;
          curLaugh.peakRawDeg = rawDeg;
        }
      }
    }

    if (w.game.over || tick >= 120000) break;
    played.engine.step(1);
  }
  flushLaugh();
}

const changed = allRows.filter((r) => r.peakDeltaDeg > 0).sort((a, b) => b.peakDeltaDeg - a.peakDeltaDeg);
const elapsed_s = Number(((Date.now() - t0) / 1000).toFixed(2));

const out = {
  elapsed_s,
  nights: NIGHTS.length,
  totalLaughs,
  laughsWithChange: changed.length,
  maxVerifyErrDeg: Number(maxVerifyErrDeg.toFixed(6)),
  ranked: changed,
};
writeFileSync("/tmp/b7021_twelve_night_rank.json", JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
