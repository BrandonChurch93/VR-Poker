// world.men.<man>.headDrawn FOR VINCE AND DONNIE: WHERE A BUILT MAN'S HEAD IS DRAWN, summed when it is read (the
// lead's B2943 (2), B2948, B3017 (4) and B3338 (1), Dec 7 and 8, 2026).
//
// The old slice, world.men.<man>.head, is the stand-in puppet's head (src/scenes/sal/puppet/system.ts), not where
// the built man's head is drawn. The hands' head ball, the shop's clippers and aim and the table's fan read where
// his head IS. His system runs where no built file is held and no three.js is loaded, so this is his drawer's sum
// (src/scenes/<man>/built/man.ts, `drawAt`) done again from made numbers, in the drawer's own order:
//   1. the pose: what is drawn of him on the tick (src/scenes/men/drawn.ts, `drawnAt`, his own book; on a push's
//      clip whose first touch is late the step his reach draws: src/scenes/men/latestep.ts over head.json), laid on the
//      turns of the bones from the first to `chest` on every step of every performance (the arms' table, arms.json)
//      by the going-over's own rule (src/scenes/men/mix.ts); `neck`, `head` and the head's mount hang under `chest`
//      where the head's table has them (head.json: no performance of his file moves them);
//   2. the face player's turn of his head and shoulders (`faceAt`), asked twice as the drawer asks it (from where
//      his eyes stand on the pose, then from where they stand once the turn is laid), with the drawer's own work on
//      it: the bound of a sip's first step (Vince), the share a sip takes off, the pace of the shoulders' turn after
//      a change of action (`paceBeforeOf`, `walkOutPaceOf`, `joinedPaceOf`, ported line for line), and the
//      shoulders held at his body's whole step where the face is drawn smooth;
//   3. `applyBody`'s sum (the neck takes its share), the shoulders' yaw about `chest`, the breath's rise;
//   4. the middle of the box of his head's skin in the head root's own axes (head.json), carried by the mount.
// NOT IN IT (tests/men.headdrawn.test.ts prints how near it stands with these left out, and holds the bars):
//   - of the file of the line he says: its curves (his mouth) and a laugh's sound. Its nods and lifts on the head's
//     pitch and its beats on the breath ARE summed, from the head's table (`lines`): the system holds no line's file;
//   - of Donnie's laugh laid over the action he is in (src/scenes/men/laughover.ts; its turns of the spine ARE summed):
//     the less of it his drawer lays where an arm does not reach back to where the hand was.
// It takes nothing from the night's random streams and writes nothing: a function of the world and the tick.
import { clockNumbers, type ShowcaseConfig } from "../../core/config";
import type { ManState, Vec3 } from "../../core/world";
import { faceAt, turnAt } from "../../faces/face";
import { liveOf, seatHeadYawBounds } from "../../faces/live";
import type { Accent, Face, FaceWorld, HeadNumbers, Performance, Seat } from "../../faces/types";
import type { Character } from "../sal/puppet/character";
import { faceBodyOf, frameOf } from "../sal/puppet/pose";
import { BREATH_ACT_CHEST_M, BREATH_ACT_DIP_RAD, breathActAt } from "./breathact";
import { drawnAt, enteredAt, enteredBeforeAt, lateOfStartAt, SHOULDERS_BAND_MOST_RAD, shouldersBandAt, type Book, type Drawn } from "./drawn";
import { faceRowWorld, withBodyBreath } from "./facerow";
import { lateDrawn, type LateTable, type LateWorld } from "./latestep";
import { laidOverOf, type OverBefore } from "./laughs";
import { cardOnWay, riseInsideEase, sinceBodyStep, withShouldersHeld, yawKeptIn } from "./lookhold";
import { lookAsOf, lookEased, lookOffAt, lookOffsAt, lookPaced, PACE_BACK_STEPS, PACE_KEEP, paceKeeper, paceKeepTrim, paceKeepUnder, paceKeptSame, paceKeyOf, paceLookOf, walkSure, SIP_EASE_MINUS, SIP_EASE_PLUS, SIP_RELEASE, worldUnderLook, type LookOff, type PaceBack, type SipRow } from "./sip";

type Q = [number, number, number, number];

/** src/scenes/<man>/built/head.json, made by src/scenes/men/headtable.tool.ts. */
export interface HeadTable {
  about: string;
  /** The four files it was made from, each with its blob. */
  from: Record<string, string>;
  /** The bones from the first to `chest`, the first first. */
  spine: string[];
  neck: { at: number[]; q: number[] };
  head: { at: number[]; q: number[] };
  mount: { at: number[]; q: number[] };
  /** The middle and the half sizes of the box of his head's skin, in the head root's own axes, metres. */
  middleOwn: number[];
  halfM: number[];
  boxOf: string[];
  eyesOwn: { left: number[]; right: number[] };
  numbers: HeadNumbers;
  /** His sips' rows by the clip's name, as his drawer reads them from the clips as posed (his man.ts, `sips`). */
  sips: Record<string, SipRow>;
  roughApart: { middleM: number; halfM: number; boxOf: string[]; lateM: number };
  /** What his reach counts the late steps of a push's clip from (src/scenes/men/latestep.ts; `Reach.lateTable`). */
  late: LateTable;
  /** The frames a second of the lines' files `lines` was made from (faces.bakeHz). */
  linesHz: number;
  /**
   * The lines he says, by id (public/faces/<id>.json): the file's frames, then five numbers for each nod, lift and
   * beat of it in the file's order (the kind's place in LINE_ACCENT_KINDS, the frame, the amount, the rise, the fall).
   */
  lines: Record<string, number[]>;
}

/** The kinds of a line's accents the head's turn and the breath read (src/faces/face.ts; live.ts, `breathAt`). */
export const LINE_ACCENT_KINDS = ["nod", "lift", "beat"] as const;

/** What a man's scene gives the sum (src/scenes/<man>/built/headdrawn.ts). */
export interface HeadSpec {
  man: "Vince" | "Donnie";
  character: Character;
  book: Book;
  names: ReadonlySet<string>;
  /** The arms' table's bones (arms.json, `chain`): each one's name, its parent in the list and its place under it. */
  chain: { bones: readonly string[]; parent: readonly number[]; at: readonly (readonly number[])[] };
  table: HeadTable;
  /** True (Vince): the look's turn is taken off by the two shares of the shoulders' sides (his man.ts, `offs`). Else by the one (`off`). */
  sides: boolean;
  /** True (Vince): through a sip the look's whole turn stays inside the bound the face player gave on the sip's first step. */
  kept: boolean;
  /** "own" (Vince): his chest rises by his own stepped breath. "face" (Donnie): by the face player's. */
  breath: "own" | "face";
  /** True (Donnie): with the face in steps the shoulders are still held between his body's steps while a card is on its way to him. */
  cardHold: boolean;
  /** The clip his body plays for an action and variant of the puppet's (his played.ts, `playedFor`): the reach's later step of a push's clip is counted with it. */
  clipOf(action: string, variant: number): string | null;
  /**
   * Given (Donnie): his drawer lays a laugh over the action he is in (src/scenes/men/laughover.ts). `home`: the
   * performance whose first step the laugh's turns are counted from; `isLaugh`: whether a clip is one a laugh of his
   * plays; `clipOf`: the clip the laugh plays (his man.ts gives `laidOverOf` the same).
   */
  laughOver?: { home: string; isLaugh(name: string): boolean; clipOf(variant: number, was: Readonly<OverBefore> | null, k: number): string | null };
}

export interface HeadSumOptions {
  /** True: the face in steps of faces.stepHz. Left out or false: smooth, as the game's page draws it. */
  stepped?: boolean;
  /**
   * For a row: the baked faces of his lines, as the drawer is given them. Left out, as in his system: the nods, lifts
   * and beats of the head's table (`lines`), given to the face player as a file of the line that holds nothing else.
   */
  lines?: { get(id: string | null | undefined): Performance | null };
  /** For a row: the pose drawn in place of his book's (the reach's later step of a push's clip). */
  drawn?: Readonly<Drawn>;
  /** False: the breath act is not summed (src/scenes/men/breathact.ts), as his drawer's `breathAct: false`: for the tests. */
  breathAct?: false;
}

/** His head as drawn on a tick. `q`: the turn of the head's root in the room (x, y, z, w): +z where his face points before any look of the eyes, +y up, +x his left. */
export interface HeadSummed {
  p: Vec3;
  q: Q;
  halfM: Vec3;
  radiusM: number;
}

const UP: Vec3 = [0, 1, 0];
const NONE: Q = [0, 0, 0, 1];
const qMul = (a: Readonly<Q>, b: Readonly<Q>): Q => [
  a[0] * b[3] + a[3] * b[0] + a[1] * b[2] - a[2] * b[1],
  a[1] * b[3] + a[3] * b[1] + a[2] * b[0] - a[0] * b[2],
  a[2] * b[3] + a[3] * b[2] + a[0] * b[1] - a[1] * b[0],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const qTurn = (q: Readonly<Q>, v: Readonly<Vec3>): Vec3 => {
  const x = q[0], y = q[1], z = q[2], w = q[3];
  const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
const qAbout = (axis: Readonly<Vec3>, angle: number): Q => {
  const s = Math.sin(angle / 2);
  return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)];
};
const qBack = (q: Readonly<Q>): Q => [-q[0], -q[1], -q[2], q[3]];
const add = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
/** The short way from turn a to turn b by t (src/scenes/men/drawn.ts, `turnBetween`; three.js's slerp). */
const qBetween = (a: Readonly<Q>, b: Readonly<Q>, t: number): Q => {
  let bx = b[0], by = b[1], bz = b[2], bw = b[3];
  let cos = a[0] * bx + a[1] * by + a[2] * bz + a[3] * bw;
  if (cos < 0) { cos = -cos; bx = -bx; by = -by; bz = -bz; bw = -bw; }
  let ka = 1 - t, kb = t;
  if (cos < 0.999999) {
    const half = Math.acos(cos), sin = Math.sin(half);
    ka = Math.sin((1 - t) * half) / sin;
    kb = Math.sin(t * half) / sin;
  }
  const x = a[0] * ka + bx * kb, y = a[1] * ka + by * kb, z = a[2] * ka + bz * kb, w = a[3] * ka + bw * kb;
  const n = Math.hypot(x, y, z, w) || 1;
  return [x / n, y / n, z / n, w / n];
};
/** three.js's Euler "YXZ" of (pitch, yaw, roll): yaw about +y, then pitch about +x, then roll about +z. */
const qOfLook = (pitch: number, yaw: number, roll: number): Q => qMul(qMul(qAbout(UP, yaw), qAbout([1, 0, 0], pitch)), qAbout([0, 0, 1], roll));

/** src/scenes/men/reach.ts, `lookTickBefore` (that file loads three.js; tests/men.headdrawn.test.ts holds the two the same). */
export const lookTickBeforeOf = (s: { readonly actionSince: number; readonly lookSince?: number }): number => Math.max(s.lookSince ?? 0, s.actionSince - 1);

type Turned = { head: { yaw: number; pitch: number; roll: number }; shoulders: { yaw: number } };
type Bound = { lo: number; hi: number; weight: number };
type Pace = { before: number; band: number; sip: boolean; back?: PaceBack };
/** A pose laid: the place and the turn of `chest`, in the man's own axes, and the spine's own turns it was laid from. */
type Laid = { C: Vec3; Wc: Q; turns: readonly number[] };
/** A laugh's turns of the spine's bones (none for a bone the laugh does not turn) and how much of them is laid; under 0: taken off. */
type Over = { turns: readonly Q[]; size: number };
/** The bones of the spine a laugh laid over turns (src/scenes/men/laughover.ts, `TRUNK`; `neck` and `head` are still in every performance: the head's table). */
const LAUGH_TURNS: ReadonlySet<string> = new Set(["spine_1", "spine_2", "chest"]);
type Entered = { step: number; before: Drawn; from: Drawn };

export interface HeadSum {
  /** His head as drawn on `tick`, from the world as it stands. */
  at(world: Readonly<FaceWorld>, tick: number, c: ShowcaseConfig, o?: HeadSumOptions): HeadSummed;
  /** His head as drawn on the tick after `tick`, from the state of `tick` (what a system that steps before the men reads on its step to that tick). */
  next(world: Readonly<FaceWorld>, tick: number, c: ShowcaseConfig, o?: HeadSumOptions): HeadSummed;
  /** The half sizes and the least of them: the same on every tick. */
  size: { halfM: Vec3; radiusM: number };
  /** For a row: the pose the sum lays on `tick` (the clip and its step) and how much of a laugh it lays over it (0: none). */
  laidAt(world: Readonly<FaceWorld>, tick: number, c: ShowcaseConfig, o?: HeadSumOptions): { name: string; step: number; laugh: number };
}

export const makeHeadSum = (spec: HeadSpec): HeadSum => {
  const { man, book, names, table } = spec;
  const sips: ReadonlyMap<string, SipRow> = new Map(Object.entries(table.sips));
  // SCRATCH BUILD (B5891): the pace's keep of this one (src/scenes/men/sip.ts, `PACE_KEEP`).
  const paceKept = paceKeeper();
  // The share of the look's turn and of the breath's rise a sip takes off on a drawn pose (his man.ts, `off`), and
  // what is taken off the look's turn (`offs` for Vince: by the side of the shoulders' yaw; `off` for Donnie).
  const offOf = (d: Readonly<Drawn>): number => lookOffAt(sips, d, SIP_RELEASE[man]);
  const offsOf = (d: Readonly<Drawn>): number | LookOff => (spec.sides || SIP_RELEASE[man]?.headFall ? lookOffsAt(sips, d, SIP_EASE_PLUS[man], SIP_EASE_MINUS[man], SIP_RELEASE[man]) : offOf(d));
  // The bones from the first to `chest` in the arms' table: a straight way, each the next one's parent.
  const spine = table.spine.map((name) => spec.chain.bones.indexOf(name));
  spine.forEach((b, i) => {
    if (b < 0 || spec.chain.parent[b] !== (i === 0 ? -1 : spine[i - 1])) throw new Error(`${man}: the head's table's bone ${table.spine[i]} is not where the arms' table has it`);
  });
  const spineAt = spine.map((b) => spec.chain.at[b] as unknown as Vec3);
  const NECK_AT = table.neck.at as unknown as Vec3, NECK_Q = table.neck.q as unknown as Q;
  const HEAD_AT = table.head.at as unknown as Vec3, HEAD_Q = table.head.q as unknown as Q;
  const MOUNT_AT = table.mount.at as unknown as Vec3, MOUNT_Q = table.mount.q as unknown as Q;
  const MIDDLE = table.middleOwn as unknown as Vec3;
  const EYE_L = table.eyesOwn.left as unknown as Vec3, EYE_R = table.eyesOwn.right as unknown as Vec3;
  const EYE_HALF_M = Math.hypot(EYE_L[0] - EYE_R[0], EYE_L[1] - EYE_R[1], EYE_L[2] - EYE_R[2]) / 2;
  const half: Vec3 = [table.halfM[0]!, table.halfM[1]!, table.halfM[2]!];
  const size = { halfM: half, radiusM: Math.min(half[0], half[1], half[2]) };
  // THE LINE HE SAYS (the lead's B3455 (2), B3525 (2); Sal's the same way, src/scenes/sal/built/headdrawn.ts). His
  // drawer's face player is given the file of the line he says and lays its nods and lifts on his head's pitch and
  // its beats on his breath's depth. The sum opens no file: what the face player reads of a line's file for the
  // head's turn and the breath is numbers in the head's table (`lines`, made by headtable.tool.ts from
  // public/faces), given to it as a file of that line that holds nothing else. NOT in it: the line's curves (his
  // mouth) and the laugh's sound.
  const lineFiles = new Map<string, Performance | null>();
  const lineFileOf = (id: string | null | undefined, c: ShowcaseConfig): Performance | null => {
    if (!id) return null;
    let file = lineFiles.get(id);
    if (file !== undefined) return file;
    const row = table.lines?.[id];
    if (!row || row.length < 1) file = null;
    else {
      const hz = table.linesHz;
      const accents: Accent[] = [];
      for (let i = 1; i + 4 < row.length; i += 5) accents.push({ kind: LINE_ACCENT_KINDS[row[i]!]!, frame: row[i + 1]!, amount: row[i + 2]!, rise: row[i + 3]!, fall: row[i + 4]! });
      file = { v: 1, id, man, kind: "", silent: false, seconds: row[0]! / hz, hz, frames: row[0]!, timing: { from: "head.json", checked: false }, curves: {}, words: [], marks: [], steps: { hz: c.faces.stepHz, per: hz / c.faces.stepHz, picks: [] }, accents, mood: [], looks: [] };
    }
    lineFiles.set(id, file);
    return file;
  };

  // 1. THE POSE. The spine's own turns of a performance's step, four numbers a bone (the step kept inside the clip, as his `pose` keeps it).
  const ownOf = (name: string, step: number): readonly number[] | null => {
    const steps = book.stepsOf(name);
    const row = book.armsOf?.(name, steps === null ? step : Math.min(Math.max(step, 0), steps - 1));
    if (!row) return null;
    const out = new Array<number>(spine.length * 4);
    for (let i = 0; i < spine.length; i++) for (let c = 0; c < 4; c++) out[i * 4 + c] = row[spine[i]! * 4 + c]!;
    return out;
  };
  const at4 = (row: readonly number[], i: number): Q => [row[i * 4]!, row[i * 4 + 1]!, row[i * 4 + 2]!, row[i * 4 + 3]!];
  /** The spine's own turns of what is drawn: mix.ts's rule (the new step's, with what is left of the gap from `over` to `from` laid on). No bone of the spine is an arm's. */
  const turnsOf = (d: Readonly<Drawn>): readonly number[] => {
    const own = ownOf(d.name, d.step);
    if (!own) throw new Error(`${man}: the arms' table holds no step ${d.step} of ${d.name}`);
    if (!d.from || d.mix === undefined || d.mix >= 1) return own;
    const from = turnsOf(d.from);
    const left = 1 - Math.max(0, d.mix);
    const o = d.over ?? d;
    const same = o.name === d.name && o.step === d.step;
    const over = same ? null : ownOf(o.name, o.step);
    if (!same && !over) throw new Error(`${man}: the arms' table holds no step ${o.step} of ${o.name}`);
    const out = new Array<number>(own.length);
    for (let i = 0; i < spine.length; i++) {
      const q = over ? qMul(qBetween(NONE, qMul(at4(from, i), qBack(at4(over, i))), left), at4(own, i)) : qBetween(at4(own, i), at4(from, i), left);
      for (let c = 0; c < 4; c++) out[i * 4 + c] = q[c]!;
    }
    return out;
  };
  const laidOf = (d: Readonly<Drawn>): Laid => {
    const turns = turnsOf(d);
    let C: Vec3 = [spineAt[0]![0], spineAt[0]![1], spineAt[0]![2]];
    let W: Q = at4(turns, 0);
    for (let i = 1; i < spine.length; i++) {
      C = add(C, qTurn(W, spineAt[i]!));
      W = qMul(W, at4(turns, i));
    }
    return { C, Wc: W, turns };
  };

  // THE LAUGH LAID OVER THE ACTION HE IS IN (Donnie; src/scenes/men/laughover.ts, his man.ts): after the face's turn
  // is laid, each bone of the trunk takes the laugh's turn of it on its own turn (the clip's own turn of the bone
  // after its turn on the first step of his home performance), by the size laid; what the drawn pose still holds of
  // a laugh's clip (a going-over out of the laugh) comes off first by as much. His drawer then solves both arms back
  // to where the hands were and lays less where an arm does not reach (the most both wrists are held under): THAT IS
  // NOT SUMMED, the size is taken whole (tests/men.headdrawn.test.ts counts the ticks his drawer laid less).
  const lo = spec.laughOver;
  const inLaugh = table.spine.map((name) => LAUGH_TURNS.has(name));
  const homeTurns = lo ? ownOf(lo.home, 0) : null;
  const laughTurns = (name: string, step: number, clamped: boolean): Q[] | null => {
    const steps = book.stepsOf(name);
    if (!homeTurns || steps === null || !(steps > 0)) return null;
    const own = ownOf(name, clamped ? Math.min(steps - 1, Math.max(0, Math.floor(step))) : ((Math.floor(step) % steps) + steps) % steps);
    return own ? spine.map((_, i) => (inLaugh[i] ? qMul(qBack(at4(homeTurns, i)), at4(own, i)) : NONE)) : null;
  };
  const oversOf = (s: Readonly<ManState>, tick: number, k: number, d: Readonly<Drawn>, off: number): Over[] => {
    if (!lo || off >= 1) return [];
    const whole = laidOverOf(s as never, tick, k, (variant, was) => lo.clipOf(variant, was, k));
    if (!whole || !lo.isLaugh(whole.name) || !names.has(whole.name)) return [];
    const size = whole.size * (1 - Math.max(0, off));
    if (!(size > 0)) return [];
    const out: Over[] = [];
    if (d.from && d.mix !== undefined && d.mix < 1 && lo.isLaugh(d.from.name) && names.has(d.from.name)) {
      const share = 1 - Math.max(0, d.mix);
      const turns = share > 0 ? laughTurns(d.from.name, d.from.step, true) : null;
      if (turns) out.push({ turns, size: -share * Math.min(1, size / share) });
    }
    const turns = laughTurns(whole.name, whole.step, whole.held === true);
    if (turns) out.push({ turns, size });
    return out;
  };
  const laidBy = (turn: Readonly<Q>, size: number): Q => {
    const q = qBetween(NONE, turn, Math.min(1, Math.abs(size)));
    return size < 0 ? qBack(q) : q;
  };

  const at = (world: Readonly<FaceWorld>, tick: number, c: ShowcaseConfig, o: HeadSumOptions = {}, posed?: Readonly<Drawn>, said?: { name: string; step: number; laugh: number }): HeadSummed => {
    const s = world.men[man];
    const clock = clockNumbers(c);
    const k = clock.tickHz / clock.puppetStepHz;
    const stepped = o.stepped === true;
    const share = liveOf(c).neckShare;
    // The seat: where he sits and which way he faces, as `seat<Man>` lays the built man.
    const fr = frameOf(man, c);
    const seatTurn = qAbout(UP, Math.atan2(fr.f[0], fr.f[2]));
    const toRoom = (v: Readonly<Vec3>): Vec3 => add(qTurn(seatTurn, v), [fr.seat[0], fr.seat[1], fr.seat[2]]);

    /** 3. The mount's place and turn on a pose with a face's turn laid (applyBody's sum, the shoulders' yaw about `chest`) and the chest risen; the man's own axes. */
    const stand = (l: Laid, face: Turned | null, riseM: number): { M: Vec3; Wm: Q } => {
      const N = add(l.C, qTurn(l.Wc, NECK_AT));
      let Wn = qMul(l.Wc, NECK_Q);
      let Wh = qMul(Wn, HEAD_Q);
      if (face) {
        const turn = qOfLook(face.head.pitch, face.head.yaw, face.head.roll);
        Wh = qMul(turn, Wh);
        Wn = qMul(qBetween(NONE, turn, share), Wn);
      }
      const H = add(N, qTurn(Wn, HEAD_AT));
      let M = add(H, qTurn(Wh, MOUNT_AT));
      let Wm = qMul(Wh, MOUNT_Q);
      if (face && face.shoulders.yaw !== 0) {
        const yaw = qAbout(UP, face.shoulders.yaw);
        M = add(l.C, qTurn(yaw, sub(M, l.C)));
        Wm = qMul(yaw, Wm);
      }
      return { M: [M[0], M[1] + riseM, M[2]], Wm };
    };
    /**
     * The same with a laugh laid over: every bone of the spine keeps its own turn (`chest` the one it has once the
     * shoulders' yaw is on top of it) and takes the laugh's after it; what hangs over `chest` goes with `chest`.
     */
    const standOver = (l: Laid, face: Turned, riseM: number, overs: readonly Over[]): { M: Vec3; Wm: Q } => {
      if (overs.length === 0) return stand(l, face, riseM);
      const a = stand(l, face, 0);
      const chestWas = qMul(qAbout(UP, face.shoulders.yaw), l.Wc);
      const back = qBack(chestWas);
      const over = sub(a.M, l.C);
      const last = spine.length - 1;
      let P: Vec3 = [spineAt[0]![0], spineAt[0]![1], spineAt[0]![2]];
      let was: Q = NONE;
      let W: Q = NONE;
      for (let i = 0; i <= last; i++) {
        const own = at4(l.turns, i);
        if (i > 0) P = add(P, qTurn(W, i === last ? add(spineAt[i]!, qTurn(qBack(was), [0, riseM, 0])) : spineAt[i]!));
        let q = i === last ? qMul(qBack(was), chestWas) : own;
        for (const o of overs) q = qMul(q, laidBy(o.turns[i]!, o.size));
        W = qMul(W, q);
        was = qMul(was, own);
      }
      if (last === 0) P = [P[0], P[1] + riseM, P[2]];
      return { M: add(P, qTurn(W, qTurn(back, over))), Wm: qMul(W, qMul(back, a.Wm)) };
    };
    const eyesOf = (a: { M: Vec3; Wm: Q }): Vec3 => {
      const l = add(a.M, qTurn(a.Wm, EYE_L)), r = add(a.M, qTurn(a.Wm, EYE_R));
      return toRoom([(l[0] + r[0]) / 2, (l[1] + r[1]) / 2, (l[2] + r[2]) / 2]);
    };

    // 2. THE FACE PLAYER, as his man.ts asks it (`faceOf` there).
    const rowWorld = faceRowWorld(world, man);
    const told = faceBodyOf(s, tick, world.seed, spec.character, c, stepped);
    const body = { puff: told.puff, smile: told.smile, brow: told.brow, ...(s.action === "laugh" ? { laugh: { since: s.actionSince, until: s.actionUntil, open: told.mouthOpen } } : {}) };
    const keptIn = (f: Face, held: Bound | null): Face => {
      if (!held) return f;
      const total = f.head.yaw + f.shoulders.yaw;
      if (total >= held.lo && total <= held.hi) return f;
      const kept = yawKeptIn(f.head.yaw, f.shoulders.yaw, held);
      return { ...f, head: { ...f.head, yaw: kept.head }, shoulders: { yaw: kept.shoulders } };
    };
    const eased = (f: Face, offNow: number | LookOff, pace: Pace | null): Face =>
      !pace ? lookEased(f, offNow) : pace.sip ? lookEased(lookPaced(f, pace.before, pace.band, pace.back), offNow) : lookPaced(lookEased(f, offNow), pace.before, pace.band, pace.back);
    // `alone`: the turn alone is asked (the faces' `turnAt`: the head's and the shoulders' turn of `faceAt`), for a
    // read of which nothing but the turn is kept (the pace's reads back); what comes back has no more than the turn.
    // TRIAL (B5691 (1); src/scenes/men/sip.ts, `lookAsOf`): the look a read is made under, where it is not the slice's own.
    let lookThen: Readonly<ManState> | null = null;
    const faceOn = (l: Laid, tickAt: number, offNow: number | LookOff, held: Bound | null = null, pace: Pace | null = null, alone = false): Face => {
      const ask = (w: Readonly<FaceWorld>, seat: Seat): Face =>
        (alone ? (turnAt as (input: Parameters<typeof faceAt>[0]) => Face) : faceAt)({
          man,
          world: worldUnderLook(w, man, lookThen),
          tick: tickAt,
          config: c,
          performance: (o.lines ? o.lines.get(w.men[man].lineId) : lineFileOf(w.men[man].lineId, c)) ?? null,
          lastPerformance: (o.lines ? o.lines.get(w.men[man].lastLineId) : lineFileOf(w.men[man].lastLineId, c)) ?? null,
          seat,
          body,
          stepped,
          head: table.numbers,
        });
      const read = (seat: Seat): Face => (rowWorld === world ? ask(world, seat) : alone ? ask(rowWorld, seat) : withBodyBreath(ask(rowWorld, seat), ask(world, seat)));
      const first = stand(l, null, 0);
      const firstTurn = qMul(seatTurn, first.Wm);
      // The first read is eased as his drawer's is (the lead's B4078 (1)): where his head and neck have a share of
      // their own (`head`; Donnie, src/scenes/donnie/built/man.ts, `faceOf`, B3938) it takes the shoulders' share for
      // the head too, and the second read, the one summed, the head's own. A man with none: the shares as given.
      const firstOff = typeof offNow === "number" || offNow.head === undefined ? offNow : offNow.off;
      // (The first read is paced by the band alone, as the steps read back are; the walk is laid on the read that is drawn.)
      let face = eased(keptIn(read({ eyes: eyesOf(first), forward: qTurn(firstTurn, [0, 0, 1]), up: qTurn(firstTurn, [0, 1, 0]) }), held), firstOff, pace && pace.back ? { before: pace.before, band: pace.band, sip: pace.sip } : pace);
      // Asked a second time from where his eyes stand once the neck, the head and the shoulders have taken their turns.
      const second = stand(l, face, 0);
      const frame = qMul(qMul(seatTurn, second.Wm), qBack(qOfLook(face.head.pitch, face.head.yaw + face.shoulders.yaw, 0)));
      face = eased(keptIn(read({ eyes: eyesOf(second), forward: qTurn(frame, [0, 0, 1]), up: qTurn(frame, [0, 1, 0]), eyeHalfM: EYE_HALF_M }), held), offNow, pace);
      return face;
    };
    /** The bound the face player gives on the pose of a sip's first step (Vince; his man.ts, `boundOn`). */
    const boundOn = (name: string): Bound | null => {
      if (!spec.kept) return null;
      const a = stand(laidOf({ name, step: 0, as: "PLAYS" }), null, 0);
      const turn = qMul(seatTurn, a.Wm);
      return seatHeadYawBounds({ eyes: eyesOf(a), forward: qTurn(turn, [0, 0, 1]), up: qTurn(turn, [0, 1, 0]) });
    };
    const isSip = (d: Readonly<Drawn>): boolean => d.as === "PLAYS" && sips.has(d.name);
    const enteredOf = (st: Readonly<ManState>): Entered | null => enteredAt(book, st, k, names);

    // THE PACE OF THE SHOULDERS' TURN AFTER A CHANGE OF ACTION: his man.ts's three, line for line; where they pose a
    // step and read the face on it, the pose is laid here (`laidOf`) and the face asked on it (`faceOn`).
    const paceBeforeUnder = (st: Readonly<ManState>, entered: Entered, sip: boolean, heldNow: Bound | null, deep = 1): number => {
      const was = entered.from;
      const cameIn = enteredBeforeAt(book, st, k, names);
      let paceWas: Pace | null = null;
      const wasSip = isSip(was);
      const heldWas = wasSip && was.step > 0 ? boundOn(was.name) : null;
      if (cameIn) {
        let exact = false;
        const prev = st.before;
        if (deep > 0 && prev && cameIn.known) {
          const long = st.beforesLong && st.beforesLong.length > 0 && st.beforesLong[0]!.since === prev.since && st.beforesLong[0]!.action === prev.action ? st.beforesLong : null;
          const under = long ? long.slice(1) : st.befores ? st.befores.slice(1) : [];
          if (under.length > 0) {
            const stPrev = { ...st, action: prev.action, variant: prev.variant, actionSince: prev.since, lineAtStart: prev.line, lineSinceAtStart: prev.lineSince, before: under[0]!, befores: under, beforesLong: long ? long.slice(1) : st.beforesLong } as Readonly<ManState>;
            const enteredPrev = enteredOf(stPrev);
            if (enteredPrev) {
              const out = walkOutPaceOf(stPrev, enteredPrev, was);
              const stepsPrev = Math.floor((st.actionSince - 1 - prev.since) / k) + 1;
              paceWas = out !== undefined ? out : (joinedPaceOf(stPrev, enteredPrev, stepsPrev, wasSip, deep - 1) ?? { before: paceBeforeOf(stPrev, enteredPrev, wasSip, heldWas, deep - 1), band: cameIn.band, sip: wasSip });
              exact = true;
            }
          }
        }
        if (!exact) {
          const tickAt = Math.min(lookTickBeforeOf(st), lookTickBeforeOf({ actionSince: cameIn.since, lookSince: st.lookSince }));
          paceWas = { before: faceOn(laidOf(cameIn.before), tickAt, wasSip ? 0 : offsOf(cameIn.before), heldWas).shoulders.yaw, band: cameIn.band, sip: wasSip };
        }
      }
      // The turn before is read as it was drawn (the lead's B4690 (1), Dec 8, 2026; the men's man.ts, `paceBeforeOf`): joined smooth, at his body's last whole step of then.
      const lookTick = lookTickBeforeOf(st);
      const stepFrom = lookTick >= st.actionSince ? st.actionSince : st.before ? st.before.since : lookTick;
      const heldTick = stepped ? lookTick : lookTick - sinceBodyStep(lookTick, stepFrom, k);
      return faceOn(laidOf(was), heldTick, sip || entered.step > 0 ? 0 : offsOf(was), heldNow ?? heldWas, paceWas).shoulders.yaw;
    };
    // TRIAL (B5691 (1)): THE TURN BEFORE UNDER THE LOOK THAT WAS ON THEN. Where the look began on or after the action's
    // first tick and the slice keeps the look that was on at the tick before it, the turn "before" is read on that tick under
    // that look (the action before paced as it was under it), so it no longer changes when the look does. Where the list
    // holds no such look, the read is as it was.
    const paceBeforeOf = (st0: Readonly<ManState>, entered: Entered, sip: boolean, heldNow: Bound | null, deep = 1): number => {
      const stThen = st0.actionSince >= 1 && st0.lookSince > st0.actionSince - 1 ? lookAsOf(st0, st0.actionSince - 1) : null;
      const st = stThen ?? st0;
      const lookKeep = lookThen;
      lookThen = st.lookSince === s.lookSince ? null : st;
      try {
        return paceBeforeUnder(st, entered, sip, heldNow, deep);
      } finally {
        lookThen = lookKeep;
      }
    };
    const walkOutPaceOf = (st: Readonly<ManState>, entered: Entered, d: Readonly<Drawn>): Pace | null | undefined => {
      const was = entered.from;
      const row = d.as === "PLAYS" ? sips.get(d.name) : undefined;
      if (!row || entered.step <= 0 || was.as !== "PLAYS" || was.name !== d.name || !(d.step < was.step) || !(d.step < row.grab)) return undefined;
      let sipAt = -1;
      for (let j = 0; st.befores && j < st.befores.length && sipAt < 0; j++) {
        const b = st.befores[j]!;
        if (b.action !== "sip") continue;
        const late = lateOfStartAt(book, st, b.since, k, names);
        if (late !== null && b.since + late < (j === 0 ? st.actionSince : st.befores[j - 1]!.since)) sipAt = j;
      }
      const first = sipAt > 0 ? st.befores![sipAt - 1]! : null;
      const stSip: Readonly<ManState> = first
        ? ({ ...st, action: first.action, variant: first.variant, actionSince: first.since, lineAtStart: first.line, lineSinceAtStart: first.lineSince, before: st.befores![sipAt]!, befores: st.befores!.slice(sipAt), beforesLong: st.beforesLong ? st.beforesLong.filter((b) => b.since < first.since) : st.beforesLong } as Readonly<ManState>)
        : st;
      const cameIn = enteredBeforeAt(book, stSip, k, names);
      if (!cameIn) return null;
      const heldWas = was.step > 0 ? boundOn(was.name) : null;
      const tickAt = Math.min(lookTickBeforeOf(st), lookTickBeforeOf({ actionSince: cameIn.since, lookSince: st.lookSince }));
      const before = faceOn(laidOf(cameIn.before), tickAt, 0, heldWas).shoulders.yaw;
      const band = shouldersBandAt(d.step + 1);
      return band < SHOULDERS_BAND_MOST_RAD ? { before, band, sip: true } : null;
    };
    const joinedPaceOf = (st: Readonly<ManState>, entered: Entered, steps: number, sip: boolean, deep = 1): Pace | undefined => {
      if (!(entered.step > 0) || !(steps > entered.step)) return undefined;
      const d = entered.before;
      const sipWas = isSip(d);
      const heldWalk = sipWas && d.step > 0 ? boundOn(d.name) : null;
      const bandWalk = shouldersBandAt(entered.step);
      const out = walkOutPaceOf(st, entered, d);
      const walkPace: Pace | null = out !== undefined ? out : bandWalk < SHOULDERS_BAND_MOST_RAD ? { before: paceBeforeOf(st, entered, sipWas, heldWalk, deep), band: bandWalk, sip: sipWas } : null;
      // The turn before the join's step is read as it was drawn too (the lead's B4799 (3), Dec 9, 2026; the men's man.ts, `joinedPaceOf`): joined smooth, at his body's last whole step of then.
      const joinTick = lookTickBeforeOf({ actionSince: st.actionSince + entered.step * k, lookSince: st.lookSince });
      const heldJoinTick = stepped ? joinTick : joinTick - sinceBodyStep(joinTick, st.actionSince, k);
      const before = faceOn(laidOf(d), heldJoinTick, 0, heldWalk, walkPace).shoulders.yaw;
      return { before, band: shouldersBandAt(steps - entered.step), sip };
    };

    const now = drawnAt(book, s, tick, k, names);
    // What is drawn of him: his book's pose on the step his reach draws (a push's clip whose first touch is late).
    const drawn = o.drawn ?? lateDrawn(table.late, world as unknown as LateWorld, s, posed ?? now, spec.clipOf, (of) => enteredAt(book, of, k, names));
    const laid = laidOf(drawn);
    const off = offOf(now);
    const offs = offsOf(now);
    const held = sips.has(now.name) && now.step > 0 ? boundOn(now.name) : null;
    let pace: Pace | null = null;
    const steps = Math.floor((tick - s.actionSince) / k) + 1;
    const band = shouldersBandAt(steps);
    const entered = band < SHOULDERS_BAND_MOST_RAD ? enteredOf(s) : null;
    if (entered) {
      const sip = isSip(now);
      const out = walkOutPaceOf(s, entered, now);
      pace = out !== undefined ? out : (joinedPaceOf(s, entered, steps, sip) ?? { before: paceBeforeOf(s, entered, sip, held), band, sip });
      // No drawn step longer than its pace (the lead's B5537 (3), Dec 9, 2026; `lookPaced`, sip.ts), as his man.ts hands
      // it: the band's turn on the action's drawn steps behind this one, each on its own pose at its own whole-step
      // tick with its own band, the turn alone asked. Not on a step of a cut sip's walk home (the sip's own steps).
      const paceStep = entered.step > 0 && steps > entered.step ? steps - entered.step : steps;
      if (out === undefined && pace && !(entered.step > 0 && steps <= entered.step)) {
        const turns: number[] = [];
        const paces: number[] = [];
        let far = paceStep;
        const keep = paceKeepUnder(paceKept, paceKeyOf(s, world.seed, `sum ${stepped ? "stepped" : "smooth"}${o.breathAct === false ? " no breath act" : ""}${o.lines ? " lines given" : ""}`), o.lines ?? c);
        for (let i = 1; i <= PACE_BACK_STEPS[man] && paceStep - i >= 1; i++) {
          const wasTick = s.actionSince + (steps - 1 - i) * k;
          // TRIAL (B5691 (1)): a step before the look's change is read under the look that was on then, where the turn before was too.
          const sWas = s.lookSince > wasTick ? (s.actionSince >= 1 && lookAsOf(s, s.actionSince - 1) ? lookAsOf(s, wasTick) : null) : s;
          if (!sWas) break;
          const bandWas = shouldersBandAt(paceStep - i);
          // SCRATCH BUILD (B5891; src/scenes/men/sip.ts, `PACE_KEEP`): the step's answer of an earlier drawing, where it was read under the same; else asked fresh as before and kept.
          const lookWas = keep ? paceLookOf(sWas) : "";
          const was = keep?.get(wasTick);
          let turn: number | null = null;
          if (paceKeptSame(was, pace.before, bandWas, sip, lookWas)) {
            turn = was.turn;
            PACE_KEEP.kept++;
          } else {
            const nowWas = drawnAt(book, s, wasTick, k, names);
            if (isSip(nowWas) === sip) {
              const drawnWas = lateDrawn(table.late, world as unknown as LateWorld, s, nowWas, spec.clipOf, (of) => enteredAt(book, of, k, names));
              const heldWas = sips.has(nowWas.name) && nowWas.step > 0 ? boundOn(nowWas.name) : null;
              lookThen = sWas === s ? null : sWas;
              try {
                turn = faceOn(laidOf(drawnWas), wasTick, sip ? 0 : offsOf(nowWas), heldWas, { before: pace.before, band: bandWas, sip }, true).shoulders.yaw;
              } finally {
                lookThen = null;
              }
            }
            if (keep) {
              keep.set(wasTick, { turn, before: pace.before, band: bandWas, sip, look: lookWas });
              PACE_KEEP.fresh++;
            }
          }
          if (turn === null) break;
          turns.unshift(turn);
          paces.unshift(bandWas - shouldersBandAt(paceStep - i - 1));
          far = paceStep - i;
          // TRIAL OF ITS OWN (B5759; src/scenes/men/sip.ts, `walkSure`): THE SURE STOP. Before the look's change the walk stops where no older step can change the turn.
          if (sWas !== s && far > 1 && walkSure(pace.before, shouldersBandAt(far - 1), turns, paces)) break;
        }
        if (keep) paceKeepTrim(keep, s.actionSince + (steps - 1 - PACE_BACK_STEPS[man]) * k);
        if (turns.length > 0) {
          const back: PaceBack = { from: far === 1 ? pace.before : turns[0]!, turns, paces, pace: Math.max(0, pace.band - shouldersBandAt(paceStep - 1)) };
          pace = { ...pace, back };
          PACE_KEEP.tap?.push(back);
        }
      }
    }
    let face = faceOn(laid, tick, offs, held, pace);
    // His body reads his face at its own whole step (the lead's B2864): between two steps of his body the shoulders' yaw (and Donnie's breath) is his face's of his body's last step.
    const gone = sinceBodyStep(tick, s.actionSince, k);
    if (gone > 0 && (!stepped || (spec.cardHold && cardOnWay(world, man)))) {
      const then = faceOn(laid, tick - gone, offs, held, pace);
      face = withShouldersHeld(face, then.shoulders.yaw, table.numbers, c);
      if (!stepped && spec.breath === "face") face = withBodyBreath(face, then);
    }
    // A sip begun inside a look's ease (the lead's B4922 (3), B4933; lookhold.ts, `riseInsideEase`), for a man whose
    // head and neck rise by a list of their own: as his man.ts draws it.
    if (SIP_RELEASE[man]?.headRise && now.as === "PLAYS" && riseInsideEase(world, man, s, now.step, sips.get(now.name), c)) {
      face = { ...face, head: faceOn(laid, s.actionSince, offs, held, pace).head };
    }
    // The breath act (the lead's B4069 (4); src/scenes/men/breathact.ts), as his drawer lays it: the head's dip on top of
    // the face's own pitch, the chest's sink with the breath's rise; through a sip taken off by the sip's share.
    const breathAct = o.breathAct === false ? 0 : breathActAt(s.lineId, s.lineSince, tick, k, clock.tickHz) * (1 - Math.min(1, Math.max(0, off)));
    if (breathAct > 0) face = { ...face, head: { ...face.head, pitch: face.head.pitch + BREATH_ACT_DIP_RAD * breathAct } };
    const idle = spec.character.idle;
    const breath =
      spec.breath === "own"
        ? Math.sin((2 * Math.PI * ((Math.floor(tick / k) * k) / clock.tickHz)) / idle.breathSeconds)
        : Math.max(-2, Math.min(2, face.breath.chest * face.breath.depth));
    const overs = oversOf(s, tick, k, drawn, off);
    if (said) {
      said.name = drawn.name;
      said.step = drawn.step;
      said.laugh = overs.length > 0 ? overs[overs.length - 1]!.size : 0;
    }
    const end = standOver(laid, face, idle.breathM * breath * (1 - Math.min(1, off)) + BREATH_ACT_CHEST_M * breathAct, overs);
    const q = qMul(seatTurn, end.Wm);
    const n = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
    return { p: toRoom(add(end.M, qTurn(end.Wm, MIDDLE))), q: [q[0] / n, q[1] / n, q[2] / n, q[3] / n], halfM: [half[0], half[1], half[2]], radiusM: size.radiusM };
  };

  return {
    at: (world, tick, c, o) => at(world, tick, c, o),
    // Where the state says his action is over on the tick after, his step starts another there (at the least his
    // rest) and the drawer goes over to it from the pose he is in: the state of `tick` alone would say the new pose
    // at once. So there the pose of `tick` is held, with the face of the tick after (as Sal's `headDrawnNextAt`).
    next: (world, tick, c, o) => {
      const s = world.men[man];
      const clock = clockNumbers(c);
      const over = s.action !== "idle" && tick + 1 >= s.actionUntil;
      return at(world, tick + 1, c, o, over ? drawnAt(book, s, tick, clock.tickHz / clock.puppetStepHz, names) : undefined);
    },
    size,
    laidAt: (world, tick, c, o) => {
      const said = { name: "", step: 0, laugh: 0 };
      at(world, tick, c, o, undefined, said);
      return said;
    },
  };
};
