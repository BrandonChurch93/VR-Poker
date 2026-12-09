# seams.py <glb>: per primitive: points, triangles, material, doubleSided; edges with one triangle (open) by index and by place (welded within 0.05 mm);
# places that carry more than one point (a seam), and of those how many carry normals more than 1 degree apart
import sys, json, struct, numpy as np
from collections import Counter, defaultdict
f=open(sys.argv[1],'rb').read()
jl=struct.unpack('<I',f[12:16])[0]; J=json.loads(f[20:20+jl]); B=f[20+jl+8:]
CT={5120:'b',5121:'B',5122:'h',5123:'H',5125:'I',5126:'f'}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
    a=J['accessors'][i]; n=NC[a['type']]; dt=np.dtype('<'+CT[a['componentType']])
    if 'bufferView' not in a: arr=np.zeros((a['count'],n),dtype=dt)
    else:
        bv=J['bufferViews'][a['bufferView']]; off=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride')
        if st and st!=dt.itemsize*n:
            arr=np.array([np.frombuffer(B,dtype=dt,count=n,offset=off+k*st) for k in range(a['count'])])
        else: arr=np.frombuffer(B,dtype=dt,count=a['count']*n,offset=off).reshape(a['count'],n)
    return arr
out={}
for mi,m in enumerate(J['meshes']):
    for pi,p in enumerate(m['primitives']):
        P=acc(p['attributes']['POSITION']).astype(np.float64); N=acc(p['attributes']['NORMAL']).astype(np.float64) if 'NORMAL' in p['attributes'] else None
        I=acc(p['indices']).reshape(-1,3).astype(np.int64)
        mat=J['materials'][p['material']] if 'material' in p else {}
        key=np.round(P/5e-5).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel()
        def openedges(T):
            T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
            e=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); e.sort(axis=1)
            u,c=np.unique(e,axis=0,return_counts=True); return int((c==1).sum()), int((c>2).sum()), u[c==1]
        o1,m1,_=openedges(I); o2,m2,oe=openedges(inv[I])
        groups=defaultdict(list)
        for i,k in enumerate(inv): groups[k].append(i)
        seam=[g for g in groups.values() if len(g)>1]; split=0
        for g in seam:
            n=N[g]; n/=np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None]
            if (n@n.T).min()<np.cos(np.radians(1.0)): split+=1
        r={'mesh':m.get('name'),'material':mat.get('name'),'doubleSided':mat.get('doubleSided',False),'points':len(P),'triangles':len(I),
           'openEdgesByIndex':o1,'openEdgesByPlace':o2,'edgesWithMoreThanTwoTrianglesByPlace':m2,'placesWithMoreThanOnePoint':len(seam),'ofThoseNormalsApartOver1deg':split}
        print(json.dumps(r))
        if len(sys.argv)>2 and o2:
            # where the open edges lie (place means)
            Pm=np.zeros((inv.max()+1,3)); Pm[inv]=P
            mid=(Pm[oe[:,0]]+Pm[oe[:,1]])/2*1e3
            print('   open by place: x %.0f..%.0f y %.0f..%.0f z %.0f..%.0f mm'%(mid[:,0].min(),mid[:,0].max(),mid[:,1].min(),mid[:,1].max(),mid[:,2].min(),mid[:,2].max()))
