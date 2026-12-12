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
import type { Seat } from "../../src/faces/types";

const DEG = 180 / Math.PI;
const SAL_SEAT: Seat = { eyes: [0, 1.29, -0.9], forward: [0, 0, 1], up: [0, 1, 0] };

// Run night.later:1987 FIRST so B7038 (3) gate executes before any other night.
const NIGHTS: Array<{ preset: "night.first" | "night.later"; seed: number }> = [
  { preset: "night.later", seed: 1987 },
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

interface CutLaughRow {
  night: string;
  since: number;
  until: number;
  dur: number;
  cut: boolean;
  // cut+16t
  t16BaseDeg: number | null;
  t16TrialDeg: number | null;
  t16DeltaDeg: number | null;
  // tail's peak (highest base downward pitch in cut..cut+96t)
  tailPeakOffsetT: number;
  tailPeakTick: number;
  tailPeakBaseDeg: number;
  tailPeakTrialDeg: number;
  tailPeakDeltaDeg: number;
  // max |base - trial| in cut..cut+96t
  maxDeltaOffsetT: number;
  maxDeltaTick: number;
  maxDeltaBaseDeg: number;
  maxDeltaTrialDeg: number;
  maxDeltaDeg: number;
}

const main = async () => {
  const t0 = Date.now();

  // Load public/audio/manifest.json into pageSound via prepareList() exactly as the page does in capture mode.
  const manifestPath = resolve(process.cwd(), "public/audio/manifest.json");
  const manifestBytes = readFileSync(manifestPath);
  const origFetch = globalThis.fetch;
  globalThis.fetch = (async (input: string | URL | Request): Promise<Response> => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (url.endsWith("audio/manifest.json")) {
      return new Response(manifestBytes, {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    return new Response(null, { status: 404 });
  }) as typeof fetch;

  const loadedManifest = await pageSound.prepareList();
  globalThis.fetch = origFetch;
  if (!loadedManifest) {
    throw new Error("prepareList() returned null; manifest did not load");
  }
  const manifestLoadedMs = Date.now() - t0;

  const allRows: CutLaughRow[] = [];
  let maxVerifyErrDeg = 0;
  let totalLaughs = 0;
  let totalCutLaughs = 0;
  let gateChecked = false;
  let gatePassed = false;
  let gateFoundIn18k: Array<{ since: number; until: number; dur: number; cut: boolean }> = [];

  for (const { preset, seed } of NIGHTS) {
    const nightName = `${preset}:${seed}`;
    const isGateNight = preset === "night.later" && seed === 1987;
    const played = startNight({ preset, seed, mode: "capture", autoplay: true, captions: false });

    let curLaugh: {
      since: number;
      until: number;
      cut: boolean;
      tailEnd: number;
      t16BaseDeg: number | null;
      t16TrialDeg: number | null;
      t16DeltaDeg: number | null;
      tailPeakOffsetT: number;
      tailPeakTick: number;
      tailPeakBaseDeg: number;
      tailPeakTrialDeg: number;
      tailPeakDeltaDeg: number;
      maxDeltaOffsetT: number;
      maxDeltaTick: number;
      maxDeltaBaseDeg: number;
      maxDeltaTrialDeg: number;
      maxDeltaDeg: number;
    } | null = null;
    let inActionLaugh = false;

    const flushLaugh = () => {
      if (!curLaugh) return;
      totalLaughs++;
      if (curLaugh.cut) {
        totalCutLaughs++;
        allRows.push({
          night: nightName,
          since: curLaugh.since,
          until: curLaugh.until,
          dur: curLaugh.until - curLaugh.since,
          cut: curLaugh.cut,
          t16BaseDeg: curLaugh.t16BaseDeg !== null ? Number(curLaugh.t16BaseDeg.toFixed(4)) : null,
          t16TrialDeg: curLaugh.t16TrialDeg !== null ? Number(curLaugh.t16TrialDeg.toFixed(4)) : null,
          t16DeltaDeg: curLaugh.t16DeltaDeg !== null ? Number(curLaugh.t16DeltaDeg.toFixed(4)) : null,
          tailPeakOffsetT: curLaugh.tailPeakOffsetT,
          tailPeakTick: curLaugh.tailPeakTick,
          tailPeakBaseDeg: Number(curLaugh.tailPeakBaseDeg.toFixed(4)),
          tailPeakTrialDeg: Number(curLaugh.tailPeakTrialDeg.toFixed(4)),
          tailPeakDeltaDeg: Number(curLaugh.tailPeakDeltaDeg.toFixed(4)),
          maxDeltaOffsetT: curLaugh.maxDeltaOffsetT,
          maxDeltaTick: curLaugh.maxDeltaTick,
          maxDeltaBaseDeg: Number(curLaugh.maxDeltaBaseDeg.toFixed(4)),
          maxDeltaTrialDeg: Number(curLaugh.maxDeltaTrialDeg.toFixed(4)),
          maxDeltaDeg: Number(curLaugh.maxDeltaDeg.toFixed(4)),
        });
      }
      curLaugh = null;
    };

    const nightLaughs18k: Array<{ since: number; until: number; dur: number; cut: boolean }> = [];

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
            t16BaseDeg: null,
            t16TrialDeg: null,
            t16DeltaDeg: null,
            tailPeakOffsetT: 0,
            tailPeakTick: wm.actionSince,
            tailPeakBaseDeg: -Infinity,
            tailPeakTrialDeg: 0,
            tailPeakDeltaDeg: 0,
            maxDeltaOffsetT: 0,
            maxDeltaTick: wm.actionSince,
            maxDeltaBaseDeg: 0,
            maxDeltaTrialDeg: 0,
            maxDeltaDeg: -1,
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
        if (isGateNight && curLaugh.until <= 18000) {
          nightLaughs18k.push({
            since: curLaugh.since,
            until: curLaugh.until,
            dur: curLaugh.until - curLaugh.since,
            cut: curLaugh.cut,
          });
        }
        inActionLaugh = false;
      }

      if (isGateNight && !gateChecked && tick === 18000) {
        gateChecked = true;
        gateFoundIn18k = nightLaughs18k;
        gatePassed =
          nightLaughs18k.length === 2 &&
          nightLaughs18k[0]!.since === 5792 &&
          nightLaughs18k[0]!.until === 5856 &&
          nightLaughs18k[1]!.since === 11972 &&
          nightLaughs18k[1]!.until === 12008;
        if (!gatePassed) {
          const elapsed_s = Number(((Date.now() - t0) / 1000).toFixed(2));
          const failOut = {
            gateChecked,
            gatePassed,
            stoppedAtGate: true,
            manifestLoadedMs,
            elapsed_s,
            expectedIn18k: [
              { since: 5792, until: 5856 },
              { since: 11972, until: 12008 },
            ],
            foundIn18k: gateFoundIn18k,
          };
          writeFileSync("/tmp/b7038_manifest_node_rank.json", JSON.stringify(failOut, null, 2));
          console.log(JSON.stringify(failOut, null, 2));
          return;
        }
      }

      if (curLaugh && !inActionLaugh && tick >= curLaugh.tailEnd) {
        flushLaugh();
      }

      if (curLaugh && !inActionLaugh && curLaugh.cut) {
        const off = tick - curLaugh.until;
        if (off >= 0 && off < LAUGH_PITCH_CAP_EASE_OUT_TICKS && (off % 4 === 0 || off === 16)) {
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
            const rawDeg = trRaw.head.pitch * DEG;
            const expectTrial =
              tCapDeg < MAX_DOWN_HEAD_PITCH_DEG ? Math.min(rawDeg, tCapDeg) : rawDeg > 0 ? Math.min(rawDeg, MAX_DOWN_HEAD_PITCH_DEG) : rawDeg;
            const err = Math.abs(expectTrial - trialDeg);
            if (err > maxVerifyErrDeg) maxVerifyErrDeg = err;

            baseDeg =
              bCapDeg < MAX_DOWN_HEAD_PITCH_DEG ? Math.min(rawDeg, bCapDeg) : rawDeg > 0 ? Math.min(rawDeg, MAX_DOWN_HEAD_PITCH_DEG) : rawDeg;
          }

          const delta = Math.abs(baseDeg - trialDeg);
          if (off === 16) {
            curLaugh.t16BaseDeg = baseDeg;
            curLaugh.t16TrialDeg = trialDeg;
            curLaugh.t16DeltaDeg = delta;
          }
          if (baseDeg > curLaugh.tailPeakBaseDeg) {
            curLaugh.tailPeakOffsetT = off;
            curLaugh.tailPeakTick = tick;
            curLaugh.tailPeakBaseDeg = baseDeg;
            curLaugh.tailPeakTrialDeg = trialDeg;
            curLaugh.tailPeakDeltaDeg = delta;
          }
          if (delta > curLaugh.maxDeltaDeg) {
            curLaugh.maxDeltaOffsetT = off;
            curLaugh.maxDeltaTick = tick;
            curLaugh.maxDeltaBaseDeg = baseDeg;
            curLaugh.maxDeltaTrialDeg = trialDeg;
            curLaugh.maxDeltaDeg = delta;
          }
        }
      }

      if (w.game.over || tick >= 120000) break;
      played.engine.step(1);
    }
    flushLaugh();
  }

  const ranked = [...allRows].sort((a, b) => b.maxDeltaDeg - a.maxDeltaDeg || (b.t16DeltaDeg ?? 0) - (a.t16DeltaDeg ?? 0));
  const elapsed_s = Number(((Date.now() - t0) / 1000).toFixed(2));
  const out = {
    gateChecked,
    gatePassed,
    stoppedAtGate: false,
    manifestLoadedMs,
    elapsed_s,
    nights: NIGHTS.length,
    totalLaughs,
    totalCutLaughs,
    maxVerifyErrDeg: Number(maxVerifyErrDeg.toFixed(6)),
    foundIn18k: gateFoundIn18k,
    ranked,
  };
  writeFileSync("/tmp/b7038_manifest_node_rank.json", JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
