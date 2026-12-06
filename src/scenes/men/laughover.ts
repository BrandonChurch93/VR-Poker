// THE LAUGH LAID OVER AN ACTION, ON THE BONES (the lead's B1581 (2) and (3), Dec 6, 2026; the rule and its
// ticks are in ./laughs.ts, `laughOverOf`).
//
// "The spine, the shoulders and the head take the laugh's beats while the hands and arms keep the action they
// are in (the shuffle, the deal) ... the hands' points stay within 2 mm of where the action alone puts them."
//
// What is laid over: on the bones of the trunk (TRUNK below: the two spine bones, the chest, the two shoulder
// bones, the neck and the head) the turn the laugh's clip has on its step against the man's home pose, by the
// overlay's size, on top of the turn the action's pose has there. The hips and the legs are left alone, and no
// bone's place is moved (MEASURED on the three rough bodies, Dec 6: no laugh clip moves a bone's own place).
//
// How the hands are kept: a drawer draws the tick whole with nothing laid over (the action's pose, the look, the
// breath, the reach, the serve), takes both wrists' places and both hands' turns in the room (`handsNow`), lays
// the trunk's turns on (`lay`) and solves both arms to those wrists and turns (`hold`). The fingers hang on the
// hand, so every point of a hand is where the action alone has it as far as the two-bone solve reaches: `hold`
// returns how far the worse wrist is left off, and a drawer that finds it over HOLD_MOST_M puts the bones back
// (`keep` and `back`) and the tick stands with nothing laid over.
//
// What this does not do (STATED): the look was read before the trunk was turned, so the head and the eyes ride
// the laugh and are not aimed again from the leaned head, as they are when his action is the laugh.
import * as THREE from "three";
import { laughOverOf, type LaughSlice } from "./laughs";
import { solveArm } from "./reach";

/** The bones the laugh is laid on. */
export const TRUNK = ["spine_1", "spine_2", "chest", "shoulder_L", "shoulder_R", "neck", "head"] as const;
/** A wrist left further than this from where the action alone has it: the tick is drawn with nothing laid over, metres. */
export const HOLD_MOST_M = 0.0005;

/** Halvings in the search for the most of the laugh an arm still reaches under. */
const REACH_HALVINGS = 7;
/** The size returned where the search ends at nothing laid on the trunk but the carried share taken off. */
const NONE_LAID = 1e-6;

/** A laugh pose the drawn pose holds a share of. */
export interface Carried {
  name: string;
  step: number;
  share: number;
}

export interface Hands {
  wrist: { L: THREE.Vector3; R: THREE.Vector3 };
  turn: { L: THREE.Quaternion; R: THREE.Quaternion };
}

export interface LaughOverBody {
  /** The clips this body has a laugh's turns for. */
  has(name: string): boolean;
  /** Both wrists and both hands' turns in the room as the bones stand now. */
  handsNow(): Hands;
  /** Lays the trunk's turns of `name` on step `step` (taken by the clip's steps; `clamped`: held on its last) at `size` on the bones as they stand; a size under 0 takes them off. */
  lay(name: string, step: number, size: number, clamped?: boolean): void;
  /** Solves both arms to `hands`. Returns how far the worse wrist is left off, metres. */
  hold(hands: Readonly<Hands>): number;
  /** Takes the trunk's and the arms' turns as they stand; `back` puts them there again. */
  keep(): void;
  back(): void;
  /**
   * The whole of it on bones drawn for the tick. `carried`: the laugh poses the drawn pose still holds a share of
   * (a going-over out of the laugh): as much of them comes off the trunk as is laid, so the trunk never holds
   * more than one laugh and the laid clip goes on moving where the pose he left stands still. Where an arm does
   * not reach its wrist under the whole size, the most of it both wrists are held under is laid. Returns the
   * size laid (0: none, the bones as they were drawn).
   */
  over(laid: Readonly<LaidOver> | null, carried?: readonly Carried[]): number;
}

export interface LaughOverMan {
  root: THREE.Object3D;
  bones: readonly THREE.Object3D[];
}

const LAID = new WeakMap<object, number>();
/** The size of the laugh laid over a man's action by his last drawing (0: none); `root` is his body's root. For the tests and the tools. */
export const laidSizeOf = (root: object): number => LAID.get(root) ?? 0;
/** A drawer says what it laid on this drawing. */
export const noteLaid = (root: object, size: number): void => void LAID.set(root, size);

/**
 * Reads the laugh clips' turns of the trunk against the home pose and makes the body's part of the overlay.
 * `pose` writes a performance's step on every bone (the file's pose alone); the bones are left as they were.
 * Null: the body has not the bones.
 */
export const makeLaughOver = (
  man: LaughOverMan,
  pose: (name: string, step: number) => void,
  laughs: ReadonlyMap<string, number>,
  home: { name: string; step: number },
): LaughOverBody | null => {
  const bone = (name: string) => man.bones.find((o) => o.name === name);
  const trunk = TRUNK.map((n) => bone(n));
  const arms = (["L", "R"] as const).map((side) => ({ side, upper: bone(`upper_arm_${side}`), fore: bone(`forearm_${side}`), hand: bone(`hand_${side}`) }));
  if (trunk.some((b) => !b) || arms.some((a) => !a.upper || !a.fore || !a.hand)) return null;
  const keep = man.bones.map((o) => ({ p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() }));
  pose(home.name, home.step);
  const ref = trunk.map((b) => b!.quaternion.clone().invert());
  const turns = new Map<string, THREE.Quaternion[][]>();
  for (const [name, steps] of laughs) {
    const rows: THREE.Quaternion[][] = [];
    for (let st = 0; st < steps; st++) {
      pose(name, st);
      rows.push(trunk.map((b, i) => ref[i]!.clone().multiply(b!.quaternion)));
    }
    turns.set(name, rows);
  }
  man.bones.forEach((o, i) => {
    o.position.copy(keep[i]!.p);
    o.quaternion.copy(keep[i]!.q);
    o.scale.copy(keep[i]!.s);
  });
  man.root.updateMatrixWorld(true);
  const _q = new THREE.Quaternion();
  const none = new THREE.Quaternion();
  const held = [...trunk, ...arms.flatMap((a) => [a.upper, a.fore, a.hand])].map((b) => ({ b: b!, q: new THREE.Quaternion() }));
  const self: LaughOverBody = {
    has: (name) => turns.has(name),
    handsNow: () => {
      man.root.updateMatrixWorld(true);
      const [l, r] = arms;
      return {
        wrist: { L: l!.hand!.getWorldPosition(new THREE.Vector3()), R: r!.hand!.getWorldPosition(new THREE.Vector3()) },
        turn: { L: l!.hand!.getWorldQuaternion(new THREE.Quaternion()), R: r!.hand!.getWorldQuaternion(new THREE.Quaternion()) },
      };
    },
    lay: (name, step, size, clamped = false) => {
      const rows = turns.get(name);
      if (!rows || rows.length === 0 || size === 0 || !Number.isFinite(size)) return;
      const at = clamped ? Math.min(rows.length - 1, Math.max(0, Math.floor(step))) : ((Math.floor(step) % rows.length) + rows.length) % rows.length;
      const row = rows[at]!;
      const share = Math.min(1, Math.abs(size));
      trunk.forEach((b, i) => {
        _q.copy(none).slerp(row[i]!, share);
        b!.quaternion.multiply(size < 0 ? _q.invert() : _q);
      });
      man.root.updateMatrixWorld(true);
    },
    hold: (hands) => {
      man.root.updateMatrixWorld(true);
      let off = 0;
      for (const a of arms) off = Math.max(off, solveArm(a.upper!, a.fore!, a.hand!, hands.wrist[a.side], hands.turn[a.side]));
      man.root.updateMatrixWorld(true);
      return off;
    },
    keep: () => held.forEach((h) => h.q.copy(h.b.quaternion)),
    back: () => {
      held.forEach((h) => h.b.quaternion.copy(h.q));
      man.root.updateMatrixWorld(true);
    },
    over: (laid, carried = []) => {
      if (!laid || !turns.has(laid.name) || !(laid.size > 0)) return 0;
      const hands = self.handsNow();
      // The laugh's own pose still in the drawn pose (a going-over out of the laugh) comes off by as much as is laid.
      const sum = carried.reduce((a, c) => a + (turns.has(c.name) ? c.share : 0), 0);
      const take = sum > 0 ? Math.min(1, laid.size / sum) : 0;
      for (const c of carried) self.lay(c.name, c.step, -c.share * take, true);
      self.keep();
      const at = (size: number): number => {
        self.back();
        self.lay(laid.name, laid.step, size, laid.held === true);
        return self.hold(hands);
      };
      if (at(laid.size) <= HOLD_MOST_M) return laid.size;
      // An arm that does not reach: the most of the laugh both wrists are still held under.
      let lo = 0, hi = laid.size;
      for (let i = 0; i < REACH_HALVINGS; i++) {
        const mid = (lo + hi) / 2;
        if (at(mid) <= HOLD_MOST_M) lo = mid;
        else hi = mid;
      }
      if (at(lo) <= HOLD_MOST_M) return lo > 0 ? lo : NONE_LAID;
      self.back();
      return 0;
    },
  };
  return self;
};

/** What a drawer reads of a man's slice for the overlay. */
export interface OverBefore {
  action: string;
  variant: number;
  since: number;
  line?: string | null;
  lineSince?: number;
}
export interface OverSlice extends LaughSlice {
  before: OverBefore | null;
}

export interface LaidOver {
  name: string;
  step: number;
  size: number;
  /** True: past the clip's last step its last step is held (the laugh he was in goes on and ends); else the clip goes round. */
  held?: boolean;
}

/**
 * What a drawer lays on a tick; null: nothing. The clip and its step go on from the laugh he was in where the
 * action before this one was this row's laugh (the laugh's end, B1581 (3); a laugh the game's action cut); where
 * it was not (an action of the game held him from before the row's first beat, B1581 (2)) the clip is picked by
 * the row's first tick and its steps are counted from the step the laugh would have begun on.
 */
export const laidOverOf = (s: Readonly<OverSlice>, tick: number, k: number, clipOf: (variant: number, was: Readonly<OverBefore> | null) => string | null): LaidOver | null => {
  const over = laughOverOf(s, tick, k);
  if (!over) return null;
  // The laugh he was in under this line: begun on the row's own beat, or sooner by the game's own reaction to
  // the line (MEASURED seed 1987 tick 51684, D2.38 begun 51680: taken for another clip before this, Sal's head
  // went 0.39 rad in one step at the laugh's end).
  const was = s.before && s.before.action === "laugh" && s.before.since >= s.lineSince ? s.before : null;
  // `clipOf` is given the laugh he was in: the drawer answers the clip that laugh played (a line's own act where
  // the laugh began with its line: MEASURED the same night, Sal under D2.38 plays `sal.act.D2.38.1`; with the
  // puppet's laugh clip laid in its place his head went 0.3897 rad in the step the game cut the laugh).
  const name = clipOf(was ? was.variant : Math.floor(s.lineSince / k), was);
  if (name === null) return null;
  return was ? { name, step: Math.floor((Math.floor(tick / k) * k - was.since) / k), size: over.size, held: true } : { name, step: over.step, size: over.size };
};
