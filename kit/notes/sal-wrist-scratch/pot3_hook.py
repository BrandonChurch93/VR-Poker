# SCRATCH (B3926, the print inside the measure). Laid AFTER pot_hook.py and pot2_hook.py: counts inside
# sip.ts's measurePen of clearRightStandingProps: skin packs whose box meets the boxes' union, points
# placed, points inside the union, and stack boxes a point is turned into (one quaternion turn each).
# Each count is the sum column of its line (not ms). Undo: git checkout -- src/scenes/sal/built/sip.ts
G='(globalThis as any)'
p='src/scenes/sal/built/sip.ts'; s=open(p).read()
i0=s.index('      const measurePen__0 = (anyIn = false): number => {\n'); i1=s.index('      const initPen = measurePen();\n')
body=s[i0:i1]
def ins(a, add, before=False):
    global body
    assert body.count(a)==1, a
    body=body.replace(a, add+a if before else a+add)
ins('          updatePackWorldBoneMats(p);\n', '          zzC[0]++;\n')
ins('            const p3 = k * 3;\n', '            zzC[1]++;\n')
ins('            if (wx < minX || wx > maxX || wy < minY || wy > maxY || wz < minZ || wz > maxZ) continue;\n', '            zzC[2]++;\n')
ins('              _vLocalProp.set(wx - s.p[0], wy - s.p[1], wz - s.p[2]).applyQuaternion(_stackInvPool[si]!);\n', '              zzC[3]++;\n', True)
s=s[:i0]+body+s[i1:]
a='      const measurePen = (zzAny = false): number => { const zz0 = performance.now(); const zzV = measurePen__0(zzAny);'
assert s.count(a)==1
names=['skin packs placed','points placed','points inside the boxes\' union','turns of a point into a stack\'s box']
rep='      const zzC = [0, 0, 0, 0];\n      const measurePen = (zzAny = false): number => { zzC.fill(0); const zz0 = performance.now(); const zzV = measurePen__0(zzAny); { const zzK = zzAny ? (zzV > 0 ? "a measure to the first point in, one found" : "a measure to the first point in, none found") : "a whole measure"; %s.__zzW?.(`measure time: ${zzK}`, performance.now() - zz0); %s }'%(G, ' '.join('%s.__zzW?.(`measure count, ${zzK}: %s`, zzC[%d]);'%(G,n,i) for i,n in enumerate(names)))
s=s.replace(a, rep)
open(p,'w').write(s)
print('pot3 hooks laid')
