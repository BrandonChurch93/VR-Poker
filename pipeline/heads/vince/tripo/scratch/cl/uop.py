import sys; sys.path.insert(0,'/tmp/vh/fit'); import cam, lit, numpy as np, json
from scipy.ndimage import binary_erosion, distance_transform_edt
PF=json.load(open('/tmp/vh/fit/cam.json'))['p']; BOX=(380,330,860,700)
def op(glb):
    P,Q,part,tris,sb=cam.posed(glb); near=(np.abs(Q[:,0])<0.075)&(Q[:,1]>-0.17)&(Q[:,1]<-0.05)&(Q[:,2]>-0.06)
    who,out,T=cam.raster(Q,tris,np.stack([(part>=1).astype(float),sb.astype(float)],1),PF,BOX,near); o=(who>=0)&(out[...,0]>0.5); return o, o|((who>=0)&(out[...,1]>0.12))
def shift(a,b):
    ea=a&~binary_erosion(a); eb=b&~binary_erosion(b); return max(distance_transform_edt(~eb)[ea].max(), distance_transform_edt(~ea)[eb].max())
for t in sys.argv[2:]:
    a,at=op('/tmp/vh/fl/sh/m3/vince-head.%s.glb'%t); b,bt=op('%s/vince-head.%s.glb'%(sys.argv[1],t)); d=a&~b
    print(t,'stand-in: the opening px',int(a.sum()),'->',int(b.sum()),'| lost',int(d.sum()),'gained',int((b&~a).sum()),'| greatest lost in a column',int(d.sum(0).max()),'| shift, first line %.2f px, second line %.2f px'%(shift(a,b),shift(at,bt)),flush=True)
