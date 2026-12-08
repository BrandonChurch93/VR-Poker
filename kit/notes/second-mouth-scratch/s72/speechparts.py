# SCRATCH speechparts.py <shape json> <names...>: in the head file's own frame (x his left, y up, z forward, mm), at the named shape: by 8 mm band of x across the mouth,
# the upper lip's lowest front point, the upper row's lower edge and front, the lower lip's highest front point, the lower row's tops and front
import numpy as np, json, sys
sys.path.insert(0,'/tmp/s72'); from glb import mesh, load
sh=json.loads(sys.argv[1])
def posed(p,name,idx):
    j,_=load(p); m=mesh(p,name); names=m['names'] or j['meshes'][idx].get('extras',{}).get('targetNames',[]); L=m['P'].copy()
    for k,v in sh.items():
        if k in names and v: L+=v*m['T'][names.index(k)]
    return m,L,names
for f in sys.argv[2:]:
    p='/tmp/hd/%s.rough.glb'%f; h,L,hn=posed(p,'head',2); tu,TU,un=posed(p,'teeth_upper',3); tl,TL,ln=posed(p,'teeth_lower',4)
    P=h['P']; pt=h['part']; skin=(pt==0)|(pt==6)
    jd=h['T'][hn.index('jawOpen')][:,1]; jf=jd/jd[skin].min()   # share of the chin's own drop at jawOpen: the lower lip goes with the jaw, the upper does not
    print(f,'shape',sh,'| teeth_upper shapes',un,'| teeth_lower shapes moved here',[k for k in sh if k in ln])
    print('  x band | upper lip lowest y (z) | upper row low edge y, top y, front z | lip covers the row edge by mm (plus: covered) | lower lip highest y (z) | lower row tops y, front z | lower lip over the lower tops by mm | opening lip to lip mm')
    for x0 in range(-24,24,8):
        b=(P[:,0]*1000>=x0)&(P[:,0]*1000<x0+8)&skin&(P[:,2]>0.012)
        up=b&(jf<0.15)&(P[:,1]>-0.095)&(P[:,1]<-0.06); lo=b&(jf>0.6)&(P[:,1]>-0.115)
        iu=np.where(up)[0][L[up,1].argmin()]; il=np.where(lo)[0][L[lo,1].argmax()]
        mt=(TU[:,0]*1000>=x0)&(TU[:,0]*1000<x0+8); ml=(TL[:,0]*1000>=x0)&(TL[:,0]*1000<x0+8)
        ue=TU[mt,1].min(); utop=TU[mt,1].max(); uz=TU[mt,2].max(); lt=TL[ml,1].max(); lz=TL[ml,2].max()
        print('  %4d..%3d | %.1f (%.1f) | %.1f, %.1f, %.1f | %+.1f | %.1f (%.1f) | %.1f, %.1f | %+.1f | %.1f'%(x0,x0+8,L[iu,1]*1000,L[iu,2]*1000,ue*1000,utop*1000,uz*1000,(ue-L[iu,1])*1000,L[il,1]*1000,L[il,2]*1000,lt*1000,lz*1000,(L[il,1]-lt)*1000,(L[iu,1]-L[il,1])*1000))
