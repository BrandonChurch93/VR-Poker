import sys
root = sys.argv[1]
def patch(path, pairs):
    s = open(f'{root}/{path}').read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, a[:70], s.count(a))
        s = s.replace(a, b)
    open(f'{root}/{path}', 'w').write(s)

patch('src/scenes/table/letgo.ts', [
# ---- letGoShortAt ----
(''' * Its own home is not read here: at its home a thing stays (stepLetGoRest), and the call reads that place
 * itself. What lies on the table is read once, when the reading is made.
 */''',
''' * Its own home is not read here: at its home a thing stays (stepLetGoRest), and the call reads that place
 * itself. What lies on the table is read once, when the reading is made.
 * `roomM` (the lead's B1711 (2), Dec 6, 2026: "one argument in metres added to each clearance the call reads,
 * 0 by default so that every call of today answers as today"): the reading is 0 only where the thing is left
 * at `there` and at every place within `roomM` of it: LANDING.clearM and `roomM` clear, the whole of it `roomM`
 * inside the felt's edge; and past the player's line the roll and the keys stay only where the place is past
 * it by `roomM` or more (nearer the line than that, it must be clear as on the player's side).
 */'''),
('''export const letGoShortAt = (list: readonly Thing[], t: Thing): ((there: Thing) => number) => {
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
};''',
'''export const letGoShortAt = (list: readonly Thing[], t: Thing, roomM = 0): ((there: Thing) => number) => {
  const blockers = blockersOf(list, false, new Set([t.id]));
  const hisToMove = t.kind === "roll" || t.kind === "keys";
  const f = SEATS.You.facing;
  const want = LANDING.clearM + roomM - 1e-6;
  return (there: Thing): number => {
    const x = there.p[0];
    const z = there.p[2];
    // How far it is to the nearest place past his line (under 0: past it by that much), where the roll and the keys stay whatever lies there.
    const toLine = hisToMove ? Math.min(Math.hypot(x, z) - LINE.radius, (-f[0] * x - f[1] * z) / Math.hypot(f[0], f[1])) : Infinity;
    if (hisToMove && (roomM > 0 ? toLine <= -roomM : isPastLineOf("You", [x, z]))) return 0;
    if (groundAt(x, z).name !== "felt") return SHORT_UNREAD;
    const poly = footprintOf(there);
    for (const p of poly) if (Math.hypot(p[0], p[1]) > TABLE.feltRadius - roomM + 1e-6) return SHORT_UNREAD;
    const r = reachOf(there);
    if (!isFlat(there) && !onFelt(x, z, r + roomM)) return SHORT_UNREAD;
    const gap = leastGapTo(poly, [x, z], r, blockers, want);
    if (gap >= want) return 0;
    return Math.max(SHORT_UNREAD, Math.min(want - gap, toLine + roomM));
  };
};'''),
# ---- freeBesideStanding ----
(''' * not read again: the answer is the same as with every point read, in fewer readings. `withinM`: no ring
 * farther than this is read.
 */''',
''' * not read again: the answer is the same as with every point read, in fewer readings. `withinM`: no ring
 * farther than this is read.
 * `roomM` (the lead's B1711 (2), Dec 6, 2026: "A thing that will be SENT is given a place with room about it";
 * "one argument in metres added to each clearance the call reads, 0 by default so that every call of today
 * answers as today"): over 0, it is added to the 5 mm (and to the rest gap of a thing at its home), and a free
 * place lies that much farther inside the felt's edge, the asked place too. And one thing more is read as
 * standing then: every flat thing whose top is LET_GO.pileM over the felt or more (a stack, a pile). A sent
 * thing slides on the felt and such a thing stops its way (slideBack, B357); laid with its edge over a pile
 * the thing slid off it and was sent home (MEASURED: the keys asked for (0.44, 0) were answered a place over
 * Donnie's piles, and at 5 of 8 points 10 mm about it they went home, 786 to 805 mm).
 */'''),
('''  /** No ring farther from the asked place than this is read. */
  withinM?: number;
}''',
'''  /** No ring farther from the asked place than this is read. */
  withinM?: number;
  /** Room about the place, metres (B1711, 2): added to each clearance, and piles are read as standing. 0 when left out. */
  roomM?: number;
}'''),
('''  const { keptFree = [], askedOnly = false, atItsHome, short, withinM = Infinity } = opts;''',
'''  const { keptFree = [], askedOnly = false, atItsHome, short, withinM = Infinity } = opts;
  const room = Number.isFinite(opts.roomM) && opts.roomM! > 0 ? opts.roomM! : 0;
  const lay = LAY_CLEAR_M + room;'''),
('''    if (isLow(g.kind)) low.push({ card: g, r: reach, home });
    if (isFlat(g)) continue;
    const poly = footprintOf(g);''',
'''    if (isLow(g.kind)) low.push({ card: g, r: reach, home });
    // What lies flat does not bar a laid thing; with room asked for, a pile does (a sent thing slides on the felt).
    if (isFlat(g) && (room === 0 || isLow(g.kind) || g.p[1] + halfOf(g) - groundAt(g.p[0], g.p[2]).y < LET_GO.pileM)) continue;
    const poly = footprintOf(g);'''),
('''  const clearOf = (asked: boolean, home: boolean): number => (asked && home ? REST_CLEAR_M : LAY_CLEAR_M) - LAY_TIE_M;''',
'''  const clearOf = (asked: boolean, home: boolean): number => (asked && home ? REST_CLEAR_M : LAY_CLEAR_M) + room - LAY_TIE_M;'''),
('''        if (Math.hypot(p[0], p[1]) > TABLE.feltRadius - (asked ? 0 : LET_GO.edgeM)) return SHORT_UNREAD;''',
'''        if (Math.hypot(p[0], p[1]) > TABLE.feltRadius - (asked ? 0 : LET_GO.edgeM) - room) return SHORT_UNREAD;'''),
('''        if (leastGapTo(poly, c, r, away, LAY_CLEAR_M) < clearOf(true, false) || leastGapTo(poly, c, r, homed, REST_CLEAR_M) < clearOf(true, true)) return SHORT_UNREAD;
      } else if (leastGapTo(poly, c, r, standing, LAY_CLEAR_M) < LAY_CLEAR_M - LAY_TIE_M) return SHORT_UNREAD;''',
'''        if (leastGapTo(poly, c, r, away, lay) < clearOf(true, false) || leastGapTo(poly, c, r, homed, REST_CLEAR_M + room) < clearOf(true, true)) return SHORT_UNREAD;
      } else if (leastGapTo(poly, c, r, standing, lay) < lay - LAY_TIE_M) return SHORT_UNREAD;'''),
('''          if (Math.hypot(e.g.p[0] - c[0], e.g.p[2] - c[1]) > r + e.r + 2 * LAY_CLEAR_M) continue;''',
'''          if (Math.hypot(e.g.p[0] - c[0], e.g.p[2] - c[1]) > r + e.r + 2 * lay) continue;'''),
('''          if (Math.hypot(l.card.p[0] - c[0], l.card.p[2] - c[1]) > r + l.r + 2 * LAY_CLEAR_M) continue;''',
'''          if (Math.hypot(l.card.p[0] - c[0], l.card.p[2] - c[1]) > r + l.r + 2 * lay) continue;'''),
])

patch('src/scenes/table/queries.ts', [
(''' * Nothing is remembered and nothing is moved by this. null: no such thing, or no free place on the felt.
 */
const FAN_ROW_EDGE_M = 0.005;''',
''' * Nothing is remembered and nothing is moved by this. null: no such thing, or no free place on the felt.
 *
 * `roomM`, FOR A THING THAT WILL BE SENT (the lead's B1711 (1) and (2), Dec 6, 2026: "A thing that will be SENT
 * is given a place with room about it; a place under 6 mm long on the stroke's line is no place to send to";
 * "the margin as you named it, one argument in metres added to each clearance the call reads, 0 by default so
 * that every call of today answers as today"). Over 0, the answer is a place where the thing stays and stays
 * at every place within `roomM` of it too: each clearance read is that much greater (the 5 mm, the let-go's
 * LANDING.clearM, the felt's edge, the way past the player's line for the roll and the keys), a stack or a
 * pile bars the place as a standing thing does (letgo.ts, freeBesideStanding), and no place is answered for
 * being the thing's own home or the ranking card's place (there the thing stays, but not beside it). The
 * ranking card is answered no place within `roomM` of where release would lay it at its own place.
 */
const FAN_ROW_EDGE_M = 0.005;'''),
('''export const freePlaceNear = (things: ThingsSlice, id: string, at: readonly [number, number]): [number, number] | null => {''',
'''export const freePlaceNear = (things: ThingsSlice, id: string, at: readonly [number, number], roomM = 0): [number, number] | null => {
  const room = Number.isFinite(roomM) && roomM > 0 ? roomM : 0;'''),
('''    return freeBesideStanding(things.list, new Set(cards.map((t) => t.id)), laid, [at[0], at[1]]);
  }''',
'''    return freeBesideStanding(things.list, new Set(cards.map((t) => t.id)), laid, [at[0], at[1]], { roomM: room });
  }'''),
('''  const rankingHome = rankingHomeFrom(things, t, at[0], at[1]);
  if (rankingHome) {''',
'''  const rankingHome = room > 0 ? null : rankingHomeFrom(things, t, at[0], at[1]);
  if (rankingHome) {'''),
('''  if (!isLetGoThing(t)) {
    if (farFromHome <= OWN_PLACE_M) {
      const atHome = ownHome();
      if (atHome) return atHome;
    }
    return freeBesideStanding(things.list, only, laid, [at[0], at[1]], { keptFree });
  }''',
'''  if (!isLetGoThing(t)) {
    if (room === 0 && farFromHome <= OWN_PLACE_M) {
      const atHome = ownHome();
      if (atHome) return atHome;
    }
    return freeBesideStanding(things.list, only, laid, [at[0], at[1]], { keptFree, roomM: room });
  }'''),
('''  if (farFromHome <= HOME_ASKED_M) {
    const atHome = ownHome();
    if (atHome) return atHome;
  }
  const leaves = letGoShortAt(things.list, t);
  // The ranking card let go gently nearer its place than RANKING_PLACE_NEAR_M is laid at its place (layRankingHome): it stays nowhere else that near.
  const short = (g: Thing): number => leaves(g) || (rankingHomeFrom(things, t, g.p[0], g.p[2]) === null ? 0 : SHORT_UNREAD);
  const asked = freeBesideStanding(things.list, only, laid, [at[0], at[1]], { keptFree, askedOnly: true, short });
  if (asked) return asked;
  const atHome = ownHome();
  return freeBesideStanding(things.list, only, laid, [at[0], at[1]], { keptFree, short, withinM: atHome ? farFromHome : Infinity }) ?? atHome;''',
'''  if (room === 0 && farFromHome <= HOME_ASKED_M) {
    const atHome = ownHome();
    if (atHome) return atHome;
  }
  const leaves = letGoShortAt(things.list, t, room);
  // The ranking card let go gently nearer its place than RANKING_PLACE_NEAR_M is laid at its place (layRankingHome): it stays nowhere else that near.
  // With room asked for: nor at a place with such a place within `room` of it (read at the place and at 8 points about it).
  const laidHomeFrom = (x: number, z: number): boolean => {
    if (rankingHomeFrom(things, t, x, z) !== null) return true;
    if (room === 0 || t.kind !== "ranking_card" || !home || Math.hypot(x - home.at[0], z - home.at[1]) >= RANKING_PLACE_NEAR_M + room) return false;
    for (let k = 0; k < 8; k++) if (rankingHomeFrom(things, t, x + room * Math.cos((k * Math.PI) / 4), z + room * Math.sin((k * Math.PI) / 4)) !== null) return true;
    return false;
  };
  const short = (g: Thing): number => leaves(g) || (laidHomeFrom(g.p[0], g.p[2]) ? SHORT_UNREAD : 0);
  const asked = freeBesideStanding(things.list, only, laid, [at[0], at[1]], { keptFree, askedOnly: true, short, roomM: room });
  if (asked) return asked;
  const atHome = room === 0 ? ownHome() : null;
  return freeBesideStanding(things.list, only, laid, [at[0], at[1]], { keptFree, short, withinM: atHome ? farFromHome : Infinity, roomM: room }) ?? atHome;'''),
])
print('patched')
