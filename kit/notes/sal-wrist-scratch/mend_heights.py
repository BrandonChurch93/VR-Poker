# The mend named in Report 172 (B3926, "pull in the pot"): in sip.ts's clearRightStandingProps the heights of
# the near stacks are read once a call into a list of plain numbers, and each point's height is tried against
# that list. COUNT=1 also lays the count read by the row (nearHeights in posedcheck.ts must exist).
import os
count = os.environ.get('COUNT')=='1'
p='src/scenes/sal/built/sip.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
rep('const _stackInvPool: THREE.Quaternion[] = [];\n',
    'const _stackInvPool: THREE.Quaternion[] = [];\n'
    '/** The heights of the stacks near his right arm, read once a call of `clearRightStandingProps` (the lead\'s B3926). */\n'
    'let _stackYs = new Float64Array(32);\n')
rep('''      for (let si = 0; si < nStacks; si++) {
        const s = nearStacksScratch[si]!;
        _stackInvPool[si]!.set(s.q[0], s.q[1], s.q[2], s.q[3]).invert();
      }
''','''      // Their heights as plain numbers, read here once (the lead's B3926; the print of Report 172: on the ticks
      // of "pull in the pot" in seed 2's dearest 1,000, film, a point's height was tried against a near stack
      // 175,542 times a draw, each try reading the stack's place through the thing itself, and those tries were
      // 1.30 of the measures' 2.1 ms a draw). The same number compared the same way: no answer moves.
      if (_stackYs.length < nStacks) _stackYs = new Float64Array(nStacks * 2);
      const stackYs = _stackYs;
      for (let si = 0; si < nStacks; si++) {
        const s = nearStacksScratch[si]!;
        _stackInvPool[si]!.set(s.q[0], s.q[1], s.q[2], s.q[3]).invert();
        stackYs[si] = s.p[1];
      }
''' + ('      if (nearHeights.on) nearHeights.read += nStacks;\n' if count else ''))
rep('''              const s = nearStacksScratch[si]!;
              if (Math.abs(wy - s.p[1]) >= stackHY) continue;
''','''              if (Math.abs(wy - stackYs[si]!) >= stackHY) continue;
              const s = nearStacksScratch[si]!;
''')
if count:
    rep('import { SALS_PLACE } from "./moneyway";\n', 'import { SALS_PLACE } from "./moneyway";\nimport { nearHeights } from "./posedcheck";\n')
open(p,'w').write(s)
print('heights mend laid', 'with the count' if count else '')
