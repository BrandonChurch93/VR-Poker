p='/tmp/wt/tests/table.namedplace.test.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a)
    s=s.replace(a,b)
rep(""" * On the code before this row (f823ba9c) the place is not read: the thing leaves with the hand's 2.0 m/s.
 */""",""" *   THE NEAREST FREE PLACE (the lead's B1979 (3), Dec 6, 2026: "Ruled: the table's answer is the nearest free
 *   place to the named one. The table's builder writes the row in tests/table.namedplace: for every tested
 *   place the answer lies no more than 10 mm farther from the named place than the nearest free place the row
 *   finds itself on a grid of 5 mm, by the same reading of free; printed: the answer's distance for each
 *   place."). The row's own search: the places of a 5 mm grid over the table, nearest the named place first; a
 *   place of the grid is free when the let-go's answer for that very place is that place (the same reading of
 *   free: the call's own). It goes out to the answer's distance and 10 mm. The places: the file's eight, and
 *   the three the hands' builder sent a stack and the keys to past the bound ((0.44, 0), (-0.3, -0.33),
 *   (0.3, -0.33); his 6:45 PM MT: a stack to (0.44, 0) rests 197.0 mm from the pointer's place).
 * On the code before this row (f823ba9c) the place is not read: the thing leaves with the hand's 2.0 m/s.
 */""")
rep("""const mm = (m: number) => (m * 1000).toFixed(1);""","""/** The row's own grid for the nearest free place (B1979, 3), metres; and how much farther than it the answer may lie. */
const NEAR = { gridM: 0.005, moreM: 0.01 };
/** The places the nearest free place is read for: the file's, and the three the hands' builder sent things to past the bound. */
const NEAR_ASKED: [number, number][] = [...ASKED, [0.44, 0], [-0.3, -0.33], [0.3, -0.33]];
const mm = (m: number) => (m * 1000).toFixed(1);""")
rep("""interface Read { pileGapMm""","""/** The thing in his hand on the tick before the let-go: taken, and the stroke made toward the place but for its last tick. */
const inHand = (seed: number, what: (typeof WHAT)[number], asked: [number, number]): { n: Made; id: string } => {
  const n = setUp(seed);
  const id = idOf(n, what);
  const t = thingById(n.things, id)!;
  const y = TABLE.feltY + STROKE.overM + halfOf(t);
  const seat: [number, number] = [0, 0.3];
  const far = Math.hypot(asked[0] - seat[0], asked[1] - seat[1]);
  const u: [number, number] = [(asked[0] - seat[0]) / far, (asked[1] - seat[1]) / far];
  const at = (k: number): Vec3 => [seat[0] + u[0] * (0.02 + k * STROKE.stepM), y, seat[1] + u[1] * (0.02 + k * STROKE.stepM)];
  gripAt(n, at(0));
  n.world.hands.right.holds = id;
  n.step(12);
  expect(t.heldBy, `${what} is in his right hand`).toBe("right");
  for (let k = 1; k < STROKE.ticks; k++) { gripAt(n, at(k)); n.step(); }
  return { n, id };
};
/**
 * The row's own search (B1979, 3): the free place of a 5 mm grid nearest `named`, no farther than `upToM`; a
 * place is free when the let-go's answer for it is that place. Null with none that near. `asked` counts the calls.
 */
const nearestOnGrid = (things: ThingsSlice, id: string, named: [number, number], upToM: number, count: { asked: number }): [number, number] | null => {
  const g = NEAR.gridM;
  const pts: { p: [number, number]; d: number }[] = [];
  const span = Math.ceil(upToM / g) + 1;
  const cx = Math.round(named[0] / g);
  const cz = Math.round(named[1] / g);
  for (let ix = cx - span; ix <= cx + span; ix++) for (let iz = cz - span; iz <= cz + span; iz++) {
    const p: [number, number] = [ix * g, iz * g];
    const d = Math.hypot(p[0] - named[0], p[1] - named[1]);
    if (d <= upToM && Math.hypot(p[0], p[1]) <= TABLE.feltRadius) pts.push({ p, d });
  }
  pts.sort((a, b) => a.d - b.d || a.p[0] - b.p[0] || a.p[1] - b.p[1]);
  for (const { p } of pts) {
    count.asked++;
    const a = answerFor(things, id, p);
    if (a && Math.hypot(a[0] - p[0], a[1] - p[1]) <= 1e-6) return p;
  }
  return null;
};

interface Read { pileGapMm""")
rep("""  }
  it("the count counts: the keys let go with no place named""","""    it(`seed ${seed}: the let-go's answer lies no more than 10 mm farther from the named place than the nearest free place of a 5 mm grid, a stack, a card and the keys at ${NEAR_ASKED.length} places (B1979, 3)`, { timeout: 240_000 }, () => {
      const lines: string[] = [];
      const farther: string[] = [];
      const count = { asked: 0 };
      let most = { m: -Infinity, said: "" };
      for (const what of WHAT) for (const named of NEAR_ASKED) {
        const { n, id } = inHand(seed, what, named);
        const answer = answerFor(n.things, id, named);
        expect(answer, `${what} named ${said(named)}: the let-go has an answer`).not.toBeNull();
        const farM = Math.hypot(answer![0] - named[0], answer![1] - named[1]);
        const near = nearestOnGrid(n.things, id, named, farM + NEAR.moreM, count);
        const nearM = near ? Math.hypot(near[0] - named[0], near[1] - named[1]) : Infinity;
        const line = `${what} named ${said(named)}: the answer ${said(answer)} ${mm(farM)} mm off; the grid's nearest free place ${near ? `${said(near)} ${mm(nearM)} mm off` : `none within ${mm(farM + NEAR.moreM)} mm`}`;
        lines.push(line);
        if (farM > most.m) most = { m: farM, said: line };
        if (farM > nearM + NEAR.moreM) farther.push(line);
      }
      console.log(`MEASURED seed ${seed}, the let-go's answer beside the nearest free place of a 5 mm grid (${count.asked} places of the grid asked):\\n${lines.join("\\n")}\\nthe answer farthest from its named place: ${most.said}`);
      expect(farther, "answers more than 10 mm farther from the named place than the grid's nearest free place").toEqual([]);
    });
  }
  it("the count counts: the keys let go with no place named""")
open(p,'w').write(s)
