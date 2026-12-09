import sys
root=sys.argv[1]
p=root+'/src/scenes/table/things.ts'
s=open(p).read()
a='''export const PILE_TALLY = { walks: 0, things: 0, edgeWalks: 0, edgeThings: 0, sameAsks: 0, sameLooks: 0 };'''
assert s.count(a)==1
s=s.replace(a,'''export const PILE_TALLY = { walks: 0, things: 0, edgeWalks: 0, edgeThings: 0, sameAsks: 0, sameLooks: 0, holds: 0, turns: 0 };''')
a=''' * looked through the things again.
 */
export const PILE_TALLY'''
assert s.count(a)==1
s=s.replace(a,''' * looked through the things again. `holds`: how often a lying thing's outline was asked whether it holds a
 * place (footprintHolds); `turns`: how often of those the thing's turn was worked out for it.
 */
export const PILE_TALLY''')
a='''  if (Math.abs(dx) > FAR || Math.abs(dz) > FAR) return false;
  const d2 = dx * dx + dz * dz;
  if (kind.shape === "disc") return d2 <= (kind.size[0] / 2) ** 2;
  // Inside the circle that fits in the box: held, however the box is turned.
  const least = Math.min(kind.size[0], kind.size[2]) / 2;
  if (d2 <= least * least) return true;
  const yaw = yawOf(g.q);'''
assert s.count(a)==1
s=s.replace(a,'''  PILE_TALLY.holds++;
  if (Math.abs(dx) > FAR || Math.abs(dz) > FAR) return false;
  const d2 = dx * dx + dz * dz;
  if (kind.shape === "disc") return d2 <= (kind.size[0] / 2) ** 2;
  // Inside the circle that fits in the box: held, however the box is turned.
  const least = Math.min(kind.size[0], kind.size[2]) / 2;
  if (d2 <= least * least) return true;
  PILE_TALLY.turns++;
  const yaw = yawOf(g.q);''')
open(p,'w').write(s)
p=root+'/tests/table.letgo.test.ts'
s=open(p).read()
a='''  const tally = { ...AHEAD_TALLY };
  go();'''
assert s.count(a)==1
s=s.replace(a,'''  const tally = { ...AHEAD_TALLY };
  const pile = { ...PILE_TALLY };
  go();''')
a='''listLong, standing };'''
assert s.count(a)==1
s=s.replace(a,'''holds: PILE_TALLY.holds - pile.holds, turns: PILE_TALLY.turns - pile.turns, listLong, standing };''')
a='''  it("the pile's rule gives the same number from the things near as from the whole list, to the last bit:'''
assert s.count(a)==1
new='''  // The pile's rule at a new place, with many lying things about (the lead's B3282, Dec 7, 2026: "the tick
  // played ahead with many things about, a count row first"). A thing that goes sideways asks the rule at a new
  // place on every tick, and at each the rule asks every lying thing within 0.13 m whether its outline holds
  // the place; for a box that is the thing's turn worked out (its yaw, a sine and a cosine). MEASURED in a
  // probe (not in the repo, 96 let-goes of the keys): of 55,496 outlines asked 6,856 held the place. A box
  // holds no place farther from its middle than its own corner is.
  it("the pile's rule works out a lying thing's turn only where the place is no farther from its middle than its corner: the keys let go from a hand 5 mm and 20 mm a tick toward the middle at those six places, the turn worked out for fewer than half the outlines asked in that tick", () => {
    const lines: string[] = [];
    let holds = 0;
    let turns = 0;
    for (const [how, by] of [["5 mm a tick toward the middle", [0.005, 0, 0]], ["20 mm a tick toward the middle", [0.02, 0, 0]]] as [string, [number, number, number]][]) for (const at of SLOW_AT) {
      const a = keysLetGo(at, by).ahead;
      holds += a.holds;
      turns += a.turns;
      lines.push(`(${at.map((v) => v.toFixed(2)).join(", ")}), the hand ${how}: ${a.ticks} ticks played ahead; outlines asked ${a.holds} (${(a.holds / Math.max(1, a.ticks)).toFixed(1)} a tick), the turn worked out ${a.turns}`);
    }
    console.log(`MEASURED the lying things' outlines asked in the tick the keys are let go:\\n  ${lines.join("\\n  ")}\\n  in all: outlines asked ${holds}, the turn worked out ${turns} (${((100 * turns) / Math.max(1, holds)).toFixed(0)} in 100)`);
    expect(holds, "outlines asked").toBeGreaterThan(2000);
    expect(turns, "times the turn was worked out, against half the outlines asked").toBeLessThan(holds / 2);
  });
'''
s=s.replace(a,new+a)
open(p,'w').write(s)
