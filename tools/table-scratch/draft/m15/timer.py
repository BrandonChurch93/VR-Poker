import sys
p='/tmp/wt2/src/scenes/table/letgo.ts'
s=open(p).read()
a='''      const lies = stepAlone(list, copy, clock);'''
if s.count(a)!=1:
    a='''    const lies = stepAlone(list, copy, clock);'''
assert s.count(a)==1
b='''      const T0 = performance.now(); const lies = stepAlone(list, copy, clock); ((globalThis as any).__wf ??= { step: 0 }).step += performance.now() - T0;'''
s=s.replace(a,b)
open(p,'w').write(s)
