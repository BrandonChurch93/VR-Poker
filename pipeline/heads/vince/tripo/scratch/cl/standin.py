import sys; sys.path.insert(0,'/tmp/vh/fit'); import lit, var, numpy as np
def move(H, toward):
    P,Q=H.P,H.Q; d=np.zeros_like(Q); ring={}
    for a,ls in H.nbl.items():
        for l in ls: ring.setdefault(l,set()).add(a)
    for a,rs in ring.items():
        w=var.wgt(P[a,0])
        if w>0: d[a]=w*toward*(Q[sorted(rs)].mean(0)-Q[a])
    return d
for t in ('film','rough'):
    H=lit.Head('/tmp/vh/fl/sh/m3/vince-head.%s.glb'%t,t); o0,s0,t0=H.draw(); print(t,'base',o0,flush=True)
    for tw in (0.5,0.85):
        o,s,tt=H.draw(move(H,tw)); print(t,tw,o,'outline shift px: all skin %.1f, skin before the line %.1f'%(lit.outline_shift(s0|t0,s|tt),lit.outline_shift(s0,s)),flush=True)
