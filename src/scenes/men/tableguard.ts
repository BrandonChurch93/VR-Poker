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
//     `solveArm`) so the wrist stands that much off where it is drawn, and the hand keeps its turn. (Until the
//     hands of every clip were looked at, a moved step's wrist was set from where the pose alone has it: see below.)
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
// holds how far each hand's lowest point stands over the top on each step, where that is little: as it stands, and
// with the rail's top taken from 30 mm inside the felt's edge.
// A hand goes up and along with the chest as it did. Down it goes by its room and no further (on a step its row
// moves: not under where the row puts it), and where the look's turn of the shoulders carries it along the top its
// room is the second number: MEASURED, that turn carries Vince's resting hand 17 to 20 mm along the rail, onto points
// of it the file never had it over; a hand with no room there is lifted to 0.5 mm over the top. With no sink and no
// carry a pose is the file's with its row's move. No hand is held in its place along the top: MEASURED with the
// moved steps held so (nights of seeds 2, 1987, 3, tests/men.wrists60), what the look carries a hand was let go at
// once on the step a row begins or ends, and five steps of a wrist stood at 61.2 to 68.2 mm.
//
// AN END THE FILE HAS UNDER THE TOP: Vince's check begins 2.4 mm under the rail's top, his fold 0.2 mm, his swap of
// cards 0.3 mm. Those first steps alone are lifted straight up (2.9, 0.8, 0.9 mm: the tool says which); every other
// first and last step is where the file has it.
//
// A going-over out of such a clip (he is cut in his top up) keeps what is left of the move with the gap it
// fades (src/scenes/men/drawn.ts, `Drawn.from` and `mix`), so the hand does not jump back at the cut.
// Nothing is kept from one drawing to the next: a still at any tick shows what the running page shows.
import * as THREE from "three";
import { TABLE } from "../table/layout";
import type { Drawn } from "./drawn";
import { solveArm } from "./reach";
import { TABLE_NEAR_ROWS } from "./tableguard.near";
import { TABLE_GUARD_ROWS } from "./tableguard.rows";

export type GuardSide = "L" | "R";
/** One hand's row: the wrist's move on each step of a clip, in the man's own frame, metres. */
export interface GuardRow { readonly side: GuardSide; readonly steps: readonly (readonly [number, number, number])[] }
/** By clip: the side whose arm is moved and the wrist's move on each step; `other`: the other hand's row where both are moved. */
export type GuardRows = Readonly<Record<string, GuardRow & { readonly other?: GuardRow }>>;

/**
 * By clip and hand, each step: how far the hand's lowest point stands over the table's top, where the file has it or
 * its row moves it to, metres: [as it stands, carried along the top]; null: far. The second is read with the rail's
 * top taken from 30 mm inside the felt's edge: the room it has when the look's turn of the shoulders carries it.
 */
export type NearRows = Readonly<Record<string, Partial<Record<GuardSide, readonly (readonly [number, number] | null)[]>>>>;
/** What a hand lifted for its room is left over the top, metres. */
export const NEAR_OVER_M = 0.0005;
/** A far step's room where it is blended with a near one in a going-over, metres (the tool's NEAR_M). */
export const NEAR_FAR_M = 0.012;
/** How far along the top a hand is carried from where the pose alone has it when its room is the carried one whole, metres. */
export const CARRY_FULL_M = 0.001;

export interface Guard {
  /** The clips it has rows for. */
  readonly clips: readonly string[];
  /** The wrist's move for what is drawn, in the man's own frame, metres, of `side` or else of the first hand moved (the right before the left); null: none. */
  moveOf(d: Readonly<Drawn>, side?: GuardSide): { side: GuardSide; by: THREE.Vector3 } | null;
  /**
   * Reads where each wrist that is moved or near the top stands in the pose alone, before the look's turn of the
   * shoulders and the breath are laid on the chest. Called with the bones as `d` poses them; `apply` reads against
   * it how far the hand has since sunk and how far it was carried along the top.
   */
  mark(d: Readonly<Drawn>): void;
  /**
   * Lays the moves on the bones as they stand, and keeps a hand over the top: a hand goes up and along with the chest
   * as it did; down it goes by its room and no further (on a moved step: not under where its row puts it), and one
   * with no room where it is carried to is lifted to NEAR_OVER_M over the top. Sink and carry are read off the
   * wrist against `mark`'s place; with no `mark` before it the sink is `sinkM` (how far the breath has sunk the
   * chest; 0 and under: not sunk) and the hand is taken as not carried. With no sink and no carry a pose is the
   * file's with its row's move. True: an arm was solved.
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

// In Vince's second lean the shoulders carry his wrist 28 mm but swing the little
// fingertip farther than the near row's 30 mm sample. In Donnie's swap into his
// chain gesture the same pad dips below both endpoint poses as the bones turn.
// Project just that pad with the row's move. Cache indices, never posed points.
const littlePad = (root: THREE.Object3D) => {
  const pads: { mesh: THREE.SkinnedMesh; indices: number[] }[] = [];
  root.traverse(o => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    const tip = mesh.skeleton.bones.findIndex(b => b.name === "little_3_R" || b.name === "pinky_3_R");
    if (tip < 0) return;
    const ids = mesh.geometry.getAttribute("skinIndex"), weights = mesh.geometry.getAttribute("skinWeight");
    const indices: number[] = [];
    for (let i = 0; i < ids.count; i++) {
      let best = 0;
      for (let k = 1; k < 4; k++) if (weights.getComponent(i, k) > weights.getComponent(i, best)) best = k;
      if (ids.getComponent(i, best) === tip) indices.push(i);
    }
    if (indices.length) pads.push({ mesh, indices });
  });
  const p = new THREE.Vector3();
  return (move: THREE.Vector3, lift: number): number => {
    let under = 0;
    for (const { mesh, indices } of pads) {
      for (const i of indices) {
        mesh.getVertexPosition(i, p).applyMatrix4(mesh.matrixWorld).add(move);
        const r = Math.hypot(p.x, p.z);
        if (r >= TABLE.radius) continue;
        const top = r < TABLE.feltRadius ? TABLE.feltY : TABLE.feltY + TABLE.railRise;
        under = Math.max(under, top - p.y);
      }
    }
    return under > lift ? under + NEAR_OVER_M : lift;
  };
};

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
  // How much of what is drawn is a moved step of that hand (0 to 1): by that much it does not sink under its row's place.
  const held: Record<GuardSide, number> = { L: 0, R: 0 };
  // The room of what is drawn, as it stands and carried (a going-over: its two poses' by their shares), and whether a pose of it is near.
  const roomHere: Record<GuardSide, number> = { L: NEAR_FAR_M, R: NEAR_FAR_M };
  const roomCarried: Record<GuardSide, number> = { L: NEAR_FAR_M, R: NEAR_FAR_M };
  const near1: Record<GuardSide, boolean> = { L: false, R: false };
  const sum = (d: Readonly<Drawn>, share: number): void => {
    const row = rows[d.name];
    if (row && clips.has(d.name)) {
      for (const r of row.other ? [row, row.other] : [row]) {
        const v = r.steps[Math.max(0, Math.min(r.steps.length - 1, d.step))];
        if (!v) continue;
        const b = by[r.side];
        b.x += v[0] * share; b.y += v[1] * share; b.z += v[2] * share;
        if (v[0] !== 0 || v[1] !== 0 || v[2] !== 0) held[r.side] += share;
      }
    }
    // The gap of a going-over fades by `1 - mix`: what the pose he was in had of a move fades with it.
    if (d.from && d.mix !== undefined && d.mix < 1) sum(d.from, share * (1 - d.mix));
  };
  /** The rooms of what is drawn: the pose's own, or in a going-over `mix` of it and the rest of the pose he was in. */
  const rooms = (d: Readonly<Drawn>, side: GuardSide, share: number): void => {
    const a = near[d.name]?.[side];
    const c = a ? a[Math.max(0, Math.min(a.length - 1, d.step))] ?? null : null;
    const going = d.from !== undefined && d.mix !== undefined && d.mix < 1;
    const own = going ? share * Math.max(0, d.mix!) : share;
    if (c && own > 0) near1[side] = true;
    roomHere[side] += own * (c ? c[0] : NEAR_FAR_M);
    roomCarried[side] += own * (c ? c[1] : NEAR_FAR_M);
    if (going) rooms(d.from!, side, share - own);
  };
  /** Sums the moves and the rooms of what is drawn; true: a hand is moved. */
  const read = (d: Readonly<Drawn>): boolean => {
    by.L.set(0, 0, 0); by.R.set(0, 0, 0);
    held.L = 0; held.R = 0;
    sum(d, 1);
    for (const side of SIDES) {
      roomHere[side] = 0; roomCarried[side] = 0; near1[side] = false;
      rooms(d, side, 1);
    }
    return by.L.lengthSq() > 1e-12 || by.R.lengthSq() > 1e-12;
  };
  const moved = (side: GuardSide): boolean => by[side].lengthSq() > 1e-12;
  /**
   * After `read`: how far the wrist is lifted over where the chest has taken it. `rideM`: how far it stands over
   * (under: negative) the pose alone; `carryM`: how far it was carried along the top.
   */
  const liftFor = (side: GuardSide, rideM: number, carryM: number): number => {
    if (!near1[side] && !moved(side)) return 0;
    const room = roomHere[side] + (roomCarried[side] - roomHere[side]) * Math.max(0, Math.min(1, carryM / CARRY_FULL_M));
    // The least it may stand against its place: lifted where it has no room; else down by its room, less on a moved step.
    const least = room < NEAR_OVER_M ? NEAR_OVER_M - room : -(room - NEAR_OVER_M) * (1 - Math.max(0, Math.min(1, held[side])));
    return Math.max(0, least - rideM);
  };
  const liftOf = (d: Readonly<Drawn>, side: GuardSide, sinkM: number): number => (read(d), liftFor(side, -Math.max(0, sinkM), 0));
  const moveOf = (d: Readonly<Drawn>, side?: GuardSide): { side: GuardSide; by: THREE.Vector3 } | null => {
    if (!read(d)) return null;
    for (const s of side ? [side] : SIDES) if (moved(s)) return { side: s, by: by[s] };
    return null;
  };
  const marked: Record<GuardSide, THREE.Vector3> = { L: new THREE.Vector3(), R: new THREE.Vector3() };
  const has: Record<GuardSide, boolean> = { L: false, R: false };
  const mark = (d: Readonly<Drawn>): void => {
    has.L = false; has.R = false;
    read(d);
    let fresh = false;
    for (const side of SIDES) {
      const arm = arms[side];
      if (!arm || (!moved(side) && !near1[side])) continue;
      if (!fresh) { man.root.updateMatrixWorld(true); fresh = true; }
      arm.hand.getWorldPosition(marked[side]);
      has[side] = true;
    }
  };
  let clearPad: ReturnType<typeof littlePad> | undefined;
  const apply = (d: Readonly<Drawn>, sinkM = 0): boolean => {
    const from = { L: has.L, R: has.R };
    has.L = false; has.R = false;
    read(d);
    let solved = false;
    for (const side of SIDES) {
      const arm = arms[side];
      if (!arm || (!moved(side) && !near1[side])) continue;
      // Not marked (a pose laid with no `mark`): the sink is the caller's word and the hand is not carried.
      if (!from[side] && !moved(side) && !(liftFor(side, -Math.max(0, sinkM), 0) > 0)) continue;
      if (!solved) { man.root.updateMatrixWorld(true); man.root.getWorldQuaternion(_q); }
      arm.hand.getWorldPosition(_at);
      let up = from[side]
        ? liftFor(side, _at.y - marked[side].y, Math.hypot(_at.x - marked[side].x, _at.z - marked[side].z))
        : liftFor(side, -Math.max(0, sinkM), 0);
      const move = by[side].applyQuaternion(_q);
      if (side === "R" && from[side] && (
        (d.name === "vince.action.lean-back.2" && !d.from) ||
        (d.name === "donnie.action.idle-at-the-table.3" && d.from?.name === "donnie.action.swap-cards.1")
      )) {
        clearPad ??= littlePad(man.root);
        up = clearPad(move, up);
      }
      if (!moved(side) && !(up > 0)) continue;
      _at.add(move);
      _at.y += up;
      arm.hand.getWorldQuaternion(_turn);
      solveArm(arm.upper, arm.fore, arm.hand, _at, _turn);
      solved = true;
    }
    return solved;
  };
  return { clips: mine, moveOf, mark, apply, liftOf };
};
