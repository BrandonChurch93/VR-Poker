# edge.py <trace json> <baked glb> "x,y": the skin's front triangles whose box touches the px; which of their edges are used by one triangle only
# (an open edge of the skin), where those lie in the picture, and how far the open edge's points are from their nearest twins (other points at one place)
import sys, json, numpy as np
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import glbio
from collections import Counter, defaultdict
T=json.load(open(sys.argv[1])); x0,y0=[int(v) for v in sys.argv[3].split(',')]
g,b=glbio.load(sys.argv[2]); d=glbio.read_draw(g,b,'head'); part=np.round(d['attrs']['_PART'][:,0]).astype(int)
cam=T['cam']; S=T['size']; eye=np.array(cam['from'],float); aim=np.array(cam['aim'],float)
f=aim-eye; f/=np.linalg.norm(f); r=np.cross(f,[0,1,0]); r/=np.linalg.norm(r); u=np.cross(r,f); t=np.tan(np.radians(cam['fov'])/2)
D=[q for q in T['draws'] if q['name']=='head'][0]; W=np.array(D['world']).reshape(-1,3); F=np.array(D['index']).reshape(-1,3)
v=W-eye; z=v@f; P=np.stack([(v@r)/(z*t)*S/2+S/2, S/2-(v@u)/(z*t)*S/2, z],1)
use=defaultdict(list)
for i,tr in enumerate(F):
    for a,c in ((tr[0],tr[1]),(tr[1],tr[2]),(tr[2],tr[0])): use[(min(a,c),max(a,c))].append(i)
A,B,C=P[F[:,0]],P[F[:,1]],P[F[:,2]]; area=(B[:,0]-A[:,0])*(C[:,1]-A[:,1])-(B[:,1]-A[:,1])*(C[:,0]-A[:,0])
lo=np.minimum(np.minimum(A,B),C); hi=np.maximum(np.maximum(A,B),C)
M=1.0
k=np.nonzero((lo[:,0]<=x0+1+M)&(hi[:,0]>=x0-M)&(lo[:,1]<=y0+1+M)&(hi[:,1]>=y0-M)&(area<0)&(part[F].max(1)==0)&(P[F,2].min(1)<1.52))[0]
print('skin front triangles within 1 px of the px:',len(k))
def seg(p,a,c):
    ac=c-a; tt=np.clip(((p-a)@ac)/(ac@ac),0,1); return float(np.linalg.norm(p-(a+tt*ac)))
mid=np.array([x0+.5,y0+.5])
for i in k:
    tr=F[i]; print(' triangle',int(i),'points',tr.tolist(),'picture',np.round(P[tr,:2],3).tolist(),'depth mm',np.round(P[tr,2]*1000,1).tolist())
    for a,c in ((tr[0],tr[1]),(tr[1],tr[2]),(tr[2],tr[0])):
        e=(min(a,c),max(a,c))
        if len(use[e])==1: print('    OPEN edge',e,'px from the px middle',round(seg(mid,P[a,:2],P[c,:2]),3))
pts=sorted(set(F[k].ravel().tolist()))
for p in pts:
    dd=np.linalg.norm(W-W[p],axis=1); dd[p]=9; j=int(np.argmin(dd))
    d0=np.linalg.norm(d['pos']-d['pos'][p],axis=1) if 'pos' in d else None
    print(' point',p,'part',int(part[p]),'picture',np.round(P[p,:2],3).tolist(),'| nearest other point',j,'part',int(part[j]),'at',round(float(dd[j])*1000,4),'mm; in the picture',round(float(np.hypot(*(P[j,:2]-P[p,:2]))),4),'px')
