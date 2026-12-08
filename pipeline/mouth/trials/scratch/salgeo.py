import sys,json,struct,numpy as np
sys.path.insert(0,'pipeline/mouth'); from folds import load
CT={5120:'i1',5121:'u1',5122:'i2',5123:'u2',5125:'u4',5126:'f4'}
def tgt(p,g,i):
    a=g['accessors'][i]; raw=open(p,'rb').read(); jl=struct.unpack_from('<I',raw,12)[0]; b0=20+jl+8
    def view(bvi,off,dt,n,cnt):
        bv=g['bufferViews'][bvi]; return np.frombuffer(raw,np.dtype(dt),cnt*n,b0+bv.get('byteOffset',0)+off).reshape(cnt,n)
    out=np.zeros((a['count'],3))
    if 'bufferView' in a: out=view(a['bufferView'],a.get('byteOffset',0),'f4',3,a['count']).astype(float).copy()
    if 'sparse' in a:
        sp=a['sparse']; ix=view(sp['indices']['bufferView'],sp['indices'].get('byteOffset',0),CT[sp['indices']['componentType']],1,sp['count'])[:,0]
        out[ix]=view(sp['values']['bufferView'],sp['values'].get('byteOffset',0),'f4',3,sp['count'])
    return out
p=sys.argv[1]; W=json.loads(sys.argv[2])
g,acc=load(p); head=[n for n in g['nodes'] if n.get('name')=='head'][0]; m=g['meshes'][head['mesh']]; pr=m['primitives'][0]
P=acc(pr['attributes']['POSITION']).astype(float); part=np.round(acc(pr['attributes']['_PART'])[:,0]).astype(int); F=acc(pr['indices']).reshape(-1,3).astype(int)
names=m['extras']['targetNames']; Q=P.copy()
for k,w in W.items(): Q+=w*tgt(p,g,pr['targets'][names.index(k)]['POSITION'])
Q*=1000 if abs(Q).max()<5 else 1
pf=part[F]; mixed=(pf!=pf[:,:1]).any(1)
key=lambda a:set(map(tuple,np.round(a*1e5).astype(int))); ks=key(P[part==5]); edge=np.array([i for i in np.where(part==0)[0] if tuple(np.round(P[i]*1e5).astype(int)) in ks])
E=Q[edge]; cy=np.median(E[:,1])
for x0,x1 in ((-6,6),(-20,-10),(10,20)):
    e=E[(E[:,0]>x0)&(E[:,0]<x1)]; up=e[e[:,1]>e[:,1].mean()]; lo=e[e[:,1]<=e[:,1].mean()]
    s=f'x {x0}..{x1}: upper lip edge y {up[:,1].min():.1f} z {up[:,2].mean():.1f}; lower lip edge y {lo[:,1].max():.1f} z {lo[:,2].mean():.1f};'
    # the lower lip's crest: skin points below the gap, highest y near that x
    sk=Q[(part==0)&(Q[:,0]>x0)&(Q[:,0]<x1)&(Q[:,1]<lo[:,1].max()+6)&(Q[:,1]>lo[:,1].max()-12)&(Q[:,2]>lo[:,2].mean()-3)]
    s+=f' lower lip crest y {sk[:,1].max():.1f};'
    for n,nm in ((1,'upper teeth'),(2,'lower teeth'),(3,'tongue')):
        q=Q[(part==n)&(Q[:,0]>x0)&(Q[:,0]<x1)]
        if len(q): s+=f' {nm} y {q[:,1].min():.1f}..{q[:,1].max():.1f} z {q[:,2].min():.1f}..{q[:,2].max():.1f};'
    print(s)
