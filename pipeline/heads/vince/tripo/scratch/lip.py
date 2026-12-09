# lip.py <rough.glb>: the lower lid's lip: points of the head near each ball, below the opening, their normals' upward share
import sys, json, struct, numpy as np
sys.argv_ = sys.argv
f=open(sys.argv[1],'rb').read()
jl=struct.unpack('<I',f[12:16])[0]; J=json.loads(f[20:20+jl]); B=f[20+jl+8:]
CT={5120:'b',5121:'B',5122:'h',5123:'H',5125:'I',5126:'f'}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
    a=J['accessors'][i]; n=NC[a['type']]; dt=np.dtype('<'+CT[a['componentType']]); bv=J['bufferViews'][a['bufferView']]
    return np.frombuffer(B,dtype=dt,count=a['count']*n,offset=bv.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],n).astype(float)
nodes={n.get('name'):n for n in J['nodes']}
root=np.array(nodes['vince_head'].get('translation',[0,0,0])) if 'vince_head' in nodes else np.zeros(3)
for nm in nodes: pass
hm=[m for m in J['meshes'] if m['name']=='head'][0]
for p in hm['primitives']:
    if J['materials'][p['material']]['name']!='clay_head': continue
    P=acc(p['attributes']['POSITION']); N=acc(p['attributes']['NORMAL']); I=acc(p['indices']).reshape(-1,3).astype(int)
    hn=[n for n in J['nodes'] if n.get('name')=='head'][0]
    for side in 'LR':
        e=nodes['eyeball_'+side]; c=np.array(e['translation'])   # in the head's frame (child of head)
        d=np.linalg.norm(P-c,axis=1)
        r=0.028
        fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); fa=np.linalg.norm(fn,axis=1); fn/=np.maximum(fa,1e-12)[:,None]
        fc=P[I].mean(1); fd=np.linalg.norm(fc-c,axis=1)
        low=(fc[:,1]<c[1]-0.002)&(fd<r+0.006)&(fc[:,2]>c[2])&(np.abs(fc[:,0]-c[0])<0.03)
        print(side,'centre',c.round(4),'faces near the ball below the middle',int(low.sum()))
        up=fn[:,1]
        for lo,hi in ((0.7,1.01),(0.4,0.7),(0.0,0.4),(-1,0)):
            m=low&(up>=lo)&(up<hi); print('   face normal up share',lo,hi,int(m.sum()),'area mm2',round(fa[m].sum()/2*1e6,1), 'dist from ball surface mm', np.round((fd[m]-r)*1e3,1)[:12])
        led=low&(up>=0.4)
        pts=np.unique(I[led]); print('   points of the up-facing faces',len(pts),'stored normal up share',np.round(N[pts,1],2), 'height below eye centre mm',np.round((P[pts,1]-c[1])*1e3,1))
