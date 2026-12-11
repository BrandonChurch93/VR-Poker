import re,math
runs=[('rough',3),('rough',7),('rough',11),('rough',12),('film',7)]
L=[]
for t,s in runs:
    L.append(f'\n### {t} night {s}\n'); L.append('| age | elbow out / over felt | wrist out / over felt | hold out / over felt | forearm\'s line over the rail\'s top at 600 out / at 517 out | turn: clip / rig / drawn | skin lowest over rail\'s top (at mm out) | old count |'); L.append('|---|---|---|---|---|---|---|---|')
    for l in open(f'/dev/shm/b6194/r/r.rule0.{t}.seed{s}.txt'):
        m=re.search(r'age (\d+) ',l)
        if not m: continue
        age=int(m.group(1))
        if age>32: continue
        P={k:[float(x) for x in re.search(k+r' (-?[\d.]+),(-?[\d.]+),(-?[\d.]+)',l).groups()] for k in 'SEWH'}
        out=lambda p: math.hypot(p[0],p[2]); ov=lambda p: p[1]-740
        E,W=P['E'],P['W']
        def line(r):
            # point on E-W segment at radius r (search)
            best=None
            for i in range(0,1001):
                f=i/1000; x=[W[k]+(E[k]-W[k])*f for k in range(3)]
                d=abs(out(x)-r)
                if best is None or d<best[0]: best=(d,x[1])
            return f'{best[1]-752:.1f}' if best[0]<1 else 'none'
        tc=re.search(r'turn clip (\S+) rig (\S+) .*? drawn (\S+)',l)
        sk=re.search(r'lowrail (\S+) lowfelt (\S+) underfelt (\d+) lowat (\S+)',l)
        L.append(f'| {age} | {out(E):.0f} / {ov(E):.1f} | {out(W):.0f} / {ov(W):.1f} | {out(P["H"]):.0f} / {ov(P["H"]):.1f} | {line(600)} / {line(517)} | {tc.group(1)} / {tc.group(2)} / {tc.group(3)} | {sk.group(1)} ({sk.group(4)}) | {sk.group(3)} |')
open('/tmp/k/b6220/wayin.md','w').write('\n'.join(L)+'\n'); print('\n'.join(L))
