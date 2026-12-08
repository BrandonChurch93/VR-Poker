p='/home/user/workspace/VR-Poker/tests/table.slideback.test.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert a in s, a[:80]
    s=s.replace(a,b)
rep('''// this file's own reading: every thing whose top is 4 mm over the felt or more (a glass, a die, the keys, a
// stack); what lies lower (a card, a bill, the two cards of words) is what a slide rides over.
''','''// this file's own reading: every thing whose top is 4 mm over the felt or more (a glass, a die, the keys, a
// stack); what lies lower (a card, a bill, the two cards of words) is what a slide rides over.
//
// THE LIFTED WAY (the lead's B1396 (4), Dec 6, 2026): "when the way on the felt is stopped by a standing thing,
// the thing comes home by the lifted way. Bars: 21 of 21 arrive for a stack, a card and the keys; nothing else
// moves over 0.5 mm; the least gap to a standing thing 2 mm on every tick; no step over 50 mm." By that ruling
// the rows below that read "it stops short" of a glass, a die, a pile and a wall of dice now read that it comes
// over them and arrives. THE GAP is read in this file as the greater of two: the gap of the two outlines seen
// from above, and how far its underside is over the standing thing's top (the true distance is never less than
// either). A thing on the felt has its underside under every standing thing's top, so for a slide on the felt
// the reading is the outlines' gap, as it was.
''')
rep('''    for (const g of standing) {
      const d = gapBetween(mine, footprintOf(g));
      if (d < read.gap) { read.gap = d; read.gapTo = g.id; }
    }''','''    for (const g of standing) {
      const d = Math.max(gapBetween(mine, footprintOf(g)), t.p[1] - halfOf(t) - (g.p[1] + halfOf(g)));
      if (d < read.gap) { read.gap = d; read.gapTo = g.id; }
    }''')
rep('''  it("a glass, a die and a pile of a man's stacks between, each alone: it stops short of it, 2 mm clear on every tick, and the thing is not moved", () => {''',
'''  it("a glass, a die and a pile of a man's stacks between, each alone: it comes over it by the lifted way and arrives, 2 mm clear on every tick, and the thing is not moved (B1396 4)", () => {''')
rep('''      const back = slideBack(things, t, to)!;
      expect(back.arrives, what).toBe(false);
      expect(back.stoppedBy, what).toBe(what === "pile" ? "stack.Vince.a" : `${what}.between`);
      expect(back.ticks, what).toBeGreaterThan(0);
      const read = follow(made, t);
      holds(what, t, back, read);
      // As far as it may: no farther from the thing than one sample of the way.
      expect(read.gap, `${what}: it goes as far as it may`).toBeLessThan(LET_GO.standClearM + LET_GO.sampleM + 1e-6);
      expect(back.shortM, what).toBeGreaterThan(0.1);
      rows.push(`${what}: stopped ${mm(back.shortM)} mm short, least gap ${mm(read.gap)} mm, longest step ${read.stepMm.toFixed(1)} mm, the ${what} moved ${read.othersMm.toFixed(3)} mm`);
    }
    console.log(`MEASURED a standing thing between:\\n  ${rows.join("\\n  ")}`);''',
'''      const between = things.list.filter((g) => g !== t);
      const top = Math.max(...between.map((g) => g.p[1] + halfOf(g)));
      const back = slideBack(things, t, to)!;
      expect(back.arrives, what).toBe(true);
      expect(back.lifted, what).toBe(true);
      expect(back.round, what).toBe(false);
      expect(back.stoppedBy, what).toBe("");
      expect(back.shortM, what).toBe(0);
      expect(back.ticks, what).toBeGreaterThan(0);
      const read = follow(made, t);
      holds(what, t, back, read);
      expect(read.ticks, what).toBe(back.ticks);
      expect(Math.hypot(t.p[0] - to[0], t.p[2] - to[1]), `${what}: at the place asked for`).toBeLessThan(1e-6);
      expect((yawOf(t.q) * 180) / Math.PI, `${what}: turned as it lay`).toBeCloseTo(0, 3);
      expect((t.p[1] - halfOf(t) - TABLE.feltY) * 1000, `${what}: on the felt at the end, mm`).toBeLessThan(0.01);
      // Its underside went LET_GO.liftClearM over the top of what stood between, and no higher.
      expect(read.highMm, `${what}: how high its underside went, mm`).toBeCloseTo((top - TABLE.feltY + LET_GO.liftClearM) * 1000, 3);
      rows.push(`${what}: arrives in ${read.ticks} ticks, underside ${read.highMm.toFixed(1)} mm over the felt at the highest, least gap ${mm(read.gap)} mm (${read.gapTo}), longest step ${read.stepMm.toFixed(1)} mm, the ${what} moved ${read.othersMm.toFixed(3)} mm`);
    }
    console.log(`MEASURED a standing thing between, the lifted way:\\n  ${rows.join("\\n  ")}`);''')
rep('''  it("a thing it lies against at the start does not let it come nearer another: 1 mm from a die, a glass 12 mm ahead", () => {''',
'''  it("a thing it lies against at the start does not let it come nearer another: 1 mm from a die, a glass 12 mm ahead; it goes up beside the die and over the glass", () => {''')
rep('''    const back = slideBack(things, t, [0, 0.4])!;
    expect(back.arrives).toBe(false);
    expect(back.stoppedBy).toBe("glass.ahead");
    const others = things.list.filter((g) => g !== t).map((g) => [g, g.p[0], g.p[2]] as const);
    let least = Infinity;
    let leastDie = Infinity;
    for (let i = 0; i < 60; i++) {
      made.step();
      least = Math.min(least, gapBetween(footprintOf(t), footprintOf(thingById(things, "glass.ahead")!)));
      leastDie = Math.min(leastDie, gapBetween(footprintOf(t), footprintOf(die)));
    }
    expect(least, "2 mm clear of the glass on every tick, m").toBeGreaterThanOrEqual(LET_GO.standClearM - 1e-6);
    expect(leastDie, "and no nearer the die than it lay, m").toBeGreaterThanOrEqual(before - 1e-9);
    for (const [g, x, z] of others) expect(Math.hypot(g.p[0] - x, g.p[2] - z), g.id).toBeLessThan(1e-9);
    expect(t.asleep && !t.data.path).toBe(true);
    console.log(`MEASURED 1 mm from a die, a glass 12 mm ahead: least gap to the glass ${mm(least)} mm, to the die ${mm(leastDie)} mm, stopped ${mm(back.shortM)} mm short`);''',
'''    const back = slideBack(things, t, [0, 0.4])!;
    expect(back.arrives).toBe(true);
    expect(back.lifted).toBe(true);
    const others = things.list.filter((g) => g !== t).map((g) => [g, g.p[0], g.p[2]] as const);
    const glass = thingById(things, "glass.ahead")!;
    let least = Infinity;
    let leastDie = Infinity;
    let step = 0;
    for (let i = 0; i < 60; i++) {
      const p = [t.p[0], t.p[1], t.p[2]];
      made.step();
      step = Math.max(step, Math.hypot(t.p[0] - p[0], t.p[1] - p[1], t.p[2] - p[2]));
      least = Math.min(least, Math.max(gapBetween(footprintOf(t), footprintOf(glass)), t.p[1] - halfOf(t) - (glass.p[1] + halfOf(glass))));
      leastDie = Math.min(leastDie, gapBetween(footprintOf(t), footprintOf(die)));
    }
    expect(least, "2 mm clear of the glass on every tick, m").toBeGreaterThanOrEqual(LET_GO.standClearM - 1e-6);
    expect(leastDie, "and no nearer the die than it lay, seen from above, m").toBeGreaterThanOrEqual(before - 1e-9);
    expect(step, "no step over 50 mm").toBeLessThanOrEqual(HOME_WAY.stepM + 1e-9);
    for (const [g, x, z] of others) expect(Math.hypot(g.p[0] - x, g.p[2] - z), g.id).toBeLessThan(1e-9);
    expect(t.asleep && !t.data.path).toBe(true);
    expect(Math.hypot(t.p[0], t.p[2] - 0.4), "at the place asked for").toBeLessThan(1e-6);
    console.log(`MEASURED 1 mm from a die, a glass 12 mm ahead, the lifted way: least gap to the glass ${mm(least)} mm, to the die ${mm(leastDie)} mm, longest step ${(step * 1000).toFixed(1)} mm, arrives`);''')
rep('''  it("asked to go round: it goes round a glass and arrives, 2 mm clear on every tick; with no way round it stops short as before", () => {''',
'''  it("asked to go round: it goes round a glass on the felt and arrives, 2 mm clear on every tick; with no way round it comes over by the lifted way", () => {''')
rep('''    expect(back.round).toBe(true);
    const read = follow(made, t);
    holds("round", t, back, read);''','''    expect(back.round).toBe(true);
    expect(back.lifted).toBe(false);
    const read = follow(made, t);
    holds("round", t, back, read);
    expect(read.highMm, "on the felt all the way, mm").toBeLessThan(0.01);''')
rep('''    const stopped = slideBack(walled.things, s, to, true)!;
    expect(stopped.arrives).toBe(false);
    expect(stopped.round).toBe(false);
    expect(stopped.stoppedBy).toMatch(/^die\\.wall\\./);
    holds("walled", s, stopped, follow(walled, s));
  });''','''    const over = slideBack(walled.things, s, to, true)!;
    expect(over.arrives).toBe(true);
    expect(over.round).toBe(false);
    expect(over.lifted).toBe(true);
    const readOver = follow(walled, s);
    holds("walled", s, over, readOver);
    expect(Math.hypot(s.p[0] - to[0], s.p[2] - to[1])).toBeLessThan(1e-6);
    console.log(`MEASURED over a wall of dice: ${readOver.ticks} ticks, least gap ${mm(readOver.gap)} mm (${readOver.gapTo}), longest step ${readOver.stepMm.toFixed(1)} mm`);
  });

  it("a place asked for that it may not be set down on (a glass stands there, or it lies over the ranking card): no lifted way; it stops short as before", () => {
    // A glass between AND a glass on the place asked for: stopped short of the first, on the felt.
    const made = makeWorld(true);
    const { things } = made;
    const t = hisStack(things, "stack.You.far", [0.02, -0.05], 0);
    lay(things, "glass", "glass.between", [0.04, 0.2]);
    lay(things, "glass", "glass.there", [0.03, 0.4]);
    for (let i = 0; i < 20; i++) made.step();
    const back = slideBack(things, t, [0.02, 0.4])!;
    expect(back.arrives).toBe(false);
    expect(back.lifted).toBe(false);
    expect(back.stoppedBy).toBe("glass.between");
    const read = follow(made, t);
    holds("place taken", t, back, read);
    expect(read.highMm, "on the felt all the way, mm").toBeLessThan(0.01);
    expect(read.gap, "it goes as far as it may").toBeLessThan(LET_GO.standClearM + LET_GO.sampleM + 1e-6);
    // A die between, the place asked for over the ranking card: stopped short of the die, on the felt.
    const other = makeWorld(true);
    const s = hisStack(other.things, "stack.You.far", [0, -0.2], 0);
    lay(other.things, "die", "die.between", [0, -0.05]);
    const ranking = lay(other.things, "ranking_card", "ranking_card", [0, 0.17], 90);
    for (let i = 0; i < 20; i++) other.step();
    const short = slideBack(other.things, s, [0, 0.17])!;
    expect(short.arrives).toBe(false);
    expect(short.lifted).toBe(false);
    expect(short.stoppedBy).toBe("die.between");
    const read2 = follow(other, s);
    holds("on to the card", s, short, read2);
    expect(read2.highMm, "on the felt all the way, mm").toBeLessThan(0.01);
    expect(gapBetween(footprintOf(s), footprintOf(ranking))).toBeGreaterThanOrEqual(OFF_THE_CARD.clearM - 1e-9);
    console.log(`MEASURED a place it may not be set down on: a glass on it, stopped ${mm(back.shortM)} mm short by ${back.stoppedBy}; over the ranking card, stopped ${mm(short.shortM)} mm short by ${short.stoppedBy}`);
  });''')
rep('''  it("MEASURED on the table as it is laid: a stack, a card and the keys of the player's past his line, slid back to three places before his seat", () => {''',
'''  it("on the table as it is laid: a stack, a card and the keys of the player's past his line, asked back to three places before his seat: 21 of 21 arrive, nothing else moved over 0.5 mm, 2 mm clear on every tick, no step over 50 mm (B1396 4)", () => {''')
rep('''        let wentRound = 0;
        const by = new Map<string, number>();''','''        let wentRound = 0;
        let lifted = 0;
        let leastGap = Infinity;
        let leastTo = "";
        let longest = 0;
        let moved = 0;
        const by = new Map<string, number>();''')
rep('''          if (back.ticks === 0) expect(Boolean(t.data.path), label).toBe(false);
          else holds(label, t, back, follow(made, t));''','''          if (back.ticks === 0) expect(Boolean(t.data.path), label).toBe(false);
          else {
            const read = follow(made, t);
            holds(label, t, back, read);
            expect(read.othersMm, `${label}: nothing else moves over 0.5 mm (${read.other})`).toBeLessThanOrEqual(0.5);
            if (read.gap < leastGap) { leastGap = read.gap; leastTo = read.gapTo; }
            longest = Math.max(longest, read.stepMm);
            moved = Math.max(moved, read.othersMm);
          }
          expect(back.arrives, `${label}: it arrives (stopped by ${back.stoppedBy})`).toBe(true);
          expect(Math.hypot(t.p[0] - to[0], t.p[2] - to[1]), `${label}: at the place asked for`).toBeLessThan(1e-6);
          if (back.lifted) lifted++;''')
rep('''        lines.push(`${kind}, ${round ? "asked to go round" : "straight only"}: ${arrived} of ${cases} arrive${round ? ` (${wentRound} by a way round)` : ""}; stopped by: ${[...by].map(([id, n]) => `${id} ${n}`).join(", ") || "nothing"}`);''',
'''        expect(cases, `${kind}: the cases`).toBe(21);
        expect(arrived, `${kind}: arrive`).toBe(21);
        lines.push(`${kind}, ${round ? "asked to go round" : "straight only"}: ${arrived} of ${cases} arrive (${lifted} by the lifted way${round ? `, ${wentRound} by a way round` : ""}); least gap to a standing thing ${mm(leastGap)} mm (${leastTo}), longest step ${longest.toFixed(1)} mm, another thing moved ${moved.toFixed(3)} mm at the most; stopped by: ${[...by].map(([id, n]) => `${id} ${n}`).join(", ") || "nothing"}`);''')
open(p,'w').write(s)
