import sys; sys.path.insert(0,'/tmp/vh/fit'); import cam, lit, numpy as np, json
from scipy.ndimage import binary_erosion, distance_transform_edt
PF=json.load(open('/tmp/vh/fit/cam.json'))['p']; BOX=(380,330,860,700); BX=[[430,410,560,530],[690,410,790,530]]
def op(glb):
    P,Q,part,tris,sb=cam.posed(glb); near=(np.abs(Q[:,0])<0.075)&(Q[:,1]>-0.17)&(Q[:,1]<-0.05)&(Q[:,2]>-0.06)
    who,out,T=cam.raster(Q,tris,np.stack([(part>=1).astype(float),sb.astype(float)],1),PF,BOX,near); o=(who>=0)&(out[...,0]>0.5); return o, o|((who>=0)&(out[...,1]>0.12))
def shift(a,b,boxes=()):
    ea=a&~binary_erosion(a); eb=b&~binary_erosion(b); da=distance_transform_edt(~eb); db=distance_transform_edt(~ea); m=np.ones(a.shape,bool)
    for x0,y0,x1,y1 in boxes: m[max(y0-BOX[1],0):y1-BOX[1], max(x0-BOX[0],0):x1-BOX[0]]=False
    return max(da[ea&m].max(), db[eb&m].max())
base={}
for t in ('film','rough'): base[t]=op('/tmp/vh/fl/sh/m3/vince-head.%s.glb'%t)
for d in sys.argv[1:]:
    for t in ('film','rough'):
        a,at=base[t]; b,bt=op('%s/vince-head.%s.glb'%(d,t))
        print(d.split('/')[-1],t,'stand-in: opening px',int(a.sum()),'->',int(b.sum()),'| first line whole %.2f, outside the corner boxes %.2f | second line whole %.2f, outside %.2f'%(shift(a,b),shift(a,b,BX),shift(at,bt),shift(at,bt,BX)),flush=True)
