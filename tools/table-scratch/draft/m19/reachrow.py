import sys
root=sys.argv[1]
# the count, in letgo.ts (no behaviour change)
p=root+'/src/scenes/table/letgo.ts'
s=open(p).read()
a='''sameAsks: 0, sameLooks: 0, talls: 0, gaps: 0 };'''
assert s.count(a)==1
s=s.replace(a,'''sameAsks: 0, sameLooks: 0, talls: 0, gaps: 0, reaches: 0 };''')
a=''' * for its gap to the thing's middle (the lead's B3211 (3)).
 */'''
assert s.count(a)==1
s=s.replace(a,''' * for its gap to the thing's middle (the lead's B3211 (3)). `reaches`: in that rule, how often the thing's reach
 * (the farthest of its outline's corners from its middle) was worked out (the lead's B3282 (1)).
 */''')
a='''    const r = flat ? Math.max(reachOf(copy), reachOf(laid())) : reachOf(copy);
    // How tall it is as it is turned'''
assert s.count(a)==1
s=s.replace(a,'''    AHEAD_TALLY.reaches++;
    const r = flat ? Math.max(reachOf(copy), reachOf(laid())) : reachOf(copy);
    // How tall it is as it is turned''')
open(p,'w').write(s)
# the row
p=root+'/tests/table.letgo.test.ts'
s=open(p).read()
a='''gaps: AHEAD_TALLY.gaps - tally.gaps, listLong'''
assert s.count(a)==1
s=s.replace(a,'''gaps: AHEAD_TALLY.gaps - tally.gaps, reaches: AHEAD_TALLY.reaches - tally.reaches, listLong''')
a='''  it("the pile's rule gives the same number from the things near as from the whole list, to the last bit:'''
assert s.count(a)==1
new='''  // The thing's reach in the fall's own rule (the lead's B3282 (1), Dec 7, 2026: "The reach kept while the thing
  // does not turn: YES. It lands as a row red first and its mend"). Before every tick played ahead the rule
  // worked out the thing's reach again: its outline at the place it has come to, and the farthest of that
  // outline's corners from its middle. The outline of a thing that does not turn is the same outline at
  // another place, so its reach is the same but for the last bit of the sum. The 24 let-goes are read twice
  // on one seed, and where and how the keys end is the same both times.
  it("the fall's own rule works out the thing's reach once a fall while it does not turn: the keys let go at those six places from a still hand, a hand 5 mm a tick down, 5 mm a tick toward the middle and 20 mm a tick toward the middle; read twice on one seed, the 24 ends are the same both times", () => {
    const HOW: [string, [number, number, number]][] = [["still", [0, 0, 0]], ["5 mm a tick down", [0, -0.005, 0]], ["5 mm a tick toward the middle", [0.005, 0, 0]], ["20 mm a tick toward the middle", [0.02, 0, 0]]];
    const hashOf = (ends: string): number => {
      let h = 0;
      for (let i = 0; i < ends.length; i++) h = (h * 31 + ends.charCodeAt(i)) | 0;
      return h;
    };
    const lines: string[] = [];
    const hashes: number[] = [];
    let falls = 0;
    let ticks = 0;
    let reaches = 0;
    for (let time = 0; time < 2; time++) {
      let ends = "";
      for (const at of SLOW_AT) for (const [how, by] of HOW) {
        const got = keysLetGo(at, by);
        ends += `${got.end[0]},${got.end[1]},${got.end[2]},${got.asleep},${got.where};`;
        if (time > 0) continue;
        const a = got.ahead;
        falls += got.atOnce;
        ticks += a.ticks;
        reaches += a.reaches;
        lines.push(`(${at.map((v) => v.toFixed(2)).join(", ")}), the hand ${how}: ${got.atOnce} fall(s), ${a.ticks} ticks played ahead; the reach worked out ${a.reaches} times`);
      }
      hashes.push(hashOf(ends));
    }
    console.log(`MEASURED the reach in the fall's own rule in the ticks played ahead, the keys:\\n  ${lines.join("\\n  ")}\\n  in all: ${falls} falls, ${ticks} ticks, the reach ${reaches} times; the 24 ends' hash, read twice: ${hashes[0]} and ${hashes[1]}`);
    expect(ticks, "ticks played ahead").toBeGreaterThan(500);
    expect(hashes[1], "the 24 ends' hash on the second reading, against the first").toBe(hashes[0]);
    expect(reaches, "times the reach was worked out, against the falls").toBeLessThanOrEqual(falls);
  });
'''
s=s.replace(a,new+a)
open(p,'w').write(s)
