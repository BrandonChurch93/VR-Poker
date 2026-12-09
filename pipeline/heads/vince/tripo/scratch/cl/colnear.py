import sys, json, struct, numpy as np
from scipy.spatial import cKDTree
DT={5126:'<f4',5121:'u1',5123:'<u2',5125:'<u4'}; W={'SCALAR':1,'VEC3':3,'VEC4':4,'VEC2':2}
for src in sys.argv[1:]:
    raw=open(src,'rb').read(); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); b0=20+jl+8
    head=[n for n in g['nodes'] if n.get('name')=='head'][0]; mesh=g['meshes'][head['mesh']]; pr=mesh['primitives'][0]; ex={**head.get('extras',{}),**mesh.get('extras',{})}
    def dense(i):
        ac=g['accessors'][i]; bv=g['bufferViews'][ac['bufferView']]
        return np.frombuffer(raw,DT[ac['componentType']],ac['count']*W[ac['type']],b0+bv.get('byteOffset',0)+ac.get('byteOffset',0)).reshape(-1,W[ac['type']]), ac
    print(src.split('/')[-1],'attributes',list(pr['attributes']),'material',json.dumps(g['materials'][pr['material']])[:400])
    P=dense(pr['attributes']['POSITION'])[0].astype(float); part=dense(pr['attributes']['_PART'])[0].ravel().round().astype(int); n=len(P); tris=dense(pr['indices'])[0].reshape(-1,3).astype(int)
    names=list(mesh['extras']['targetNames']); ac=g['accessors'][pr['targets'][names.index('jawOpen')]['POSITION']]; sp=ac['sparse']; bi=g['bufferViews'][sp['indices']['bufferView']]; bv=g['bufferViews'][sp['values']['bufferView']]
    ix=np.frombuffer(raw,DT[sp['indices']['componentType']],sp['count'],b0+bi.get('byteOffset',0)+sp['indices'].get('byteOffset',0)).astype(int); val=np.frombuffer(raw,'<f4',sp['count']*3,b0+bv.get('byteOffset',0)+sp['values'].get('byteOffset',0)).reshape(-1,3); J=np.zeros((n,3)); J[ix]=val
    sb=np.zeros(n,bool); sb[np.array(ex['skinBehindTheLips'],int)]=True; sb&=part==0
    key={}; grp=np.arange(n)
    for i in np.nonzero(part==0)[0]: grp[i]=key.setdefault(tuple(np.round(P[i]*1e6).astype(np.int64)),i)
    sbg=np.zeros(n,bool); np.logical_or.at(sbg,grp,sb); G=grp[tris[(part[tris]==0).all(1)]]; mixed=G[sbg[G].any(1)&~sbg[G].all(1)]; lineg=np.zeros(n,bool); lineg[mixed.ravel()]=True; lineg&=sbg; line=lineg[grp]&(part==0)
    front=(part==0)&~sb; li=np.nonzero(line)[0]; d,j=cKDTree(P[li]).query(P); up=J[li[j],1]>-0.004
    if 'COLOR_0' in pr['attributes']:
        C,acc=dense(pr['attributes']['COLOR_0']); C=C.astype(float); print('  COLOR_0',acc['componentType'],acc['type'],acc.get('normalized'),'whole file: least',C[:,:3].min(0),'points under full',int((C[:,:3].max(1)<C[:,:3].max()).sum()))
        for nm,m0 in (('upper',up),('lower',~up)):
            print('  ',nm,'the line\'s own points: colour median',np.median(C[line&m0,:3],0),'least',C[line&m0,:3].min(0))
            for a,b in ((0,0.5),(0.5,1),(1,2),(2,3),(3,4),(4,6),(6,9)):
                m=front&~line&m0&(d>=a*1e-3)&(d<b*1e-3)&(np.abs(P[:,0])<0.03)
                if m.any(): print('     skin before the line %.1f to %.1f mm: %4d points, colour median %s, least %s, points under full %d'%(a,b,m.sum(),np.median(C[m,:3],0),C[m,:3].min(0),int((C[m,:3].max(1)<C[:,:3].max()).sum())))
            m=sb&~line&m0&(d<0.004); print('     skin behind the line within 4 mm: %d points, colour median %s'%(m.sum(),np.median(C[m,:3],0)))
