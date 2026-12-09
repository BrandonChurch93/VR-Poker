import re
p='tests/table.freeplace.test.ts'
s=open(p).read()
a='''  it("the ranking card held near its own place is answered its own place, where release lays it turned as it lay; no other thing moves", () => {'''
assert s.count(a)==1
new='''  // The lead's B1630 (5), Dec 6, 2026: "a thing's own home is free for itself. Asked over its own place a thing
  // is answered its own place, 0 mm off, while each neighbour within 5 mm stands at its own home too; the 5 mm
  // count against a thing that is away from its home." The layout has the roll and the ashtray 4.29 mm apart and
  // the two cards of words 5.00 mm apart.
  for (const [who, neighbour] of [["roll.You.0", "ashtray"], ["ashtray", "roll.You.0"], ["house_card", "ranking_card"], ["ranking_card", "house_card"]] as const) {
    it(`${who} asked over its own place is answered its own place, 0 mm off, while ${neighbour} stands at its own home; with ${neighbour} 1 mm off its home toward it, the 5 mm count`, () => {
      const find = (n: ReturnType<typeof makeWorld>, name: string): Thing => n.things.list.find((g) => g.id === name || g.kind === name)!;
      const n = makeWorld(1987);
      const t = find(n, who);
      const g = find(n, neighbour);
      expect(t, who).toBeTruthy();
      expect(g, neighbour).toBeTruthy();
      const at: Flat = [t.p[0], t.p[2]];
      const apart = gapBetween(footprintOf(t), footprintOf(g)) * 1000;
      const answer = freePlaceNear(n.things, t.id, at)!;
      const off = Math.hypot(answer[0] - at[0], answer[1] - at[1]) * 1000;
      // The neighbour away from its home: 1 mm nearer, along the line of the two middles.
      const d = Math.hypot(t.p[0] - g.p[0], t.p[2] - g.p[2]);
      g.p = [g.p[0] + ((t.p[0] - g.p[0]) / d) * 0.001, g.p[1], g.p[2] + ((t.p[2] - g.p[2]) / d) * 0.001];
      const nearer = gapBetween(footprintOf(t), footprintOf(g)) * 1000;
      const then = freePlaceNear(n.things, t.id, at)!;
      const thenOff = Math.hypot(then[0] - at[0], then[1] - at[1]) * 1000;
      console.log(`${who} at its place, ${apart.toFixed(2)} mm from ${neighbour} at its home: answered ${off.toFixed(2)} mm off its place; with ${neighbour} 1 mm off its home (${nearer.toFixed(2)} mm apart): answered ${thenOff.toFixed(2)} mm off`);
      expect(apart, "the layout has them no more than 5 mm apart").toBeLessThanOrEqual(LAY_CLEAR_M * 1000 + 1e-6);
      expect(off, "over its own place: its own place").toBe(0);
      expect(nearer, "the neighbour, away from its home, is under 5 mm from it").toBeLessThan(LAY_CLEAR_M * 1000);
      expect(thenOff, "the 5 mm count against a thing away from its home").toBeGreaterThan(0);
    });
  }
'''
s=s.replace(a,new+a)
open(p,'w').write(s)
