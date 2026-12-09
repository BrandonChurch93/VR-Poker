import json,struct,sys,numpy as np
def read(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+n]); bin_=b[20+n+8:]
    def acc(i):
        a=g['accessors'][i]; v=g['bufferViews'][a['bufferView']]; t={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']]; k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride'); 
        if st and st!=np.dtype(t).itemsize*k:
            raw=np.frombuffer(bin_,dtype='u1',count=st*a['count'],offset=o).reshape(a['count'],st)[:,:np.dtype(t).itemsize*k]; return np.frombuffer(raw.tobytes(),dtype=t).reshape(a['count'],k)
        return np.frombuffer(bin_,dtype=t,count=a['count']*k,offset=o).reshape(a['count'],k)
    return g,acc
for p in sys.argv[1:]:
    g,acc=read(p)
    for nd in g['nodes']:
        if not str(nd.get('name','')).startswith('eyeball'): continue
        m=g['meshes'][nd['mesh']]
        for pr in m['primitives']:
            P=acc(pr['attributes']['POSITION']).astype(float); N=acc(pr['attributes']['NORMAL']).astype(float); I=acc(pr['indices']).reshape(-1,3)
            c=(P.max(0)+P.min(0))/2; r=np.linalg.norm(P-c,axis=1); out=(P-c)/r[:,None]; d=(N*out).sum(1)
            # face normals
            fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); fc=P[I].mean(1)-c; fo=(fn*fc).sum(1)
            key=np.round(P*1e6).astype(np.int64); u,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); worst=0; nsplit=0
            for k in np.where(np.bincount(inv)>1)[0]:
                ii=np.where(inv==k)[0]; nn=N[ii]; cs=np.clip(nn@nn.T,-1,1); a=np.degrees(np.arccos(cs.min())); worst=max(worst,a); nsplit+= a>1.0
            print(p.split('/')[-1],nd['name'],'points',len(P),'places',len(u),'tris',len(I),'radius mm %.2f..%.2f'%(r.min()*1e3,r.max()*1e3),'normal.outward: least %.3f, share>0 %.1f%%, share>0.99 %.1f%%'%(d.min(),100*(d>0).mean(),100*(d>0.99).mean()),'tris wound outward %.1f%%'%(100*(fo>0).mean()),'largest split deg %.2f, places split over 1 deg %d'%(worst,nsplit), 'attrs',list(pr['attributes']), 'mat',g['materials'][pr['material']].get('name'), g['materials'][pr['material']].get('doubleSided'))
