p='tests/scene.sal.walkhome-seeds.test.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a[:70])
    s=s.replace(a,b)
# 1. the head
rep('''// NOT READ HERE: the walks the state names (a sip cut at its step 9 or later) on a seed other than 2 (UNKNOWN).
''','''// NOT READ HERE, seed by seed: the walks the state names (a sip cut at its step 9 or later) on a seed other
// than 2. Read once, by scratch, on 3b4851e5 (Dec 8, 2026): every cut step of the three sips under the 11
// cutters on the ten seeds (21,230 cut points, 47 minutes): 0 steps over the bar. THE LAST ROW (the lead's
// B3595 (3), B3614 (2), B3626 (1)) holds that read by name inside the unit group's time: it walks the cut
// points of NEAREST, the steps that read nearest the bar, and fails on this file's bar of 60 alone. A step
// that moves and stays under the bar shows in the row's print, beside the mm read on Dec 8; no new bar.
''')
# 2. the table
rep('''interface Over {
''','''/**
 * The steps nearest the bar in the reads of Dec 8, 2026 on 3b4851e5 (all cut steps, 11 cutters, ten seeds), as
 * mm beyond the cutter's own: the twelve nearest DIFFERENT steps (thirteen: four stand level at 53.7), each at
 * the cutter and seed where it is furthest, and two more by name. `cutter` counts from 1; `was` is the wrist's
 * step and `own` the cutter's own on that read, mm. Different steps: the right hand walking the glass home
 * after a cut moves at the walk's own pace, the cutter's own under 1 mm, on 46 steps of sip.2 (54.8 to 53.6 mm,
 * the same on all 11 cutters and ten seeds) and on 29 of sip.1 (54.5 mm and under); each is named once here.
 */
const NEAREST: readonly { what: string; seed: number; cutter: number; sip: 1 | 2 | 3; cut: number; hand: "R" | "L"; after: number; was: number; own: number }[] = [
  { what: "the right hand's near step that stands (B3456)", seed: 1987, cutter: 4, sip: 3, cut: 8, hand: "R", after: 5, was: 60.9, own: 2.1 },
  { what: "the ninth cutter's", seed: 7, cutter: 9, sip: 2, cut: 8, hand: "L", after: 5, was: 83.7, own: 28.4 },
  { what: "the ninth cutter's", seed: 8, cutter: 9, sip: 2, cut: 5, hand: "L", after: 4, was: 96.3, own: 41.4 },
  { what: "a late cut, on the cut's step (stood before 3b4851e5)", seed: 1987, cutter: 7, sip: 3, cut: 57, hand: "L", after: 0, was: 54.8, own: 0.0 },
  { what: "the walk's pace with the glass, sip.2 (all cutters, all seeds)", seed: 1987, cutter: 11, sip: 2, cut: 54, hand: "R", after: 0, was: 54.8, own: 0.0 },
  { what: "the walk's pace with the glass, sip.1", seed: 8, cutter: 11, sip: 1, cut: 25, hand: "R", after: 12, was: 54.5, own: 0.0 },
  { what: "the ninth cutter's", seed: 8, cutter: 9, sip: 1, cut: 3, hand: "L", after: 4, was: 95.9, own: 41.4 },
  { what: "the ninth cutter's", seed: 8, cutter: 9, sip: 2, cut: 2, hand: "L", after: 4, was: 95.3, own: 41.3 },
  { what: "a late cut, on the cut's step", seed: 3, cutter: 7, sip: 3, cut: 56, hand: "L", after: 0, was: 53.9, own: 0.0 },
  { what: "the ninth cutter's", seed: 8, cutter: 9, sip: 3, cut: 1, hand: "L", after: 4, was: 95.0, own: 41.3 },
  { what: "the ninth cutter's", seed: 7, cutter: 9, sip: 2, cut: 7, hand: "L", after: 5, was: 82.1, own: 28.4 },
  { what: "the ninth cutter's", seed: 8, cutter: 9, sip: 2, cut: 1, hand: "L", after: 4, was: 95.0, own: 41.3 },
  { what: "the ninth cutter's", seed: 8, cutter: 9, sip: 1, cut: 1, hand: "L", after: 4, was: 95.0, own: 41.3 },
  // Two more by name, not among the nearest: the seventh cutter's nearest at an early cut, and the step that
  // 3b4851e5 mended (66.2 mm on d96bcdaa, the row of seed 8 above).
  { what: "the seventh cutter's nearest at an early cut", seed: 8, cutter: 7, sip: 3, cut: 8, hand: "L", after: 1, was: 52.3, own: 0.0 },
  { what: "the step 3b4851e5 mended (66.2 mm before it)", seed: 8, cutter: 7, sip: 1, cut: 8, hand: "L", after: 1, was: NaN, own: 0.0 },
];

interface Over {
''')
# 3. the reading takes a list of cut points
rep('''  /** The cut points of one seed under all the cutters: the steps over the bar and each wrist's step furthest over the cutter's own. */
  const readOf = (seed: number): { cutPoints: number; over: Over[]; furthest: { R: Over | null; L: Over | null } } => {
''','''  /**
   * The cut points of one seed under all the cutters: the steps over the bar and each wrist's step furthest over
   * the cutter's own. With `only`, those cut points alone (cutter from 0, sip from 0), and every step of them in `steps`.
   */
  const readOf = (seed: number, only?: readonly { ci: number; variant: number; c: number }[]): { cutPoints: number; over: Over[]; furthest: { R: Over | null; L: Over | null }; steps: Over[] } => {
''')
rep('''    const furthest: { R: Over | null; L: Over | null } = { R: null, L: null };
    let cutPoints = 0;
    CUTTERS.forEach((cutter, ci) => {
''','''    const furthest: { R: Over | null; L: Over | null } = { R: null, L: null };
    const steps: Over[] = [];
    let cutPoints = 0;
    CUTTERS.forEach((cutter, ci) => {
      if (only && !only.some((p) => p.ci === ci)) return;
''')
rep('''        for (const c of CUT_STEPS) {
''','''        for (const c of only ? only.filter((p) => p.ci === ci && p.variant === variant).map((p) => p.c) : CUT_STEPS) {
''')
rep('''                if (mm > WRIST_MOST_MM && mm > own + WRIST_MOST_MM) over.push(o);
''','''                if (mm > WRIST_MOST_MM && mm > own + WRIST_MOST_MM) over.push(o);
                if (only) steps.push(o);
''')
rep('''    return { cutPoints, over, furthest };
''','''    return { cutPoints, over, furthest, steps };
''')
# 4. the row
rep('''      120_000,
    );
  }
});
''','''      120_000,
    );
  }

  built(
    `the ${NEAREST.length} cut points of the steps nearest the bar on Dec 8, 2026, walked by name: no wrist moves over ${WRIST_MOST_MM} mm in a drawn step and more than ${WRIST_MOST_MM} mm over the cutter's own (B3595 (3))`,
    () => {
      const lines: string[] = [];
      const over: Over[] = [];
      let cutPoints = 0;
      for (const seed of SEEDS) {
        const named = NEAREST.filter((n) => n.seed === seed);
        if (named.length === 0) continue;
        const points = named.map((n) => ({ ci: n.cutter - 1, variant: n.sip - 1, c: n.cut }));
        const unique = points.filter((p, i) => points.findIndex((q) => q.ci === p.ci && q.variant === p.variant && q.c === p.c) === i);
        const read = readOf(seed, unique);
        cutPoints += read.cutPoints;
        for (const o of read.over) over.push({ ...o, label: `seed ${seed}, ${o.label}` });
        for (const n of named) {
          const label = `sal.action.sip.${n.sip} cut at step ${n.cut}`;
          const step = read.steps.find((o) => o.ci === n.cutter - 1 && o.label === label && o.hand === n.hand && o.after === n.after);
          expect(step, `seed ${seed}, ${label}, hand_${n.hand}, ${n.after} steps after the cut: the step is read`).toBeDefined();
          lines.push(
            `${n.what}: seed ${seed}, cut by ${nameOf(n.cutter - 1)}, ${label}, hand_${n.hand}, ${n.after} steps after the cut: ${step!.mm.toFixed(1)} mm, the cutter's own ${step!.own.toFixed(1)} mm, ${(step!.mm - step!.own).toFixed(1)} mm beyond it (Dec 8: ${Number.isNaN(n.was) ? "not written" : `${n.was.toFixed(1)} mm, own ${n.own.toFixed(1)} mm`})`,
          );
        }
      }
      console.log(`MEASURED walk home, the ${NEAREST.length} named steps at ${cutPoints} cut points: ${over.length} drawn steps over the bar\\n  ${lines.join("\\n  ")}`);
      expect(lines.length).toBe(NEAREST.length);
      expect(over.length, `drawn steps with a wrist over ${WRIST_MOST_MM} mm and more than ${WRIST_MOST_MM} mm over the cutter's own: ${over.slice(0, 8).map(say).join("; ")}`).toBe(0);
    },
    120_000,
  );
});
''')
open(p,'w').write(s)
print('row laid')
