import sys
root=sys.argv[1]
p=root+'/src/scenes/table/things.ts'
s=open(p).read()
a='''  if (d2 <= least * least) return true;
  PILE_TALLY.turns++;'''
assert s.count(a)==1
s=s.replace(a,'''  if (d2 <= least * least) return true;
  // Past the box's own corner: not held, however the box is turned. (Turned, the place is as far from the
  // middle as before but for the last bits of the sum, and a place inside the box is no farther than its
  // corner; the hair of one part in a thousand million is wider than those bits, so the answer is the same.)
  if (d2 > ((kind.size[0] * kind.size[0] + kind.size[2] * kind.size[2]) / 4) * (1 + 1e-9)) return false;
  PILE_TALLY.turns++;''')
open(p,'w').write(s)
p=root+'/tests/table.letgo.test.ts'
s=open(p).read()
a='''import { PILE_TALLY, aheadBegins, aheadEnds, pileAt, pileUnder, stepAlone } from "../src/scenes/table/things";'''
assert s.count(a)==1
s=s.replace(a,'''import { yawOf, qLying } from "../src/scenes/table/kinds";
import { PILE_TALLY, aheadBegins, aheadEnds, footprintHolds, pileAt, pileUnder, stepAlone } from "../src/scenes/table/things";''')
a='''  it("the pile's rule gives the same number from the things near as from the whole list, to the last bit:'''
assert s.count(a)==1
new='''  // The guard of that mend: footprintHolds's answer against the sum it made before (the turn worked out at
  // every place), written out here.
  it("a lying box's outline holds a place or not as the turn worked out says, at every place asked: seven kinds of box at 41 turns, over a grid of 5 mm about each and at its four corners, a hair inside and a hair outside each", () => {
    const held = (g: Thing, x: number, z: number): boolean => {
      const size = kindOf(g.kind).size;
      const dx = x - g.p[0];
      const dz = z - g.p[2];
      if (Math.abs(dx) > 0.13 || Math.abs(dz) > 0.13) return false;
      const least = Math.min(size[0], size[2]) / 2;
      if (dx * dx + dz * dz <= least * least) return true;
      const yaw = yawOf(g.q);
      const c = Math.cos(yaw);
      const s = Math.sin(yaw);
      return Math.abs(dx * c - dz * s) <= size[0] / 2 && Math.abs(dx * s + dz * c) <= size[2] / 2;
    };
    const HAIRS = [0, 1e-15, -1e-15, 1e-12, -1e-12, 1e-9, -1e-9, 1e-6, -1e-6];
    let asked = 0;
    let yes = 0;
    let atCorners = 0;
    let differ = 0;
    let first = "";
    for (const kind of ["card", "stack", "bill", "ranking_card", "house_card", "matchbook", "print"]) {
      const size = kindOf(kind).size;
      for (let n = 0; n < 41; n++) {
        const yaw = n < 37 ? (n * Math.PI) / 18 : [1e-9, 0.7853981633974483, 1.5707963267948966, 2.1][n - 37]!;
        const g = { id: "lying", kind, p: [0.31 - 0.01 * n, 0.8, -0.17 + 0.007 * n], q: qLying(yaw), v: [0, 0, 0], w: [0, 0, 0], data: {}, heldBy: null, where: "table" } as unknown as Thing;
        const ask = (x: number, z: number) => {
          asked++;
          const was = held(g, x, z);
          const is = footprintHolds(g, x, z);
          if (was) yes++;
          if (was !== is) {
            differ++;
            first ||= `${kind} turned ${yaw.toFixed(4)} at (${x}, ${z}): ${is}, the turn worked out says ${was}`;
          }
        };
        for (let i = -28; i <= 28; i++) for (let j = -28; j <= 28; j++) ask(g.p[0] + 0.005 * i + 0.0007, g.p[2] + 0.005 * j - 0.0011);
        const at = yawOf(g.q);
        const c = Math.cos(at);
        const s = Math.sin(at);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const hair of HAIRS) {
          const lx = (sx * size[0] * (1 + hair)) / 2;
          const lz = (sz * size[2] * (1 + hair)) / 2;
          atCorners++;
          ask(g.p[0] + lx * c + lz * s, g.p[2] - lx * s + lz * c);
        }
      }
    }
    console.log(`MEASURED a lying box's outline against the turn worked out: ${asked} places asked (${atCorners} of them at a corner or a hair from one), ${yes} held; ${differ} differ${first ? `; the first: ${first}` : ""}`);
    expect(asked, "places asked").toBeGreaterThan(500_000);
    expect(yes, "places held").toBeGreaterThan(10_000);
    expect(differ, `places where the answer differs${first ? `: ${first}` : ""}`).toBe(0);
  });
'''
s=s.replace(a,new+a)
open(p,'w').write(s)
