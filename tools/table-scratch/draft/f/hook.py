p='/tmp/wt/src/scenes/table/index.ts'
s=open(p).read()
a='''    stepBought(world, safeTick, clock);
'''
assert s.count(a)==1
s=s.replace(a,'''    countServed(things.list, safeTick);
    stepBought(world, safeTick, clock);
''')
s=s.replace('import { stepBought } from "./bought";','import { stepBought } from "./bought";\nimport { countServed } from "./zzcount";')
open(p,'w').write(s)
