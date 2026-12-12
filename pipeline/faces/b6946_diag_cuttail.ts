import { writeFileSync } from "node:fs";
import { config } from "../../src/core/config";
import type { World } from "../../src/core/world";
import { startNight } from "../../src/capture/worldtake";
import { turnAt } from "../../src/faces";
import {
  HEAD_NUMBERS_STATED,
  LAUGH_PITCH_CAP_EASE_TICKS,
  MAX_DOWN_HEAD_PITCH_DEG,
  addsAt,
  downHeadPitchCapDeg,
  lookAtTick,
} from "../../src/faces/live";
import type { Seat } from "../../src/faces/types";

const OUT = process.argv[2] || "/tmp/b6946_diag_cuttail.json";
const SET = process.argv[3] || "p1";

const DEG = 180 / Math.PI;
const RAD = Math.PI / 180;
const SAL_SEAT: Seat = { eyes: [0, 1.29, -0.9], forward: [0, 0, 1], up: [0, 1, 0] };

const SETS: Record<string, Array<{ preset: "night.first" | "night.later"; seed: number }>> = {
  p1: [
    { preset: "night.first", seed: 3 },
    { preset: "night.first", seed: 5 },
    { preset: "night.first", seed: 9 },
    { preset: "night.later", seed: 7 },
  ],
  p2: [
    { preset: "night.first", seed: 1987 },
    { preset: "night.later", seed: 2 },
    { preset: "night.later", seed: 3 },
    { preset: "night.later", seed: 1987 },
  ],
  before_p2_unread: [
    { preset: "night.first", seed: 1987 },
    { preset: "night.later", seed: 2 },
    { preset: "night.later", seed: 3 },
  ],
  after_p1: [
    { preset: "night.first", seed: 2 },
    { preset: "night.first", seed: 3 },
    { preset: "night.first", seed: 5 },
    { preset: "night.first", seed: 7 },
  ],
  after_p3: [
    { preset: "night.later", seed: 5 },
    { preset: "night.later", seed: 7 },
    { preset: "night.later", seed: 9 },
    { preset: "night.later", seed: 1987 },
  ],
};

const NIGHTS = SETS[SET] ?? SETS.p1;

const smooth01 = (t: number): number => {
  const c = t <= 0 ? 0 : t >= 1 ? 1 : t;
  return c * c * (3 - 2 * c);
};

const laughEnvAsym = (tick: number, since: number, until: number, eIn: number, eOut: number): number => {
  if (!Number.isFinite(since) || !Number.isFinite(until) || until <= since) return 0;
  if (tick <= since || tick >= until) return 0;
  return Math.min(smooth01((tick - since) / Math.max(1, eIn)), smooth01((until - tick) / Math.max(1, eOut)));
};

const isLaughSoundActive = (w: World, tick: number): boolean => {
  const wm = w.men.Sal;
  if (wm?.lineId && /^L\./.test(wm.lineId)) return true;
  if (w.talk?.speaking) {
    for (const sp of w.talk.speaking) {
      if (sp.speaker === "Sal" && sp.startTick <= tick && (sp.cutTick ?? sp.endTick) >= tick && /^L\./.test(sp.lineId)) {
        return true;
      }
    }
  }
  return false;
};

const laughCapFor = (w: World, tick: number, laughSoundActive: boolean, easeOut: number): { active: boolean; ease: number | undefined } => {
  const wm = w.men.Sal;
  const laughActive = laughSoundActive || wm?.action === "laugh";
  if (laughActive) {
    let winSince = Infinity;
    let winUntil = -Infinity;
    if (wm?.action === "laugh" && typeof wm.actionSince === "number" && typeof wm.actionUntil === "number" && wm.actionUntil > wm.actionSince) {
      if (wm.actionSince < winSince) winSince = wm.actionSince;
      if (wm.actionUntil > winUntil) winUntil = wm.actionUntil;
    }
    if (laughSoundActive && w.talk?.speaking) {
      for (const sp of w.talk.speaking) {
        if (sp.speaker === "Sal" && sp.startTick <= tick && (sp.cutTick ?? sp.endTick) >= tick) {
          const spEnd = sp.cutTick ?? sp.endTick;
          if (sp.startTick < winSince) winSince = sp.startTick;
          if (spEnd > winUntil) winUntil = spEnd;
        }
      }
    }
    return {
      active: true,
      ease: winUntil > winSince ? laughEnvAsym(tick, winSince, winUntil, LAUGH_PITCH_CAP_EASE_TICKS, easeOut) : undefined,
    };
  }
  if (
    wm?.cut &&
    wm.cutOf?.action === "laugh" &&
    typeof wm.actionSince === "number" &&
    tick >= wm.actionSince &&
    tick < wm.actionSince + easeOut
  ) {
    const eIn = Math.max(1, LAUGH_PITCH_CAP_EASE_TICKS);
    const eOut = Math.max(1, easeOut);
    const rampIn = typeof wm.cutOf.since === "number" ? smooth01((wm.actionSince - wm.cutOf.since) / eIn) : 1;
    const tail = smooth01(1 - (tick - wm.actionSince) / eOut);
    const ease = rampIn * tail;
    if (ease > 0) return { active: true, ease };
  }
  return { active: false, ease: undefined };
};

const clampPitch = (rawPitch: number, capDeg: number): number => {
  // SAL_SEAT.forward = [0, 0, 1] -> bodyDownPitch = 0
  const maxDown = capDeg * RAD;
  if (capDeg < MAX_DOWN_HEAD_PITCH_DEG) {
    return rawPitch > maxDown ? maxDown : rawPitch;
  }
  if (rawPitch > 0) {
    const clampedMax = Math.max(0, maxDown);
    return rawPitch > clampedMax ? clampedMax : rawPitch;
  }
  return rawPitch;
};

const t0 = Date.now();
let maxBeforeCut: Record<string, unknown> = { dBefore: 0 };
let maxAfterCut: Record<string, unknown> = { dAfter: 0 };
let maxInlineErrDeg = 0;
const nonLaughDiffs: Array<Record<string, unknown>> = [];
const cutTailTopBefore: Array<Record<string, unknown>> = [];
const cutTailTopAfter: Array<Record<string, unknown>> = [];

for (const { preset, seed } of NIGHTS) {
  const nt0 = Date.now();
  const played = startNight({ preset, seed, mode: "capture", autoplay: true });
  let prev16: number | null = null;
  let prev96: number | null = null;
  let lastLaughEnd = -1e9;
  let lastLaughWasCut = false;
  let activeLaughSince: number | null = null;

  while (true) {
    const w = played.engine.world as World;
    const tick = w.tick;
    const wm = w.men.Sal;

    if (wm.action === "laugh") {
      if (activeLaughSince !== wm.actionSince) activeLaughSince = wm.actionSince;
    } else if (activeLaughSince !== null) {
      lastLaughEnd = tick;
      lastLaughWasCut = Boolean(wm.cut && wm.cutOf?.action === "laugh");
      activeLaughSince = null;
    }

    if (tick % 4 === 0) {
      const tr16 = turnAt({ man: "Sal", world: w, tick, config, seat: SAL_SEAT, stepped: true });
      const p16 = tr16.head.pitch * DEG;

      const laughSound = isLaughSoundActive(w, tick);
      const cap16 = laughCapFor(w, tick, laughSound, 16);
      const cap96 = laughCapFor(w, tick, laughSound, 96);

      let p96 = p16;
      if (cap16.active !== cap96.active || cap16.ease !== cap96.ease) {
        const look = lookAtTick(w, "Sal", tick, config, SAL_SEAT, HEAD_NUMBERS_STATED);
        const { adds, headPitch } = addsAt(w, "Sal", tick, config, undefined);
        const rawPitch = look.head.pitch + headPitch;
        const capJaw = adds.jawOpen ?? 0;
        const c16Deg = downHeadPitchCapDeg("Sal", capJaw, cap16.active, cap16.ease);
        const c96Deg = downHeadPitchCapDeg("Sal", capJaw, cap96.active, cap96.ease);
        const check16 = clampPitch(rawPitch, c16Deg) * DEG;
        const err = Math.abs(check16 - p16);
        if (err > maxInlineErrDeg) maxInlineErrDeg = err;
        p96 = clampPitch(rawPitch, c96Deg) * DEG;
      }

      if (prev16 !== null && prev96 !== null) {
        const d16 = Math.abs(p16 - prev16);
        const d96 = Math.abs(p96 - prev96);

        const inCutTail = Boolean(wm.cut && wm.cutOf?.action === "laugh" && tick >= wm.actionSince && tick <= wm.actionSince + 100);
        const inUncutEnd = wm.action === "laugh" && tick >= wm.actionUntil - 100 && tick <= wm.actionUntil + 4;
        const justAfterUncut = !lastLaughWasCut && tick >= lastLaughEnd && tick <= lastLaughEnd + 4;

        const rec = {
          night: `${preset}:${seed}`,
          tick,
          dBefore: Number(d16.toFixed(4)),
          dAfter: Number(d96.toFixed(4)),
          pBefore: Number(p16.toFixed(4)),
          pAfter: Number(p96.toFixed(4)),
          action: wm.action,
          actionSince: wm.actionSince,
          actionUntil: wm.actionUntil,
          cut: Boolean(wm.cut),
          cutOf: wm.cutOf?.action ?? null,
          laughSoundActive: laughSound,
          lineId: wm.lineId ?? null,
          inCutTail,
          inUncutEnd,
        };

        if (inCutTail) {
          if (d16 > (maxBeforeCut.dBefore as number)) maxBeforeCut = rec;
          if (d96 > (maxAfterCut.dAfter as number)) maxAfterCut = rec;
          if (d16 >= 5.5) cutTailTopBefore.push(rec);
          if (d96 >= 5.5) cutTailTopAfter.push(rec);
        }

        const nlBefore = !inCutTail && !inUncutEnd && !justAfterUncut && d16 > 2.0;
        const nlAfter = !inCutTail && !inUncutEnd && !justAfterUncut && d96 > 2.0;
        if (nlBefore !== nlAfter) {
          nonLaughDiffs.push({ ...rec, nlBefore, nlAfter });
        }
      }
      prev16 = p16;
      prev96 = p96;
    }

    if (w.game.over || tick >= 120_000) break;
    played.engine.step(1);
  }
  console.log(`DIAG ${preset}:${seed} ticks=${played.engine.world.tick} elapsed=${((Date.now() - nt0) / 1000).toFixed(2)}s`);
}

const out = {
  set: SET,
  elapsed_s: Number(((Date.now() - t0) / 1000).toFixed(2)),
  maxInlineErrDeg: Number(maxInlineErrDeg.toFixed(6)),
  maxBeforeCut,
  maxAfterCut,
  nonLaughDiffCount: nonLaughDiffs.length,
  nonLaughDiffs,
  cutTailTopBefore: cutTailTopBefore.slice(0, 10),
  cutTailTopAfter: cutTailTopAfter.slice(0, 10),
};
writeFileSync(OUT, JSON.stringify(out, null, 2) + "\n");
console.log(JSON.stringify(out, null, 2));
