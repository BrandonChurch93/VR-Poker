// A MAN'S HAND IS KEPT OUT OF THE TABLE ON THE STEPS OF A CLIP WHOSE FILE HAS IT IN IT
// (the lead's B8024 (4)(i), Dec 15, 2026: "the hands under the table top at a top up").
//
// Vince's and Donnie's top-up clips, as their files hold them, take the right hand through the table: MEASURED
// on the rough bodies at 07307998, as drawn (src/scenes/men/topuphands.tool.ts): Vince's hand to 41.1 mm under
// the top on 17 of 26 steps; Donnie's to 199.4 mm on 15 of 21, every point of it on two (he goes down to his
// pocket through the rail and comes up through the felt). The bodies' making is not here to make them again, so
// the hand's WAY is moved where it is drawn, as the reach moves it for a push (src/scenes/men/reach.ts):
//
//   - `tableguard.rows.ts` holds, for each such clip and each of its steps, how far the wrist is moved, in the
//     man's own frame (metres). It is made by `npx tsx src/scenes/men/tableguard.tool.ts --write` from the body
//     files: the least moves, going evenly from step to step, with which no point of the hand's skin is under the
//     table's top inside its edge on any step, on either tier, and no step of the wrist is longer than the bar's.
//     The first and the last step of a clip are not moved (but see AN END below): a clip is come into and left
//     as it always was.
//   - `makeGuard(...).mark(drawn)` is called by the man's `drawAt` before the shoulders' turn and the breath are
//     laid on the chest, `apply(drawn)` after them: two bones are turned (`upper_arm_R`, `forearm_R`: reach.ts,
//     `solveArm`) so the wrist stands that much off where the POSE ALONE has it (on a moved step the hand does
//     not ride the breath or the look: it is where the rows were measured), and the hand keeps its turn.
//
// BOTH HANDS, AND EVERY CLIP (Dec 15, 2026, after (i)). The top up was not the only clip: MEASURED on a whole night as
// drawn (seed 1987, rough, every 4th tick): a hand of Vince's under the top on 2,315 of 30,577 reads and of Donnie's
// on 1,431, to 68.6 mm (Vince's check) and 67.1 mm (Donnie showing his cards), in the clips of the check, the fold,
// the ask for cards, the pull of the pot, the show, the lean back and Donnie's laugh. The rows now hold every clip
// of the two files whose hand is under the top on a step between its first and last (the right hand of a push clip
// is not here: the reach lays it at his money), and a clip may hold a row for each hand (`other`).
//
// THE BREATH (the lead's B8039 (2): "Vince's resting hand ... under the top with his breath"). A hand that rests on
// the rail hangs from the chest, and the breath's sink of the chest took it down with it: MEASURED on the same night,
// Vince's right hand under the rail's top on 2,022 of 30,577 reads after the rows above, to 3.6 mm (his rest stands
// 3.9 mm over the rail in the file; his breath sinks the chest 4 mm, his breath act 4 more). `tableguard.near.ts`
// holds how far each hand's lowest point stands over the top on each step as the file has it, where that is little
// (the rail's top taken from 30 mm inside the felt's edge: the look's turn of the shoulders carries a hand along).
// A hand with 6 mm of room or less is HELD ALONG THE TOP where the pose alone has it, and turned as there
// (`NEAR_HOLD_M`, `holdOf`): a hand that lies at the rail is not carried along it by the look. Up to 12 mm it is
// held by a share. Up and down it rides the breath as it did, as far down as its room goes: what a sink has no
// room for is lifted off, and never more than the hand has sunk. With no sink and no turn a pose is the file's own.
// A hand with more room rides the chest as it did.
//
// AN END THE FILE HAS UNDER THE TOP: Vince's check begins 2.4 mm under the rail's top, his fold 0.2 mm, his swap of
// cards 0.3 mm. Those first steps alone are lifted straight up (2.9, 0.8, 0.9 mm: the tool says which); every other
// first and last step is where the file has it.
//
// A going-over out of such a clip (he is cut in his top up) keeps what is left of the move with the gap it
// fades (src/scenes/men/drawn.ts, `Drawn.from` and `mix`), so the hand does not jump back at the cut.
// Nothing is kept from one drawing to the next: a still at any tick shows what the running page shows.
import * as THREE from "three";
import type { Drawn } from "./drawn";
import { solveArm } from "./reach";
import { TABLE_NEAR_ROWS } from "./tableguard.near";
import { TABLE_GUARD_ROWS } from "./tableguard.rows";

export type GuardSide = "L" | "R";
/** One hand's row: the wrist's move on each step of a clip, in the man's own frame, metres. */
export interface GuardRow { readonly side: GuardSide; readonly steps: readonly (readonly [number, number, number])[] }
/** By clip: the side whose arm is moved and the wrist's move on each step; `other`: the other hand's row where both are moved. */
export type GuardRows = Readonly<Record<string, GuardRow & { readonly other?: GuardRow }>>;

/** By clip and hand: how far the hand's lowest point stands over the table's top on each step as the file has it, metres; null: far. */
export type NearRows = Readonly<Record<string, Partial<Record<GuardSide, readonly (number | null)[]>>>>;
/** What a hand lifted off a sink is left over the top, metres. */
export const NEAR_OVER_M = 0.0005;
/**
 * A hand with this much room over the top or less is held along the top where the pose alone has it, and turned as
 * there: a hand that lies at the rail is not carried by the look's turn of the shoulders (MEASURED: that turn
 * carries Vince's resting hand 17 to 20 mm along the rail, onto points of it the file never had it over). With up
 * to twice this much room it is held by a share, evenly less; with more it rides as it did.
 */
export const NEAR_HOLD_M = 0.006;
/** The share of a hand with `roomM` over the top that is held where the pose alone has it (0 to 1). */
export const holdOf = (roomM: number): number => Math.max(0, Math.min(1, (2 * NEAR_HOLD_M - roomM) / NEAR_HOLD_M));

export interface Guard {
  /** The clips it has rows for. */
  readonly clips: readonly string[];
  /** The wrist's move for what is drawn, in the man's own frame, metres, of `side` or else of the first hand moved (the right before the left); null: none. */
  moveOf(d: Readonly<Drawn>, side?: GuardSide): { side: GuardSide; by: THREE.Vector3 } | null;
  /**
   * Reads where each moved wrist stands in the pose alone, before the look's turn of the shoulders and the breath are
   * laid on the chest. Called with the bones as `d` poses them; `apply` then sets the wrist from this place, so that
   * on a moved step the hand is where the rows were measured whatever the breath and the look are doing.
   */
  mark(d: Readonly<Drawn>): void;
  /**
   * Lays the moves on the bones as they stand. A hand near the top is held along it where `mark` read it; one that
   * has sunk under where the pose alone has it (the breath, the turn of the chest) by more than its room over the
   * top is lifted by what is missing, and never over where the pose alone has it. The sink is read off the wrist
   * against `mark`'s place; with no `mark` before it, it is `sinkM` (how far the breath has sunk the chest; 0 and
   * under: not sunk) and nothing is held along the top. True: an arm was solved.
   */
  apply(d: Readonly<Drawn>, sinkM?: number): boolean;
  /** The lift of `side`'s wrist off a sink of `sinkM` for what is drawn, metres (0: it has the room). */
  liftOf(d: Readonly<Drawn>, side: GuardSide, sinkM: number): number;
}

export interface GuardBody {
  root: THREE.Object3D;
  bones: readonly THREE.Object3D[];
}

const SIDES = ["R", "L"] as const;
const _at = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _turn = new THREE.Quaternion();

/** A man's guard, or null where the rows name none of his clips or he has no such bones. */
export const makeGuard = (man: GuardBody, clips: ReadonlySet<string> | ReadonlyMap<string, unknown>, rows: GuardRows = TABLE_GUARD_ROWS, near: NearRows = rows === TABLE_GUARD_ROWS ? TABLE_NEAR_ROWS : {}): Guard | null => {
  const mine = Object.keys(rows).filter((n) => clips.has(n)).sort();
  if (mine.length === 0 && !Object.keys(near).some((n) => clips.has(n))) return null;
  const bone = (name: string) => man.bones.find((o) => o.name === name);
  const arms = {} as Record<GuardSide, { upper: THREE.Object3D; fore: THREE.Object3D; hand: THREE.Object3D } | null>;
  for (const side of SIDES) {
    const upper = bone(`upper_arm_${side}`), fore = bone(`forearm_${side}`), hand = bone(`hand_${side}`);
    arms[side] = upper && fore && hand ? { upper, fore, hand } : null;
  }
  const by: Record<GuardSide, THREE.Vector3> = { L: new THREE.Vector3(), R: new THREE.Vector3() };
  // How much of what is drawn is a moved step of that hand (0 to 1): that much of the wrist is set from the marked place.
  const held: Record<GuardSide, number> = { L: 0, R: 0 };
  // The least room over the top of the poses that are drawn and not moved by a row (a going-over: of both its poses).
  const room: Record<GuardSide, number> = { L: Infinity, R: Infinity };
  // How much of what is drawn is held where the pose alone has it for its little room (0 to 1; `holdOf`).
  const nearHeld: Record<GuardSide, number> = { L: 0, R: 0 };
  const sum = (d: Readonly<Drawn>, share: number): void => {
    const row = rows[d.name];
    let movedL = false, movedR = false;
    if (row && clips.has(d.name)) {
      for (const r of row.other ? [row, row.other] : [row]) {
        const v = r.steps[Math.max(0, Math.min(r.steps.length - 1, d.step))];
        if (!v) continue;
        const b = by[r.side];
        b.x += v[0] * share; b.y += v[1] * share; b.z += v[2] * share;
        if (v[0] !== 0 || v[1] !== 0 || v[2] !== 0) { held[r.side] += share; if (r.side === "L") movedL = true; else movedR = true; }
      }
    }
    const n = near[d.name];
    if (n && share > 0) {
      for (const side of SIDES) {
        if (side === "L" ? movedL : movedR) continue;
        const a = n[side];
        const c = a ? a[Math.max(0, Math.min(a.length - 1, d.step))] : null;
        if (c === null || c === undefined) continue;
        if (c < room[side]) room[side] = c;
        nearHeld[side] += share * holdOf(c);
      }
    }
    // The gap of a going-over fades by `1 - mix`: what the pose he was in had of a move fades with it.
    if (d.from && d.mix !== undefined && d.mix < 1) sum(d.from, share * (1 - d.mix));
  };
  /** Sums the moves of what is drawn; true: a hand is moved. */
  const read = (d: Readonly<Drawn>): boolean => {
    by.L.set(0, 0, 0); by.R.set(0, 0, 0);
    held.L = 0; held.R = 0;
    nearHeld.L = 0; nearHeld.R = 0;
    room.L = Infinity; room.R = Infinity;
    sum(d, 1);
    return by.L.lengthSq() > 1e-12 || by.R.lengthSq() > 1e-12;
  };
  /**
   * After `read`: the lift of a wrist off a sink: what of the sink (of the share of it the hand rides) the least
   * room does not take, and never more than that share: a hand is held from sinking and is not raised over where
   * the file has it, so with no sink a pose is the file's own (a clip's first and last step join as they did).
   */
  const liftFor = (side: GuardSide, ridesM: number): number =>
    room[side] === Infinity || !(ridesM > 0) ? 0 : Math.min(ridesM, Math.max(0, ridesM - room[side] + NEAR_OVER_M));
  /** After `read`: the share of the wrist that is set from the marked place: a moved step's, and a near hand's hold. */
  const heldOf = (side: GuardSide): number => Math.max(0, Math.min(1, held[side] + nearHeld[side]));
  const lift = (side: GuardSide, sinkM: number): number => liftFor(side, Math.max(0, sinkM) * (1 - Math.max(0, Math.min(1, held[side]))));
  const liftOf = (d: Readonly<Drawn>, side: GuardSide, sinkM: number): number => (read(d), lift(side, sinkM));
  const moved = (side: GuardSide): boolean => by[side].lengthSq() > 1e-12;
  const moveOf = (d: Readonly<Drawn>, side?: GuardSide): { side: GuardSide; by: THREE.Vector3 } | null => {
    if (!read(d)) return null;
    for (const s of side ? [side] : SIDES) if (moved(s)) return { side: s, by: by[s] };
    return null;
  };
  const marked: Record<GuardSide, THREE.Vector3> = { L: new THREE.Vector3(), R: new THREE.Vector3() };
  const markedTurn: Record<GuardSide, THREE.Quaternion> = { L: new THREE.Quaternion(), R: new THREE.Quaternion() };
  const has: Record<GuardSide, boolean> = { L: false, R: false };
  const mark = (d: Readonly<Drawn>): void => {
    has.L = false; has.R = false;
    read(d);
    let fresh = false;
    for (const side of SIDES) {
      const arm = arms[side];
      // A hand near the top is marked too: how far it has sunk by `apply` is then read off the wrist itself.
      if (!arm || (!moved(side) && room[side] === Infinity)) continue;
      if (!fresh) { man.root.updateMatrixWorld(true); fresh = true; }
      arm.hand.getWorldPosition(marked[side]);
      arm.hand.getWorldQuaternion(markedTurn[side]);
      has[side] = true;
    }
  };
  const apply = (d: Readonly<Drawn>, sinkM = 0): boolean => {
    const from = { L: has.L, R: has.R };
    has.L = false; has.R = false;
    read(d);
    let solved = false;
    for (const side of SIDES) {
      const arm = arms[side];
      if (!arm || (!moved(side) && room[side] === Infinity)) continue;
      // Not marked (a pose laid with no `mark`): the sink is the caller's word. Marked: read off the wrist below.
      if (!from[side] && !moved(side) && !(lift(side, sinkM) > 0)) continue;
      if (!solved) { man.root.updateMatrixWorld(true); man.root.getWorldQuaternion(_q); }
      arm.hand.getWorldPosition(_at);
      let up = 0, turned = 0;
      if (from[side]) {
        // A moved step's share of the wrist is set from the marked place whole, as since the first mend.
        const a = Math.max(0, Math.min(1, held[side]));
        _at.lerp(marked[side], a);
        // A near hand's hold is along the top alone: it is not carried along the rail by the look's turn, and it
        // goes up and down with the breath as far as its room lets it.
        const h = heldOf(side);
        if (h > a) {
          const f = (h - a) / (1 - a);
          _at.x += (marked[side].x - _at.x) * f;
          _at.z += (marked[side].z - _at.z) * f;
        }
        // What the wrist has sunk under the pose alone, by the breath and by the turn of the chest, less its room.
        up = liftFor(side, marked[side].y - _at.y);
        turned = Math.min(1, nearHeld[side]);
      } else up = lift(side, sinkM);
      if (!moved(side) && !(up > 0) && !(turned > 0)) continue;
      _at.add(by[side].applyQuaternion(_q));
      _at.y += up;
      arm.hand.getWorldQuaternion(_turn);
      // A held hand is turned as the pose alone has it: its fingers stay over what the file has them over.
      if (turned > 0) _turn.slerp(markedTurn[side], turned);
      solveArm(arm.upper, arm.fore, arm.hand, _at, _turn);
      solved = true;
    }
    return solved;
  };
  return { clips: mine, moveOf, mark, apply, liftOf };
};
