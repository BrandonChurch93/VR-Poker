# The lead's B4029 (1): the reach rows of Vince and Donnie restated: his reach's share changes on no off-step
# tick, of more than 100 off-step ticks looked at. Run in the repo on a tree that holds the join's bcd866e9.
# env COUNTS_VINCE / COUNTS_DONNIE: "a,b,c" the ticks the share changes on, seeds 2, 1987, 3 (for the header).
import os, re
for man, low in (('Vince', 'vince'), ('Donnie', 'donnie')):
    p = f'tests/scene.{low}.body-wholestep.test.ts'
    s = open(p).read()
    def rep(a, b, n=1):
        global s
        assert s.count(a) == n, (p, a[:90], s.count(a))
        s = s.replace(a, b)
    counts = os.environ.get('COUNTS_' + man.upper(), '?,?,?').split(',')
    # the header's (R)
    a = '''Not his
//     face; not mended in his man.ts. NOT MET by the lead's word (B2994 (2)); whether the first share can wait
//     for the next whole step is the men's builder's to answer (B2995).
'''
    rep(a, f'''Not his
//     face; not mended in his man.ts. It was NOT MET by the lead's word (B2994 (2)) until the join's bcd866e9 (the
//     table's ec77ab23, "a man's push is shown on the game's own tick", joined with the men's b17daecd): from it
//     the way's first share is drawn on the tick his action begins, which is a whole step of his body. The row
//     as it was written then read 0 of 0 ticks: his share changed on no off-step tick, so it looked at none.
//     RESTATED by the lead's B4029 (1), Dec 8, 2026: his reach's share changes on NO off-step tick, of more than
//     100 off-step ticks looked at; the row is red when it looks at 100 or fewer, and when the share changes on
//     no tick at all (his reach was not read). MEASURED on the join's efd8ddfc with this row: the share changes
//     on {counts[0]}, {counts[1]} and {counts[2]} ticks on seeds 2, 1987 and 3, none of them off-step.
''')
    rep('''  /** A hold over the bar on an off-step tick that stands with the talk of the tick before. */
  byTalk: string[];
''', '''  /** A hold over the bar on an off-step tick that stands with the talk of the tick before. */
  byTalk: string[];
  /** Ticks, off-step or not, on which the reach's share differs from the tick before's. */
  shareTicks: number;
  /** Of those, the off-step ones: where. */
  shareOff: string[];
''')
    rep('byReach: [], byTalk: [] };', 'byReach: [], byTalk: [], shareTicks: 0, shareOff: [] };')
    rep('''    if (has && offStep) {
      const where = ''', '''    if (has && share !== shareWas) {
      out.shareTicks++;
      if (offStep) out.shareOff.push(`tick ${world.tick}, "${s.action}" since ${s.actionSince}, ${gone} after his step; the reach's share ${shareWas === null ? "none" : shareWas.toFixed(3)} the tick before, ${share === null ? "none" : share.toFixed(3)} now`);
    }
    if (has && offStep) {
      const where = ''')
    a = f'''  console.log(`BODY WHOLESTEP {man} seed ${{seed}}, his holds on the off-step ticks they stand with the talk'''
    rep(a, f'''  console.log(`BODY WHOLESTEP {man} seed ${{seed}}, his reach's share: it changes on ${{out.shareTicks}} ticks, ${{out.shareOff.length}} of them off-step, of ${{out.off}} off-step ticks looked at${{out.shareOff.length ? `; the first: ${{out.shareOff.slice(0, 4).join(" | ")}}` : ""}}`);
''' + a)
    # the row
    m = re.search(r"    \(reachNotMet \? it\.fails : it\)\(\n.*?\n      limit,\n    \);\n", s, re.S)
    assert m, p
    s = s[:m.start()] + '''    it(
      `night.first seed ${seed}: his reach's share changes on no off-step tick, of more than 100 off-step ticks looked at`,
      async () => {
        const n = await nightOf(seed);
        expect(n.off, "off-step ticks read").toBeGreaterThan(least);
        // The lead's B4029 (1): no row passes on nothing looked at.
        expect(n.off, "off-step ticks looked at: the row is empty at 100 or fewer").toBeGreaterThan(100);
        expect(n.shareTicks, "ticks his reach's share changes on, off-step or not: with none his reach was not read").toBeGreaterThan(0);
        expect(n.shareOff.length, `off-step ticks his reach's share changes on, of ${n.off} looked at; the first: ${n.shareOff.slice(0, 4).join("; ") || "none"}`).toBe(0);
      },
      limit,
    );
''' + s[m.end():]
    rep('for (const [seed, least, limit, reachNotMet, talkNotMet] of NIGHTS) {', 'for (const [seed, least, limit, talkNotMet] of NIGHTS) {')
    rep("the reach's row is NOT MET, the talk's row is NOT MET. */", "the talk's row is NOT MET. */")
    m = re.search(r"const NIGHTS = \[\n(.*?)\] as const;", s, re.S)
    body = m.group(1)
    new = re.sub(r", true, (true|false)\],", r", \1],", body)
    assert new != body and new.count('],') == 3, body
    s = s[:m.start(1)] + new + s[m.end(1):]
    open(p, 'w').write(s)
    print('restated', p)
