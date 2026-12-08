# SCRATCH: times inside wristGuard.apply (src/scenes/sal/built/wrist.ts), for zz.cost4. Undo: git checkout -- src/scenes/sal/built/wrist.ts
p='src/scenes/sal/built/wrist.ts'; s=open(p).read()
a='''  const minHandDistSq = (): number => {
    sampleHand(bonesR, tipsR, ptsR, boxR);
    sampleHand(bonesL, tipsL, ptsL, boxL);
    if (!boxR.intersectsBox(boxL)) return Infinity;
'''
assert s.count(a)==1
s=s.replace(a,'''  const minHandDistSq = (): number => {
    const zz0 = performance.now();
    sampleHand(bonesR, tipsR, ptsR, boxR);
    sampleHand(bonesL, tipsL, ptsL, boxL);
    (globalThis as any).__zzW?.("the hands' points read (sampleHand)", performance.now() - zz0);
    if (!boxR.intersectsBox(boxL)) return Infinity;
    (globalThis as any).__zzW?.("boxes meet: every pair measured", 0);
''')
a='''    root.updateMatrixWorld(true);
    const d0 = minHandDistSq();
    if (d0 >= clearSq) return;
'''
assert s.count(a)==1
s=s.replace(a,'''    (globalThis as any).__zzW?.("calls with a wrist clamped", 0);
    root.updateMatrixWorld(true);
    const d0 = minHandDistSq();
    if (d0 >= clearSq) return;
    (globalThis as any).__zzW?.("calls that go into the swing search", 0);
''')
a='''    root.updateMatrixWorld(true);
    return minHandDistSq();
'''
assert s.count(a)==1
s=s.replace(a,'''    (globalThis as any).__zzW?.("tries of a swing", 0);
    root.updateMatrixWorld(true);
    return minHandDistSq();
''')
open(p,'w').write(s)
print('cost4w hooks laid', )
