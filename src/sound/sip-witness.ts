// Development only. A retrospective observation is NOT authority to play,
// append, or backdate a sound. The complete sip starts before its proof.
import type { ShowcaseConfig } from "../core/config";
import type { World } from "../core/world";
import { actFileOf, firstRowSince, hitsKnown } from "../faces/acts";
import { gesturesAt } from "../faces/gesture-cue";
import { liveOf } from "../faces/live";
import { MAN_SIP_L } from "../scenes/table/drinks";
import { carriedGlassOf, GLASS_ID } from "../scenes/table/glasshold";
import { tiltOf } from "../scenes/table/glass";
import { litresOf } from "../scenes/table/pour";
import { headDrawnAt } from "../scenes/vince/built/headdrawn";
import { ownDrawnAt, SIPS, TELL_WORD } from "../scenes/vince/built/played";
import { LINE } from "../talk/data";
import { nextLineTick, sirenDue, sirenStartTick } from "../talk/system";
import { finiteMouth } from "./line-mouth";
import { soundingSpanOf } from "./book";

export interface SipWitness {
  readonly cue: "F1.30";
  readonly since: number;
  readonly clip: string;
  readonly top: number;
  readonly liquid: number;
  readonly lastDrop: boolean;
  readonly litres: number;
  readonly lowers: number;
  readonly back: number;
  readonly recordedAt: number;
  readonly mouthAtTop: readonly number[];
  readonly playable: false;
}

const glassOf = (w: World) => w.things.list.find(g => g.id === GLASS_ID.Vince);
const men = ["Vince", "Sal", "Donnie"] as const;
const cue = "F1.30";

// Sample the state AT tick t. Systems stepping t first appear in state
// t+1 (including the drink debit and the already existing glass-down row).
// A gap, replacement, foreign action or interruption poisons this reader.
function reader(first: World, c: ShowcaseConfig, capture: boolean) {
  const actor = first.men.Vince, glass = glassOf(first), log = first.sound.events, seed = first.seed;
  const { actionSince: since, actionUntil: until, variant } = actor;
  const clip = `vince.action.sip.${variant + 1}`, row = SIPS[clip];
  const hz = c.clock.tickHz, k = hz / c.clock.puppetStepHz;
  const ease = Math.round(liveOf(c).lineEaseSeconds * hz);
  const half = since + Math.ceil((until - since) / 2);
  const script = LINE.get(cue), face = actFileOf(cue);
  const initial = glass?.data.fill;
  const valid = script?.speaker === "Vince" && script.kind === "sound" && script.spoken === "" &&
    !script.sound_id && face?.man === "Vince" && face.silent && row &&
    Number.isSafeInteger(since) && since >= 0 && first.tick === since &&
    Number.isSafeInteger(k) && k > 0 && until === since + row.steps * k &&
    typeof initial === "number" && initial > 0 && initial <= 1;
  let done = !valid, last = since - 1, step = -1, top = -1, lowers = -1, back = -1;
  let debit = -1, remaining = 0, mouth: readonly number[] = [];
  const stop = () => { done = true; return null; };

  return (w: World): SipWitness | null => {
    if (done || !row || !glass || typeof initial !== "number") return null;
    const t = w.tick, s = w.men.Vince, g = glassOf(w);
    if (!g || (!capture && (w !== first || s !== actor || g !== glass || w.sound.events !== log)) ||
        w.seed !== seed || t < last || t > last + 1 || !Number.isSafeInteger(t) ||
        s.action !== "sip" || s.actionSince !== since || s.actionUntil !== until || s.variant !== variant ||
        s.cut || !w.game.started || w.game.over || w.ui.screen !== "seated" ||
        w.game.happenings.some(e => e.kind === "player_left") ||
        g.kind !== "glass" || g.owner !== "Vince" || g.heldBy !== null || g.where !== "table" ||
        g.data.on !== "felt" || g.data.broken || !(tiltOf(g) < 0.25) ||
        w.things.list.filter(x => x.id === g.id).length !== 1 ||
        s.counter || s.catchMotion || s.replacingPick || s.carried.length || s.gesture ||
        s.tells.includes(TELL_WORD) || s.tellSince[TELL_WORD] != null ||
        w.game.view?.seats.Vince.tellsShowing.includes(TELL_WORD) ||
        (s.tellUntil[TELL_WORD]?.until ?? -Infinity) > t - ease ||
        hitsKnown(w, "Vince", t, ease + 1).length || actFileOf(cue) !== face) return stop();
    if (w.talk.started.length || w.talk.speaking.length || sirenDue(w) || sirenStartTick(w) !== null ||
        (nextLineTick(w) ?? Infinity) < since + row.back * k ||
        men.some(m => {
          const a = w.men[m], end = Math.max(a.lineUntil, a.faceLineUntil ?? 0);
          return a.lineId || a.faceLineId || (end > 0 && t < end + ease) ||
            firstRowSince(w, m, t - ease, t) !== null;
        })) return stop();
    const events = w.sound.events;
    // A serialized take has no live talk join. A passing siren can have
    // begun well before this action, outside the face release interval.
    if (t === since && events.some(e => {
      if (e.id !== "street.siren_pass" || e.action !== "play") return false;
      const span = soundingSpanOf(e.id, e.take);
      return !span || !(e.rate > 0) || t < e.tick + Math.ceil(hz * (span.seconds ?? span.end) / e.rate);
    })) return stop();
    for (let i = events.length - 1; i >= 0; i--) {
      const e = events[i]!;
      if (e.tick < t - ease) break;
      if (e.kind === "line" || e.id === "street.siren_pass" || e.id === cue || e.id === "vince.sip_swallow") return stop();
    }
    if (last === t) return null;
    last = t;
    const drawn = ownDrawnAt(s, t, k);
    if (drawn.as !== "PLAYS" || drawn.name !== clip || drawn.step !== Math.floor((t - since) / k)) return stop();
    const carried = carriedGlassOf(w, g, t, k);
    if (!!carried !== (drawn.step > row.grab && drawn.step < row.back)) return stop();
    if (t <= half) {
      if (g.data.manSip === since || g.data.fill !== initial) return stop();
    } else {
      if (t === half + 1) {
        if (!carried || top < 0 || lowers >= 0) return stop();
        remaining = Math.max(0, initial - MAN_SIP_L / litresOf(g.kind));
        debit = t - 1;
      }
      // Zero after a witnessed positive final sip is not an empty start.
      if (g.data.manSip !== since || g.data.fill !== remaining) return stop();
    }
    if (step !== drawn.step) {
      step = drawn.step;
      if (step === row.top) {
        const p = capture ? headDrawnAt(w, t, c).mouth : s.headDrawn?.mouth;
        if (!finiteMouth(p) || !carried) return stop();
        top = t;
        mouth = Object.freeze([...p]);
      } else if (step === row.lowers) {
        if (debit < 0 || !gesturesAt(w, "Vince", c).some(a => a.id === cue && a.since === t)) return stop();
        lowers = t;
      } else if (step === row.back) {
        if (lowers < 0 || carried) return stop();
        back = t;
      }
    }
    if (back < 0 || t !== back + 1) return null;
    done = true;
    const down = events.filter(e => e.tick >= since && e.id === "glass.down_felt" && e.source === "seat:Vince");
    if (down.length !== 1 || down[0]!.tick !== back || down[0]!.action !== "play" ||
        down[0]!.kind !== "sound" || down[0]!.silent || down[0]!.loop ||
        !finiteMouth(down[0]!.at) || !down[0]!.at.every((x, i) => x === g.p[i]) ||
        !(down[0]!.gain > 0 && down[0]!.gain <= 1)) return null;
    return Object.freeze({ cue, since, clip, top, liquid: debit, lastDrop: remaining === 0,
      litres: (initial - remaining) * litresOf(g.kind), lowers, back, recordedAt: t,
      mouthAtTop: mouth, playable: false });
  };
}

/** One private recorder per live join; repeated draws never issue another record. */
export function sipRecorder(c: ShowcaseConfig) {
  let current: ReturnType<typeof reader> | undefined, latest = -1;
  return (w: World): SipWitness | null => {
    if (w.men.Vince.action === "sip" && w.tick === w.men.Vince.actionSince && w.tick > latest) {
      latest = w.tick;
      current = reader(w, c, false);
    }
    return current?.(w) ?? null;
  };
}

/** Replay full states, not a flat event log. No live grant is carried over. */
export function recordedSip(states: Iterable<World>, c: ShowcaseConfig): SipWitness | null {
  let read: ReturnType<typeof reader> | undefined;
  for (const w of states) {
    if (w.mode !== "capture") return null;
    read ??= reader(w, c, true);
    const record = read(w);
    if (record) return record;
  }
  return null;
}
