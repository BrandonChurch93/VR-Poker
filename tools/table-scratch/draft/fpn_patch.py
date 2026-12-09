p='src/scenes/table/letgo.ts'; s=open(p).read()
assert s.count('freePlaceNear')==5, s.count('freePlaceNear')
s=s.replace('freePlaceNear','freeGridPlaceNear')
a='''/** True when a thing's own place is free for it to be laid there:'''
assert s.count(a)==1
b='''/**
 * FOR THE HAND THAT LAYS A THING DOWN (the lead's B1545, 3, Dec 6, 2026): "A thing laid down where another
 * stands is laid at the nearest free place beside it, and the standing thing moves 0 mm."
 * `outlinesAt(at)` gives the outlines the laid thing (or the row of cards) would have with its middle at `at`.
 * A place is free when each outline is REST_CLEAR_M (3.0 mm) clear of every STANDING thing on the table: a
 * thing that is not flat, not held and not in `except`. What lies flat (a card, a bill, a stack, the two cards
 * of words) and the fixed places (the pot, the card places) do not bar it: money is bet into the pot and a
 * stack may lie on a card. The asked place itself is the answer when it is free. Else the nearest free place
 * wholly on the felt: rings about the asked place, 1 mm apart, read at points no more than 1 mm apart along
 * the ring from the heading +x on; the first free point is the answer. null when no ring has one.
 */
export const freeBesideStanding = (list: readonly Thing[], except: ReadonlySet<string>, outlinesAt: (at: Flat) => Flat[][], at: Flat): Flat | null => {
  const standing: Blocker[] = [];
  for (const g of list) {
    if (!g || !hasKind(g.kind) || isFlat(g) || except.has(g.id) || g.where !== "table" || g.heldBy !== null) continue;
    const poly = footprintOf(g);
    const c: Flat = [g.p[0], g.p[2]];
    standing.push({ what: g.id, poly, c, r: Math.max(...poly.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1]))) });
  }
  const free = (x: number, z: number, onTheFelt: boolean): boolean => {
    for (const poly of outlinesAt([x, z])) {
      let r = 0;
      for (const p of poly) {
        r = Math.max(r, Math.hypot(p[0] - x, p[1] - z));
        if (onTheFelt && Math.hypot(p[0], p[1]) > TABLE.feltRadius - LET_GO.edgeM) return false;
      }
      if (leastGapTo(poly, [x, z], r, standing, REST_CLEAR_M) < REST_CLEAR_M) return false;
    }
    return true;
  };
  if (!Number.isFinite(at[0]) || !Number.isFinite(at[1])) return null;
  if (free(at[0], at[1], false)) return [at[0], at[1]];
  const ring = 0.001;
  for (let d = ring; d <= 2 * TABLE.feltRadius; d += ring) {
    const n = Math.ceil((2 * Math.PI * d) / ring);
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n;
      const x = at[0] + d * Math.cos(a);
      const z = at[1] + d * Math.sin(a);
      if (free(x, z, true)) return [x, z];
    }
  }
  return null;
};
'''
s=s.replace(a,b+a)
open(p,'w').write(s)

p='src/scenes/table/queries.ts'; s=open(p).read()
a='import { forgetLetGo, letGo } from "./letgo";'
assert s.count(a)==1
s=s.replace(a,'import { forgetLetGo, freeBesideStanding, letGo } from "./letgo";')
a='''/**
 * A hand lets go, with the velocity it had.'''
assert s.count(a)==1, s.count(a)
b='''/** Where the cards of the fan let go gently with their middle at `mid` are laid: his own row's places near them, else a row about `mid` (release). */
const fanPlaces = (cards: readonly Thing[], mid: Flat): Flat[] => {
  const own = ROWS.You;
  const ownRow = Math.hypot(mid[0] - own.at[0], mid[1] - own.at[1]) < OWN_ROW_NEAR_M;
  const step = Math.hypot(own.step[0], own.step[1]);
  return cards.map((t, i): Flat => {
    const at: Flat = ownRow ? rowPlace("You", Number(t.data.slot)) : [mid[0] + (i - (cards.length - 1) / 2) * step, mid[1]];
    const far = Math.hypot(at[0], at[1]);
    const most = TABLE.feltRadius - kindOf("card").size[2] / 2;
    const keep = far > most ? most / far : 1;
    return [at[0] * keep, at[1] * keep];
  });
};

/**
 * FOR THE HAND THAT LAYS A THING DOWN (the lead's B1545, 3): where the thing `id`, asked for the place `at`
 * (x, z on the table), is to be laid so that no standing thing moves: `at` itself when it is free, else the
 * nearest free place beside what stands there (letgo.ts, freeBesideStanding: 3.0 mm clear of every standing
 * thing, wholly on the felt). FAN_ID stands for the player's cards as one: `at` is the row's middle, the
 * outlines are those of the cards where release lays them, and an answer that is not `at` says the row
 * asked for is not free. The thing is counted lying, or standing, turned about the upright axis as it is now.
 * Nothing is remembered and nothing is moved by this. null: no such thing, or no free place on the felt.
 */
export const freePlaceNear = (things: ThingsSlice, id: string, at: readonly [number, number]): [number, number] | null => {
  if (id === FAN_ID) {
    const held = playersFan(things);
    const cards = (held.length > 0 ? held : cardsOf(things).filter((t) => t.data.seat === "You" && spotOf(t) === "row")).sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
    if (cards.length === 0) return null;
    const lying = qLying(ROWS.You.yaw);
    const outlines = (mid: Flat): Flat[][] => fanPlaces(cards, mid).map((p, i) => footprintOf({ ...cards[i]!, p: [p[0], TABLE.feltY, p[1]], q: lying }));
    return freeBesideStanding(things.list, new Set(cards.map((t) => t.id)), outlines, [at[0], at[1]]);
  }
  const t = thingById(things, id);
  if (!t) return null;
  const q = qLying(yawOf(t.q));
  const outlines = (mid: Flat): Flat[][] => [footprintOf({ ...t, p: [mid[0], t.p[1], mid[1]], q, data: { ...t.data, tip: false } })];
  return freeBesideStanding(things.list, new Set([t.id]), outlines, [at[0], at[1]]);
};

'''
s=s.replace(a,b+a)
a='''      const own = ROWS.You;
      const ownRow = Math.hypot(mid[0] - own.at[0], mid[1] - own.at[1]) < OWN_ROW_NEAR_M;
      const step = Math.hypot(own.step[0], own.step[1]);
      const lying = qLying(own.yaw, faceUp);
      const places = cards.map((t, i): Flat => {
        const at: Flat = ownRow ? rowPlace("You", Number(t.data.slot)) : [mid[0] + (i - (cards.length - 1) / 2) * step, mid[1]];
        const far = Math.hypot(at[0], at[1]);
        const most = TABLE.feltRadius - kindOf("card").size[2] / 2;
        const keep = far > most ? most / far : 1;
        return [at[0] * keep, at[1] * keep];
      });
'''
assert s.count(a)==1
s=s.replace(a,'''      const lying = qLying(ROWS.You.yaw, faceUp);
      const places = fanPlaces(cards, mid);
''')
open(p,'w').write(s)
p='src/scenes/table/index.ts'; s=open(p).read()
a='import { FAN_ID, bringBackStrays, carry, heldPoseOf,'
assert s.count(a)==1
s=s.replace(a,'import { FAN_ID, bringBackStrays, carry, freePlaceNear, heldPoseOf,')
a='export { FAN_ID, potOf, stacksWorth };'
assert s.count(a)==1
s=s.replace(a,'export { FAN_ID, freePlaceNear, potOf, stacksWorth };')
open(p,'w').write(s)
