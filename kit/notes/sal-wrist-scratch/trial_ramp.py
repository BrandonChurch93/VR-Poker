# SCRATCH TRIAL, never committed: in sip.ts's clearStandingGlass, where the share is between 0 and 1 and nothing was
# just cut, the ramp `u` (how far his hold is on the grip's side of the glass: 0 at 40 mm before its middle, 1 at
# 80 mm past it, 120 mm wide) is taken wider about the same middle: globalThis.__zzRamp metres wide. Left out: as it is.
p = "src/scenes/sal/built/sip.ts"
s = open(p).read()
old = '''        const gm = gripShare * (justCut ? Math.max(0, Math.min(1, (nearDx + 0.16) / 0.12)) : u);'''
new = '''        const zzR = (globalThis as unknown as { __zzRamp?: number }).__zzRamp;
        const zzU = zzR ? Math.max(0, Math.min(1, (nearDx - 0.02 + zzR / 2) / zzR)) : u;
        const gm = gripShare * (justCut ? Math.max(0, Math.min(1, (nearDx + 0.16) / 0.12)) : zzU);'''
assert s.count(old) == 1
s = s.replace(old, new)
open(p, "w").write(s)
