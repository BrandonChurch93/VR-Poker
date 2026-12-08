# SCRATCH: in clearStandingGlass (src/scenes/sal/built/sip.ts), is the measure made after the arm is put back
# before stage 2 the first measure's two numbers again? Counts on globalThis.__zzSame / __zzDiff / __zzDiffMax,
# read by zz.left. Undo: git checkout -- src/scenes/sal/built/sip.ts
p='src/scenes/sal/built/sip.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a))
    s=s.replace(a,b)
rep('      measure();\n      if (maxIn <= 1e-4) return false;\n','      measure();\n      if (maxIn <= 1e-4) return false;\n      const zzIn = maxIn, zzTop = maxTopInY;\n')
rep('        upper.updateMatrixWorld(true);\n        measure();\n      }\n','        upper.updateMatrixWorld(true);\n        measure();\n        { const g = globalThis as any; if (Object.is(maxIn, zzIn) && Object.is(maxTopInY, zzTop)) g.__zzSame = (g.__zzSame ?? 0) + 1; else { g.__zzDiff = (g.__zzDiff ?? 0) + 1; g.__zzDiffMax = Math.max(g.__zzDiffMax ?? 0, Math.abs(maxIn - zzIn), Math.abs(maxTopInY - zzTop)); } }\n      }\n')
open(p,'w').write(s)
print('cost6 hook laid')
