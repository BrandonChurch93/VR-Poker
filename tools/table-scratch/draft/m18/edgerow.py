import sys
root=sys.argv[1]
p=root+'/tests/table.letgo.test.ts'
s=open(p).read()
a='''  const listLong = world.things.list.length;
  const before = AHEAD_TALLY.falls;'''
assert s.count(a)==1
s=s.replace(a,'''  const listLong = world.things.list.length;
  // The things that stand on the table or the floor: what a falling piece can come down on the edge of (things.ts, movePiece).
  const standing = world.things.list.filter((g) => g && g !== keys && g.heldBy === null && (g.where === "table" || g.where === "floor") && !g.data?.path && hasKind(g.kind) && !isFlat(g)).length;
  const before = AHEAD_TALLY.falls;''')
a='''listLong };'''
assert s.count(a)==1
s=s.replace(a,'''listLong, standing };''')
a='''  it("the pile's rule gives the same number from the things near as from the whole list, to the last bit:'''
assert s.count(a)==1
new='''  // A falling piece's walk for an edge, again (the lead's B3267 (2), Dec 7, 2026: "the slowest tick by parts").
  // After the fall's own rule was mended, what is left of the slowest let-go tick is the ticks played ahead
  // themselves; MEASURED in a probe (not in the repo, beside the group, 1,845 ticks played ahead, each part
  // with its own timer): of 16.2 us a tick in a piece's parts, 6.3 us in this walk. It walked every standing
  // thing on the table at each asking, about two askings a tick; a piece can come down only on a thing whose
  // circle reaches its own.
  it("a falling piece of a fall played ahead walks the standing things near it for an edge, not all of them: the keys let go from a still hand, from a hand 5 mm a tick down and from a hand 20 mm a tick toward the middle, at those six places, fewer things read in a tick played ahead than stand on the table", () => {
    const lines: string[] = [];
    let most = 0;
    let least = Infinity;
    let stand = Infinity;
    let ticks = 0;
    for (const [how, by] of [["still", [0, 0, 0]], ["5 mm a tick down", [0, -0.005, 0]], ["20 mm a tick toward the middle", [0.02, 0, 0]]] as [string, [number, number, number]][]) for (const at of SLOW_AT) {
      const a = keysLetGo(at, by).ahead;
      ticks += a.ticks;
      most = Math.max(most, a.edgeThings / a.ticks);
      least = Math.min(least, a.edgeThings / a.ticks);
      stand = Math.min(stand, a.standing);
      lines.push(`(${at.map((v) => v.toFixed(2)).join(", ")}), the hand ${how}: ${a.ticks} ticks played ahead, ${a.edgeWalks} walks (${(a.edgeWalks / a.ticks).toFixed(2)} a tick) of ${a.edgeThings} things in all: ${(a.edgeThings / a.ticks).toFixed(1)} a tick; ${a.standing} things stand`);
    }
    console.log(`MEASURED the things read for an edge to come down on in the ticks played ahead, the keys:\\n  ${lines.join("\\n  ")}\\n  in all ${ticks} ticks; things read in a tick, the least ${least.toFixed(1)}, the most ${most.toFixed(1)}; the fewest things that stand ${stand}`);
    expect(ticks, "ticks played ahead").toBeGreaterThan(500);
    expect(stand, "things that stand on the table or the floor").toBeGreaterThan(10);
    expect(most, `the most things read for an edge in a tick played ahead, against the ${stand} that stand`).toBeLessThan(stand);
  });
'''
s=s.replace(a,new+a)
open(p,'w').write(s)
