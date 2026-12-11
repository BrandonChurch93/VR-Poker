import re,os,sys
D='/dev/shm/b6262/i/'; st=open('/tmp/k/b6013/state').read()
print('| night | tier | take, ticks read | ticks under the felt inside 600 mm | ages | lowest, mm under (age) | row (i) | exit | s |'); print('|---|---|---|---|---|---|---|---|---|')
for t in ('rough','film'):
    for s in (3,7,11,12,13,14,16,21,26,27,28,29):
        f=D+'i.%s.seed%d.txt'%(t,s)
        if not os.path.exists(f): continue
        x=open(f).read()
        m=re.search(r'ELBOW \(i\).*?keys_lost (-?\d+), "take the keys" (-?\d+) to (-?\d+), (\d+) ticks read; under the felt inside the table\'s edge \(600 mm\) on (.*)',x)
        mk=re.search(r'(✓|×) %s: night.first, seed %d: \(i\)'%(t,s),x); col={'✓':'green','×':'RED'}.get(mk.group(1)) if mk else '?'
        e=re.search(r'B6275-i %s\.%d on \w+ row \(i\) EXIT (\d+), (\d+) s'%(t,s),st)
        if not m: print('| %d | %s | no print | | | | %s | %s | %s |'%(s,t,col,e.group(1) if e else '?',e.group(2) if e else '?')); continue
        r=m.group(5); n=re.match(r'(\d+) ticks?',r); ages=re.search(r'\(ages ([^)]*)\)',r); lo=re.search(r'the lowest ([\d.]+) mm.*?age (\d+)',r)
        a=[int(v) for v in ages.group(1).split(', ')] if ages else []
        sp=[]; 
        for v in a:
            if sp and v==sp[-1][1]+1: sp[-1][1]=v
            else: sp.append([v,v])
        print('| %d | %s | %s to %s, %s | %s | %s | %s | %s | %s | %s |'%(s,t,m.group(2),m.group(3),m.group(4),n.group(1) if n else '0',', '.join('%d to %d'%(p,q) if p!=q else str(p) for p,q in sp) or 'none','%s (%s)'%lo.groups() if lo else 'none',col,e.group(1) if e else '?',e.group(2) if e else '?'))
