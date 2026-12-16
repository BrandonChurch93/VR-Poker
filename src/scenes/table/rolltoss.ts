// A ROLL TOSSED AT A MAN FLIES (the lead's B8263, Dec 16, 2026: "allow an intentional roll toss to a man;
// preserve on-felt speed cap and return on all other releases, never cross the wager line as a side effect";
// kit/13-SHOP.md, section 6: "Money the player throws at a man is the man's to keep").
//
// BEFORE (MEASURED, tests/men.storylast.test.ts at f867351766b1): the roll is one of the table's let-go things
// (letgo.ts, the lead's B1295 (3)); tossed at Vince, Donnie or Sal by the hands it was never set flying, went
// home on a way of the table's, hit no one, and the game took no spend.
//
// THE RULE, one pure question asked by letgo.ts's letGo before its own rule: is this the player's own roll,
// out of his pile, let go at ROLL_TOSS.mps or more, and does its free flight from where it is, at the speed it
// will be let fly with, come into a man's solid (things.ts, MEN_SOLIDS: the post of his seat) before its
// underside is down at the table's top? Then letGo marks it and says false, and the hand's release lets it fly
// as it lets any thing fly (queries.ts, release, dropFree). Every other let-go of a roll is letgo.ts's as before.
import type { Thing, Vec3 } from "../../core/world";
import type { ManName } from "../../game/events";
import { TABLE } from "./layout";
import { MEN_SOLIDS, SIM, clampVelocity, halfOf, radiusOf } from "./things";
import { hyp2, hyp3 } from "./hyp";

export const ROLL_TOSS = {
  /** The least speed of the hand, metres a second, for a let-go of the roll to be a toss (the glass's is 3: letgo.ts, GLASS_THROW). */
  mps: 1,
} as const;

/** The speed the tossed roll is let fly with: the hand's, no faster than a let-go thing goes (SIM.letGoSpeed; it stays marked let go). */
export const rollTossSpeed = (v: Vec3): Vec3 => clampVelocity(v, SIM.letGoSpeed);

/** The man the player's roll, let go at `t.p` with the hand's speed `v`, is tossed at; null: not a toss at a man. */
export const rollTossedAt = (t: Thing, v: Vec3): ManName | null => {
  if (!t || t.kind !== "roll" || t.owner !== "You" || t.data?.spot !== "pile") return null;
  if (![t.p[0], t.p[1], t.p[2], v[0], v[1], v[2]].every(Number.isFinite)) return null;
  if (hyp3(v[0], v[1], v[2]) < ROLL_TOSS.mps) return null;
  const fly = rollTossSpeed(v);
  const flat = hyp2(fly[0], fly[2]);
  if (!(flat > 1e-9)) return null;
  const half = halfOf(t);
  const r = radiusOf(t);
  let best: ManName | null = null;
  let bestS = Infinity;
  for (const m of MEN_SOLIDS) {
    // Seen from above: the first moment its circle touches his post's.
    const ex = t.p[0] - m.x;
    const ez = t.p[2] - m.z;
    const reach = m.r + r;
    const b = (ex * fly[0] + ez * fly[2]) / (flat * flat);
    const c = (ex * ex + ez * ez - reach * reach) / (flat * flat);
    const disc = b * b - c;
    // Going away from him, or by him: not at him. Let go with its circle on his post's already (the hand reached
    // that far) and going on toward him: at him, from the first moment.
    if (!(b < 0) || !(disc > 0)) continue;
    const s = c > 0 ? -b - Math.sqrt(disc) : 0;
    if (!(s >= 0) || s >= bestS) continue;
    // Its underside then: over the table's top (the flight is a fall's curve, so it was over it all the way).
    const under = t.p[1] + fly[1] * s - 0.5 * SIM.gravity * s * s - half;
    if (!(under > TABLE.feltY)) continue;
    best = m.name;
    bestS = s;
  }
  return best;
};
