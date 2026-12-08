# SCRATCH (B3926, the print inside the boxes' part of the measure). Laid AFTER pot_hook.py, pot2_hook.py and
# pot5_hook.py: a third making again of each measure that runs every point, with each point's height tried
# against each near stack and no point turned into a box; and, on the first making, the count of turns and of
# those turns whose point is within the box's half diagonal of the stack's middle in x and in z (the turns a
# near-in-x-and-z test would leave). Undo: git checkout -- src/scenes/sal/built/man.ts src/scenes/sal/built/sip.ts
G='(globalThis as any)'
p='src/scenes/sal/built/sip.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
i0=s.index('      const measurePen__0 = (anyIn = false, zzMode = 0): number => {\n'); i1=s.index('      const initPen = measurePen();\n')
body=s[i0:i1]
a='              if (Math.abs(wy - s.p[1]) >= stackHY) continue;\n'
assert body.count(a)==1
body=body.replace(a, '              zzN[0]++;\n'+a+'              if (zzMode === 3) continue;\n              zzN[1]++;\n              if (Math.abs(wx - s.p[0]) < zzR3 && Math.abs(wz - s.p[2]) < zzR3) zzN[2]++;\n')
s=s[:i0]+'      const zzN = [0, 0, 0];\n      const zzR3 = Math.hypot(stackHX, stackHY, stackHZ);\n'+body+s[i1:]
rep('        const zz0 = performance.now(); const zzV = measurePen__0(zzAny); const zz1 = performance.now();\n',
    '        zzN.fill(0); const zz0 = performance.now(); const zzV = measurePen__0(zzAny); const zz1 = performance.now(); const zzN0 = zzN[0]!, zzN1 = zzN[1]!, zzN2 = zzN[2]!;\n')
rep('          const zzD = performance.now(); measurePen__0(zzAny, 0); const zzE = performance.now();\n',
    '          const zzD = performance.now(); measurePen__0(zzAny, 0); const zzE = performance.now(); measurePen__0(zzAny, 3); const zzF = performance.now();\n'
    '          %(G)s.__zzW?.("measure running every point: made again, heights tried against each near stack, no point turned into a box", zzF - zzE);\n'
    '          %(G)s.__zzW?.("measure running every point, count: a point\'s height tried against a near stack", zzN0);\n'
    '          %(G)s.__zzW?.("measure running every point, count: a point turned into a stack\'s box", zzN1);\n'
    '          %(G)s.__zzW?.("measure running every point, count: of those turns, the point within the box\'s half diagonal of its middle in x and z", zzN2);\n'
    '          %(G)s.__zzW?.("measure running every point, count: the box\'s half diagonal, mm", zzR3 * 1000);\n' % {'G':G})
open(p,'w').write(s)
print('pot6 hooks laid')
