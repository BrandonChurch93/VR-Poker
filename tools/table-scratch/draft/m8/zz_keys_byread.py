import re,sys,glob,statistics as st
reads=[]
for f in sorted(glob.glob(sys.argv[1])):
    t=re.sub(r'\x1b\[[0-9;]*m','',open(f).read())
    for l in t.split('\n'):
        if l.startswith('ZZ seed'):
            m=re.match(r'ZZ seed (\d+) \(([^)]*)\) read (\d+): worst ([\d.]+) at (\d+);',l)
            d=dict(seed=m.group(1),at=m.group(2),r=int(m.group(3)),worst=float(m.group(4)))
            for what in ('goal','way','leave'):
                g=re.search(what+r' tick (\d+): step ([\d.]+) ms',l); d[what]=float(g.group(2))
            reads.append(d)
def line(sel,name):
    for r in range(1,10):
        rs=[d for d in reads if d['r']==r and sel(d)]
        if not rs: continue
        s=f"{name} read {r} (n {len(rs)}): "
        for what in ('goal','way','leave','worst'):
            v=[d[what] for d in rs]
            s+=f"{what} mid {st.median(v):.2f} over {sum(1 for x in v if x>2.0)}; "
        print(s)
line(lambda d:d['seed']=='1987' and d['at']=='0.44,0','first line')
line(lambda d:not(d['seed']=='1987' and d['at']=='0.44,0'),'other seven')
