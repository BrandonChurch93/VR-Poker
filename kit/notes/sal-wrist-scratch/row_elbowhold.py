# The lead's B4541: the three NOT MET rows of his right elbow (0.01 mm on the money's off-step ticks) become one
# plain row a seed: on such a tick his elbow moves over 0.01 mm only where his right hold moves, and no further
# than his hold. tests/scene.sal.body-wholestep.test.ts alone.
p = "tests/scene.sal.body-wholestep.test.ts"
s = open(p).read()
def put(old, new):
    global s
    assert s.count(old) == 1, old
    s = s.replace(old, new)
put('''//     commit; MEASURED the same with it: a point inside on 0 ticks, least room 2.89, 0.10 and 1.46 mm).
''', '''//     commit; MEASURED the same with it: a point inside on 0 ticks, least room 2.89, 0.10 and 1.46 mm).
//     WHAT THE ROW ASKS NOW (the lead's B4541, Dec 8, 2026: "The three rows ... become one plain row per seed
//     that reads what you measured: on a money off-step tick his right elbow moves over 0.01 mm only on a tick
//     where his right hold moves, and no further than his hold on that tick. The 5 mm rows of the hold and of
//     the elbow stay beside it untouched."). The reading above stands as it was read and is asked no longer: a
//     standstill of his elbow at 0.01 mm on the money's ticks was NEVER SET AS A BAR (B3098 (5): "a reading,
//     NOT MET by name, no bar made up") and is not asked while B2905 (A) lets his hold move on those ticks.
//     MEASURED 8:36 to 8:42 PM MT, Dec 8, on 3cad4a32 by a scratch copy of this file (seeds 2, 1987, 3): his
//     elbow moves over 0.01 mm on 134, 893 and 529 of the money's off-step ticks; his hold stands (0.01 mm) on 0,
//     0 and 0 of them; his elbow goes further than his hold on 0, 0 and 0; the elbow's largest 0.89, 2.47 and
//     1.31 mm. The three marks (expected fail) come off with this row. SEEN RED by a scratch change of man.ts,
//     never committed, that turns his right upper arm about the line from his shoulder to his hold on every tick
//     a stack or his roll is on a way (the elbow moves, the hold does not): see the commit's message.
''')
put('''interface ElbowRead { ticks: number; over: number; over1: number; over5: number; most: number; where: string; first: string[] }''',
'''interface ElbowRead {
  ticks: number; over: number; over1: number; over5: number; most: number; where: string; first: string[];
  /** B4541: of `over`, the ticks his right hold stood on (0.01 mm), and those it moved on and his elbow went further than it. */
  alone: number; further: number; apart: string[];
}''')
put('''  const blankElbow = (): ElbowRead => ({ ticks: 0, over: 0, over1: 0, over5: 0, most: 0, where: "", first: [] });''',
'''  const blankElbow = (): ElbowRead => ({ ticks: 0, over: 0, over1: 0, over5: 0, most: 0, where: "", first: [], alone: 0, further: 0, apart: [] });''')
put('''        if (e.first.length < 6) e.first.push(`${elbowMm.toFixed(2)} mm at ${where}`);
      }
''', '''        if (e.first.length < 6) e.first.push(`${elbowMm.toFixed(2)} mm at ${where}`);
        // B4541: his hold on the same tick. Standing: the elbow moved alone. Moving: the elbow no further than it.
        const holdMm = at.distanceTo(wasR) * 1000;
        if (holdMm <= HOLD_MOST_MM) e.alone++;
        else if (elbowMm > holdMm) e.further++;
        if ((holdMm <= HOLD_MOST_MM || elbowMm > holdMm) && e.apart.length < 6) e.apart.push(`elbow ${elbowMm.toFixed(3)} mm, hold ${holdMm.toFixed(3)} mm at ${where}`);
      }
''')
put('''(over 5 mm ${e.over5}, 1 to 5 mm ${e.over1}); the largest ${e.most.toFixed(2)} mm${e.where ? ` at ${e.where}` : ""}${e.first.length ? `; the first: ${e.first.join(" | ")}` : ""}`);''',
'''(over 5 mm ${e.over5}, 1 to 5 mm ${e.over1}), his right hold standing (${HOLD_MOST_MM} mm) on ${e.alone} of those and moving less than his elbow on ${e.further}; the largest ${e.most.toFixed(2)} mm${e.where ? ` at ${e.where}` : ""}${e.first.length ? `; the first: ${e.first.join(" | ")}` : ""}`);''')
put('''    it.fails(
      `night.first seed ${seed}: his right elbow goes no further than ${HOLD_MOST_MM} mm on an off-step tick that is the money's: NOT MET (B3098 (5)): a reading; the clear swivels his elbow by a stack's share on every tick of its way; no bar is set for it yet`,
      async () => {
        const n = await nightOf(seed);
        const e = n.elbow.money;
        expect(e.ticks, "the money's off-step ticks read").toBeGreaterThan(0);
        expect(e.over, `the money's off-step ticks his right elbow moved over ${HOLD_MOST_MM} mm on (over 5 mm ${e.over5}); the largest: ${e.most.toFixed(2)} mm at ${e.where}`).toBe(0);
      },
      limit,
    );
''', '''    it(
      `night.first seed ${seed}: on an off-step tick that is the money's his right elbow moves over ${HOLD_MOST_MM} mm only on a tick where his right hold moves, and no further than his hold on that tick (the lead's B4541, after B3098 (5))`,
      async () => {
        const n = await nightOf(seed);
        const e = n.elbow.money;
        expect(e.ticks, "the money's off-step ticks read").toBeGreaterThan(0);
        expect(e.over, `the money's off-step ticks his right elbow moved over ${HOLD_MOST_MM} mm on: the row read some`).toBeGreaterThan(0);
        expect(e.alone, `the money's off-step ticks his right elbow moved over ${HOLD_MOST_MM} mm on with his right hold standing; the first: ${e.apart.join(" | ")}`).toBe(0);
        expect(e.further, `the money's off-step ticks his right elbow moved further than his right hold on; the first: ${e.apart.join(" | ")}`).toBe(0);
      },
      limit,
    );
''')
open(p, "w").write(s)
