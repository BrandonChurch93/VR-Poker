import sys,re,collections
for p in sys.argv[1:]:
    rows=[]
    for l in open(p,errors='replace'):
        l=re.sub(r'\x1b\[[0-9;]*m','',l)
        m=re.match(r'SEEDS8 seed (\d+) \| cutter (\d+) .*? \| over the bar \d+ \| furthest over own: R (.*?); L (.*?) \| largest',l)
        if not m: continue
        for h,t in (('R',m.group(3)),('L',m.group(4))):
            q=re.match(r'sal\.action\.(sip\.\d) cut at step (\d+), hand_. ([\d.]+) mm \(own ([\d.]+)\), (\d+) after, ([\d.]+) over',t)
            rows.append((float(q.group(6)),h,int(m.group(1)),int(m.group(2))+1,q.group(1),int(q.group(2)),int(q.group(5)),float(q.group(3)),float(q.group(4))))
    rows.sort(reverse=True)
    print(p, len(rows),'prints')
    c=collections.Counter((r[0],r[1],r[4],r[5],r[6]) for r in rows if r[0]>=50)
    for k,v in sorted(c.items(),reverse=True)[:14]: print('  over own %.1f hand_%s %s cut at %d, %d after: %d (seed,cutter) pairs'%(k+(v,)))
    for r in rows[:6]: print('  top: %.1f hand_%s seed %d cutter %d %s cut at %d, %d after, %.1f mm own %.1f'%r)
