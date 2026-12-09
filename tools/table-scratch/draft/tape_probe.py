import json, struct, sys, numpy as np
def load(path):
    b=open(path,'rb').read()
    jl=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+jl]); off=20+jl
    bl=struct.unpack('<I',b[off:off+4])[0]; bin_=b[off+8:off+8+bl]
    return j,bin_
def acc(j,bin_,i):
    a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]
    n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    dt={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8,5122:np.int16,5120:np.int8}[a['componentType']]
    o=bv.get('byteOffset',0)+a.get('byteOffset',0)
    st=bv.get('byteStride')
    if st and st!=np.dtype(dt).itemsize*n:
        arr=np.array([np.frombuffer(bin_,dt,n,o+k*st) for k in range(a['count'])])
    else: arr=np.frombuffer(bin_,dt,a['count']*n,o).reshape(a['count'],n)
    arr=arr.astype(np.float64)
    if a.get('normalized'):
        arr=arr/{5123:65535,5121:255,5122:32767,5120:127}[a['componentType']]
    return arr
def mesh(j,bin_,name):
    out=[]
    for ni,nd in enumerate(j['nodes']):
        if nd.get('name')==name and 'mesh' in nd:
            for p in j['meshes'][nd['mesh']]['primitives']:
                v=acc(j,bin_,p['attributes']['POSITION']); f=acc(j,bin_,p['indices']).astype(int).reshape(-1,3)
                s=np.array(nd.get('scale',[1,1,1])); t=np.array(nd.get('translation',[0,0,0]))
                assert 'rotation' not in nd or np.allclose(nd['rotation'],[0,0,0,1]), nd
                out.append((v*s+t,f))
    return out
if __name__=='__main__':
    j,b=load(sys.argv[1])
    print([n.get('name') for n in j['nodes']][:40])
    print(j.get('extensionsUsed'))

def clearance(path):
    j,b=load(path)
    rail=mesh(j,b,'table.rail'); tape=mesh(j,b,'table.rail.tape')
    rv=np.vstack([v for v,f in rail]); rf=np.vstack([f+sum(len(v2) for v2,_ in rail[:k]) for k,(v,f) in enumerate(rail)])
    tv,tf=tape[0]
    print(path, 'rail tris',len(rf),'tape tris',len(tf),'tape verts',len(tv))
    T0=tv[tf[:,0]];T1=tv[tf[:,1]];T2=tv[tf[:,2]]
    lo=tv.min(0)-0.01; hi=tv.max(0)+0.01
    res=[]
    for tri in rf:
        a,b_,c=rv[tri]
        if (np.maximum(np.maximum(a,b_),c)<lo).any() or (np.minimum(np.minimum(a,b_),c)>hi).any(): continue
        n=np.cross(b_-a,c-a); ln=np.linalg.norm(n)
        if ln<1e-12: continue
        n/=ln
        # outward: away from the rail's ring centre line is unknown; take the side on which y or radius grows
        cen=(a+b_+c)/3
        pts=[]
        K=12
        for i in range(K+1):
            for k in range(K+1-i):
                u=i/K; v=k/K; pts.append(a*(1-u-v)+b_*u+c*v)
        P=np.array(pts)
        # ray P + t n against all tape tris
        e1=T1-T0; e2=T2-T0
        h=np.cross(n,e2); det=(e1*h).sum(1)
        ok=np.abs(det)>1e-12
        inv=np.where(ok,1/np.where(ok,det,1),0)
        for p in P:
            s=p-T0; u=(s*h).sum(1)*inv; q=np.cross(s,e1); v=(q*n).sum(1)*inv; t=(e2*q).sum(1)*inv
            hit=ok&(u>=-1e-9)&(v>=-1e-9)&(u+v<=1+1e-9)&(np.abs(t)<0.01)
            if hit.any():
                tt=t[hit]; res.append((tt[np.argmin(np.abs(tt))],p,n))
    t=np.array([r[0] for r in res])
    # sign: most are of one sign (the tape is over the rail); flip so that the common sign is positive
    if np.median(t)<0: t=-t
    print(' samples under the tape',len(t),'tape over the rail, mm: least %.3f, 1st pct %.3f, median %.3f, most %.3f; samples where the rail is over the tape: %d (%.2f%%)'%(t.min()*1000,np.percentile(t,1)*1000,np.median(t)*1000,t.max()*1000,(t<0).sum(),100*(t<0).mean()))
    return t,res
if __name__=='__main__':
    for p in sys.argv[1:]: clearance(p)
