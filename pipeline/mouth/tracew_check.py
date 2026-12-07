# chk.py <trace json> <baked glb> <painted still> <plain still>: the picture places of the trace against the still: at each px of a box round the
# mouth, is the nearest drawn triangle (front; the material is one-sided) at the px's middle one of the piece's (any point of parts 1..5)? Against the still's painted px.
import sys, json, numpy as np
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import glbio
from PIL import Image
T=json.load(open(sys.argv[1])); g,b=glbio.load(sys.argv[2]); d=glbio.read_draw(g,b,'head'); part=np.round(d['attrs']['_PART'][:,0]).astype(int)
cam=T['cam']; S=T['size']; eye=np.array(cam['from'],float); aim=np.array(cam['aim'],float)
f=aim-eye; f/=np.linalg.norm(f); r=np.cross(f,[0,1,0]); r/=np.linalg.norm(r); u=np.cross(r,f); t=np.tan(np.radians(cam['fov'])/2)
X0,X1,Y0,Y1=400,640,560,680
zb=np.full((Y1-Y0,X1-X0),1e9); who=np.zeros((Y1-Y0,X1-X0),int)
for D in T['draws']:
    W=np.array(D['world']).reshape(-1,3); v=W-eye; z=v@f; P=np.stack([(v@r)/(z*t)*S/2+S/2, S/2-(v@u)/(z*t)*S/2, z],1); F=np.array(D['index']).reshape(-1,3)
    A,B,C=P[F[:,0]],P[F[:,1]],P[F[:,2]]; area=(B[:,0]-A[:,0])*(C[:,1]-A[:,1])-(B[:,1]-A[:,1])*(C[:,0]-A[:,0])
    lo=np.minimum(np.minimum(A,B),C); hi=np.maximum(np.maximum(A,B),C)
    ok=(lo[:,0]<X1)&(hi[:,0]>X0)&(lo[:,1]<Y1)&(hi[:,1]>Y0)&((area<0)|(D['side']==2))&(np.abs(area)>1e-12)
    for i in np.nonzero(ok)[0]:
        xa,xb=max(X0,int(np.floor(lo[i,0]-.5))),min(X1-1,int(np.ceil(hi[i,0]))); ya,yb=max(Y0,int(np.floor(lo[i,1]-.5))),min(Y1-1,int(np.ceil(hi[i,1])))
        if xa>xb or ya>yb: continue
        xs,ys=np.meshgrid(np.arange(xa,xb+1)+.5,np.arange(ya,yb+1)+.5)
        w0=((B[i,0]-xs)*(C[i,1]-ys)-(B[i,1]-ys)*(C[i,0]-xs))/area[i]; w1=((C[i,0]-xs)*(A[i,1]-ys)-(C[i,1]-ys)*(A[i,0]-xs))/area[i]; w2=1-w0-w1
        m=(w0>=0)&(w1>=0)&(w2>=0)
        if not m.any(): continue
        zz=1/(w0/A[i,2]+w1/B[i,2]+w2/C[i,2]); sub=zb[ya-Y0:yb-Y0+1,xa-X0:xb-X0+1]; ws=who[ya-Y0:yb-Y0+1,xa-X0:xb-X0+1]
        m&=zz<sub; sub[m]=zz[m]; ws[m]=(2 if (D['name']=='head' and part[F[i]].max()>0) else 1)
a=np.asarray(Image.open(sys.argv[3]).convert('RGB')).astype(int); pl=np.asarray(Image.open(sys.argv[4]).convert('RGB')).astype(int)
st=(np.abs(a-pl).sum(2)>12)[Y0:Y1,X0:X1]; mine=who==2
print('box x',X0,X1,'y',Y0,Y1,'| still painted px',int(st.sum()),'| trace says piece px',int(mine.sum()),'| both',int((st&mine).sum()),'| still only',int((st&~mine).sum()),'| trace only',int((~st&mine).sum()))
for dx in (-1,0,1):
    for dy in (-1,0,1):
        sh=np.roll(np.roll(mine,dy,0),dx,1); print('  trace moved by',dx,dy,': px that differ',int((sh^st).sum()))
ys,xs=np.nonzero(st&~mine); print('still only at',[(int(x)+X0,int(y)+Y0) for x,y in zip(xs,ys)][:40])
