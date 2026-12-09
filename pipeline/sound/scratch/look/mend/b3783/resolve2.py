# The joiner's merge of the upper line (e568d02a) with the sound's 113a7c84: the one conflict, in the waiting
# loop of `sync` in src/sound/player.ts. Both sides are kept: the line's trial for a late sound with no key
# (B3520 (4)), and the sound's wait for the held line before, with the held line's start at its first sample.
p='src/sound/player.ts'
s=open(p).read()
a=s.index('<<<<<<< HEAD\n'); m=s.index('=======\n',a); e='>>>>>>> origin/agent/pipeline-sound\n'; b=s.index(e,m)
head=s[a+len('<<<<<<< HEAD\n'):m]
old='        if (begin(row, isOnDemand ? 0 : waitedTicks)) waiting.delete(key);\n        else if (!canCome(row)) {\n'
assert head.endswith(old), head[-300:]
first=('        // A line that waits for the held line before it (the tail, see `play`) is not started before its tick.\n'
       '        const since = notBefore.get(key);\n'
       '        if (since !== undefined) {\n'
       '          if (since > world.tick) continue;\n'
       '          // Its wait for the line is over: from here on it waits for nothing but its file.\n'
       '          notBefore.delete(key);\n'
       '        }\n')
new=('        // A held line starts at its own first sample (the trial of B3745 (2)); a held loop or piece of music\n'
     '        // joins the night at the place it has come to, as before.\n'
     '        if (begin(row, isOnDemand ? 0 : waitedTicks, !isOnDemand && row.kind === "line")) {\n'
     '          waiting.delete(key);\n'
     '          notBefore.delete(key);\n'
     '        } else if (!canCome(row)) {\n')
s=s[:a]+first+head[:-len(old)]+new+s[b+len(e):]
assert '<<<<<<<' not in s and '>>>>>>>' not in s
open(p,'w').write(s)
