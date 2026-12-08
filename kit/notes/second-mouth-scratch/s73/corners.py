# SCRATCH corners.py <names...>: in the head file's frame (x his left, mm), at the laugh's shape (/tmp/hd/shapes.json): the skin's two mouth corners (where the opening lip to lip closes, by 1 mm bands of x),
# how far each corner's own skin point moved in x from rest, the upper row's two ends at rest and at the laugh, and the space from each end of the row to the skin's corner
import numpy as np, json, sys
sys.path.insert(0,'/tmp/s72'); from glb import mesh, load
sh=json.load(open('/tmp/hd/shapes.json'))
def posed(p,name,idx,s):
    j,_=load(p); m=mesh(p,name); names=m['names'] or j['meshes'][idx].get('extras',{}).get('targetNames',[]); L=m['P'].copy()
    for k,v in s.items():
        if k in names and v: L+=v*m['T'][names.index(k)]
    return m,L,names
for f in sys.argv[1:]:
    p='/tmp/hd/%s.rough.glb'%f; h,L,hn=posed(p,'head',2,sh); tu,TU,un=posed(p,'teeth_upper',3,sh)
    P=h['P']; pt=h['part']; skin=(pt==0)|(pt==6)
    jd=h['T'][hn.index('jawOpen')][:,1]; jf=jd/jd[skin].min()
    front=skin&(L[:,2]>0.005)
    op={}
    for x0 in range(-45,45):
        b=(L[:,0]*1000>=x0)&(L[:,0]*1000<x0+1)&front
        up=b&(jf<0.15)&(P[:,1]>-0.100)&(P[:,1]<-0.06); lo=b&(jf>0.6)&(P[:,1]>-0.115)
        if up.sum()==0 or lo.sum()==0: continue
        iu=np.where(up)[0][L[up,1].argmin()]; il=np.where(lo)[0][L[lo,1].argmax()]
        op[x0]=((L[iu,1]-L[il,1])*1000,iu,il)
    xs=sorted(op); openx=[x for x in xs if op[x][0]>1.0]
    xr,xl=min(openx),max(openx)+1   # his right corner (x<0), his left corner
    r0,r1=tu['P'][:,0].min()*1000,tu['P'][:,0].max()*1000; l0,l1=TU[:,0].min()*1000,TU[:,0].max()*1000
    def mv(x):
        o=op[x]; return (L[o[1],0]-P[o[1],0])*1000,(L[o[2],0]-P[o[2],0])*1000
    w=l1-l0
    print(f,'| opening over 1 mm tall: x %d to %d mm (his right corner, his left corner); the skin points there moved in x by (upper lip, lower lip): right %.2f, %.2f; left %.2f, %.2f'%(xr,xl,*mv(xr),*mv(xl-1)))
    print('   upper row ends x at rest %.2f to %.2f, at the laugh %.2f to %.2f (moved: his right end %.2f outward, his left %.2f outward); row width at the laugh %.1f mm'%(r0,r1,l0,l1,r0-l0,l1-r1,w))
    print('   space from the row end to the skin corner: his right %.1f mm (%.3f of the row), his left %.1f mm (%.3f); the copy from the seat: picture left (his right) 0.097, picture right (his left) 0.168'%(l0-xr,(l0-xr)/w,xl-l1,(xl-l1)/w))
    for k in ('mouthSmileLeft','mouthSmileRight'):
        T=h['T'][hn.index(k)]; near=skin&(np.abs(P[:,1]+0.092)<0.012)&(P[:,2]>0.0)
        i=np.where(near)[0][np.abs(T[near,0]).argmax()]
        print('   %s on the skin by the mouth: largest x move %.2f mm at x %.1f y %.1f z %.1f; on the row: %.2f'%(k,T[i,0]*1000,P[i,0]*1000,P[i,1]*1000,P[i,2]*1000, (np.abs(tu['T'][un.index(k)][:,0]).max()*1000 if k in un else 0)))
