import sys, json, numpy as np
sys.path.insert(0,'.')
import glbio
from scipy.spatial import cKDTree
g,b=glbio.load(sys.argv[1]); d=glbio.read_draw(g,b,'head')
P=d['attrs']['POSITION'].astype(np.float64); F=d['idx'].astype(np.int64).reshape(-1,3)
part=np.round(d['attrs']['_PART'][:,0]).astype(int)
mi=d['mesh']['extras']['mouthInside']; Lp=mi['loopPoints']; loop=np.arange(len(P)-Lp,len(P))
pm=next(m for m in g['meshes'] if m['name']=='mouth_probe')['primitives'][0]
S=glbio.acc(g,b,pm['attributes']['POSITION']).astype(np.float64); Fs=glbio.acc(g,b,pm['indices']).astype(np.int64).reshape(-1,3)
print('shell points',len(S),'triangles',len(Fs),'loop x',np.round(P[loop,0].min()*1000,1),np.round(P[loop,0].max()*1000,1),'loop z',np.round(P[loop,2].min()*1000,1),np.round(P[loop,2].max()*1000,1))
# hollow points matching the shell's (nearest)
H=np.nonzero(part==5)[0]; tr=cKDTree(P[H]); dd,ii=tr.query(S)
print('shell off its hollow point mm: min',round(dd.min()*1000,2),'median',round(float(np.median(dd))*1000,2),'max',round(dd.max()*1000,2))
q=S[Fs]*1000
area=np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1)/2
el=np.stack([np.linalg.norm(q[:,i]-q[:,(i+1)%3],axis=1) for i in range(3)],1)
h=2*area/np.maximum(el.max(1),1e-9)
print('triangles of height under 0.5 mm:',int((h<0.5).sum()),'under 0.05:',int((h<0.05).sum()))
for t in np.nonzero(h<0.5)[0]:
    print(' tri',int(t),'centre',np.round(q[t].mean(0),1),'longest edge',round(float(el[t].max()),1),'height',round(float(h[t]),3),'off',np.round(dd[Fs[t]]*1000,2))
print('shell points on his left, mm (x,y,z), off:')
for i in np.argsort(-S[:,0])[:10]:
    print('  ',i,np.round(S[i]*1000,1),round(dd[i]*1000,2))
print('loop points on his left:')
for i in loop[np.argsort(-P[loop,0])[:6]]:
    print('  ',np.round(P[i]*1000,1))
for n in g['nodes']:
    if n.get('name') and ('cigar' in n['name'].lower() or (n.get('extras') or {}).get('rideM') is not None):
        print('node',n['name'],n.get('translation'),n.get('rotation'),n.get('scale'))
hn=glbio.node_of(g,'head')[1]; print('head node',{k:hn.get(k) for k in ('translation','rotation','scale')})
