import json, struct, numpy as np, sys
from scipy.spatial import cKDTree
H='/tmp/tripo/hair/b1111/'
CT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}; W={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def glb(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; return json.loads(b[20:20+n]), b[20+n+8:]
def acc(j,B,i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; w=W[a['type']]; d=np.dtype(CT[a['componentType']]); st=v.get('byteStride',0); o=v.get('byteOffset',0)+a.get('byteOffset',0)
    if st and st!=d.itemsize*w: return np.stack([np.frombuffer(B[o+k*st:o+k*st+d.itemsize*w],d) for k in range(a['count'])])
    return np.frombuffer(B[o:o+a['count']*d.itemsize*w],d).reshape(a['count'],w)
def mesh(j,B,name):
    m=next(m for m in j['meshes'] if m.get('name')==name); p=m['primitives'][0]; at=p['attributes']
    return dict(co=acc(j,B,at['POSITION']).astype(np.float64), tri=acc(j,B,p['indices']).reshape(-1,3).astype(np.int64), part=acc(j,B,at['_PART']).ravel() if '_PART' in at else None)
def procrustes(X,Y):   # Y ~ s R X + t
    mx,my=X.mean(0),Y.mean(0); A=X-mx; Bm=Y-my; U,S,Vt=np.linalg.svd(Bm.T@A); D=np.eye(3); D[2,2]=np.sign(np.linalg.det(U@Vt)); R=U@D@Vt; s=(S*np.diag(D)).sum()/(A**2).sum(); t=my-s*R@mx; return s,R,t
out={}
# Donnie
OLD='/tmp/tripo/out/hair_b1081_before/'
j,B=glb(H+'d_donnie-head.film.glb'); hf=mesh(j,B,'hair'); sk=mesh(j,B,'head'); z=np.load(OLD+'donnie_hair.film.npz'); print('donnie film hair',hf['co'].shape,z['co'].shape, hf['tri'].shape, z['tri'].reshape(-1,3).shape)
s,R,t=procrustes(z['co'].astype(np.float64),hf['co']); res=np.linalg.norm((s*(R@z['co'].T).T+t)-hf['co'],axis=1)*1000
print(' scale m a unit',s,'t',t,'residual mm 50/95/most',np.percentile(res,[50,95]),res.max()); print(R)
ang=np.degrees(np.arccos(np.clip((np.trace(R)-1)/2,-1,1))); out['donnie']=dict(s=float(s),R=R.tolist(),t=t.tolist(),residualMm=[float(np.percentile(res,50)),float(np.percentile(res,95)),float(res.max())],turnDeg=float(ang),how='least squares of his film hair mesh (my piece, point for point) on my piece as of 1:45 PM')
inv=lambda p: ((p-t)/s)@R   # head -> file
np.savez(H+'donnie.scalp.film.npz',co=inv(sk['co']),tri=sk['tri']); np.savez(H+'donnie.his.film.npz',co=inv(hf['co']),tri=hf['tri'])
j,B=glb(H+'d_donnie-head.rough.glb'); m=mesh(j,B,'head'); pt=m['part'][m['tri']]; print(' rough parts',np.unique(m['part'],return_counts=True)); ish=(pt>5).all(1); print(' hair tris',int(ish.sum()),'mixed',int(((pt>5).any(1)&~ish).sum()))
np.savez(H+'donnie.scalp.rough.npz',co=inv(m['co']),tri=m['tri'][~ish]); np.savez(H+'donnie.his.rough.npz',co=inv(m['co']),tri=m['tri'][ish])
zr=np.load(OLD+'donnie_hair.rough.npz'); hp=inv(m['co'])[np.unique(m['tri'][ish])]; d=cKDTree(hp).query(zr['co'].astype(np.float64))[0]*529.262; print(' rough: my 1:45 points to his hair points mm 50/95/most',np.percentile(d,[50,95]),d.max(), len(hp), len(zr['co']))
out['donnie']['roughCheckMm']=[float(np.percentile(d,50)),float(np.percentile(d,95)),float(d.max())]
# Vince
MMV=477.0; o=np.array([0,0.6083,0.2166-0.029/0.477])
for tier in ('film','rough'):
    j,B=glb(H+'v_vince-head.%s.glb'%tier); m=mesh(j,B,'head'); pt=m['part'][m['tri']]; print('vince',tier,'parts',np.unique(m['part'],return_counts=True)); mixed=int(((pt==6).any(1)&~(pt==6).all(1)).sum()); ish=(pt==6).any(1); print(' hair tris',int(ish.sum()),'of them mixed',mixed)
    z=np.load('/tmp/tripo/out/hair/vince_hair.%s.npz'%tier); my=z['co'].astype(np.float64); hp=m['co'][np.unique(m['tri'][ish])]
    g=(my-o)*MMV/1000; d=cKDTree(hp).query(g)[0]*1000; print('  guess frame: my points to his hair points mm 5/50/95/most',np.percentile(d,[5,50,95]),d.max(), 'his hair box',hp.min(0),hp.max(0),'mine',g.min(0),g.max(0))
    # refine by closest points (rigid + scale)
    X=my; s,R,t=MMV/1000,np.eye(3),-o*MMV/1000
    for it in range(30):
        g=s*(R@X.T).T+t; dd,ii=cKDTree(hp).query(g); ok=dd<np.percentile(dd,80); s,R,t=procrustes(X[ok],hp[ii[ok]])
    g=s*(R@X.T).T+t; d=cKDTree(hp).query(g)[0]*1000; print('  after closest-point fit: s',s,'t',t,'turn deg',np.degrees(np.arccos(np.clip((np.trace(R)-1)/2,-1,1))),'mm 5/50/95/most',np.percentile(d,[5,50,95]),d.max())
    out['vince.'+tier]=dict(s=MMV/1000,R=np.eye(3).tolist(),t=(-o*MMV/1000).tolist(),how='fit_head.py put_piece at 8a3f09d3: (co - [middleX, eyeLineY, irisFrontZ - eyeballRadiusM/s]) x s',hisShellTrianglesWithASkinPoint=mixed,closestPointFitForTheRecord=dict(s=float(s),t=t.tolist()))
    s0,t0=MMV/1000,-o*MMV/1000; np.savez(H+'vince.scalp.%s.npz'%tier,co=(m['co']-t0)/s0,tri=m['tri'][~ish]); np.savez(H+'vince.his.%s.npz'%tier,co=(m['co']-t0)/s0,tri=m['tri'][ish])
out['donnie.film']=out['donnie.rough']=out.pop('donnie'); json.dump(out,open(H+'frames.json','w'),indent=1)
