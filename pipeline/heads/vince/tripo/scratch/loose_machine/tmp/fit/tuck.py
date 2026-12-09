import sys; sys.path.insert(0,'/tmp/vh/fit'); import lit, var, numpy as np
def move(H, cap=0.0007, ring=True, back=0.0):
    P,Q,J=H.P,H.Q,H.J; d=np.zeros_like(Q)
    for a,fs in H.nbf.items():
        fs=sorted(fs); c=Q[fs].mean(0); v=c-Q[a]; L=np.linalg.norm(v)
        w=1.0 if J[a,1]>-0.004 else var.wgt(P[a,0])
        if L<=0 or w<=0: continue
        d[a]=w*(v/L*min(cap,L)+np.array([0,0,-back]))
    if ring:
        for a,ls in H.nbl.items(): d[a]=d[sorted(ls)].mean(0)
    return d
if __name__=='__main__':
    for t in ('film','rough'):
        H=lit.Head('/tmp/vh/fl/sh/m3/vince-head.%s.glb'%t,t); o0,s0,t0=H.draw(); print(t,'base',o0,flush=True)
        for kw in (dict(cap=0.0007),dict(cap=0.0007,ring=False),dict(cap=0.0015),dict(cap=0.0007,back=0.001)):
            o,s,tt=H.draw(move(H,**kw)); print(t,kw,o,'outline shift px: all skin %.1f, skin before the line %.1f'%(lit.outline_shift(s0|t0,s|tt),lit.outline_shift(s0,s)),flush=True)
