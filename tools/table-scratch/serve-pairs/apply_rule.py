p='/dev/shm/wt3/src/scenes/table/serve-list.ts'
s=open(p).read()
old="""//   E. but an order named in `LEAVES` takes as its first place the roomiest of A and B that leaves each
//      order named beside it a felt place on T's table (see `LEAVES`);
"""
new="""//   E. but an order named in `LEAVES` takes as its first place the roomiest of A and B that leaves each
//      order named beside it a felt place on T's table (see `LEAVES`);
//   F. A TRIAL (the lead's B4150, 3; `FEWEST_OUT`): and every order takes as its first place the one of A
//      and B that leaves the fewest orders without a felt place on T's table (see `listFirst`);
"""
assert s.count(old)==1; s=s.replace(old,new)
a=s.index("export const LEAVES")
b=s.index("/** The list of one order of the menu, as rows of the file. */")
new_block='''export const LEAVES: Readonly<Record<string, readonly string[]>> = { flare: ["bottle_rocket"], bottle_rocket: ["flare"] };
/**
 * F. THE FIRST PLACE OF EVERY ORDER, A TRIAL (the lead's B4150, 3). MEASURED before it (Dec 8, 2026,
 * tests/table.serve.pairs.test.ts, T's table, no night): with one order lying on its first place the search
 * found the next order no felt place in 123 of 289 ordered pairs: the roomiest place of T's table is the
 * one free patch at the player's right, and most orders took the middle of it. With this on, an order takes
 * as its FIRST place the one of its A and B places that leaves the fewest orders without a felt place on T's
 * table by the search (the orders named beside it in `LEAVES` counted before every other); of places that
 * leave as few, the roomiest. The other places keep their order.
 */
export const FEWEST_OUT = true;
const listFirsts = new Map<string, { at: Flat; yaw: number } | null>();
const listFirst = (item: string, onT: readonly Thing[]): { at: Flat; yaw: number } | null => {
  if (!listFirsts.has(item)) {
    const kind = orderKind(item);
    const named = LEAVES[item] ?? [];
    let first: { at: Flat; yaw: number } | null = null;
    if (kind && (FEWEST_OUT || named.length > 0)) {
      // The orders that have a felt place alone, but for the named ones: asked only in the trial.
      const rest = FEWEST_OUT ? Object.keys(BOUGHT).filter((other) => !named.includes(other) && firstOnT(other, onT)?.on === "felt") : [];
      /** How many of `list` find no felt place with `here` standing; it stops counting at `stopAt`. */
      const outOf = (list: readonly string[], here: Flat[][], stopAt: number): number => {
        let n = 0;
        for (const other of list) {
          const k = orderKind(other);
          if (k && landingFor(onT, k, serveCarry(k), here).on !== "felt" && ++n >= stopAt) break;
        }
        return n;
      };
      let leastNamed = FEWEST_OUT ? Infinity : 1;
      let least = Infinity;
      for (const p of onTableList(item, onT, searchFirsts(onT)).out) {
        const here = [shapeAt(kind, p.at[0], p.at[1], p.yaw)];
        const n = outOf(named, here, Infinity);
        if (n > leastNamed || (!FEWEST_OUT && n > 0)) continue;
        const m = outOf(rest, here, n < leastNamed ? Infinity : least);
        if (n < leastNamed || m < least) {
          first = p;
          leastNamed = n;
          least = m;
        }
        if (leastNamed === 0 && least === 0) break;
      }
    }
    listFirsts.set(item, first);
  }
  return listFirsts.get(item)!;
};

'''
s=s[:a]+new_block+s[b:]
if 'import { BOUGHT }' not in s: raise SystemExit('no BOUGHT import')
open(p,'w').write(s)
