import re,sys,glob,os
D='/dev/shm/b6262/o/'
runs=sys.argv[1:] or ['rough.11','rough.12','rough.3','rough.7','film.11','film.12']
def g(p,s,d='?'):
    m=re.search(p,s); return m.group(1) if m else d
print('| run | form | (f) bone-ticks | (g) own point-ticks | (j) any pile point-ticks | (f)+(g) | (j) | (h) row: ticks read; largest mm (age); over 60 | (h) | (i) row | (i) | sums, ages 1-96: over 60; largest after 56 mm (age) | rows exit |')
print('|---|---|---|---|---|---|---|---|---|---|---|---|---|')
for r in runs:
    t,s=r.split('.')
    for form in ('today','trial'):
        f=D+'r.%s.%s.seed%s.txt'%(form,t,s)
        if not os.path.exists(f): f=D+'r1.%s.%s.seed%s.txt'%(form,t,s)
        if not os.path.exists(f): continue
        x=open(f).read()
        fb=g(r'\(f\) bone-ticks under the top of his money (\d+)',x)
        gm=re.search(r"AGAINST HIS MONEY.*?point-ticks inside a piece (\d+), (.*?), the deepest ([\d.]+) mm",x)
        jm=re.search(r"AGAINST EVERY PILE.*?point-ticks inside a piece (\d+), (.*?), the deepest ([\d.]+) mm.*?by piece (.*)",x)
        hm=re.search(r"ELBOW \(h\).*?, (\d+) ticks read; the joint's largest step in a tick ([\d.]+) mm \(age (\d+)\); over 60 mm on (.*)",x)
        im=re.search(r"ELBOW \(i\).*?under the felt inside the table's edge \(600 mm\) on (.*)",x)
        def col(tag):
            m=re.search(r'(✓|×) %s: night.first, seed %s: \(%s\)'%(t,s,tag),x); return {'✓':'green','×':'RED'}.get(m.group(1),'?') if m else '?'
        f2=D+'r0.%s.%s.seed%s.txt'%(form,t,s); y=open(f2).read() if os.path.exists(f2) else x
        tm=re.search(r"ROWS.*?\(h\) on ages 1 to 96.*?over 60 mm on (\d+) ticks.*?largest after age 56 ([\d.]+) \(age (-?\d+)\) \| \(i\) under the felt inside the edge on (\d+) ticks",y)
        ex=g(r'B6262-t %s\.%s\.%s on \w+ rows EXIT (\d+)'%(form,t,s),open('/tmp/k/b6013/state').read())
        print('| %s %s | %s | %s | %s (%s; %s) | %s (%s; %s) | %s | %s | %s; %s (%s); %s | %s | %s | %s | %s | %s |'%(t,s,form,fb,gm.group(1) if gm else '?',gm.group(2) if gm else '',gm.group(3) if gm else '',jm.group(1) if jm else '?',jm.group(2) if jm else '',jm.group(3) if jm else '',col('f'),col('j'),hm.group(1) if hm else '?',hm.group(2) if hm else '?',hm.group(3) if hm else '?',re.sub(r' ticks? \(ages ([^)]*)\)',r': \1',hm.group(4)) if hm else '?',col('h'),im.group(1) if im else '?',col('i'),('%s; %s (%s); under felt inside %s'%tm.groups()) if tm else 'not read',ex))
        if jm and '-v' in os.environ.get('V',''): print('   by piece:',jm.group(4)[:300])
