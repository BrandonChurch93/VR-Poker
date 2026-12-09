import sys
root=sys.argv[1]
p=root+'/tests/table.slideback.test.ts'
s=open(p).read()
a='''  it("what it does not take, and what holds a thing where it lies", () => {'''
assert s.count(a)==1
new='''  it("a card that lies on the felt with its edge over a pile's (the pot's three stacks, 18 mm high, as the hands' case left it) asked back past the pile: it does not climb it; it lies on the felt, no nearer the pile than it lay", () => {
    const made = makeWorld(true);
    const { things } = made;
    // The pot as it lay on the hands' builder's merge 8436aaf9 (seed 2, the first deal): four banded stacks.
    const pot: [string, Flat, [number, number, number, number]][] = [
      ["stack.Donnie.14", [0, 0], [0, 0.673277195410638, 0, 0.7393901663803661]],
      ["stack.Vince.14", [-0.015285975250468256, 0.009504680985812827], [0, -0.927603795828707, 0, 0.37356552030958967]],
      ["stack.You.0", [0.001989184092777216, 0.05317789325178794], [0, -0.1207405180660872, 0, 0.9926841024702334]],
      ["stack.Sal.14", [0.005317958396813648, -0.02489416233757945], [0, 0.2856995714626082, 0, 0.9583192343191709]],
    ];
    const stacks = pot.map(([id, at, q]) => {
      const g = makeThing(things, "stack", [0, 0, 0], { id, data: { spot: "pot" } });
      layAt(things, g, at[0], at[1], q);
      return g;
    });
    const card = makeThing(things, "card", [0, 0, 0], { id: "card.11", data: { spot: "loose", seat: "You" } });
    layAt(things, card, 0.04999961461399336, -0.08000049792212717, [-0.12457500176364596, 0, 0.9922101939284779, 0]);
    for (let i = 0; i < 20; i++) made.step();
    const feltTop = TABLE.feltY + halfOf(card);
    expect(stacks.map((g) => Math.round((g.p[1] + halfOf(g) - TABLE.feltY) * 1000)), "the pile's tops over the felt, mm").toEqual([6, 12, 12, 18]);
    expect((card.p[1] - feltTop) * 1000, "the card lies on the felt, mm over it").toBeCloseTo(0, 3);
    const over = stacks.filter((g) => gapBetween(footprintOf(card), footprintOf(g)) === 0);
    expect(over.map((g) => g.id), "its edge lies over these stacks' edges, seen from above").toContain("stack.Sal.14");
    const mid = (): Flat[] => [[card.p[0], card.p[2]], [card.p[0] + 1e-7, card.p[2]], [card.p[0], card.p[2] + 1e-7]];
    const was = new Map(over.map((g) => [g.id, gapBetween(mid(), footprintOf(g))]));
    const others = new Map(stacks.map((g) => [g.id, [g.p[0], g.p[1], g.p[2]]]));
    expect(maySlideBack(card)).toBe(true);
    const from: Flat = [card.p[0], card.p[2]];
    const back = slideBack(things, card, [0.015548917345687197, 0.08167679939099748])!;
    expect(back.arrives, "the place asked for lies over the pile: it does not arrive").toBe(false);
    expect(back.lifted).toBe(false);
    expect(stacks.some((g) => g.id === back.stoppedBy), `stopped by a stack of the pile (${back.stoppedBy})`).toBe(true);
    let highMm = 0;
    let nearerMm = 0;
    let ticks = 0;
    const look = () => {
      highMm = Math.max(highMm, (card.p[1] - feltTop) * 1000);
      for (const g of over) nearerMm = Math.max(nearerMm, (was.get(g.id)! - gapBetween(mid(), footprintOf(g))) * 1000);
    };
    for (; ticks < 400 && (card.data.path || !card.asleep); ticks++) { made.step(); look(); }
    for (let i = 0; i < 30; i++) { made.step(); look(); }
    expect(ticks, "it comes to lie").toBeLessThan(400);
    expect(card.where).toBe("table");
    expect(card.asleep, "at rest").toBe(true);
    expect(highMm, "its highest over the felt on any tick, mm").toBeLessThan(0.01);
    expect((card.p[1] - feltTop) * 1000, "at rest: over the felt, mm").toBeLessThan(0.01);
    expect(nearerMm, "its middle came nearer a stack it lay over than it lay, mm").toBeLessThan(0.001);
    expect(Math.hypot(card.p[0] - back.ends[0], card.p[2] - back.ends[1]) * 1000, "it lies where the call said, mm").toBeLessThan(0.01);
    let movedMm = 0;
    for (const g of stacks) {
      const p = others.get(g.id)!;
      movedMm = Math.max(movedMm, Math.hypot(g.p[0] - p[0], g.p[1] - p[1], g.p[2] - p[2]) * 1000);
    }
    expect(movedMm, "no stack of the pile is moved, mm").toBeLessThan(1e-6);
    console.log(`MEASURED a card with its edge over the pot's pile (${over.map((g) => g.id).join(", ")}), asked back past it: stopped by ${back.stoppedBy}, ${mm(Math.hypot(card.p[0] - from[0], card.p[2] - from[1]))} mm from where it lay, ${back.ticks} ticks; highest over the felt ${highMm.toFixed(2)} mm; its middle nearer a stack it lay over by ${nearerMm.toFixed(3)} mm; the pile moved ${movedMm.toFixed(3)} mm`);
  });

'''
s=s.replace(a,new+a)
open(p,'w').write(s)
