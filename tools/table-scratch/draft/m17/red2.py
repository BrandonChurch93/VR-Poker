p='/tmp/wt2/src/scenes/table/letgo.ts'
s=open(p).read()
a='''/** The least gap, seen from above, from a circle of radius `r` at (x, z) to the outlines of the standing things whose tops are over `under`. */
const clearanceAt = (st: readonly Standing[], x: number, z: number, r: number, under = -Infinity): number => {
  let least = Infinity;
  for (const g of st) {
    if (under >= g.top - 1e-6) continue;
    // Never nearer than its circle says: the outline is asked only where the circle could tell.
    if (hyp2(x - g.x, z - g.z) - g.r - r >= least) continue;
    const d = gapBetween(g.poly, [[x, z], [x + 1e-7, z], [x, z + 1e-7]]) - r;'''
b='''/** Counted for the rows: the times a standing thing's outline was asked for its gap to a point (clearanceAt, clearOfOne). */
let outlineGaps = 0;
/** The least gap, seen from above, from a circle of radius `r` at (x, z) to the outlines of the standing things whose tops are over `under`. */
const clearanceAt = (st: readonly Standing[], x: number, z: number, r: number, under = -Infinity): number => {
  let least = Infinity;
  for (const g of st) {
    if (under >= g.top - 1e-6) continue;
    // Never nearer than its circle says: the outline is asked only where the circle could tell.
    if (hyp2(x - g.x, z - g.z) - g.r - r >= least) continue;
    outlineGaps++;
    const d = gapBetween(g.poly, [[x, z], [x + 1e-7, z], [x, z + 1e-7]]) - r;'''
assert s.count(a)==1; s=s.replace(a,b)
a='''  if (d < need - POINT_GAP_SLACK_M) return false;
  return !(gapBetween(g.poly, [[x, z], [x + 1e-7, z], [x, z + 1e-7]]) - r < need);'''
b='''  if (d < need - POINT_GAP_SLACK_M) return false;
  outlineGaps++;
  return !(gapBetween(g.poly, [[x, z], [x + 1e-7, z], [x, z + 1e-7]]) - r < need);'''
assert s.count(a)==1; s=s.replace(a,b)
a=''' * rule was asked at the very place it was last asked at, and how often of those it looked through the things again.
 */
export const AHEAD_TALLY = { falls: 0, rests: 0, ticks: 0, walks: 0, things: 0, edgeWalks: 0, edgeThings: 0, sameAsks: 0, sameLooks: 0 };'''
b=''' * rule was asked at the very place it was last asked at, and how often of those it looked through the things again.
 * `talls` and `gaps`: in the fall's own rule, read before every tick played ahead (whyNoFall, `clear`), how often
 * the height of the thing as it is turned was worked out, and how often a standing thing's outline was asked
 * for its gap to the thing's middle (the lead's B3211 (3)).
 */
export const AHEAD_TALLY = { falls: 0, rests: 0, ticks: 0, walks: 0, things: 0, edgeWalks: 0, edgeThings: 0, sameAsks: 0, sameLooks: 0, talls: 0, gaps: 0 };'''
assert s.count(a)==1; s=s.replace(a,b)
a='''    const under = copy.p[1] - halfTallOf(copy);
    // At rest the whole of it lies on the felt'''
b='''    AHEAD_TALLY.talls++;
    const under = copy.p[1] - halfTallOf(copy);
    // At rest the whole of it lies on the felt'''
assert s.count(a)==1; s=s.replace(a,b)
a='''    if (!flat) {
      if (clearanceAt(st, copy.p[0], copy.p[2], r, under) < LET_GO.standClearM) {'''
b='''    if (!flat) {
      const gaps = outlineGaps;
      const near = clearanceAt(st, copy.p[0], copy.p[2], r, under) < LET_GO.standClearM;
      AHEAD_TALLY.gaps += outlineGaps - gaps;
      if (near) {'''
assert s.count(a)==1; s=s.replace(a,b)
open(p,'w').write(s)
p='/tmp/wt2/tests/table.letgo.test.ts'
s=open(p).read()
a='''sameLooks: AHEAD_TALLY.sameLooks - tally.sameLooks, listLong };'''
b='''sameLooks: AHEAD_TALLY.sameLooks - tally.sameLooks, talls: AHEAD_TALLY.talls - tally.talls, gaps: AHEAD_TALLY.gaps - tally.gaps, listLong };'''
assert s.count(a)==1; s=s.replace(a,b)
a='''  it("the pile's rule gives the same number from the things near as from the whole list, to the last bit:'''
b='''  // The fall's own rule (the lead's B3211 (3), Dec 7, 2026). Before every tick played ahead the fall is asked
  // whether the thing is still over the table and off every standing thing (whyNoFall, `clear`). For that it
  // worked out, on every tick, how tall the thing is as it is turned, and the gap from its middle to a standing
  // thing's outline (to one at the least: the first is asked whatever its circle says). MEASURED in a probe
  // (not in the repo), 24 let-goes, 1,863 askings: 7.98 ms in the rule, beside the group. A thing that does not
  // turn is as tall on every tick; an outline is asked only where the thing's circle cannot tell.
  it("the fall's own rule works out how tall the thing is once a fall while it does not turn, and asks a standing thing's outline on fewer than one tick in ten: the keys let go from a still hand and from a hand 5 mm a tick down, at those six places", () => {
    const lines: string[] = [];
    let falls = 0;
    let ticks = 0;
    let talls = 0;
    let gaps = 0;
    for (const by of [[0, 0, 0], [0, -0.005, 0]] as [number, number, number][]) for (const at of SLOW_AT) {
      const got = keysLetGo(at, by);
      const a = got.ahead;
      falls += got.atOnce;
      ticks += a.ticks;
      talls += a.talls;
      gaps += a.gaps;
      lines.push(`(${at.map((v) => v.toFixed(2)).join(", ")}), the hand ${by[1] === 0 ? "still" : "5 mm a tick down"}: ${got.atOnce} fall(s), ${a.ticks} ticks played ahead; how tall worked out ${a.talls} times, outlines asked ${a.gaps} times`);
    }
    console.log(`MEASURED the fall's own rule in the ticks played ahead, the keys:\\n  ${lines.join("\\n  ")}\\n  in all: ${falls} falls, ${ticks} ticks, how tall ${talls} times, outlines ${gaps} times`);
    expect(ticks, "ticks played ahead").toBeGreaterThan(500);
    expect(talls, "times how tall it is was worked out, against the falls").toBeLessThanOrEqual(falls);
    expect(gaps, "times a standing thing's outline was asked, against a tenth of the ticks").toBeLessThan(ticks / 10);
  });
  it("the pile's rule gives the same number from the things near as from the whole list, to the last bit:'''
assert s.count(a)==1; s=s.replace(a,b)
open(p,'w').write(s)
