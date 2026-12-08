# SCRATCH hook for zz.befores.test.ts (the lead's B3649): the cap and the keep of `befores` read from a global.
# Run from the repo's root; undo with: git checkout -- src/scenes/sal/puppet/system.ts
p='src/scenes/sal/puppet/system.ts'; s=open(p).read()
a='    if (list.length >= BEFORES_MOST) break;\n'
assert s.count(a)==1
s=s.replace(a,'    if (list.length >= ((globalThis as any).__zzMost ?? BEFORES_MOST)) break;\n')
a='beforesAfterStart([s.before, ...s.befores], T, k, ch.beforesKeepSteps)'
assert s.count(a)==1
s=s.replace(a,'beforesAfterStart([s.before, ...s.befores], T, k, (globalThis as any).__zzKeep ?? ch.beforesKeepSteps)')
open(p,'w').write(s)
