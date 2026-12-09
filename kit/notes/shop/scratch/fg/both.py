import numpy as np, sys, os
W,H=1360,765
rd=lambda p: np.fromfile(p,dtype=np.uint8).reshape(H,W,3).astype(float)
lum=lambda a: 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
wall=np.zeros((H,W),bool); wall[120:261,850:1051]=True
for tier in sys.argv[1].split(','):
    S='/dev/shm/gp/smoke/stand.%s.%s.rgb'
    r={k:rd(S%(tier,k)) for k in ['t','ts','0','1','n','g','s']}
    T='/dev/shm/gp/fw2e/after.%s.%s.rgb'
    a={k:rd(T%(tier,k)) for k in '0n1p'}
    cl=(r['1'][...,1]>r['1'][...,0])&(r['ts'][...,1]>r['ts'][...,0])
    print(f"[{tier}] cloth px in both draws {int(cl.sum())}; the trial's no-flare draw against this run's: {int((a['1']!=r['1']).any(axis=2).sum())} px differ")
    def c(nm,x,y):
        d=lum(x)-lum(y); up=d>=8
        print(f"  {nm}: frame {int(up.sum())}, cloth {int((up&cl).sum())}, wall {int((up&wall).sum())}; mean lift frame {d.mean():+.2f} cloth {d[cl].mean():+.2f} wall {d[wall].mean():+.2f}")
    c("room's own smoke, tick 60",r['t'],r['ts'])
    c("room's own smoke, tick 950",r['0'],r['s'])
    c("flare's haze as it stands",r['0'],r['n'])
    c("flare's haze+glare as it stands",r['0'],r['g'])
    c("whole flare as it stands",r['0'],r['1'])
    c("flare's haze, trial",a['0'],a['n'])
    c("flare's puffs, trial",a['0'],a['p'])
    c("whole flare, trial",a['0'],a['1'])
