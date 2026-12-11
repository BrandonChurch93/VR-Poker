p='src/scenes/table/serve-list.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a); s=s.replace(a,b)
rep('import { landingFor, roomAt, shapeAt, type Landing } from "./landing";','import { landingFor, roomAt, shapeAt, type Carry, type Landing } from "./landing";')
rep('import { BOUGHT } from "./kinds";','import { BOUGHT, type Kind } from "./kinds";')
rep('''const round = (v: number, digits: number): number => Number(v.toFixed(digits));
''','''const round = (v: number, digits: number): number => Number(v.toFixed(digits));

/**
 * SCRATCH TRIAL (the lead's B6302 (5) (a)); not a mend. An order named here is laid with its middle this far
 * or more, flat, from the middle of each whiskey bottle that stands on the table the search is asked of, in
 * metres: 46 mm of the bottle and the 45 mm the flat of a hand pushes within (queries.ts, `pushWith`).
 */
export const OFF_BOTTLE: Readonly<Record<string, number>> = { flare: 0.091 };
const OFF_TIE_M = 1e-9;
/** The carry of one order on one table: Sal's own (`serveCarry`), and for an order named in `OFF_BOTTLE` the ask above. */
const carryOf = (item: string, kind: Kind, list: readonly Thing[]): Carry => {
  const carry = serveCarry(kind);
  const off = OFF_BOTTLE[item];
  const bottles = off === undefined ? [] : list.filter((t) => t && t.kind === "whiskey_bottle");
  if (off === undefined || bottles.length === 0) return carry;
  return { from: carry.from, reaches: (at, down, yaw) => (!carry.reaches || carry.reaches(at, down, yaw)) && bottles.every((b) => Math.hypot(at[0] - b.p[0], at[1] - b.p[2]) >= off - OFF_TIE_M) };
};
''')
rep('firsts.set(item, kind ? landingFor(onT, kind, serveCarry(kind)) : null);','firsts.set(item, kind ? landingFor(onT, kind, carryOf(item, kind, onT)) : null);')
rep('''  const kind = orderKind(item)!;
  const carry = serveCarry(kind);
  const out: Found[] = [];''','''  const kind = orderKind(item)!;
  const carry = carryOf(item, kind, onT);
  const out: Found[] = [];''')
rep('return !k || landingFor(onT, k, serveCarry(k), here).on === "felt"; })) {','return !k || landingFor(onT, k, carryOf(other, k, onT), here).on === "felt"; })) {')
rep('''  const carry = serveCarry(kind);
  const t = emptyWorld(config, config.seed);''','''  const carry = serveCarry(kind);
  const t = emptyWorld(config, config.seed);''')
rep('const l = landingFor(play.things.list, kind, carry, standing);','const l = landingFor(play.things.list, kind, carryOf(item, kind, play.things.list), standing);')
open(p,'w').write(s)
