# B6194 (4), row (h)'s paper: three printing hooks in the keys' part of man.ts, laid in the working tree alone.
# Run from the repo's root; put back by: git checkout -- src/scenes/sal/built/man.ts
p="src/scenes/sal/built/man.ts"; s=open(p).read()
h='(globalThis as { __b6194?: (w: string) => void }).__b6194?.'
a="        keysUpperR.getWorldPosition(_kSh);\n"
b="        serveRig.applyArm(servePlan, () => wristGuard.apply());\n        root.updateMatrixWorld(true);\n        // B5551 (1), scratch"
c="        keysHandOver(keysUpperR, keysForeR, keysHandR, keysCupR, body.holds.R, wx, wy, wz, wx - _kSh.x, wz - _kSh.z, kw, () => wristGuard.apply());\n        root.updateMatrixWorld(true);\n"
for x in (a,b,c): assert s.count(x)==1, x[:50]
s=s.replace(a,a+"        "+h+'("clip");\n')
s=s.replace(b,b.replace("        // B5551 (1), scratch","        "+h+'("rig");\n        // B5551 (1), scratch'))
s=s.replace(c,c+"        "+h+'("over");\n')
open(p,"w").write(s)
