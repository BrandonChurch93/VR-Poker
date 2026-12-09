p='src/scenes/table/letgo.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a[:60]
    s=s.replace(a,b)
rep(''' * null when no ring has one. With `askedOnly` no ring is read: the asked place or null.
 */
export const freeBesideStanding = (list: readonly Thing[], except: ReadonlySet<string>, laidAt: (at: Flat, asked: boolean) => Thing[] | null, at: Flat, keptFree: readonly Flat[][] = [], askedOnly = false): Flat | null => {
  const standing: Blocker[] = [];
''',''' * null when no ring has one. With `askedOnly` no ring is read: the asked place or null.
 * `atItsHome` is given when the asked place is the laid thing's own home (the lead's B1630 (5), Dec 6, 2026:
 * "a thing's own home is free for itself. Asked over its own place a thing is answered its own place, 0 mm off,
 * while each neighbour within 5 mm stands at its own home too; the 5 mm count against a thing that is away
 * from its home."). A thing it says true of stands at its own home: against the ASKED place it counts
 * REST_CLEAR_M (3 mm, the gap things rest at) and not the 5 mm, so the layout's own gaps stand (4.29 mm between
 * the player's roll and the ashtray, 5.00 mm between the two cards of words). The rings count 5 mm of all.
 */
export const freeBesideStanding = (list: readonly Thing[], except: ReadonlySet<string>, laidAt: (at: Flat, asked: boolean) => Thing[] | null, at: Flat, keptFree: readonly Flat[][] = [], askedOnly = false, atItsHome?: (g: Thing) => boolean): Flat | null => {
  const standing: Blocker[] = [];
  /** For the asked place when it is the thing's own home: the standing things away from their homes, and those at home. */
  const away: Blocker[] = [];
  const homed: Blocker[] = [];
''')
rep('''    standing.push({ what: "kept free", poly: [...poly], c, r: Math.max(...poly.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1]))) });
  }
  const low: { card: Thing; r: number }[] = [];
  const every: { g: Thing; kind: ReturnType<typeof kindOf>; r: number }[] = [];
''','''    standing.push({ what: "kept free", poly: [...poly], c, r: Math.max(...poly.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1]))) });
    away.push(standing[standing.length - 1]!);
  }
  const low: { card: Thing; r: number; home: boolean }[] = [];
  const every: { g: Thing; kind: ReturnType<typeof kindOf>; r: number; home: boolean }[] = [];
''')
rep('''    every.push({ g, kind, r: reach });
    if (isLow(g.kind)) low.push({ card: g, r: reach });
    if (isFlat(g)) continue;
    const poly = footprintOf(g);
    const c: Flat = [g.p[0], g.p[2]];
    standing.push({ what: g.id, poly, c, r: Math.max(...poly.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1]))) });
  }
''','''    const home = atItsHome ? atItsHome(g) : false;
    every.push({ g, kind, r: reach, home });
    if (isLow(g.kind)) low.push({ card: g, r: reach, home });
    if (isFlat(g)) continue;
    const poly = footprintOf(g);
    const c: Flat = [g.p[0], g.p[2]];
    standing.push({ what: g.id, poly, c, r: Math.max(...poly.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1]))) });
    (home ? homed : away).push(standing[standing.length - 1]!);
  }
  /** How clear of a thing the laid thing lies: 5 mm, or the rest gap of a thing at its home when the asked place is the laid thing's own home. */
  const clearOf = (asked: boolean, home: boolean): number => (asked && home ? REST_CLEAR_M : LAY_CLEAR_M) - LAY_TIE_M;
''')
rep('''      if (leastGapTo(poly, c, r, standing, LAY_CLEAR_M) < LAY_CLEAR_M - LAY_TIE_M) return false;
''','''      if (asked && atItsHome) {
        if (leastGapTo(poly, c, r, away, LAY_CLEAR_M) < clearOf(true, false) || leastGapTo(poly, c, r, homed, REST_CLEAR_M) < clearOf(true, true)) return false;
      } else if (leastGapTo(poly, c, r, standing, LAY_CLEAR_M) < LAY_CLEAR_M - LAY_TIE_M) return false;
''')
rep('''          if (!clearOfCard(t, c[0], c[1], e.g, e.kind, e.g.p[0], e.g.p[2], LAY_CLEAR_M - LAY_TIE_M)) return false;''','''          if (!clearOfCard(t, c[0], c[1], e.g, e.kind, e.g.p[0], e.g.p[2], clearOf(asked, e.home))) return false;''')
rep('''          if (!clearOfCard(l.card, l.card.p[0], l.card.p[2], t, kind, c[0], c[1], LAY_CLEAR_M - LAY_TIE_M) && gapToCard(l.card, t, kind, c[0], c[1]) < LAY_CLEAR_M - LAY_TIE_M) return false;''','''          if (!clearOfCard(l.card, l.card.p[0], l.card.p[2], t, kind, c[0], c[1], clearOf(asked, l.home)) && gapToCard(l.card, t, kind, c[0], c[1]) < clearOf(asked, l.home)) return false;''')
open(p,'w').write(s)

p='src/scenes/table/queries.ts'
s=open(p).read()
rep('''  const rankingHome = rankingHomeFrom(things, t, at[0], at[1]);
  if (rankingHome) {
    const there: Thing = { ...t, p: [rankingHome.at[0], t.p[1], rankingHome.at[1]], q: rankingHome.q };
    const atHome = freeBesideStanding(things.list, new Set([t.id]), (_mid, asked) => (asked ? [there] : null), [rankingHome.at[0], rankingHome.at[1]], [fanRowOutline()], true);
    if (atHome) return atHome;
  }
  const q = qLying(yawOf(t.q));
  const laid = (mid: Flat): Thing[] => [{ ...t, p: [mid[0], t.p[1], mid[1]], q, data: { ...t.data, tip: false } }];
  return freeBesideStanding(things.list, new Set([t.id]), laid, [at[0], at[1]], [fanRowOutline()]);
''','''  // A thing's own home is free for itself (B1630, 5): a neighbour that stands at its own home counts the rest
  // gap against the thing's own place, not the 5 mm.
  const atItsHome = (g: Thing): boolean => {
    const h = homeOf(things, g);
    return !!h && Math.hypot(g.p[0] - h.at[0], g.p[2] - h.at[1]) <= OWN_PLACE_M;
  };
  const rankingHome = rankingHomeFrom(things, t, at[0], at[1]);
  if (rankingHome) {
    const there: Thing = { ...t, p: [rankingHome.at[0], t.p[1], rankingHome.at[1]], q: rankingHome.q };
    const atHome = freeBesideStanding(things.list, new Set([t.id]), (_mid, asked) => (asked ? [there] : null), [rankingHome.at[0], rankingHome.at[1]], [fanRowOutline()], true, atItsHome);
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
''')
rep('''/** The ranking card finds its own place again when it is let go this near it (as the fan finds its row, OWN_ROW_NEAR_M). */''','''/** A thing is at its own place, and a place asked is a thing's own place, to within this (a tenth of a millimetre). */
export const OWN_PLACE_M = 0.0001;
/** The ranking card finds its own place again when it is let go this near it (as the fan finds its row, OWN_ROW_NEAR_M). */''')
open(p,'w').write(s)
