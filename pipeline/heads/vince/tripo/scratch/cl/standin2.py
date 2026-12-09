import sys; sys.path.insert(0,'/tmp/vh/fit'); import lit, var, numpy as np
def move(H, toward, ring=False, corners=True):
    P,Q=H.P,H.Q; d=np.zeros_like(Q)
    for a,fs in H.nbf.items():
        w=var.wgt(P[a,0]) if corners else 1.0
        if w>0: d[a]=w*toward*(Q[sorted(fs)].mean(0)-Q[a])
    if ring:
        for a,ls in H.nbl.items(): d[a]=d[sorted(ls)].mean(0)
    return d
for t in ('film','rough'):
    H=lit.Head('/tmp/vh/fl/sh/m3/vince-head.%s.glb'%t,t); o0,s0,t0=H.draw(); print(t,'base',o0,flush=True)
    for kw in (dict(toward=0.5),dict(toward=0.9),dict(toward=0.9,ring=True)):
        o,s,tt=H.draw(move(H,**kw)); print(t,kw,o,'outline shift px: all skin %.1f, skin before the line %.1f'%(lit.outline_shift(s0|t0,s|tt),lit.outline_shift(s0,s)),flush=True)
