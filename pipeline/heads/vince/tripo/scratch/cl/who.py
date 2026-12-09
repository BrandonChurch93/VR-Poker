import sys; sys.path.insert(0,'/tmp/vh/fit'); import lit, var, cam, numpy as np, collections
for t in ('film','rough'):
    H=lit.Head('/tmp/vh/fl/sh/m3/vince-head.%s.glb'%t,t)
    attr=np.stack([H.sb.astype(float),H.fac,(H.part==0).astype(float)],1); who,out,T=cam.raster(H.Q,H.tris,attr,lit.PF,lit.BOX,H.near)
    tint=out[...,0]>0.12; l=tint&(out[...,1]>0.5)
    line=H.line; shaded=(H.fac<0.5)&(H.part==0); kept=H.sb&~line&~shaded; front=(H.part==0)&~H.sb
    for k,(x0,y0,x1,y1) in lit.BX.items():
        sl=(slice(y0-lit.BOX[1],y1-lit.BOX[1]),slice(x0-lit.BOX[0],x1-lit.BOX[0])); w=who[sl][l[sl]]; c=collections.Counter()
        for ti in w:
            tr=T[ti]; c[(int(front[tr].sum()),int(line[tr].sum()),int(kept[tr].sum()),int(shaded[tr].sum()))]+=1
        print(t,k,int(l[sl].sum()),'by (front,line,kept,shaded):',sorted(c.items(),key=lambda z:-z[1])[:8],flush=True)
        # how far the lit px's triangles' points stand from the middle at rest and whether they go with the jaw
        pts=np.unique(T[np.unique(w)].ravel()) if len(w) else np.array([],int)
        if len(pts): print('   rest |x| mm %.1f..%.1f, jawOpen dy mm %.1f..%.1f, of kept points: %d, |x| %.1f..%.1f'%(1e3*np.abs(H.P[pts,0]).min(),1e3*np.abs(H.P[pts,0]).max(),1e3*H.J[pts,1].min(),1e3*H.J[pts,1].max(),int(kept[pts].sum()),*( (1e3*np.abs(H.P[pts[kept[pts]],0]).min(),1e3*np.abs(H.P[pts[kept[pts]],0]).max()) if kept[pts].any() else (0,0))))
