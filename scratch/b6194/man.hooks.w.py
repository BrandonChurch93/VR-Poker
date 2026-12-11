# B6194 (4), the roll's paper (W1): ONE hook in the keys' part of man.ts, laid in the working tree alone: the keys' plan is handed to
# the test's own function, which may return another plan. With no function set the plan is today's. keys.ts is not touched.
# Run from the repo's root; put back by: git checkout -- src/scenes/sal/built/man.ts
p="src/scenes/sal/built/man.ts"; s=open(p).read()
a="          const keysPlan = keysPlanAt(keysMove, keysTick, serveRig.measureRestShoulders(), [restHoldV.x, restHoldV.y, restHoldV.z], serveRig.palmReachM);\n"
assert s.count(a)==1
b=("          const b6194rs = serveRig.measureRestShoulders();\n"
   "          const b6194p0 = keysPlanAt(keysMove, keysTick, b6194rs, [restHoldV.x, restHoldV.y, restHoldV.z], serveRig.palmReachM);\n"
   "          // eslint-disable-next-line @typescript-eslint/no-explicit-any\n"
   "          const keysPlan = (b6194p0 && (globalThis as any).__b6194p?.(b6194p0, keysMove, keysTick, b6194rs, [restHoldV.x, restHoldV.y, restHoldV.z], serveRig.palmReachM)) || b6194p0;\n")
open(p,"w").write(s.replace(a,b))
