p='src/scenes/table/letgo.ts'
s=open(p).read()
# 1. the let-go's own reading of a place, for the call
a='''/** The free place nearest `near` for `t` turned `q`: on the grid, the whole of it on the felt, LANDING.clearM (and a little) clear of everything. */
'''
b='''/**
 * FOR THE CALL THAT SAYS WHERE A THING IS LAID (queries.ts, freePlaceNear; the lead's B1658 (1), Dec 6, 2026:
 * "for the five let-go things the call answers only a place where the let-go lets the thing stay"). A reading
 * for `t`, one of the five, of a place it would be laid at (`there`: the thing as it would lie): true where
 * the let-go leaves it, by the rules of this file as they stand:
 *   - the roll and the keys past the player's line: his move, they stay (stepLetGoRest);
 *   - else the whole of it on the felt (a thing that is not flat by its circle, LET_GO.edgeM inside the edge,
 *     as its fall and the glass's way down read it) and LANDING.clearM clear of every thing, the pot's disc
 *     and the card places (liesFree).
 * Its own home is not read here: at its home a thing stays (stepLetGoRest), and the call reads that place
 * itself. What lies on the table is read once, when the reading is made.
 */
export const letGoLeavesAt = (list: readonly Thing[], t: Thing): ((there: Thing) => boolean) => {
  const blockers = blockersOf(list, false, new Set([t.id]));
  const hisToMove = t.kind === "roll" || t.kind === "keys";
  return (there: Thing): boolean => {
    const x = there.p[0];
    const z = there.p[2];
    if (hisToMove && isPastLineOf("You", [x, z])) return true;
    if (groundAt(x, z).name !== "felt") return false;
    const poly = footprintOf(there);
    for (const p of poly) if (Math.hypot(p[0], p[1]) > TABLE.feltRadius + 1e-6) return false;
    const r = reachOf(there);
    if (!isFlat(there) && !onFelt(x, z, r)) return false;
    return leastGapTo(poly, [x, z], r, blockers, LANDING.clearM - 1e-6) >= LANDING.clearM - 1e-6;
  };
};
/** The free place nearest `near` for `t` turned `q`: on the grid, the whole of it on the felt, LANDING.clearM (and a little) clear of everything. */
'''
assert s.count(a)==1; s=s.replace(a,b)
# 2. options of freeBesideStanding
a=''' * REST_CLEAR_M (3 mm, the gap things rest at) and not the 5 mm, so the layout's own gaps stand (4.29 mm between
 * the player's roll and the ashtray, 5.00 mm between the two cards of words). The rings count 5 mm of all.
 */
export const freeBesideStanding = (list: readonly Thing[], except: ReadonlySet<string>, laidAt: (at: Flat, asked: boolean) => Thing[] | null, at: Flat, keptFree: readonly Flat[][] = [], askedOnly = false, atItsHome?: (g: Thing) => boolean): Flat | null => {
'''
b=''' * REST_CLEAR_M (3 mm, the gap things rest at) and not the 5 mm, so the layout's own gaps stand (4.29 mm between
 * the player's roll and the ashtray, 5.00 mm between the two cards of words). The rings count 5 mm of all.
 * `stays`, when given, is asked of each laid thing at each place as well (letGoLeavesAt: a let-go thing is
 * answered only a place where the let-go leaves it, B1658, 1). `withinM`: no ring farther than this is read.
 */
export interface FreeBeside {
  /** Outlines kept free of the laid thing (the fan's row). */
  keptFree?: readonly Flat[][];
  /** The asked place or null: no ring is read. */
  askedOnly?: boolean;
  /** Given when the asked place is the laid thing's own home: true of a thing that stands at its own home. */
  atItsHome?: (g: Thing) => boolean;
  /** True where a laid thing, as it would lie, is left to lie. */
  stays?: (laid: Thing) => boolean;
  /** No ring farther from the asked place than this is read. */
  withinM?: number;
}
export const freeBesideStanding = (list: readonly Thing[], except: ReadonlySet<string>, laidAt: (at: Flat, asked: boolean) => Thing[] | null, at: Flat, opts: FreeBeside = {}): Flat | null => {
  const { keptFree = [], askedOnly = false, atItsHome, stays, withinM = Infinity } = opts;
'''
assert s.count(a)==1; s=s.replace(a,b)
a='''        for (const l of low) {
          if (Math.hypot(l.card.p[0] - c[0], l.card.p[2] - c[1]) > r + l.r + 2 * LAY_CLEAR_M) continue;
          if (!clearOfCard(l.card, l.card.p[0], l.card.p[2], t, kind, c[0], c[1], clearOf(asked, l.home)) && gapToCard(l.card, t, kind, c[0], c[1]) < clearOf(asked, l.home)) return false;
        }
      }
    }
    return true;
'''
b='''        for (const l of low) {
          if (Math.hypot(l.card.p[0] - c[0], l.card.p[2] - c[1]) > r + l.r + 2 * LAY_CLEAR_M) continue;
          if (!clearOfCard(l.card, l.card.p[0], l.card.p[2], t, kind, c[0], c[1], clearOf(asked, l.home)) && gapToCard(l.card, t, kind, c[0], c[1]) < clearOf(asked, l.home)) return false;
        }
      }
      if (stays && !stays(t)) return false;
    }
    return true;
'''
assert s.count(a)==1; s=s.replace(a,b)
a='''  for (let d = ring; d <= 2 * TABLE.feltRadius; d += ring) {
    const n = Math.ceil((2 * Math.PI * d) / ring);'''
b='''  for (let d = ring; d <= Math.min(2 * TABLE.feltRadius, withinM); d += ring) {
    const n = Math.ceil((2 * Math.PI * d) / ring);'''
assert s.count(a)==1; s=s.replace(a,b)
open(p,'w').write(s)

p='src/scenes/table/queries.ts'
s=open(p).read()
a='import { forgetLetGo, freeBesideStanding, letGo } from "./letgo";'
b='import { forgetLetGo, freeBesideStanding, isLetGoThing, letGo, letGoLeavesAt } from "./letgo";'
assert s.count(a)==1; s=s.replace(a,b)
a='''/** A thing is at its own place, and a place asked is a thing's own place, to within this (a tenth of a millimetre). */
export const OWN_PLACE_M = 0.0001;
'''
b='''/** A thing is at its own place, and a place asked is a thing's own place, to within this (a tenth of a millimetre). */
export const OWN_PLACE_M = 0.0001;
/** For the five let-go things (the lead's B1658 (1), Dec 6, 2026): "a place asked within 1 mm of home is home." */
export const HOME_ASKED_M = 0.001;
'''
assert s.count(a)==1; s=s.replace(a,b)
a='''    const atHome = freeBesideStanding(things.list, new Set([t.id]), (_mid, asked) => (asked ? [there] : null), [rankingHome.at[0], rankingHome.at[1]], [fanRowOutline()], true, atItsHome);
    if (atHome) return atHome;
  }
  const q = qLying(yawOf(t.q));
  const laid = (mid: Flat): Thing[] => [{ ...t, p: [mid[0], t.p[1], mid[1]], q, data: { ...t.data, tip: false } }];
  const home = homeOf(things, t);
  if (home && Math.hypot(at[0] - home.at[0], at[1] - home.at[1]) <= OWN_PLACE_M) {
    const atHome = freeBesideStanding(things.list, new Set([t.id]), laid, [home.at[0], home.at[1]], [fanRowOutline()], true, atItsHome);
    if (atHome) return atHome;
  }
  return freeBesideStanding(things.list, new Set([t.id]), laid, [at[0], at[1]], [fanRowOutline()]);
};
'''
b='''    const atHome = freeBesideStanding(things.list, new Set([t.id]), (_mid, asked) => (asked ? [there] : null), [rankingHome.at[0], rankingHome.at[1]], { keptFree, askedOnly: true, atItsHome });
    if (atHome) return atHome;
  }
  const q = qLying(yawOf(t.q));
  const laid = (mid: Flat): Thing[] => [{ ...t, p: [mid[0], t.p[1], mid[1]], q, data: { ...t.data, tip: false } }];
  const home = homeOf(things, t);
  const only = new Set([t.id]);
  /** Its own home, when that is free for it (B1630, 5), else null. */
  const ownHome = (): Flat | null => (home ? freeBesideStanding(things.list, only, laid, [home.at[0], home.at[1]], { keptFree, askedOnly: true, atItsHome }) : null);
  const farFromHome = home ? Math.hypot(at[0] - home.at[0], at[1] - home.at[1]) : Infinity;
  if (!isLetGoThing(t)) {
    if (farFromHome <= OWN_PLACE_M) {
      const atHome = ownHome();
      if (atHome) return atHome;
    }
    return freeBesideStanding(things.list, only, laid, [at[0], at[1]], { keptFree });
  }
  // One of the five let-go things (B1658, 1): only a place where the let-go leaves it. Asked within 1 mm of
  // its home, its home. Else the asked place where it stays; else the nearer of its home (where a thing let
  // go that may not stay is sent) and the nearest place beside the asked one where it stays.
  if (farFromHome <= HOME_ASKED_M) {
    const atHome = ownHome();
    if (atHome) return atHome;
  }
  const leaves = letGoLeavesAt(things.list, t);
  // The ranking card let go gently nearer its place than RANKING_PLACE_NEAR_M is laid at its place (layRankingHome): it stays nowhere else that near.
  const stays = (g: Thing): boolean => leaves(g) && rankingHomeFrom(things, t, g.p[0], g.p[2]) === null;
  const asked = freeBesideStanding(things.list, only, laid, [at[0], at[1]], { keptFree, askedOnly: true, stays });
  if (asked) return asked;
  const atHome = ownHome();
  return freeBesideStanding(things.list, only, laid, [at[0], at[1]], { keptFree, stays, withinM: atHome ? farFromHome : Infinity }) ?? atHome;
};
'''
assert s.count(a)==1; s=s.replace(a,b)
a='''  const rankingHome = rankingHomeFrom(things, t, at[0], at[1]);
  if (rankingHome) {'''
b='''  const keptFree = [fanRowOutline()];
  const rankingHome = rankingHomeFrom(things, t, at[0], at[1]);
  if (rankingHome) {'''
assert s.count(a)==1; s=s.replace(a,b)
open(p,'w').write(s)
