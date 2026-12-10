# The rough body's one painted draw: do the jacket's satin triangles and the others share places of the UV square? (no file written)
import sys, numpy as np
sys.path.insert(0,'/tmp/gen/wr/collar')
from glb import load, acc
j,b=load('/tmp/gen/h19t/public/assets/men/donnie-body.rough.glb')
m=[m for m in j['meshes'] if m['name']=='donnie_body'][0]; p=m['primitives'][0]
P=acc(j,b,p['attributes']['POSITION']); UV=acc(j,b,p['attributes']['TEXCOORD_0']); C=acc(j,b,p['attributes']['COLOR_0'])[:,:3].astype(float)
if C.max()>1.5: C/= (65535.0 if C.max()>255 else 255.0)
I=acc(j,b,p['indices']).astype(np.int64).reshape(-1,3)
print('verts',len(P),'triangles',len(I),'UV u %.4f..%.4f v %.4f..%.4f'%(UV[:,0].min(),UV[:,0].max(),UV[:,1].min(),UV[:,1].max()),'distinct UV places',len(np.unique(np.round(UV,5),axis=0)))
u,c=np.unique(np.round(C,3),axis=0,return_counts=True); o=np.argsort(-c)
print('paints (linear) by verts:'); 
for k in o[:14]: print('   ',u[k].tolist(),c[k])
SAT=[(0.006,0.006,0.008),(0.835,0.705,0.495)]
isS=np.zeros(len(C),bool)
for s in SAT: isS|=(np.abs(C-np.array(s)).max(axis=1)<=0.0006)
ts=isS[I]; allS=ts.all(axis=1); noneS=~ts.any(axis=1); mixed=~allS&~noneS
print('triangles: all three corners satin',allS.sum(),'; none',noneS.sum(),'; mixed',mixed.sum())
def raster(tris,N):
    g=np.zeros((N,N),bool)
    for t in tris:
        a,b_,c=UV[t]*N
        x0,x1=int(np.floor(min(a[0],b_[0],c[0]))),int(np.ceil(max(a[0],b_[0],c[0])))
        y0,y1=int(np.floor(min(a[1],b_[1],c[1]))),int(np.ceil(max(a[1],b_[1],c[1])))
        d=(b_[1]-c[1])*(a[0]-c[0])+(c[0]-b_[0])*(a[1]-c[1])
        for y in range(max(0,y0),min(N,y1+1)):
            for x in range(max(0,x0),min(N,x1+1)):
                if abs(d)<1e-12:
                    if x0<=x<=x1 and y0<=y<=y1: g[y,x]=True
                    continue
                px,py=x+0.5,y+0.5
                l1=((b_[1]-c[1])*(px-c[0])+(c[0]-b_[0])*(py-c[1]))/d; l2=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/d; l3=1-l1-l2
                if min(l1,l2,l3)>=-0.5/ max(1,(x1-x0+y1-y0)): g[y,x]=True
    return g
for N in (256,128,64):
    gs=raster(I[allS],N); gn=raster(I[noneS],N)
    print('map of',N,'px: cells under satin triangles',gs.sum(),'; under the others',gn.sum(),'; under both',(gs&gn).sum())
# UV area of triangles
def area(t): a,b_,c=UV[t]; return abs((b_[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b_[1]-a[1]))/2
print('UV area: satin',round(float(sum(area(t) for t in I[allS])),4),'others',round(float(sum(area(t) for t in I[noneS])),4),'mixed',round(float(sum(area(t) for t in I[mixed])),4),'; triangles of no UV area',sum(1 for t in I if area(t)<1e-9))
