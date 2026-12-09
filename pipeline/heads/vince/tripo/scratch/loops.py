import sys, json, struct, numpy as np
from collections import defaultdict
f=open(sys.argv[1],'rb').read()
jl=struct.unpack('<I',f[12:16])[0]; J=json.loads(f[20:20+jl]); B=f[20+jl+8:]
CT={5120:'b',5121:'B',5122:'h',5123:'H',5125:'I',5126:'f'}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
    a=J['accessors'][i]; n=NC[a['type']]; dt=np.dtype('<'+CT[a['componentType']]); bv=J['bufferViews'][a['bufferView']]
    return np.frombuffer(B,dtype=dt,count=a['count']*n,offset=bv.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],n)
for m in J['meshes']:
    if m['name']!='head': continue
    for p in m['primitives']:
        P=acc(p['attributes']['POSITION']).astype(float)*1e3; I=acc(p['indices']).reshape(-1,3).astype(int)
        C=acc(p['attributes']['COLOR_0']).astype(float) if 'COLOR_0' in p['attributes'] else None
        print(J['materials'][p['material']]['name'], list(p['attributes'].keys()), 'targets', len(p.get('targets',[])))
        e=np.vstack([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]); es=np.sort(e,axis=1)
        u,c=np.unique(es,axis=0,return_counts=True); oe=u[c==1]
        # components of triangles (shells)
        par=list(range(len(P)))
        def find(a):
            while par[a]!=a: par[a]=par[par[a]]; a=par[a]
            return a
        for a,b in u: 
            ra,rb=find(a),find(b)
            if ra!=rb: par[ra]=rb
        comp=np.array([find(i) for i in range(len(P))])
        used=np.zeros(len(P),bool); used[I.ravel()]=True
        for r in np.unique(comp[used]):
            mk=comp==r; n=int(mk.sum()); no=int((comp[oe[:,0]]==r).sum())
            q=P[mk]; col='' if C is None else ' colour %s'%np.round(C[mk].mean(0)[:3]/ (65535 if C.max()>1.5 else 1),2)
            print('  shell %5d points, %4d open edges, box x %.0f..%.0f y %.0f..%.0f z %.0f..%.0f%s'%(n,no,q[:,0].min(),q[:,0].max(),q[:,1].min(),q[:,1].max(),q[:,2].min(),q[:,2].max(),col))
            if no:
                # loops
                adj=defaultdict(list)
                for a,b in oe[comp[oe[:,0]]==r]: adj[a].append(b); adj[b].append(a)
                seen=set()
                for s in list(adj):
                    if s in seen: continue
                    st=[s]; lp=[]
                    while st:
                        v=st.pop()
                        if v in seen: continue
                        seen.add(v); lp.append(v); st+=adj[v]
                    q=P[lp]
                    print('      loop %3d edges  x %.0f..%.0f y %.0f..%.0f z %.0f..%.0f'%(len(lp),q[:,0].min(),q[:,0].max(),q[:,1].min(),q[:,1].max(),q[:,2].min(),q[:,2].max()))
