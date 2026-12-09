p='src/scenes/table/letgo.ts'
s=open(p).read()
i=s.index(' * FOR THE CALL THAT SAYS WHERE A THING IS LAID (queries.ts, freePlaceNear; the lead\'s B1658 (1)')
i=s.rindex('/**',0,i)
j=s.index('/** The free place nearest `near` for `t` turned `q`: on the grid')
new='''/**
 * FOR THE CALL THAT SAYS WHERE A THING IS LAID (queries.ts, freePlaceNear; the lead's B1658 (1), Dec 6, 2026:
 * "for the five let-go things the call answers only a place where the let-go lets the thing stay"). A reading
 * for `t`, one of the five, of a place it would be laid at (`there`: the thing as it would lie): 0 where the
 * let-go leaves it, by the rules of this file as they stand:
 *   - the roll and the keys past the player's line: his move, they stay (stepLetGoRest);
 *   - else the whole of it on the felt (a thing that is not flat by its circle, LET_GO.edgeM inside the edge,
 *     as its fall and the glass's way down read it) and LANDING.clearM clear of every thing, the pot's disc
 *     and the card places (liesFree).
 * Where it is not left, a length over 0: no place nearer `there` than that is one it is left at either (what
 * it lacks of LANDING.clearM to the nearest thing, and no more than the way to the player's line for the roll
 * and the keys; SHORT_UNREAD where that is not read), so that a search need not read those places.
 * Its own home is not read here: at its home a thing stays (stepLetGoRest), and the call reads that place
 * itself. What lies on the table is read once, when the reading is made.
 */
export const SHORT_UNREAD = 1e-9;
export const letGoShortAt = (list: readonly Thing[], t: Thing): ((there: Thing) => number) => {
  const blockers = blockersOf(list, false, new Set([t.id]));
  const hisToMove = t.kind === "roll" || t.kind === "keys";
  const f = SEATS.You.facing;
  const want = LANDING.clearM - 1e-6;
  return (there: Thing): number => {
    const x = there.p[0];
    const z = there.p[2];
    if (hisToMove && isPastLineOf("You", [x, z])) return 0;
    if (groundAt(x, z).name !== "felt") return SHORT_UNREAD;
    const poly = footprintOf(there);
    for (const p of poly) if (Math.hypot(p[0], p[1]) > TABLE.feltRadius + 1e-6) return SHORT_UNREAD;
    const r = reachOf(there);
    if (!isFlat(there) && !onFelt(x, z, r)) return SHORT_UNREAD;
    const gap = leastGapTo(poly, [x, z], r, blockers, want);
    if (gap >= want) return 0;
    // How far it is to the nearest place past his line, where the roll and the keys stay whatever lies there.
    const toLine = hisToMove ? Math.min(Math.hypot(x, z) - LINE.radius, (-f[0] * x - f[1] * z) / Math.hypot(f[0], f[1])) : Infinity;
    return Math.max(SHORT_UNREAD, Math.min(want - gap, toLine));
  };
};
'''
s=s[:i]+new+s[j:]
a=''' * `stays`, when given, is asked of each laid thing at each place as well (letGoLeavesAt: a let-go thing is
 * answered only a place where the let-go leaves it, B1658, 1). `withinM`: no ring farther than this is read.
 */'''
b=''' * `short`, when given, is asked of each laid thing at each place as well (letGoShortAt: a let-go thing is
 * answered only a place where the let-go leaves it, B1658, 1): 0 where it is left to lie, else the length
 * within which no place is one it is left at. Those places are marked on a grid of the rings' own step and
 * not read again: the answer is the same as with every point read, in fewer readings. `withinM`: no ring
 * farther than this is read.
 */'''
assert s.count(a)==1; s=s.replace(a,b)
a='''  /** True where a laid thing, as it would lie, is left to lie. */
  stays?: (laid: Thing) => boolean;'''
b='''  /** 0 where a laid thing, as it would lie, is left to lie; else the length within which no place is one it is left at. */
  short?: (laid: Thing) => number;'''
assert s.count(a)==1; s=s.replace(a,b)
a="  const { keptFree = [], askedOnly = false, atItsHome, stays, withinM = Infinity } = opts;"
b="  const { keptFree = [], askedOnly = false, atItsHome, short, withinM = Infinity } = opts;"
assert s.count(a)==1; s=s.replace(a,b)
a='''  const free = (x: number, z: number, asked: boolean): boolean => {
    const laid = laidAt([x, z], asked);
    if (!laid) return false;
'''
b='''  /** 0 when the place is free; else over 0 (the length `short` gives, SHORT_UNREAD from every other bar). */
  const lack = (x: number, z: number, asked: boolean): number => {
    const laid = laidAt([x, z], asked);
    if (!laid) return SHORT_UNREAD;
    let least = 0;
'''
assert s.count(a)==1; s=s.replace(a,b)
# inside free: replace 'return false' within the function body up to 'return true;\n  };'
i=s.index("  const lack = (x: number, z: number, asked: boolean): number => {")
j=s.index("    return true;\n  };\n", i)
body=s[i:j]
body=body.replace("return false;","return SHORT_UNREAD;")
a="      if (stays && !stays(t)) return SHORT_UNREAD;\n"
assert body.count(a)==1
body=body.replace(a,'''      if (short) {
        const far = short(t);
        if (far > 0) { if (laid.length > 1) return SHORT_UNREAD; least = far; }
      }
''')
s=s[:i]+body+"    return least;\n  };\n"+s[j+len("    return true;\n  };\n"):]
a='''  if (free(at[0], at[1], true)) return [at[0], at[1]];
  if (askedOnly) return null;
  const ring = 0.001;
  for (let d = ring; d <= Math.min(2 * TABLE.feltRadius, withinM); d += ring) {
    const n = Math.ceil((2 * Math.PI * d) / ring);
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n;
      const x = at[0] + d * Math.cos(a);
      const z = at[1] + d * Math.sin(a);
      if (free(x, z, false)) return [x, z];
    }
  }
  return null;
'''
b='''  if (lack(at[0], at[1], true) === 0) return [at[0], at[1]];
  if (askedOnly) return null;
  const ring = 0.001;
  // The places known to be barred, on a grid of the ring's step over the felt (made when the first is known).
  const half = Math.ceil(TABLE.feltRadius / ring) + 1;
  const side = 2 * half + 1;
  let barred: Uint8Array | null = null;
  for (let d = ring; d <= Math.min(2 * TABLE.feltRadius, withinM); d += ring) {
    const n = Math.ceil((2 * Math.PI * d) / ring);
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n;
      const x = at[0] + d * Math.cos(a);
      const z = at[1] + d * Math.sin(a);
      const ci = Math.round(x / ring) + half;
      const cj = Math.round(z / ring) + half;
      if (ci < 0 || cj < 0 || ci >= side || cj >= side) continue; // off the table
      if (barred && barred[cj * side + ci] === 1) continue;
      const far = lack(x, z, false);
      if (far === 0) return [x, z];
      // Every cell whose middle is nearer than `far` less the cell's own reach holds no free place.
      const reach = far - 0.75 * ring;
      if (reach < ring) continue;
      barred ??= new Uint8Array(side * side);
      const span = Math.floor(reach / ring) + 1;
      for (let dj = -span; dj <= span; dj++) {
        const j = cj + dj;
        if (j < 0 || j >= side) continue;
        const cz = (j - half) * ring - z;
        for (let di = -span; di <= span; di++) {
          const k = ci + di;
          if (k < 0 || k >= side) continue;
          const cx = (k - half) * ring - x;
          if (cx * cx + cz * cz <= reach * reach) barred[j * side + k] = 1;
        }
      }
    }
  }
  return null;
'''
assert s.count(a)==1; s=s.replace(a,b)
open(p,'w').write(s)

p='src/scenes/table/queries.ts'
s=open(p).read()
a='import { forgetLetGo, freeBesideStanding, isLetGoThing, letGo, letGoLeavesAt } from "./letgo";'
b='import { SHORT_UNREAD, forgetLetGo, freeBesideStanding, isLetGoThing, letGo, letGoShortAt } from "./letgo";'
assert s.count(a)==1; s=s.replace(a,b)
a='''  const leaves = letGoLeavesAt(things.list, t);
  // The ranking card let go gently nearer its place than RANKING_PLACE_NEAR_M is laid at its place (layRankingHome): it stays nowhere else that near.
  const stays = (g: Thing): boolean => leaves(g) && rankingHomeFrom(things, t, g.p[0], g.p[2]) === null;
  const asked = freeBesideStanding(things.list, only, laid, [at[0], at[1]], { keptFree, askedOnly: true, stays });
  if (asked) return asked;
  const atHome = ownHome();
  return freeBesideStanding(things.list, only, laid, [at[0], at[1]], { keptFree, stays, withinM: atHome ? farFromHome : Infinity }) ?? atHome;
'''
b='''  const leaves = letGoShortAt(things.list, t);
  // The ranking card let go gently nearer its place than RANKING_PLACE_NEAR_M is laid at its place (layRankingHome): it stays nowhere else that near.
  const short = (g: Thing): number => leaves(g) || (rankingHomeFrom(things, t, g.p[0], g.p[2]) === null ? 0 : SHORT_UNREAD);
  const asked = freeBesideStanding(things.list, only, laid, [at[0], at[1]], { keptFree, askedOnly: true, short });
  if (asked) return asked;
  const atHome = ownHome();
  return freeBesideStanding(things.list, only, laid, [at[0], at[1]], { keptFree, short, withinM: atHome ? farFromHome : Infinity }) ?? atHome;
'''
assert s.count(a)==1; s=s.replace(a,b)
open(p,'w').write(s)
