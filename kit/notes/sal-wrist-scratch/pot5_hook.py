# SCRATCH (B3926; the lead's word of 1:14 PM Dec 8: "a print inside the measure"). Laid AFTER pot_hook.py and
# pot2_hook.py (not with pot3/pot4). Each measure of clearRightStandingProps that runs every point (a whole
# measure, or one to the first point in that finds none) is timed as it is, then made again twice and timed:
# (1) every point placed and tried against the boxes' union, no box tried; (2) the packs' boxes and the bones'
# matrices only, no point placed. The differences are the boxes' part and the points' part. The pose is not
# written by a measure, so the two extra makings change nothing drawn.
# Undo: git checkout -- src/scenes/sal/built/man.ts src/scenes/sal/built/sip.ts
G='(globalThis as any)'
p='src/scenes/sal/built/sip.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
i0=s.index('      const measurePen = (zzAny = false): number => {'); i1=s.index('      const measurePen__0 = (anyIn = false): number => {\n')
s=s[:i0]+'''      const measurePen = (zzAny = false): number => {
        const zz0 = performance.now(); const zzV = measurePen__0(zzAny); const zz1 = performance.now();
        %(G)s.__zzW?.(zzAny ? "clearRight: a measure to the first point in" : "clearRight: a whole measure", zz1 - zz0);
        if (%(G)s.__zzT && !(zzAny && zzV > 0)) {
          const zzA = performance.now(); measurePen__0(zzAny, 1); const zzB = performance.now(); measurePen__0(zzAny, 2); const zzC = performance.now();
          const zzD = performance.now(); measurePen__0(zzAny, 0); const zzE = performance.now();
          %(G)s.__zzW?.("measure running every point: as it is, the first making", zz1 - zz0);
          %(G)s.__zzW?.("measure running every point: made again as it is", zzE - zzD);
          %(G)s.__zzW?.("measure running every point: made again, points placed, no box tried", zzB - zzA);
          %(G)s.__zzW?.("measure running every point: made again, packs' boxes and bones' matrices only", zzC - zzB);
        }
        return zzV;
      };
''' % {'G':G} + s[i1:]
rep('      const measurePen__0 = (anyIn = false): number => {\n', '      const measurePen__0 = (anyIn = false, zzMode = 0): number => {\n')
i0=s.index('      const measurePen__0 = (anyIn = false, zzMode = 0): number => {\n'); i1=s.index('      const initPen = measurePen();\n')
body=s[i0:i1]
a='          updatePackWorldBoneMats(p);\n'
assert body.count(a)==1; body=body.replace(a, a+'          if (zzMode === 2) continue;\n')
a='            if (wx < minX || wx > maxX || wy < minY || wy > maxY || wz < minZ || wz > maxZ) continue;\n'
assert body.count(a)==1; body=body.replace(a, a+'            if (zzMode === 1) continue;\n')
s=s[:i0]+body+s[i1:]
open(p,'w').write(s)
print('pot5 hooks laid')
