p='pipeline/sound/looks.mjs'
s=open(p).read()
old='''  const lines = [`sayings ${sayings.length}, rows'''
assert s.count(old)==1
i=s.index(old); j=s.index('\n',i)
line=s[i:j]
assert line.endswith('`];'), line[-40:]
new=line[:-3]+'''; the body's laugh read by ${{ laughWholeAt: "the men's laughWholeAt on every tick", action: 'the runs of the action "laugh"', mixed: "BOTH (some sayings by laughWholeAt, some by the action): not one count" }[readingOf(sayings)]}`];'''
s=s[:i]+new+s[j:]
open(p,'w').write(s)
