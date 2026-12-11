# B6166 (3): the one printing line, laid in the working tree alone. Run from the repo's root; put back by: git checkout -- src/scenes/sal/built/man.ts
p="src/scenes/sal/built/man.ts"; s=open(p).read()
o="        liftBlendClearance(servePlan.side);\n"
assert s.count(o)==1
h='(globalThis as { __b6166?: (w: string) => void }).__b6166?.'
open(p,"w").write(s.replace(o,"        "+h+'("before"); liftBlendClearance(servePlan.side); '+h+'("after");\n'))
