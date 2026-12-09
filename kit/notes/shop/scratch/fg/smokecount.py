import numpy as np, sys, os
W,H=1360,765
def rd(p):
    return np.fromfile(p,dtype=np.uint8).reshape(H,W,3).astype(np.float64)
def lum(a): return 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
def masks(base):
    g=base[...,1]>base[...,0]
    c=g.copy()
    for dy in range(-2,3):
        for dx in range(-2,3):
            c&=np.roll(np.roll(g,dy,0),dx,1)
    wall=np.zeros((H,W),bool); wall[120:261,850:1051]=True
    return g,c,wall
def count(name,a,b,g,c,wall,lvl=8):
    d=lum(a)-lum(b)
    up=d>=lvl; dn=d<=-lvl
    def f(m): return f"{int((up&m).sum())} up, {int((dn&m).sum())} down of {int(m.sum())}"
    allm=np.ones((H,W),bool)
    print(f"{name}: frame {f(allm)}; cloth(G>R) {f(g)}; cloth(5x5) {f(c)}; far wall box {f(wall)}; mean Lum lift frame {d.mean():+.2f}, cloth {d[g].mean():+.2f}, wall {d[wall].mean():+.2f}")
    return d
S='/dev/shm/gp/smoke/stand.%s.%s.rgb'
for tier in sys.argv[1].split(','):
    if not os.path.exists(S%(tier,'s')): print('no',tier); continue
    r={k:rd(S%(tier,k)) for k in ['t','ts','0','1','n','g','s']}
    g,c,wall=masks(r['1'])
    g60,c60,_=masks(r['ts'])
    print(f"[{tier}] cloth px at tick 950 (G>R in the no-flare draw) {int(g.sum())}; at tick 60 (G>R with the room's smoke out) {int(g60.sum())}")
    for lvl in (8,2):
        print(f" -- by {lvl} levels of Lum or more")
        count(f"[{tier}] A the room's own smoke, tick 60 before the strike (t against ts)",r['t'],r['ts'],g60,c60,wall,lvl)
        count(f"[{tier}] B the room's own smoke, tick 950 with the flare burning (0 against s)",r['0'],r['s'],g,c,wall,lvl)
        count(f"[{tier}] C the flare's haze alone, as it stands (0 against n)",r['0'],r['n'],g,c,wall,lvl)
        count(f"[{tier}] D the flare's haze and glare, as it stands (0 against g)",r['0'],r['g'],g,c,wall,lvl)
        count(f"[{tier}] E the glare alone, as it stands (n against g)",r['n'],r['g'],g,c,wall,lvl)
        count(f"[{tier}] F the whole flare, as it stands (0 against 1)",r['0'],r['1'],g,c,wall,lvl)
    # trial's haze alone, from the trial's kept draws
    T='/dev/shm/gp/fw2e/after.%s.%s.rgb'
    if os.path.exists(T%(tier,'n')):
        a0,an,ag,a1=rd(T%(tier,'0')),rd(T%(tier,'n')),rd(T%(tier,'g')),rd(T%(tier,'1'))
        for lvl in (8,2):
            print(f" -- the trial, by {lvl}")
            count(f"[{tier}] G the trial's haze alone (0 against n)",a0,an,g,c,wall,lvl)
            count(f"[{tier}] H the trial's haze and glare (0 against g)",a0,ag,g,c,wall,lvl)
    b0=rd('/dev/shm/gp/fw2e/before.%s.0.rgb'%tier); print(f"[{tier}] px differing, this run's 0 against the kept before.0: {int((b0!=r['0']).any(axis=2).sum())}")
    bt=rd('/dev/shm/gp/fw2e/before.%s.t.rgb'%tier); print(f"[{tier}] px differing, this run's t against the kept before.t: {int((bt!=r['t']).any(axis=2).sum())}")
