# SCRATCH (B3926, a count before anything is named for the repeated askings). Laid AFTER pot_hook.py only.
# sip.ts: the box of his right arm's skin at the start of each clear and at each measure is joined into
# globalThis.__zzU. man.ts: before each asking with one more thing on a way, the thing is tried against the
# joined box of the last asking a rule would have made (the thing's reach: its box's half diagonal with the
# cushion, so its turn does not matter). Counted: askings the rule would leave out, of those the ones whose six
# numbers are NOT the asking before's (must be 0), and the ms the askings left out took.
# Undo: git checkout -- src/scenes/sal/built/man.ts src/scenes/sal/built/sip.ts
G='(globalThis as any)'
p='src/scenes/sal/built/sip.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
J='{ const zzU = %s.__zzU; if (zzU) { computePacksAABB(handRPacks, _zzBox); if (_zzBox[0]! < zzU[0]) zzU[0] = _zzBox[0]!; if (_zzBox[1]! > zzU[1]) zzU[1] = _zzBox[1]!; if (_zzBox[2]! < zzU[2]) zzU[2] = _zzBox[2]!; if (_zzBox[3]! > zzU[3]) zzU[3] = _zzBox[3]!; if (_zzBox[4]! < zzU[4]) zzU[4] = _zzBox[4]!; if (_zzBox[5]! > zzU[5]) zzU[5] = _zzBox[5]!; } }'%G
rep('const _aabbScratch = new Float64Array(6);\n', 'const _aabbScratch = new Float64Array(6);\nconst _zzBox = new Float64Array(6);\n')
rep('      computePacksAABB(handRPacks, _aabbScratch);\n', '      %s\n      computePacksAABB(handRPacks, _aabbScratch);\n'%J)
rep('      const stackBoundR = Math.hypot(stackHX, stackHZ);\n', '      const stackBoundR = Math.hypot(stackHX, stackHZ);\n      %s.__zzReach = { stack: Math.hypot(stackHX, stackHY, stackHZ), roll: Math.hypot(rollR, rollHY) };\n'%G)
rep('      const measurePen = (anyIn = false): number => {\n', '      const measurePen = (zzAny = false): number => { %s return measurePen__0(zzAny); };\n      const measurePen__0 = (anyIn = false): number => {\n'%J)
open(p,'w').write(s)
p='src/scenes/sal/built/man.ts'; s=open(p).read()
rep('        ask(undefined, _clearWas);\n',
    '        const zzFresh = (): number[] => [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];\n'
    '        %(G)s.__zzU = zzFresh();\n        ask(undefined, _clearWas);\n        let zzKept: number[] = %(G)s.__zzU;\n' % {'G':G})
rep('          ask(way.slice(0, i + 1), _clearNow);\n',
    '          const zzT = way[i]!; const zzReach = %(G)s.__zzReach as { stack: number; roll: number } | undefined;\n'
    '          const zzR = zzReach ? (zzT.id === "roll.Sal.0" ? zzReach.roll : zzReach.stack) : Infinity;\n'
    '          const zzRead = zzT.id === "roll.Sal.0" || zzT.id.startsWith("stack.Sal.") || (zzT.kind === "stack" && zzT.p[0] >= -0.45 && zzT.p[0] <= -0.04 && zzT.p[2] >= -0.46 && zzT.p[2] <= -0.12);\n'
    '          const zzApart = zzT.p[0] + zzR < zzKept[0]! || zzT.p[0] - zzR > zzKept[1]! || zzT.p[1] + zzR < zzKept[2]! || zzT.p[1] - zzR > zzKept[3]! || zzT.p[2] + zzR < zzKept[4]! || zzT.p[2] - zzR > zzKept[5]!;\n'
    '          %(G)s.__zzU = zzFresh();\n          const zzA0 = performance.now();\n'
    '          ask(way.slice(0, i + 1), _clearNow);\n'
    '          const zzMs = performance.now() - zzA0;\n'
    '          { let zz6 = true; for (let zk = 0; zk < 6; zk++) if (_clearNow[zk] !== _clearWas[zk]) zz6 = false;\n'
    '            %(G)s.__zzW?.("7: askings with one more thing on a way", zzMs);\n'
    '            if (zz6) %(G)s.__zzW?.("7: such askings answering the same six numbers as the asking before", zzMs);\n'
    '            if (!zzRead) %(G)s.__zzW?.("7: the thing is one the clear does not read (not his, not in his place)", zzMs);\n'
    '            if (zzRead && zzApart) %(G)s.__zzW?.("7: the thing is read and stands apart from every place his arm was in the asking before", zzMs);\n'
    '            if ((!zzRead || zzApart) && !zz6) %(G)s.__zzW?.("7: RULE BROKEN: left out by the rule and the six numbers differ", zzMs);\n'
    '            if (zz6 && zzRead && !zzApart) %(G)s.__zzW?.("7: same six numbers and the rule does not see it", zzMs);\n'
    '            if (zzRead && !zzApart) zzKept = %(G)s.__zzU; }\n' % {'G':G})
open(p,'w').write(s)
print('pot7 hooks laid')
