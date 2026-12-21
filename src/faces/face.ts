// faceAt: THE FACE OF ONE MAN AT ONE TICK. A plain function: the same input gives the same face,
// a frame asked for alone equals the same frame in a run (src/core/CONTRACT.md, the tick). It plays
// the performance file and the tick, and reads no letter time and no word time.
// The order of who owns what is kit/14-FACES.md, section 6, last point, and CONTRACT section 6.
import { clockNumbers, shapeNames } from "../core/config";
import type { ShopSlice } from "../core/world";
import { staringBack, watchingBrow } from "../core/stare";
import { faceStep } from "../core/tick";
import { faceActAdds } from "./acts";
import { bodyActAt } from "./body-act";
import { witnessAt } from "./witness";
import { lineAt, lineMood, type LineOut } from "./line";
import { HEAD_NUMBERS_STATED, LAUGH_BEAT_SQUINT_BY_MAN, LAUGH_PITCH_CAP_EASE_TICKS, LAUGH_SHAKE_PITCH_LID_BY_MAN, MAX_DOWN_HEAD_PITCH_DEG, accentAt, addsAt, blinkAt, breathAt, downHeadPitchCapDeg, eyeShapes, laughEnvelope, liveOf, lookAtTick, seatHeadYawBounds } from "./live";
import { isBlink, isEyeLook, isMouthShape } from "./names";
import { applyLidRule } from "./lids";
import { lookMarkedAt, valuesAt } from "./performance";
import { betweenLinesRestOf, restOf } from "./rest";
import type { Face, FaceInput } from "./types";

const RAD = Math.PI / 180;
const LID_OF_THE_LINE = /^eye(Blink|Squint|Wide)/;
// B2152 (4) / B2266 (1): Scale Donnie's spoken jawOpen so his widest speech chin drop stays <= his laugh peak
// (28.32 mm -> ~17.5 mm <= 18.41 mm at laugh peak) while preserving Pearson jaw-loudness correlation.
const DONNIE_SPEECH_JAW_SCALE = 0.62;
// B2443 (1): Scale Sal's spoken jawOpen by 0.62 (q41 blind read: B nearest F1's copy in mouth opening
// height/width on both tiers; grimace stays NOT MET by name).
export const SAL_SPEECH_JAW_SCALE = 0.62;
/** Downward head pitch (rad, positive = down) carries the upper lids down with the dip, clamped so it never shuts the eye. */
const PITCH_LID_PER_RAD = 1.1;
const PITCH_LID_MAX = 0.35;

const smooth01 = (t: number): number => {
  const c = t <= 0 ? 0 : t >= 1 ? 1 : t;
  return c * c * (3 - 2 * c);
};

// B4631: Compute laugh pitch-cap activity and ease, including a smooth ease-out from `wm.actionSince`
// over `LAUGH_PITCH_CAP_EASE_TICKS` when a laugh action was cut before its run's end (`wm.cut && wm.cutOf?.action === "laugh"`).
const laughCapAt = (
  input: FaceInput,
  tick: number,
  laughSoundActive: boolean,
): { active: boolean; ease: number | undefined } => {
  const { man, world } = input;
  const wm = world.men[man];
  const laughActive = laughSoundActive || Boolean(input.body?.laugh) || wm?.action === "laugh";
  if (laughActive) {
    let winSince = Infinity;
    let winUntil = -Infinity;
    const bl = input.body?.laugh;
    if (bl && typeof bl.since === "number" && typeof bl.until === "number" && bl.until > bl.since) {
      if (bl.since < winSince) winSince = bl.since;
      if (bl.until > winUntil) winUntil = bl.until;
    }
    if (wm?.action === "laugh" && typeof wm.actionSince === "number" && typeof wm.actionUntil === "number" && wm.actionUntil > wm.actionSince) {
      if (wm.actionSince < winSince) winSince = wm.actionSince;
      if (wm.actionUntil > winUntil) winUntil = wm.actionUntil;
    }
    if (laughSoundActive && world.talk?.speaking) {
      for (const sp of world.talk.speaking) {
        if (sp.speaker === man && sp.startTick <= tick && (sp.cutTick ?? sp.endTick) >= tick) {
          const spEnd = sp.cutTick ?? sp.endTick;
          if (sp.startTick < winSince) winSince = sp.startTick;
          if (spEnd > winUntil) winUntil = spEnd;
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

// G5.15: Sal tosses his hair back FIRST. The shuffle owns both hands,
// and another voice can hold the floor. Read the shop's one-shot stamp on
// the head grid, independent of any spoken file or body action.
const withHairToss = (pitch: number, input: FaceInput, tick: number): number => {
  if (input.man !== "Sal" || input.appliedLook?.headPitch !== undefined) return pitch;
  // Face-only readers have no shop. Do not require or widen their shared world.
  const world: FaceInput["world"] & { shop?: Readonly<Pick<ShopSlice, "hair" | "salHairTossAt">> } = input.world;
  const shop = world.shop;
  const since = shop?.salHairTossAt;
  if (since === undefined || !Number.isSafeInteger(since) || since < 0 || tick <= since) return pitch;
  const hair = shop?.hair;
  if (!hair || hair.salBald || hair.salNewHairCut || hair.salSidesCut) return pitch;
  const step = (tick - since) * input.config.faces.stepHz / input.config.clock.tickHz;
  if (step >= 9) return pitch;
  // Three steps up, one held, five back to the unchanged look at the deck.
  const lift = 10 * RAD * smooth01(Math.min(step / 3, (9 - step) / 5));
  return Math.min(pitch, Math.max(-liveOf(input.config).headMaxDegrees.up * RAD, pitch - lift));
};

// A shorter take may end before a later word in the performance file. During
// the ease out, finish a nod that already started, never start the next one.
// Use the same puppet tick for the face, the turn-only read and the card hand.
const withHeadAccents = (pitch: number, input: FaceInput, tick: number, line: LineOut): number => {
  const p = line.file;
  if (!p || (line.state !== "playing" && line.state !== "over")) return pitch;
  const m = input.world.men[input.man];
  const since = m?.lineSince ?? 0;
  const until = m?.lineUntil ?? 0;
  const hz = input.config.clock.tickHz;
  const at = input.stepped === false ? line.at : ((tick - since) * p.hz) / hz;
  if (at < 0) return pitch;
  for (const a of p.accents) {
    if (a.kind !== "nod" && a.kind !== "lift") continue;
    if (line.state === "over" && until > since && (a.frame - a.rise) * hz >= (until - since) * p.hz) continue;
    const delta = a.amount * RAD * accentAt(a, at, input.config);
    pitch += a.kind === "nod" ? delta : -delta;
  }
  return pitch;
};

export const faceAt = (input: FaceInput): Face => {
  const { man, world, config: c } = input;
  const clock = clockNumbers(c);
  const per = clock.tickHz / clock.faceStepHz;
  const stepped = input.stepped !== false;
  const step = faceStep(clock, input.tick);
  // Stepped, the live side (head, shoulders, breath, blink) stays on the global 15 Hz puppet grid;
  // lineAt() starts the spoken line's 15 Hz grid at m.lineSince (B2125 (4)).
  const tick = stepped ? step * per : input.tick;
  const numbers = input.head ?? HEAD_NUMBERS_STATED;
  const top = c.faces.checks.maxShapeValue;
  const names = shapeNames(man, c);
  const rest = input.rest ?? restOf(man, c);

  const line = lineAt(input, c);
  // B1580 (1) & (3): Performance laugh beats:
  // - (3) Between-beat floor holds between the beats only; after the last beat the jaw shuts within 12 ticks
  //   and the smile eases out as a closed-lip smile over 40 ticks; from 10 ticks before the word's first
  //   letter the mouth is the word's own.
  // - (1) Lower-lid lift at laugh beats (per-man weights from LAUGH_BEAT_SQUINT_BY_MAN).
  let lineValues = line.values;
  let beatFloorJaw = 0;
  if (lineValues && line.file && line.ease < 1 && line.frame >= 0) {
    const perf = line.file;
    const firstWord = perf.words.length > 0 ? perf.words[0]![0] : perf.frames;
    const beats = perf.accents.filter((a) => a.kind === "beat" && a.frame < firstWord);
    if (beats.length > 0) {
      const f = line.frame;
      let copy: Record<string, number> | null = null;
      const mut = () => (copy ??= { ...lineValues! });
      // (3) Between-beat floor + closed-lip tail ease-out
      if (beats.length >= 2) {
        const firstBeat = beats[0]!.frame;
        const lastBeat = beats[beats.length - 1]!.frame;
        const wordOwnStart = firstWord - 10;
        const tailEnd = Math.min(wordOwnStart, lastBeat + 40);
        const dt = Math.max(0, f - lastBeat);
        const kSmile = dt === 0 ? 1 : dt >= 40 ? 0 : 0.5 * (1 + Math.cos((Math.PI * dt) / 40));
        // A slow puff can start on either side of the line's first tick. A hard 0.90
        // floor on the first beat, or its removal just before the word, clips and
        // then reveals the puff in one tick. Ease only Sal's extra arch on the
        // line's frame grid. Never start before the line or extend into the word.
        if (man === "Sal" && f < tailEnd) {
          const ease = Math.max(1, liveOf(c).lineEaseSeconds * perf.hz);
          const start = Math.max(0, firstBeat - ease);
          const arch = Math.min(kSmile, smooth01((f - start) / ease), smooth01((wordOwnStart - f) / ease));
          if (arch > 0) {
            const v = mut();
            v.browInnerUp = Math.max(v.browInnerUp ?? 0, arch * 0.90);
            v.browOuterUpLeft = Math.max(v.browOuterUpLeft ?? 0, arch * 0.65);
            v.browOuterUpRight = Math.max(v.browOuterUpRight ?? 0, arch * 0.65);
          }
        }
        if (f >= firstBeat && f < tailEnd) {
          let best = beats[0]!;
          for (const b of beats) if (Math.abs(b.frame - f) < Math.abs(best.frame - f)) best = b;
          const nb = valuesAt(perf, best.frame);
          const v = mut();
          const kJaw = f <= lastBeat ? 1 : dt < 12 ? 0.5 * (1 + Math.cos((Math.PI * dt) / 12)) : 0;
          const fade = (1 - kSmile) * (1 - kSmile);
          for (const side of ["Left", "Right"] as const) {
            const smK = `mouthSmile${side}`;
            v[smK] = Math.max(v[smK] ?? 0, kSmile * 0.70 * (nb[smK] ?? 0));
            const frK = `mouthFrown${side}`;
            v[frK] = fade * (v[frK] ?? 0);
            const chK = `cheekSquint${side}`;
            v[chK] = Math.max(v[chK] ?? 0, kSmile * (nb[chK] ?? 0));
            const boK = `browOuterUp${side}`;
            if (man !== "Sal" && (nb[boK] ?? 0) > 0) v[boK] = Math.max(v[boK] ?? 0, kSmile * nb[boK]!);
          }
          const curShrug = v.mouthShrugLower ?? 0;
          v.mouthShrugLower = Math.min(curShrug, 0.05 + fade * Math.max(0, curShrug - 0.05));
          if (kJaw > 0) {
            beatFloorJaw = kJaw * 0.35 * (nb.jawOpen ?? 0);
            v.jawOpen = Math.max(v.jawOpen ?? 0, beatFloorJaw);
            if (man === "Sal") v.sal_laughUpperLip = Math.max(v.sal_laughUpperLip ?? 0, kJaw);
          }
          if (man !== "Sal") v.browInnerUp = Math.max(v.browInnerUp ?? 0, kSmile * (nb.browInnerUp ?? 0));
        }
      }
      // (1) Lower-lid lift at beats (eyeSquint)
      const beatSq = LAUGH_BEAT_SQUINT_BY_MAN[man];
      if (beatSq && (beatSq.left > 0 || beatSq.right > 0)) {
        let beatPulse = 0;
        for (const b of beats) {
          beatPulse = Math.max(beatPulse, b.amount * Math.max(0, accentAt(b, f, c)));
        }
        if (beatPulse > 0) {
          const v = mut();
          v.eyeSquintLeft = Math.max(v.eyeSquintLeft ?? 0, beatSq.left * beatPulse);
          v.eyeSquintRight = Math.max(v.eyeSquintRight ?? 0, beatSq.right * beatPulse);
        }
      }
      if (copy) lineValues = copy;
    }
  }
  const look = lookAtTick(world, man, tick, c, input.seat, numbers, input.appliedLook);
  // The look belongs to the current world, not a clip. Read the row the face
  // sees (the body's row can be one puppet step behind). Keep the actor's
  // smile, puff and laugh, and never mutate an input shared with another read.
  const actor = world.men[man];
  const brow = man === "Vince" && actor ? watchingBrow(actor, tick, c) : 0;
  const body = brow > (input.body?.browOne ?? 0) ? { ...input.body, browOne: brow } : input.body;
  const laughSound = input.laughSound ?? input.performance?.sound ?? line.file?.sound ?? input.lastPerformance?.sound ?? null;
  const { adds, headYaw, headPitch, laughSoundActive, laughWeight: addsLaughWeight } = addsAt(world, man, tick, c, body, line, laughSound, input.wordlessStart);
  const laughWeight = Math.max(addsLaughWeight, beatFloorJaw > 0 ? 1 : 0);
  // A face-only act of a row with no recording (src/faces/acts.ts): its file's shapes above the mouth, added to
  // the live face. A row of his that begins in the act (a line or a laugh's sound) takes the face from it over
  // the live layer's ease (the act's own rule), so no shape jumps on a row's first tick. Kept apart from
  // `adds`: his resting face between lines (B5533 (2)) eases out as an add comes in, and an act must leave
  // his mouth as it is with no act.
  const primary = faceActAdds(world, man, tick, c);
  const witness = witnessAt(world, man, tick, c);
  const physical = bodyActAt(world, man, tick, c);
  // Only one id is reported, in this priority order. Curves overlap by
  // maximum, not by addition. Each selector returns a fresh sample.
  const act = primary ?? witness ?? physical;
  const actAdds = act?.values ?? null;
  if (actAdds && witness && witness !== act) for (const name in witness.values)
    actAdds[name] = Math.max(actAdds[name] ?? 0, witness.values[name]!);
  if (actAdds && physical && physical !== act) for (const name in physical.values)
    actAdds[name] = Math.max(actAdds[name] ?? 0, physical.values[name]!);
  // A blink always goes through (except none starts in a laugh's first 0.4 s): stepped, the step shows the most shut the lids are inside it.
  const laughSince = input.body?.laugh?.since ?? null;
  let blink = 0;
  if (stepped) for (let t = tick; t < tick + per; t++) blink = Math.max(blink, blinkAt(world, man, t, c, input.seat, laughSince));
  else blink = blinkAt(world, man, tick, c, input.seat, laughSince);
  // B8084: a stare the men's line acts hold outside a row: no blink of his shows.
  if (body?.lids === "open" || (actor?.lookAt === "You" && staringBack(man, actor, tick, c))) blink = 0;

  const lineLook = line.file !== null && line.ease < 1 && line.frame >= 0 && lookMarkedAt(line.file, Math.round(line.frame));
  const eyeLook: Record<string, number> = {};
  eyeShapes(look.eyes, numbers, eyeLook);

  // B5533 (2): Between-lines resting face (Vince presets.json faces.rest): whole when nothing is added
  // to any shape, eased out as an add comes in, never summed into a laugh, smile, scowl, or spoken line.
  const betweenRest = input.rest ? {} : betweenLinesRestOf(man, c);
  let betweenRestScale = 0;
  if (!laughSoundActive && !(lineValues !== null && line.ease < 1)) {
    let maxAdd = 0;
    for (const k in adds) {
      const a = Math.abs(adds[k] ?? 0);
      if (a > maxAdd) maxAdd = a;
    }
    betweenRestScale = maxAdd === 0 ? 1 : Math.max(0, 1 - maxAdd / 0.10);
  }

  const shapes: Record<string, number> = {};
  for (const name of names) {
    // The live side: his resting face and what the night adds to it.
    const live =
      (rest[name] ?? 0) +
      (betweenRestScale > 0 ? betweenRestScale * (betweenRest[name] ?? 0) : 0) +
      (adds[name] ?? 0) +
      (actAdds ? (actAdds[name] ?? 0) : 0);
    let v = live;
    const fileValue = !laughSoundActive && lineValues ? lineValues[name] : undefined;
    if (!laughSoundActive && lineValues) {
      let mine: number;
      // A spoken line owns the mouth: nothing is added to a mouth shape while it has it.
      if (isMouthShape(name, man, c)) {
        mine = fileValue ?? 0;
        if (name === "jawOpen" && mine > 0) {
          if (man === "Donnie") mine *= DONNIE_SPEECH_JAW_SCALE;
          else if (man === "Sal") mine = Math.max(mine * SAL_SPEECH_JAW_SCALE, beatFloorJaw);
        }
      }
      // On a look the line marks, its lids are its own.
      // (What is left of an act goes out on top of them: it is not cut on the look's first frame.)
      else if (lineLook && LID_OF_THE_LINE.test(name)) mine = (fileValue ?? 0) + (actAdds ? (actAdds[name] ?? 0) : 0);
      // The rest: the file's value where it has one, and what only the night knows on top.
      else mine = fileValue !== undefined ? fileValue + (adds[name] ?? 0) + (actAdds ? (actAdds[name] ?? 0) : 0) : live;
      v = mine + (live - mine) * line.ease;
    }
    if (isEyeLook(name)) v = eyeLook[name] ?? 0;
    shapes[name] = v;
  }
  // The head: where the look aims it, the listening, the laugh shake, and the line's nods.
  // Head-bone nods/lifts stay on the global puppet step grid (`tick`) so bones never step between puppet steps.
  const headLine = stepped && input.tick !== tick ? lineAt({ ...input, tick }, c) : line;
  const accented = withHeadAccents(look.head.pitch + headPitch, input, tick, headLine);
  let pitch = withHairToss(accented, input, tick);
  const tossing = pitch !== accented;
  // B1771 (3) / B1811 (4) / B1815 (3) / B1959 (3): Cap whole downward head pitch (body pose + our head pitch) to <= 30.0 deg
  // normally, and ease smoothly to LAUGH_DOWN_HEAD_PITCH_CAP_BY_MAN[man] (-2.0 deg for Sal) over the laugh window so no
  // drawn step snaps > 0.30 rad while the laugh's peak pose remains untouched.
  if (input.seat) {
    const sf = input.seat.forward;
    const bodyDownPitch = Math.atan2(-sf[1], Math.hypot(sf[0], sf[2]));
    const laughCap = laughCapAt(input, tick, laughSoundActive);
    // Keep the head-bone pitch cap constant across the 4-tick puppet step [tick, tick + per - 1]
    // even when a spoken line's B2125 (4) 15 Hz grid is offset from the puppet step, using the
    // step's max jawOpen so the chin-vs-collar cap holds on every tick of the step.
    let capJaw = shapes.jawOpen ?? 0;
    const wmForCap = world.men[man];
    if (stepped && wmForCap && wmForCap.lineSince % per !== 0 && (headLine.file || line.file)) {
      const l1 = lineAt({ ...input, tick: tick + per - 1 }, c);
      const j0 = headLine.values && headLine.ease < 1 ? (headLine.values.jawOpen ?? 0) : 0;
      const j1 = l1.values && l1.ease < 1 ? (l1.values.jawOpen ?? 0) : 0;
      const liveJaw = (rest.jawOpen ?? 0) + (adds.jawOpen ?? 0);
      capJaw = Math.max(liveJaw, j0, j1);
    }
    const capDeg = downHeadPitchCapDeg(man, capJaw, laughCap.active, laughCap.ease);
    const maxDown = capDeg * RAD - bodyDownPitch;
    if (capDeg < MAX_DOWN_HEAD_PITCH_DEG) {
      if (pitch > maxDown) pitch = maxDown;
    } else if (pitch > 0) {
      const clampedMax = Math.max(0, maxDown);
      if (pitch > clampedMax) pitch = clampedMax;
    }
  }
  // B1151 (3): Per-man laugh-shake lid floor flag from live.ts (no man's name in face.ts).
  const lidPitch = laughSoundActive && !LAUGH_SHAKE_PITCH_LID_BY_MAN[man] ? pitch - headPitch : pitch;
  const pitchLid = lidPitch > 0 ? Math.min(PITCH_LID_MAX, lidPitch * PITCH_LID_PER_RAD) : 0;

  // Lids (B1744 (6)): single-place lid rule.
  applyLidRule(shapes, {
    man,
    blink,
    pitchLid,
    blinkShutAt: numbers.blinkShutAt,
    hasLine: !laughSoundActive && lineValues !== null && line.ease < 1,
  });
  // Kept inside what the face can do.
  for (const name of names) {
    const v = shapes[name]!;
    shapes[name] = v > top ? top : v > 0 ? v : 0;
  }

  const laughLine = line.file ?? input.performance ?? input.lastPerformance ?? null;
  const breath = breathAt(world, man, tick, c, laughLine);

  let finalHeadYaw = input.appliedLook ? input.appliedLook.headYaw : look.head.yaw + headYaw;
  if (!input.appliedLook && input.seat && headYaw !== 0) {
    const bounds = seatHeadYawBounds(input.seat);
    if (bounds) {
      const total = finalHeadYaw + look.shoulders.yaw;
      if (total < bounds.lo || total > bounds.hi) {
        const clamped = total < bounds.lo ? bounds.lo : bounds.hi;
        const targetTotal = total + (clamped - total) * bounds.weight;
        finalHeadYaw = targetTotal - look.shoulders.yaw;
      }
    }
  }
  const finalPitch = input.appliedLook?.headPitch !== undefined ? input.appliedLook.headPitch : pitch;

  const face: Face = {
    man,
    tick: input.tick,
    step,
    shapes,
    eyes: look.eyes,
    ...(look.eyesOwn ? { eyesOwn: look.eyesOwn } : {}),
    head: { yaw: finalHeadYaw, pitch: finalPitch, roll: 0 },
    shoulders: look.shoulders,
    breath,
    blink,
    gaze: { point: look.point, held: look.held, away: look.away },
    line: { id: line.id, state: line.state, frame: line.frame, closed: line.closed, silent: line.file?.silent ?? false, mood: lineMood(line) },
    layers: { mouth: line.values && line.ease < 1 ? "line" : "live", lids: lineLook ? "line-look" : "live", ease: line.ease },
    ...(laughWeight > 0 ? { laughWeight } : {}),
    ...(act ? { act: { id: act.id, frame: act.frame } } : {}),
  };
  return tossing ? reaimFaceEyes(face, world, tick, c, input.seat, numbers) : face;
};

/**
 * B2125 (3) / B2093 (4): Re-aim a face's eyes and eye-look shapes for the head and shoulders yaw/pitch
 * actually drawn on the man (e.g. after `keptIn` and `lookEased` during a glass hold).
 */
export const reaimFaceEyes = (
  face: Face,
  world: Readonly<FaceInput["world"]>,
  tick: number,
  config: FaceInput["config"],
  seat?: FaceInput["seat"],
  head?: FaceInput["head"],
): Face => {
  const numbers = head ?? HEAD_NUMBERS_STATED;
  const look = lookAtTick(world, face.man, tick, config, seat, numbers, {
    headYaw: face.head.yaw,
    headPitch: face.head.pitch,
    shouldersYaw: face.shoulders.yaw,
  });
  const eyeLook: Record<string, number> = {};
  eyeShapes(look.eyes, numbers, eyeLook);
  const top = config.faces.checks.maxShapeValue;
  const shapes: Record<string, number> = { ...face.shapes };
  for (const name of Object.keys(shapes)) {
    if (isEyeLook(name)) {
      const v = eyeLook[name] ?? 0;
      shapes[name] = v > top ? top : v > 0 ? v : 0;
    }
  }
  const { eyesOwn: _was, ...rest } = face;
  return { ...rest, eyes: look.eyes, ...(look.eyesOwn ? { eyesOwn: look.eyesOwn } : {}), shapes };
};

/** B3302: Post-bound head and shoulders turn without computing lids, shapes, darts, or mouth. */
export interface FaceTurn {
  readonly head: Face["head"];
  readonly shoulders: Face["shoulders"];
}

/**
 * B3302: Read only the post-bound `head` and `shoulders` turn at one tick (no lids, shapes, breath, or mouth).
 * Matches `faceAt(input).head` and `faceAt(input).shoulders` while avoiding full face evaluation for pace reads.
 */
export const turnAt = (input: FaceInput): FaceTurn => {
  const { man, world, config: c } = input;
  const clock = clockNumbers(c);
  const per = clock.tickHz / clock.faceStepHz;
  const stepped = input.stepped !== false;
  const step = faceStep(clock, input.tick);
  const tick = stepped ? step * per : input.tick;
  const numbers = input.head ?? HEAD_NUMBERS_STATED;
  const look = lookAtTick(world, man, tick, c, input.seat, numbers, input.appliedLook);

  if (input.appliedLook && input.appliedLook.headPitch !== undefined) {
    return {
      head: { yaw: input.appliedLook.headYaw, pitch: input.appliedLook.headPitch, roll: 0 },
      shoulders: look.shoulders,
    };
  }

  const line = lineAt(input, c);
  const laughSound = input.laughSound ?? input.performance?.sound ?? line.file?.sound ?? input.lastPerformance?.sound ?? null;
  const { adds, headYaw, headPitch, laughSoundActive } = addsAt(world, man, tick, c, input.body, line, laughSound, input.wordlessStart);

  const headLine = stepped && input.tick !== tick ? lineAt({ ...input, tick }, c) : line;
  const accented = withHeadAccents(look.head.pitch + headPitch, input, tick, headLine);
  let pitch = withHairToss(accented, input, tick);

  if (input.seat) {
    const sf = input.seat.forward;
    const bodyDownPitch = Math.atan2(-sf[1], Math.hypot(sf[0], sf[2]));
    const laughCap = laughCapAt(input, tick, laughSoundActive);

    const rest = input.rest ?? restOf(man, c);
    const liveJaw = (rest.jawOpen ?? 0) + (adds.jawOpen ?? 0);
    let capJaw = liveJaw;
    if (!laughSoundActive && line.values && line.ease < 1) {
      let beatFloorJaw = 0;
      if (line.file && line.frame >= 0) {
        const perf = line.file;
        const firstWord = perf.words.length > 0 ? perf.words[0]![0] : perf.frames;
        const beats = perf.accents.filter((a) => a.kind === "beat" && a.frame < firstWord);
        if (beats.length >= 2) {
          const firstBeat = beats[0]!.frame;
          const lastBeat = beats[beats.length - 1]!.frame;
          const tailEnd = Math.min(firstWord - 10, lastBeat + 40);
          if (line.frame >= firstBeat && line.frame < tailEnd) {
            let best = beats[0]!;
            for (const b of beats) if (Math.abs(b.frame - line.frame) < Math.abs(best.frame - line.frame)) best = b;
            const nb = valuesAt(perf, best.frame);
            const dt = line.frame - lastBeat;
            const kJaw = line.frame <= lastBeat ? 1 : dt < 12 ? 0.5 * (1 + Math.cos((Math.PI * dt) / 12)) : 0;
            if (kJaw > 0) beatFloorJaw = kJaw * 0.35 * (nb.jawOpen ?? 0);
          }
        }
      }
      let mine = Math.max(line.values.jawOpen ?? 0, beatFloorJaw);
      if (mine > 0) {
        if (man === "Donnie") mine *= DONNIE_SPEECH_JAW_SCALE;
        else if (man === "Sal") mine = Math.max(mine * SAL_SPEECH_JAW_SCALE, beatFloorJaw);
      }
      capJaw = mine + (liveJaw - mine) * line.ease;
    }
    const wmForCap = world.men[man];
    if (stepped && wmForCap && wmForCap.lineSince % per !== 0 && (headLine.file || line.file)) {
      const l1 = lineAt({ ...input, tick: tick + per - 1 }, c);
      const j0 = headLine.values && headLine.ease < 1 ? (headLine.values.jawOpen ?? 0) : 0;
      const j1 = l1.values && l1.ease < 1 ? (l1.values.jawOpen ?? 0) : 0;
      capJaw = Math.max(liveJaw, j0, j1);
    }
    const capDeg = downHeadPitchCapDeg(man, capJaw, laughCap.active, laughCap.ease);
    const maxDown = capDeg * RAD - bodyDownPitch;
    if (capDeg < MAX_DOWN_HEAD_PITCH_DEG) {
      if (pitch > maxDown) pitch = maxDown;
    } else if (pitch > 0) {
      const clampedMax = Math.max(0, maxDown);
      if (pitch > clampedMax) pitch = clampedMax;
    }
  }

  let finalHeadYaw = input.appliedLook ? input.appliedLook.headYaw : look.head.yaw + headYaw;
  if (!input.appliedLook && input.seat && headYaw !== 0) {
    const bounds = seatHeadYawBounds(input.seat);
    if (bounds) {
      const total = finalHeadYaw + look.shoulders.yaw;
      if (total < bounds.lo || total > bounds.hi) {
        const clamped = total < bounds.lo ? bounds.lo : bounds.hi;
        const targetTotal = total + (clamped - total) * bounds.weight;
        finalHeadYaw = targetTotal - look.shoulders.yaw;
      }
    }
  }
  const finalPitch = input.appliedLook?.headPitch !== undefined ? input.appliedLook.headPitch : pitch;

  return {
    head: { yaw: finalHeadYaw, pitch: finalPitch, roll: 0 },
    shoulders: look.shoulders,
  };
};

/** The lids of a blink alone, for a test or a still: every shape at rest, the lids at their shut value. */
export const blinkFace = (input: Omit<FaceInput, "tick"> & { tick?: number }): Record<string, number> => {
  const face = faceAt({ ...input, tick: input.tick ?? 0 });
  const numbers = input.head ?? HEAD_NUMBERS_STATED;
  return { ...face.shapes, eyeBlinkLeft: numbers.blinkShutAt.left, eyeBlinkRight: numbers.blinkShutAt.right, eyeWideLeft: 0, eyeWideRight: 0 };
};

export { isBlink };
