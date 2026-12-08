# SCRATCH (B3926, the last counts of the print). Laid AFTER pot_hook.py, pot2_hook.py and pot3_hook.py:
# (a) sip.ts's measurePen: of the points placed, how many fall outside the boxes' union by their height alone;
# (b) man.ts section 7: of the askings with one more thing on a way, how many answer the same six numbers as
#     the asking before, and how many the same first three (the first clear's).
# Undo: git checkout -- src/scenes/sal/built/man.ts src/scenes/sal/built/sip.ts
G='(globalThis as any)'
p='src/scenes/sal/built/sip.ts'; s=open(p).read()
a='            zzC[2]++;\n'
b='            if (wx < minX || wx > maxX || wy < minY || wy > maxY || wz < minZ || wz > maxZ) continue;\n'
assert s.count(b+a)==1
s=s.replace(b+a, '            if (wy < minY || wy > maxY) zzC[4]++;\n'+b+a)
assert s.count('const zzC = [0, 0, 0, 0];')==1
s=s.replace('const zzC = [0, 0, 0, 0];','const zzC = [0, 0, 0, 0, 0];')
a='%s.__zzW?.(`measure count, ${zzK}: turns of a point into a stack\'s box`, zzC[3]);'%G
assert s.count(a)==1
s=s.replace(a, a+' %s.__zzW?.(`measure count, ${zzK}: points outside the union by height alone`, zzC[4]);'%G)
open(p,'w').write(s)
p='src/scenes/sal/built/man.ts'; s=open(p).read()
a='          ask(way.slice(0, i + 1), _clearNow);\n'
assert s.count(a)==1
s=s.replace(a, a+'          { let zz3 = true, zz6 = true; for (let zk = 0; zk < 6; zk++) if (_clearNow[zk] !== _clearWas[zk]) { zz6 = false; if (zk < 3) zz3 = false; } %s.__zzW?.("7: askings with one more thing on a way", 0); if (zz6) %s.__zzW?.("7: such askings answering the same six numbers as the asking before", 0); if (zz3) %s.__zzW?.("7: such askings answering the same first three numbers", 0); if (_clearNow[0] === 0) %s.__zzW?.("7: such askings finding his arm in nothing", 0); }\n'%(G,G,G,G))
open(p,'w').write(s)
print('pot4 hooks laid')
