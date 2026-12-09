# wind.py <glb>: per shell of the head: triangles whose winding's normal disagrees with the stored normals; and whose winding faces away from the camera in front
import sys, json, struct, numpy as np
f=open(sys.argv[1],'rb').read()
jl=struct.unpack('<I',f[12:16])[0]; J=json.loads(f[20:20+jl]); B=f[20+jl+8:]
CT={5120:'b',5121:'B',5122:'h',5123:'H',5125:'I',5126:'f'}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
    a=J['accessors'][i]; n=NC[a['type']]; dt=np.dtype('<'+CT[a['componentType']]); bv=J['bufferViews'][a['bufferView']]
    return np.frombuffer(B,dtype=dt,count=a['count']*n,offset=bv.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],n)
for m in J['meshes']:
    for p in m['primitives']:
        P=acc(p['attributes']['POSITION']).astype(float); N=acc(p['attributes']['NORMAL']).astype(float); I=acc(p['indices']).reshape(-1,3).astype(int)
        par=list(range(len(P)))
        def find(a):
            while par[a]!=a: par[a]=par[par[a]]; a=par[a]
            return a
        for t in I:
            for a,b in ((t[0],t[1]),(t[1],t[2])):
                ra,rb=find(a),find(b)
                if ra!=rb: par[ra]=rb
        comp=np.array([find(i) for i in range(len(P))]); tc=comp[I[:,0]]
        g=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); nm=N[I].mean(1)
        agree=(g*nm).sum(1)
        ids,cnt=np.unique(tc,return_counts=True)
        for r,c in sorted(zip(ids,cnt),key=lambda x:-x[1])[:5]:
            k=tc==r; q=P[np.unique(I[k])]*1e3
            vol=(P[I[k][:,0]]*np.cross(P[I[k][:,1]],P[I[k][:,2]])).sum()/6
            print('%s/%s shell %5d triangles box x %.0f..%.0f y %.0f..%.0f: winding against stored normals %d; triangles facing the front (+z) %d, the back %d'%(m['name'],J['materials'][p['material']]['name'],c,q[:,0].min(),q[:,0].max(),q[:,1].min(),q[:,1].max(),int((agree[k]<0).sum()),int((g[k][:,2]>0).sum()),int((g[k][:,2]<0).sum())))
