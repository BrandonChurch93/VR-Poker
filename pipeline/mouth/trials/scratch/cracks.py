import sys,numpy as np
sys.path.insert(0,'/tmp/mi'); from folds import load
def pts(p):
    g,acc=load(p); head=[n for n in g['nodes'] if n.get('name')=='head'][0]; pr=g['meshes'][head['mesh']]['primitives'][0]; at=pr['attributes']
    return acc(at['POSITION']).astype(float), acc(at['_PART'])[:,0].astype(int), acc(pr['indices']).reshape(-1,3).astype(int)
P0,part,F=pts(sys.argv[1])
sel=np.nonzero(part>0)[0]
# plus skin points on the band triangles
band=np.unique(F[((part[F]>0).any(1))&((part[F]==0).any(1))]); idx=np.unique(np.concatenate([sel,band]))
key={}
for i in idx: key.setdefault(tuple(np.round(P0[i]*1e5).astype(int)),[]).append(i)
groups=[v for v in key.values() if len(v)>1]
print('points',len(idx),'groups sharing a place at rest',len(groups))
for q in sys.argv[2:]:
    P,_,_=pts(q); worst=[]; 
    for gps in groups:
        d=np.linalg.norm(P[gps]-P[gps[0]],axis=1).max()
        if d>1e-5: worst.append((d*1000,gps,[int(part[i]) for i in gps],np.round(P0[gps[0]]*1000,1).tolist()))
    worst.sort(reverse=True); print(q.split('/')[-1],'groups torn apart',len(worst)); [print('  ',round(w[0],2),'mm',w[1],w[2],w[3]) for w in worst[:12]]
