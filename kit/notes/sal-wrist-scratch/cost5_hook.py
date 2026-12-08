# SCRATCH: times and counts inside clearStandingGlass and clearRightStandingProps (src/scenes/sal/built/sip.ts),
# for zz.cost4 (with cost4_hook.py laid on man.ts). Undo: git checkout -- src/scenes/sal/built/sip.ts src/scenes/sal/built/man.ts
p='src/scenes/sal/built/sip.ts'; s=open(p).read()
W='(globalThis as any).__zzW?.'
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a))
    s=s.replace(a,b)
def timed(stmt,name):
    return '{ const zz1 = performance.now(); %s %s("%s", performance.now() - zz1); }'%(stmt,W,name)
def inside(start,end,pairs):
    global s
    assert s.count(start)==1,(start,s.count(start))
    i=s.index(start); j=s.index(end,i) if end else len(s)
    body=s[i:j]
    for stmt,name in pairs:
        assert body.count(stmt)>0,stmt
        body=body.replace(stmt,timed(stmt,name))
    s=s[:i]+body+s[j:]
# the bodies first (before the wrappers change the names)
inside('  const solveLeftArm = (targetHandP: THREE.Vector3, poleLift = 0): void => {\n','  const solveRightArm = (targetHandP',
       [('upper.updateMatrixWorld(true);','L solve: arm tree updated'),('fore.updateMatrixWorld(true);','L solve: forearm tree updated')])
inside('  const solveRightArm = (targetHandP: THREE.Vector3, poleLift = 0): void => {\n','  // B999 (3) + B1038 (2)',
       [('upperR.updateMatrixWorld(true);','R solve: arm tree updated'),('foreR.updateMatrixWorld(true);','R solve: forearm tree updated')])
inside('    clearStandingGlass(world, towardGrip = false, justCut = false) {\n','    clearGlassOnRelease(world, weight, eased) {',
       [('upper.updateMatrixWorld(true);','L arm tree updated (outside the solve)'),('hand.parent!.getWorldQuaternion(_qParent);',"L hand's parent's turn read"),
        ('solveLeftArm(_pHandOrig, lift);','L try (stage 1, the four lifts)'),('solveLeftArm(_pHandOrig, mid);','L try (stage 1, the halving)'),
        ('solveLeftArm(_pHandOrig, hi);','L try (stage 1, the last one again)'),('solveLeftArm(_vTargetHandP, stage2Pole);','L try (stage 2, a push)')])
inside('    clearRightStandingProps(world: SipWorld, onWay?: readonly { id: string; kind: string; p: readonly number[]; q: readonly number[] }[], did?: RightClear): boolean {\n',None,
       [('upperR.updateMatrixWorld(true);','R arm tree updated (outside the solve)'),('handR.parent!.getWorldQuaternion(_qParent);',"R hand's parent's turn read"),
        ('solveRightArm(_pHandOrig, pl);','R try (stage 1)'),('solveRightArm(_vTargetHandP, 1.0);','R try (stage 2, a lift)')])
# wrappers
for nm in ('solveLeftArm','solveRightArm'):
    rep('  const %s = (targetHandP: THREE.Vector3, poleLift = 0): void => {\n'%nm,
        '  const %s = (targetHandP: THREE.Vector3, poleLift = 0): void => { const zz0 = performance.now(); %s0(targetHandP, poleLift); %s("%s (whole)", performance.now() - zz0); };\n  const %s0 = (targetHandP: THREE.Vector3, poleLift = 0): void => {\n'%(nm,nm,W,nm,nm))
rep('      const measurePen = (): number => {\n',
    '      const measurePen = (): number => { const zz0 = performance.now(); const r = measurePen0(); %s("R measurePen | " + (globalThis as any).__zzK + (r > 0 ? " | in" : " | clear"), performance.now() - zz0); return r; };\n      const measurePen0 = (): number => {\n'%W)
rep('      const measure = (): void => {\n',
    '      const measure = (): void => { const zz0 = performance.now(); measure0(); %s("L measure | " + (globalThis as any).__zzK + (maxIn > 1e-4 ? " | in" : " | clear"), performance.now() - zz0); };\n      const measure0 = (): void => {\n'%W)
# counts
rep('      const initPen = measurePen();\n      if (initPen <= 0) return false;\n','      const initPen = measurePen();\n      if (initPen <= 0) return false;\n      %s("R clears made (his arm in the money)", 0);\n'%W)
rep('          if (applySwivel(mid) <= 0) hi = mid;\n          else lo = mid;\n','          if (applySwivel(mid) <= 0) { hi = mid; (globalThis as any).__zzLp = 1; }\n          else { lo = mid; (globalThis as any).__zzLp = 0; }\n')
rep('        applySwivel(hi);\n        if (did) did.pl = hi;\n','        %s("R the last try again", 0); if ((globalThis as any).__zzLp === 1) %s("R the last try again with the arm already there", 0);\n        applySwivel(hi);\n        if (did) did.pl = hi;\n'%(W,W))
rep('      let lift = 0.006;\n','      %s("R stage 2 entered", 0);\n      let lift = 0.006;\n'%W)
rep('      measure();\n      if (maxIn <= 1e-4) return false;\n','      measure();\n      if (maxIn <= 1e-4) return false;\n      %s("L clears made (his arm in the glass)", 0);\n'%W)
rep('            if (maxIn <= 1e-4) hi = mid;\n            else lo = mid;\n','            if (maxIn <= 1e-4) { hi = mid; (globalThis as any).__zzLp = 1; }\n            else { lo = mid; (globalThis as any).__zzLp = 0; }\n')
rep('          { const zz1 = performance.now(); solveLeftArm(_pHandOrig, hi); ','          if ((globalThis as any).__zzLp === 1) %s("L the last try again with the arm already there", 0);\n          { const zz1 = performance.now(); solveLeftArm(_pHandOrig, hi); '%W)
rep('      for (let iter = 0; iter < 12; iter++) {\n        if (iter > 0) measure();\n','      %s("L stage 2 entered", 0);\n      for (let iter = 0; iter < 12; iter++) {\n        if (iter > 0) measure();\n'%W)
K='(globalThis as any).__zzK = '
rep('const initPen = measurePen();','const initPen = (%s"first", measurePen());'%K)
rep('return measurePen();','return (%s"stage 1 try", measurePen());'%K)
rep('if (measurePen() <= 0) break;','if ((%s"stage 2 try", measurePen()) <= 0) break;'%K)
rep('      measure();\n      if (maxIn <= 1e-4) return false;','      %s"first"; measure();\n      if (maxIn <= 1e-4) return false;'%K)
rep('          measure();\n          if (maxIn <= 1e-4) {\n            clearedLift','          %s"stage 1 try, the four lifts"; measure();\n          if (maxIn <= 1e-4) {\n            clearedLift'%K)
rep('            measure();\n            if (maxIn <= 1e-4) { hi = mid;','            %s"stage 1 try, the halving"; measure();\n            if (maxIn <= 1e-4) { hi = mid;'%K)
rep('        measure();\n      }\n','        %s"arm put back before stage 2"; measure();\n      }\n'%K)
rep('if (iter > 0) measure();','if (iter > 0) { %s"stage 2, after a push"; measure(); }'%K)
open(p,'w').write(s)
print('cost5 hooks laid')
