import sys
p=sys.argv[1]+'/tests/table.takeoff.test.ts'
s=open(p).read()
a='''  BOUGHT, SAL_REACH, TABLE, TAKE_WAY, footprintOf, gapBetween, grabbable, hasKind, hold, isTakenOff, kindOf, mayTakeOff, stepTakenOff, system, takeHoldOffset, takeSide, thingById,
} from "../src/scenes/table";'''
b='''  BOUGHT, SAL_REACH, TABLE, TAKE_WAY, footprintOf, gapBetween, grabbable, hasKind, hold, isLetGoThing, isTakenOff, kindOf, mayTakeOff, release, stepTakenOff, supportOf, system, takeHoldOffset, takeSide, thingById,
} from "../src/scenes/table";'''
assert s.count(a)==1
s=s.replace(a,b)
s+='''
// B1428 (2)(e), the lead, Dec 6, 2026: "From +48 to +60 a thing dropped on the taken thing is not held up by it:
// not as it should be. A thing that lands on it in those ticks rests on it until it leaves and then comes down
// by the table's own rule." On this table a thing let go over a standing thing is put down beside it (letgo.ts,
// B357), and only a flat thing holds up what lies on it (the pile rule): so the rows read the touched thing as
// the same thing not touched.
describe("what comes down on the thing Sal has touched, before he lifts it (B1428, 2 e)", () => {
  const rows: string[] = [];
  const LET_GO_THINGS = ["keys", "glass", "roll", "house_card"] as const;
  /** One night: the item served, named or not, and `what` let go 30 mm over its top with no speed at since + 50. */
  const run = (item: string, what: string, taken: boolean) => {
    const n = night();
    n.step(3);
    const t = n.buy("bought.1", item)[0];
    if (!t || t.where !== "table" || !mayTakeOff(n.world.things.list, t)) return null;
    const g = n.world.things.list.find((x) => x.kind === what && isLetGoThing(x) && x.where === "table" && x.heldBy === null && (x.owner === "You" || what !== "roll"))!;
    const poly = footprintOf(t);
    const top = topOf(t);
    const since = taken ? n.name(t.id) : n.tick();
    n.step(TAKE_WAY.touchTicks + 2);
    const half = kindOf(g.kind).size[1] / 2;
    expect(hold(n.world.things, g.id, "right", { p: [t.p[0], top + 0.05, t.p[2]], q: [0, 0, 0, 1] }), `${item}, ${what}: held`).toBe(true);
    g.p = [t.p[0], top + 0.03 + half, t.p[2]];
    release(n.world.things, g.id, [0, 0, 0]);
    const way: Vec3[] = [];
    let sunk = 0;
    while (n.tick() - since < TAKE_WAY.liftTicks) {
      n.step(1);
      way.push([g.p[0], g.p[1], g.p[2]]);
      // Its outline over the thing's, seen from above: how far its underside is under the thing's top.
      if (gapBetween(poly, footprintOf(g)) <= 0) sunk = Math.max(sunk, top - (g.p[1] - half));
    }
    n.step(260);
    return { t, g, way, sunk, list: n.world.things.list };
  };
  for (const item of ITEMS) {
    it(`${item}: the keys, the glass, the roll and the house card let go over it at since + 50 go as over the same thing not touched`, () => {
      for (const what of LET_GO_THINGS) {
        const plain = run(item, what, false);
        const taken = run(item, what, true);
        if (!plain || !taken) { rows.push(`${item}: not asked`); return; }
        // Not into it: the bar is the thing not touched (0 there).
        expect(plain.sunk, `${item}, ${what}: sunk into the thing not touched, m`).toBe(0);
        expect(taken.sunk * 1000, `${item}, ${what}: sunk into the touched thing, mm`).toBe(0);
        // The same way, tick for tick, to the lift.
        let off = 0;
        for (let i = 0; i < plain.way.length; i++) off = Math.max(off, mm(taken.way[i], plain.way[i]));
        expect(off, `${item}, ${what}: off the way it goes over the thing not touched, mm`).toBe(0);
        // After it has left: at rest on what is under it, by the table's own rule; the thing itself away.
        const g = taken.g;
        expect(taken.t.where, `${item}, ${what}: the touched thing`).toBe("away");
        expect(g.where, `${item}, ${what}: where`).toBe("table");
        expect(g.heldBy).toBe(null);
        expect(Boolean(g.data.path), `${item}, ${what}: still on a way`).toBe(false);
        const over = g.p[1] - kindOf(g.kind).size[1] / 2 - supportOf(taken.list, g);
        expect(Math.abs(over) * 1000, `${item}, ${what}: over what is under it at the end, mm`).toBeLessThanOrEqual(0.001);
        rows.push(`${item}, ${what}: sunk ${(taken.sunk * 1000).toFixed(1)} mm (not touched ${(plain.sunk * 1000).toFixed(1)}); off the other's way ${off.toFixed(3)} mm over ${plain.way.length} ticks; at the end (${g.p[0].toFixed(3)}, ${g.p[2].toFixed(3)}) ${(over * 1000).toFixed(3)} mm over what is under it`);
      }
    });
  }
  it("a flat thing Sal has touched holds up what falls on it until he lifts it; then that comes down to the felt", () => {
    const n = night();
    n.step(3);
    // No bought thing is flat today: the house card is written as bought for this row, laid where Sal reaches.
    const t = n.world.things.list.find((x) => x.kind === "house_card")!;
    t.p = [0.2, t.p[1], -0.12];
    t.data.bought = "bought.flat";
    n.step(30);
    const g = n.world.things.list.find((x) => x.kind.startsWith("stack") && x.where === "table" && x.heldBy === null)!;
    const half = kindOf(g.kind).size[1] / 2;
    const top = topOf(t);
    const since = n.name(t.id);
    n.step(TAKE_WAY.touchTicks + 2);
    expect(isTakenOff(t)).toBe(true);
    g.p = [t.p[0], top + 0.01 + half, t.p[2]];
    g.v = [0, 0, 0];
    g.where = "air";
    g.asleep = false;
    let least = Infinity;
    while (n.tick() - since < TAKE_WAY.liftTicks) { n.step(1); least = Math.min(least, g.p[1] - half - top); }
    const at60 = g.p[1] - half - top;
    expect(least * 1000, "its underside under the card's top before the lift, mm").toBeGreaterThanOrEqual(-0.001);
    expect(Math.abs(at60) * 1000, "its underside from the card's top at the lift, mm").toBeLessThanOrEqual(0.001);
    n.step(260);
    expect(t.where).toBe("away");
    expect(g.where).toBe("table");
    const over = g.p[1] - half - supportOf(n.world.things.list, g);
    expect(Math.abs(over) * 1000, "over what is under it at the end, mm").toBeLessThanOrEqual(0.001);
    expect((g.p[1] - half - TABLE.feltY) * 1000, "over the felt at the end, mm").toBeLessThanOrEqual(0.001);
    rows.push(`flat: a ${g.kind} dropped 10 mm over the touched card: least ${(least * 1000).toFixed(3)} mm under/over its top before the lift, ${(at60 * 1000).toFixed(3)} mm at the lift; ${((g.p[1] - half - TABLE.feltY) * 1000).toFixed(3)} mm over the felt at the end`);
  });
  it("the rows", () => {
    console.log(`ROWS let go over the touched thing, ${rows.length}:\\n${rows.join("\\n")}`);
    expect(rows.filter((r) => !r.includes("not asked")).length).toBeGreaterThanOrEqual(4 * 17);
  });
});
'''
open(p,'w').write(s)
