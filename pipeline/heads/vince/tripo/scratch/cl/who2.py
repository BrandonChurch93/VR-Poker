import sys; sys.path.insert(0,'/tmp/vh/fit'); sys.path.insert(0,'/tmp/vh/cl'); import lit, var, cam, numpy as np, collections
def tuck(H, toward, ring):
    P,Q=H.P,H.Q; d=np.zeros_like(Q)
    for a,fs in H.nbf.items():
        w=var.wgt(P[a,0])
        if w>0: d[a]=w*toward*(Q[sorted(fs)].mean(0)-Q[a])
    if ring:
        for a,ls in H.nbl.items(): d[a]=d[sorted(ls)].mean(0)
    return d
t='film'; H=lit.Head('/tmp/vh/fl/sh/m3/vince-head.%s.glb'%t,t)
line=H.line; shaded=(H.fac<0.5)&(H.part==0); kept=H.sb&~line&~shaded; front=(H.part==0)&~H.sb
print('line points',int(line.sum()),'of them group heads',int(H.lineg.sum()),'with front nbrs',len(H.nbf),'ring',len(H.nbl), 'grp of line pts are lineg:', bool(H.lineg[H.grp[line]].all()))
for nm,d in (('base',None),('tuck .9 ring',tuck(H,0.9,True))):
    Q=H.Q if d is None else H.Q+d[H.grp]*(H.part==0)[:,None]
    attr=np.stack([H.sb.astype(float),H.fac,(H.part==0).astype(float)],1); who,out,T=cam.raster(Q,H.tris,attr,lit.PF,lit.BOX,H.near); tint=out[...,0]>0.12; l=tint&(out[...,1]>0.5)
    x0,y0,x1,y1=lit.BX['left']; sl=(slice(y0-lit.BOX[1],y1-lit.BOX[1]),slice(x0-lit.BOX[0],x1-lit.BOX[0])); w=who[sl][l[sl]]; c=collections.Counter(); sbv=out[sl][l[sl]][:,0]
    for ti in w:
        tr=T[ti]; c[(int(front[tr].sum()),int(line[tr].sum()),int(kept[tr].sum()),int(shaded[tr].sum()))]+=1
    print(nm,int(l[sl].sum()),sorted(c.items(),key=lambda z:-z[1])[:8],'| blend of sb in lit px: under .5: %d, over .5: %d'%(int((sbv<0.5).sum()),int((sbv>=0.5).sum())),flush=True)
    if d is not None:
        mv=np.linalg.norm(d,axis=1); print('   moved group heads',int((mv>0).sum()),'most mm %.2f mean mm %.2f'%(1e3*mv.max(),1e3*mv[mv>0].mean()))
