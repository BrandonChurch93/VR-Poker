# brow3d.py: the sheet's near (his right) brow as a curve in metres from F2 (x, z) and P2 (y, z), beside my skin
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0,'pipeline/heads/vince/generated'); import load
def mask(a, box):
    x0,y0,x1,y1=box; r=a[y0:y1,x0:x1].astype(int)
    m=(r.max(2)<125)&(r[:,:,0]-r[:,:,1:].min(2)<22); m=ndi.binary_fill_holes(ndi.binary_closing(ndi.binary_opening(m,iterations=1),iterations=1)); lab,n=ndi.label(m); best=None
    for k in range(1,n+1):
        ys,xs=np.where(lab==k)
        if len(ys)<150 or xs.min()<=2 or xs.max()>=x1-x0-3 or ys.max()>=y1-y0-3 or ys.min()<=2: continue
        if best is None or len(ys)>best[0]: best=(len(ys),k)
    mk=np.zeros(a.shape[:2],bool); mk[y0:y1,x0:x1]=lab==best[1]; return mk
F=np.asarray(Image.open('/tmp/vh/pack/A.png').convert('RGB'))[:,:1200]; S=np.asarray(Image.open('/tmp/vh/pack/B.png').convert('RGB'))[:,:1200]
mf=0.548384/896*1000; ms=0.436211/896*1000; Df=0.548384*110/24*1000; Ds=0.436211*110/24*1000
out={}
for side,box in (('R',(405,255,600,400)),('L',(600,255,800,400))):
    m=mask(F,box); cols=np.where(m.any(0))[0]
    fr=[]
    for c in cols:
        ys=np.where(m[:,c])[0]; fr.append(((c+0.5-600)*mf, (448-ys.min())*mf-38.666, (448-ys.max()-1)*mf-38.666))      # x (picture: + is his left), top z, bottom z
    out[side]=np.array(fr)
m=mask(S,(330,270,640,440)); cols=np.where(m.any(0))[0]
sd=np.array([((c+0.5-600)*ms, (448-np.where(m[:,c])[0].min())*ms, (448-np.where(m[:,c])[0].max()-1)*ms) for c in cols])    # picture mm from the frame's middle
np.save('/tmp/vh/brow_front_R.npy',out['R']); np.save('/tmp/vh/brow_front_L.npy',out['L']); np.save('/tmp/vh/brow_side.npy',sd)
fr=out['R'][::-1]       # from the nose end outward (x from -21 to -97)
fc=(fr[:,1]+fr[:,2])/2; ip=int(np.argmax(fr[:,1]))
print('front R: inner x',fr[0,0].round(1),'peak x',fr[ip,0].round(1),'top',fr[ip,1].round(1),'tail x',fr[-1,0].round(1),'centre z at inner, peak, tail',fc[3].round(1),fc[ip].round(1),fc[-3].round(1))
sc=(sd[:,1]+sd[:,2])/2; jp=int(np.argmax(sd[:,1]))
print('side: inner y(pic)',(sd[0,0]+56.333).round(1),'peak',(sd[jp,0]+56.333).round(1),'top(pic)',(sd[jp,1]-4).round(1),'tail',(sd[-1,0]+56.333).round(1),'centre z(pic) inner, peak, tail',(sc[3]-4).round(1),(sc[jp]-4).round(1),(sc[-3]-4).round(1))
# match: inner end to inner end, peak to peak, tail to tail; between them by the share of the way along the picture's columns
def share(n, ip): return np.r_[np.linspace(0,1,ip+1)[:-1], 1+np.linspace(0,1,n-ip)]
uf=share(len(fr),ip); us=share(len(sd),jp)
P,T,part,node=load.mine('public/assets/men/vince-head.film.glb'); mm=P*1000; sk=part==0
rows=[]
for u in (0.02,0.25,0.5,0.75,1.0,1.25,1.5,1.75,1.98):
    x=np.interp(u,uf,fr[:,0]); zt=np.interp(u,uf,fr[:,1]); zb=np.interp(u,uf,fr[:,2])
    k=Ds/(Ds+x)        # the side camera is on his right: a point at x (his right is minus) is nearer by -x
    ys=np.interp(u,us,sd[:,0])/k+56.333; zts=np.interp(u,us,sd[:,1])/k-4; zbs=np.interp(u,us,sd[:,2])/k-4
    zc=(zt+zb)/2
    s=sk&(np.abs(mm[:,0]-x)<5)&(np.abs(mm[:,2]-zc)<5)&(mm[:,1]<70); ysk=float(mm[s,1].min()) if s.any() else None
    # the skin's x at the brow's y and z (how far the brow stands off sideways)
    s2=sk&(np.abs(mm[:,1]-ys)<5)&(np.abs(mm[:,2]-zc)<5)&(mm[:,0]<0); xsk=float(mm[s2,0].min()) if s2.any() else None
    rows.append((u,round(x,1),round(zt,1),round(zb,1),'| side y',round(ys,1),'z',round(zts,1),round(zbs,1),'| my skin y there',None if ysk is None else round(ysk,1),'brow less skin',None if ysk is None else round(ys-ysk,1),'| my skin x at that y',None if xsk is None else round(xsk,1)))
for r in rows: print(*r)
