"""scratch: the list by part between two pairs: for each tier, the shapes whose moves differ and the points they differ at, by part; rest places, facings, colours, uv, triangles and the picture the same or not."""
import sys, json, struct, hashlib, numpy as np
DT={5126:'<f4',5121:'u1',5123:'<u2',5125:'<u4'}; W={'SCALAR':1,'VEC3':3,'VEC4':4,'VEC2':2}
def load(src):
    raw=open(src,'rb').read(); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); b0=20+jl+8
    head=[n for n in g['nodes'] if n.get('name')=='head'][0]; mesh=g['meshes'][head['mesh']]; pr=mesh['primitives'][0]
    def dense(i):
        ac=g['accessors'][i]; n=ac['count']; w=W[ac['type']]; out=np.zeros((n,w))
        if 'bufferView' in ac:
            bv=g['bufferViews'][ac['bufferView']]; out=np.frombuffer(raw,DT[ac['componentType']],n*w,b0+bv.get('byteOffset',0)+ac.get('byteOffset',0)).reshape(-1,w).astype(float).copy()
        if 'sparse' in ac:
            sp=ac['sparse']; bi=g['bufferViews'][sp['indices']['bufferView']]; bv=g['bufferViews'][sp['values']['bufferView']]
            ix=np.frombuffer(raw,DT[sp['indices']['componentType']],sp['count'],b0+bi.get('byteOffset',0)+sp['indices'].get('byteOffset',0)).astype(int); out[ix]=np.frombuffer(raw,'<f4',sp['count']*w,b0+bv.get('byteOffset',0)+sp['values'].get('byteOffset',0)).reshape(-1,w)
        return out
    at={k:dense(v) for k,v in pr['attributes'].items()}; names=list(mesh['extras']['targetNames']); T={nm:dense(t['POSITION']) for nm,t in zip(names,pr['targets'])}
    imgs=[hashlib.sha256(raw[b0+g['bufferViews'][i['bufferView']].get('byteOffset',0):][:g['bufferViews'][i['bufferView']]['byteLength']]).hexdigest()[:12] for i in g.get('images',[])]
    return at,T,dense(pr['indices']),imgs,len(raw)
a,b=sys.argv[1:3]; PN={0:'skin',1:'upper teeth',2:'lower teeth',3:'tongue',4:'gums',5:'the mouth\'s lining',6:'hair',7:'brow'}
for t in ('film','rough'):
    A=load('%s/vince-head.%s.glb'%(a,t)); B=load('%s/vince-head.%s.glb'%(b,t)); part=A[0]['_PART'].ravel().round().astype(int)
    print(t,'bytes',A[4],B[4],'| points',len(part),len(B[0]['_PART']),'| attributes that differ:',[k for k in A[0] if not np.array_equal(A[0][k],B[0][k])] or 'none','| triangles the same:',bool(np.array_equal(A[2],B[2])),'| pictures inside the same:',A[3]==B[3])
    dif=[nm for nm in A[1] if not np.array_equal(A[1][nm],B[1][nm])]; print('   shapes whose moves differ:',dif or 'none','of',len(A[1]))
    for nm in dif:
        m=(A[1][nm]!=B[1][nm]).any(1); d=np.linalg.norm(A[1][nm]-B[1][nm],axis=1)
        print('   %s: points that differ by part: %s; greatest %.2f mm'%(nm,{PN[p]:int((m&(part==p)).sum()) for p in range(8)},d.max()*1e3))
