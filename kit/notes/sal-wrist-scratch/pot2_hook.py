# SCRATCH (the lead's B3926: "pull in the pot", the finer print before any change). Laid AFTER pot_hook.py:
# timers and counts inside section 7 of man.ts (the right arm clear of his money: ask, lay, came, the walk
# toward the whole answer) and inside sip.ts's clearRightStandingProps (the whole measure, the measures to
# the first point in, the swivel tries, the lift tries, how each call ends, how many stacks are near).
# Read by zz.pot (ACT="pull in the pot"). Undo: git checkout -- src/scenes/sal/built/man.ts src/scenes/sal/built/sip.ts
G='(globalThis as any)'
def W(name, ms='0'): return '%s.__zzW?.("%s", %s);'%(G,name,ms)
# ---- man.ts
p='src/scenes/sal/built/man.ts'; s=open(p).read()
def timed(header, name):
    global s
    assert s.count(header)==1, header
    ind = header[:len(header)-len(header.lstrip())]
    fn = header.strip().split(' ')[1]
    w = '%sconst %s = (...zzA: any[]): any => { const zz0 = performance.now(); const zzV = (%s__0 as any)(...zzA); %s.__zzW?.("%s", performance.now() - zz0); return zzV; };\n' % (ind, fn, fn, G, name)
    s=s.replace(header, w + header.replace('const %s = ('%fn, 'const %s__0 = ('%fn))
def after(a, add):
    global s
    assert s.count(a)==1, a
    s=s.replace(a, a+add)
timed('        const ask = (onWay: readonly MoneyOnWay[] | undefined, into: number[]): void => {\n', '7: ask (two clears, the wrist guard between)')
timed('        const lay = (m: readonly number[], t: number): boolean => {\n', '7: lay (came, two poses, the wrist guard, a whole measure)')
timed('        const came = (): void => {\n', '7: came (the pose as it came, the arms updated)')
after('        if (lay(_clearMix, 0)) {\n', '          %s\n'%W('7: the walk toward the whole answer entered'))
after('      if (way.length === 0 || clearBones.length === 0) {\n', '        %s\n'%W('7: draws with no thing on a way'))
a='        const n = clearBones.length;\n        while (clearPoses.length < n * 2) clearPoses.push(new THREE.Quaternion());\n'
after(a, '        %s\n'%W('7: draws with things on a way (the sum column: how many things)', 'way.length'))
open(p,'w').write(s)
# ---- sip.ts
p='src/scenes/sal/built/sip.ts'; s=open(p).read()
a='      const nStacks = nearStacksScratch.length;\n      if (!roll && nStacks === 0) return false;\n'
assert s.count(a)==1
s=s.replace(a, '      const nStacks = nearStacksScratch.length;\n      if (!roll && nStacks === 0) { %s return false; }\n      %s\n'%(W('clearRight ends: nothing near his arm (no measure)'), W('clearRight: calls that measure (the sum column: stacks near his arm)', 'nStacks')))
a='      const measurePen = (anyIn = false): number => {\n'
assert s.count(a)==1
s=s.replace(a, '      const measurePen = (zzAny = false): number => { const zz0 = performance.now(); const zzV = measurePen__0(zzAny); %s.__zzW?.(zzAny ? "clearRight: a measure to the first point in" : "clearRight: a whole measure", performance.now() - zz0); return zzV; };\n      const measurePen__0 = (anyIn = false): number => {\n'%G)
a='      const initPen = measurePen();\n      if (initPen <= 0) return false;\n      if (did) {\n        did.pen = initPen;\n        if (did.only) return true;\n      }\n'
assert s.count(a)==1
s=s.replace(a, '      const initPen = measurePen();\n      if (initPen <= 0) { %s return false; }\n      if (did) {\n        did.pen = initPen;\n        if (did.only) { %s return true; }\n      }\n'%(W('clearRight ends: measured, no point in'), W('clearRight ends: seen only, a point in')))
a='      const applySwivel = (pl: number): number => {\n'
assert s.count(a)==1
s=s.replace(a, '      const applySwivel = (zzPl: number): number => { const zz0 = performance.now(); const zzV = applySwivel__0(zzPl); %s.__zzW?.("clearRight: a swivel try (its solve and its measure)", performance.now() - zz0); return zzV; };\n      const applySwivel__0 = (pl: number): number => {\n'%G)
a='        applySwivel(hi);\n        if (did) did.pl = hi;\n        return true;\n'
assert s.count(a)==1
s=s.replace(a, '        applySwivel(hi);\n        if (did) did.pl = hi;\n        %s\n        return true;\n'%W('clearRight ends: by the swivel (8 tries)'))
a='      let lift = 0.006;\n      for (let iter = 0; iter < 8; iter++) {\n'
assert s.count(a)==1
s=s.replace(a, a+'        const zzL0 = performance.now();\n')
a='        if (measurePen(true) <= 0) break;\n        lift += 0.008;\n      }\n      return true;\n'
assert s.count(a)==1
s=s.replace(a, '        %s.__zzW?.("clearRight: a lift try\'s solve (its measure apart)", performance.now() - zzL0);\n        if (measurePen(true) <= 0) break;\n        lift += 0.008;\n      }\n      %s\n      return true;\n'%(G, W('clearRight ends: by the lift (1 swivel try, then lifts)')))
open(p,'w').write(s)
print('pot2 hooks laid')
