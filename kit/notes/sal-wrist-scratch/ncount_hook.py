import re
p='src/scenes/sal/built/man.ts'; s=open(p).read()
a='    const cutReachJust = (back = 0): boolean => {\n'
assert s.count(a)==1
s=s.replace(a, a+'      if ((globalThis as any).__zzOff) return false;\n')
b='      const justCut = !sipRowNow && cutReachJust();\n'
assert s.count(b)==1
s=s.replace(b, b+'      if (justCut && (globalThis as any).__zzC) (globalThis as any).__zzC.just++;\n')
open(p,'w').write(s)
p='src/scenes/sal/built/sip.ts'; s=open(p).read()
c='        const gm = gripShare * (justCut ? Math.max(0, Math.min(1, (nearDx + 0.16) / 0.12)) : u);\n'
assert s.count(c)==1
s=s.replace(c, c+'        if (justCut && (globalThis as any).__zzC && Math.abs(gm - gripShare * u) > 1e-12) (globalThis as any).__zzC.gm++;\n')
open(p,'w').write(s)
print('hooks laid')
