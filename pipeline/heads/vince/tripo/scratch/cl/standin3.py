import sys; sys.path.insert(0,'/tmp/vh/fit'); import lit, var, numpy as np
def move(H, backM, outM=0.33, cornersOnly=False):
    P,Q,J=H.P,H.Q,H.J; d=np.zeros_like(Q)
    for a in np.nonzero(H.lineg)[0]:
        up=J[a,1]>-0.004; w=1.0 if (up and not cornersOnly) else var.wgt(P[a,0])
        if w>0: d[a]=w*backM*np.array([0.0 if up else outM*np.sign(P[a,0]),0.0,-1.0])
    for a,ls in H.nbl.items(): d[a]=d[sorted(ls)].mean(0)
    return d
for t in ('film','rough'):
    H=lit.Head('/tmp/vh/fl/sh/m3/vince-head.%s.glb'%t,t); o0,s0,t0=H.draw(); print(t,'base',o0,flush=True)
    for kw in (dict(backM=0.002),dict(backM=0.005,cornersOnly=True),dict(backM=0.009,cornersOnly=True),dict(backM=0.009,outM=1.0,cornersOnly=True)):
        o,s,tt=H.draw(move(H,**kw)); print(t,kw,o,'outline shift px: all skin %.1f, skin before the line %.1f'%(lit.outline_shift(s0|t0,s|tt),lit.outline_shift(s0,s)),flush=True)
