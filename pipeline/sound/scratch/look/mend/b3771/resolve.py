import re,io
p='src/sound/player.ts'
s=open(p).read()
a=s.index('<<<<<<< HEAD\n'); m=s.index('=======\n',a); b=s.index('>>>>>>> 19bec3c093ea46af17431d8622b200f439b15903\n',m)
head=s[a+len('<<<<<<< HEAD\n'):m]
old='        if (begin(row, isOnDemand ? 0 : waitedTicks)) waiting.delete(key);\n'
assert head.endswith(old)
new=('        // A held line starts at its own first sample (the trial of B3745 (2)); a held loop or piece of music\n'
     '        // joins the night at the place it has come to, as before.\n'
     '        if (begin(row, isOnDemand ? 0 : waitedTicks, !isOnDemand && row.kind === "line")) waiting.delete(key);\n')
s=s[:a]+head[:-len(old)]+new+s[b+len('>>>>>>> 19bec3c093ea46af17431d8622b200f439b15903\n'):]
open(p,'w').write(s)
