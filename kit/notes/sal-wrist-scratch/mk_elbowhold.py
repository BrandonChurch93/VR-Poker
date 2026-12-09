# SCRATCH, never committed: makes tests/zz.elbowhold.test.ts, a copy of tests/scene.sal.body-wholestep.test.ts with one
# more print: on the money's off-step ticks his right elbow moves over 0.01 mm on, his right hold's move on the same tick.
s = open("tests/scene.sal.body-wholestep.test.ts").read()
a = '''      const e = topMm !== 0 || clears ? out.elbow.money : out.elbow.other;
      e.ticks++;
      if (elbowMm > HOLD_MOST_MM) {
'''
assert s.count(a) == 1
s = s.replace(a, a + '''        if (e === out.elbow.money) {
          const holdMm = at.distanceTo(wasR) * 1000;
          const z = ZZ;
          z.n++;
          const say = `elbow ${elbowMm.toFixed(3)} mm, hold ${holdMm.toFixed(3)} mm at ${where}`;
          if (holdMm <= HOLD_MOST_MM) { z.alone++; if (elbowMm > z.aloneMost) { z.aloneMost = elbowMm; z.aloneWhere = say; } if (z.aloneFirst.length < 8) z.aloneFirst.push(say); }
          else if (elbowMm > holdMm) { z.further++; if (elbowMm - holdMm > z.furtherMost) { z.furtherMost = elbowMm - holdMm; z.furtherWhere = say; } }
          else z.within++;
          const by = z.byAction.get(s.action) ?? { n: 0, alone: 0, most: 0 };
          by.n++; if (holdMm <= HOLD_MOST_MM) by.alone++; if (elbowMm > by.most) by.most = elbowMm;
          z.byAction.set(s.action, by);
          z.kinds[topMm !== 0 ? (clears ? "both" : "top") : "clear"]++;
        }
''')
b = "const nightOf = (seed: number): Promise<NightRead> => {"
assert s.count(b) == 1
s = s.replace(b, '''const zzBlank = () => ({ n: 0, alone: 0, aloneMost: 0, aloneWhere: "", aloneFirst: [] as string[], further: 0, furtherMost: 0, furtherWhere: "", within: 0, byAction: new Map<string, { n: number; alone: number; most: number }>(), kinds: { top: 0, clear: 0, both: 0 } as Record<string, number> });
let ZZ = zzBlank();
''' + b)
c = '''  for (const [which, e] of [["the money's", out.elbow.money], ["every other", out.elbow.other]] as const) {'''
assert s.count(c) == 1
s = s.replace(c, '''  console.log(
    `ELBOWHOLD seed ${seed}: the money's off-step ticks his right elbow moved over ${HOLD_MOST_MM} mm on: ${ZZ.n}. His right hold on the same tick: standing (${HOLD_MOST_MM} mm) on ${ZZ.alone}; moving, the elbow further than the hold on ${ZZ.further}; moving, the elbow no further than the hold on ${ZZ.within}.` +
      `\\nELBOWHOLD seed ${seed}: the elbow's largest with the hold standing: ${ZZ.aloneWhere || "none"}. The elbow furthest past the hold: ${ZZ.furtherWhere ? `${ZZ.furtherMost.toFixed(3)} mm past, ${ZZ.furtherWhere}` : "none"}.` +
      `\\nELBOWHOLD seed ${seed}: told the money's by the top's change alone ${ZZ.kinds.top}, by the clear alone ${ZZ.kinds.clear}, by both ${ZZ.kinds.both}. By action: ${[...ZZ.byAction].map(([a, v]) => `"${a}" ${v.n} (hold standing ${v.alone}, largest ${v.most.toFixed(2)} mm)`).join("; ")}.` +
      `\\nELBOWHOLD seed ${seed}: the first with the hold standing: ${ZZ.aloneFirst.join(" | ") || "none"}`,
  );
  ZZ = zzBlank();
''' + c)
open("tests/zz.elbowhold.test.ts", "w").write(s)
