import numpy as np, sys
d=np.load('out/work/vince_head/head.npz',allow_pickle=True)
V=d['verts']*1e3; part=d['part']; sk=part=='skin'
R=d['shape_eyeLookDownRight']*1e3*0.12; L=d['shape_eyeLookDownLeft']*1e3*0.12
V=V+R+L
out=[]
for x0 in list(range(-84,-22,6))+list(range(24,86,6)):
    m=sk&(np.abs(V[:,0]-x0)<1.6)&(V[:,2]<-3)&(V[:,2]>-36)
    zs=np.arange(-35,-3,1.0); prof=[]
    for z in zs:
        mm=m&(np.abs(V[:,2]-z)<0.9)
        prof.append(V[mm,1].min() if mm.any() else np.nan)
    prof=np.array(prof)
    # hull: lower convex envelope in (z, y) where smaller y is forward
    ok=~np.isnan(prof); zz=zs[ok]; pp=prof[ok]
    # forward hull = lower hull of (z,y)
    hull=[]
    for p in zip(zz,pp):
        while len(hull)>=2 and (hull[-1][1]-hull[-2][1])*(p[0]-hull[-2][0]) >= (p[1]-hull[-2][1])*(hull[-1][0]-hull[-2][0]): hull.pop()
        hull.append(p)
    hz=np.array([h[0] for h in hull]); hy=np.array([h[1] for h in hull])
    gap=pp-np.interp(zz,hz,hy)
    i=int(np.argmax(gap))
    print('x %4d valley at z %5.1f depth %.1f mm | '%(x0,zz[i],gap[i])+' '.join('%.0f:%.1f'%(a,b) for a,b in zip(zz,pp)))
