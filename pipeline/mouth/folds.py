import json,struct,numpy as np,sys
CT={5120:'i1',5121:'u1',5122:'i2',5123:'u2',5125:'u4',5126:'f4'}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def load(p):
    raw=open(p,'rb').read(); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); b0=20+jl+8
    def acc(i):
        a=g['accessors'][i]; bv=g['bufferViews'][a['bufferView']]; n=NC[a['type']]; dt=np.dtype(CT[a['componentType']])
        off=b0+bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride',0)
        if st and st!=dt.itemsize*n: out=np.array([np.frombuffer(raw,dt,n,off+k*st) for k in range(a['count'])])
        else: out=np.frombuffer(raw,dt,a['count']*n,off).reshape(a['count'],n)
        if a.get('normalized'): out=out.astype(float)/np.iinfo(dt).max
        return out
    return g,acc
def folds(p, quiet=False):
    g,acc=load(p)
    head=[n for n in g['nodes'] if n.get('name')=='head'][0]; pr=g['meshes'][head['mesh']]['primitives'][0]; at=pr['attributes']
    P=acc(at['POSITION']).astype(float); part=acc(at['_PART'])[:,0].astype(int); F=acc(pr['indices']).reshape(-1,3).astype(int)
    sel=(part[F]==5).any(1)&(part[F]>=0).all(1)&((part[F]==5)|(part[F]==0)).all(1)   # the hollow and the band hung on the lip loop
    f=F[sel]
    fn=np.cross(P[f[:,1]]-P[f[:,0]],P[f[:,2]]-P[f[:,0]]); ar=np.linalg.norm(fn,axis=1)/2; fn/=np.maximum(2*ar,1e-15)[:,None]
    # neighbours across an edge: a fold is a pair whose normals turn more than 120 degrees from each other
    from collections import defaultdict
    ed=defaultdict(list)
    for i,t in enumerate(f):
        for a,b in ((t[0],t[1]),(t[1],t[2]),(t[2],t[0])): ed[(min(a,b),max(a,b))].append(i)
    bad=set(); pairs=0
    for e,ts in ed.items():
        if len(ts)==2 and (fn[ts[0]]*fn[ts[1]]).sum()<-0.5: pairs+=1; bad.update(ts)
    # which of the two is the turned one: the one whose front looks away from the hollow's middle line
    c=P[np.unique(f[(part[f]==5).all(1)])].mean(0)
    cen=P[f].mean(1); away=((c-cen)*fn).sum(1)<0
    turned=[i for i in bad if away[i]]
    out=dict(file=p.split('/')[-1],hollowTris=int(len(f)),foldedEdges=pairs,trisAtAFold=len(bad),trisLookingAway=int(away.sum()),areaLookingAwayMm2=round(float(ar[away].sum()*1e6),1))
    if not quiet:
        for i in np.nonzero(away)[0][:60]:
            print('   tri',i,'centre mm',np.round(cen[i]*1000,1),'area mm2',round(float(ar[i]*1e6),1),'parts',part[f[i]].tolist())
    return out
if __name__=='__main__':
    for p in sys.argv[1:]: print(folds(p, quiet=len(sys.argv)>2))
