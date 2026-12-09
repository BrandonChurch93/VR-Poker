import numpy as np, sys
from PIL import Image
D=np.load('/home/user/workspace/VR-Poker/out/work/vince_head/head.npz',allow_pickle=True)
V=D['verts']; part=D['part']; P=D['polys']
skin=part=='skin'
tr=[]
for p in P:
    p=[i for i in p if i>=0]
    if not skin[p[0]]: continue
    for k in range(1,len(p)-1): tr.append((p[0],p[k],p[k+1]))
tr=np.array(tr)
c=V[tr].mean(1)
m=(np.abs(c[:,0])<0.045)&(c[:,2]>-0.1)&(c[:,2]<-0.03)&(c[:,1]<0.0)
tr=tr[m]
def depth(ax_u,ax_v,ax_d,sign,ur,vr,res=0.00025):
    W=int((ur[1]-ur[0])/res); H=int((vr[1]-vr[0])/res)
    Z=np.full((H,W),np.inf)
    for t in tr:
        a,b,c_=V[t]
        us=np.array([a[ax_u],b[ax_u],c_[ax_u]]); vs=np.array([a[ax_v],b[ax_v],c_[ax_v]]); ds=sign*np.array([a[ax_d],b[ax_d],c_[ax_d]])
        i0=max(0,int((us.min()-ur[0])/res)); i1=min(W-1,int((us.max()-ur[0])/res)+1)
        j0=max(0,int((vs.min()-vr[0])/res)); j1=min(H-1,int((vs.max()-vr[0])/res)+1)
        if i1<i0 or j1<j0: continue
        uu,vv=np.meshgrid(ur[0]+(np.arange(i0,i1+1)+.5)*res, vr[0]+(np.arange(j0,j1+1)+.5)*res)
        den=(vs[1]-vs[2])*(us[0]-us[2])+(us[2]-us[1])*(vs[0]-vs[2])
        if abs(den)<1e-14: continue
        l0=((vs[1]-vs[2])*(uu-us[2])+(us[2]-us[1])*(vv-vs[2]))/den
        l1=((vs[2]-vs[0])*(uu-us[2])+(us[0]-us[2])*(vv-vs[2]))/den
        l2=1-l0-l1
        ins=(l0>=0)&(l1>=0)&(l2>=0)
        d=l0*ds[0]+l1*ds[1]+l2*ds[2]
        sub=Z[j0:j1+1,i0:i1+1]
        sub[ins]=np.minimum(sub[ins],d[ins])
    return Z
Zf=depth(0,2,1,1,(-0.045,0.045),(-0.1,-0.03))   # front: nearest y (most negative)
np.save('/tmp/vh/nose_front.npy',Zf)
def img(Z,name,lo=None,hi=None):
    z=Z.copy(); ok=np.isfinite(z)
    lo=np.nanmin(z[ok]) if lo is None else lo; hi=np.nanmax(z[ok]) if hi is None else hi
    g=np.clip((z-lo)/(hi-lo),0,1); g[~ok]=1
    # shade by gradient
    gy,gx=np.gradient(np.where(ok,z,hi))
    sh=np.clip(0.6-gx*800*0.3-gy*800*0.5,0,1)
    im=Image.fromarray((sh[::-1]*255).astype(np.uint8)).resize((Z.shape[1]*3,Z.shape[0]*3))
    im.save(name)
img(Zf,'/tmp/vh/nose_front.png')
# profiles across the slit: y along x at several z
for z in (-0.05,-0.055,-0.06,-0.065,-0.07,-0.075,-0.08):
    j=int((z+0.1)/0.00025)
    row=Zf[j]
    xs=np.arange(len(row))*0.00025-0.045
    sel=(xs>0)&(xs<0.04)
    print(int(z*1000), ' '.join('%4.0f'%(v*1000) if np.isfinite(v) else '   .' for v in row[sel][::8]))
