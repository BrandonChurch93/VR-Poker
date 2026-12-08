# pxtrace.py <trace json of trace.mjs> <baked glb> <still> green|"x,y;x,y": for each px named (or each green px of the still) the triangles of the
# head's draw that cover it, nearest first, with which way each faces the eye and its part; and the probe's shell at that px. Run in pipeline/mouth.
import sys, json, numpy as np
from PIL import Image
sys.path.insert(0,'.')
import glbio
# pxtrace.py <trace json> <baked glb> <still.png> <px list "x,y;x,y" | green>: for each px, the triangles of the head's draw whose picture
# covers the px's middle, nearest first: row, points, part, facing (front = drawn, back = not drawn by a one-sided material), depth
tj,glb,still,what=sys.argv[1:5]
T=json.load(open(tj)); xy=np.array(T['xy']).reshape(-1,6); F=np.array(T['index']).reshape(-1,3)
g,b=glbio.load(glb); d=glbio.read_draw(g,b,'head'); part=np.round(d['attrs']['_PART'][:,0]).astype(int); F0=d['idx'].astype(np.int64).reshape(-1,3)
print('index lists equal:',F.shape==F0.shape and bool((F==F0).all()),'| points',len(xy),'| camera',np.round(T['camPos'],4).tolist())
a=np.asarray(Image.open(still).convert('RGB')).astype(int)
if what=='green':
    m=(a[...,1]>=70)&(a[...,1]>=a[...,0]+35)&(a[...,1]>=a[...,2]+35); ys,xs=np.nonzero(m); px=list(zip(xs.tolist(),ys.tolist()))
else: px=[tuple(int(v) for v in p.split(',')) for p in what.split(';')]
S=xy[:,:2]; Z=xy[:,2]
A,B,C=S[F[:,0]],S[F[:,1]],S[F[:,2]]; area=(B[:,0]-A[:,0])*(C[:,1]-A[:,1])-(B[:,1]-A[:,1])*(C[:,0]-A[:,0])
from collections import Counter
first=Counter(); firstfront=Counter()
out=[]
for (x,y) in px:
    best=None
    for dx,dy in ((0.5,0.5),(0.25,0.25),(0.75,0.25),(0.25,0.75),(0.75,0.75)):
        p=np.array([x+dx,y+dy])
        w0=((B[:,0]-p[0])*(C[:,1]-p[1])-(B[:,1]-p[1])*(C[:,0]-p[0]))/np.where(area==0,1,area)
        w1=((C[:,0]-p[0])*(A[:,1]-p[1])-(C[:,1]-p[1])*(A[:,0]-p[0]))/np.where(area==0,1,area)
        w2=1-w0-w1; ok=(area!=0)&(w0>=0)&(w1>=0)&(w2>=0); t=np.nonzero(ok)[0]
        z=w0[t]*Z[F[t,0]]+w1[t]*Z[F[t,1]]+w2[t]*Z[F[t,2]]; o=np.argsort(z); hits=[(int(t[i]),round(float(z[i]),6),'front' if area[t[i]]<0 else 'back') for i in o]
        if best is None: best=hits
        if hits and hits[0][2]=='back': best=hits; break
    out.append(((x,y),best))
    if best: first[(best[0][0],best[0][2])]+=1
    ff=[h for h in best if h[2]=='front']
    if ff: firstfront[ff[0][0]]+=1
print('px',len(px))
print('nearest triangle at the px (any facing):')
for (r,fc),n in first.most_common(): print('  row',r,F[r].tolist(),'parts',part[F[r]].tolist(),fc,'px',n)
print('nearest DRAWN (front) triangle:')
for r,n in firstfront.most_common(): print('  row',r,F[r].tolist(),'parts',part[F[r]].tolist(),'px',n)
for (p,h) in out[:6]+out[-3:]: print(p,[(r,part[F[r]].tolist(),fc,z) for r,z,fc in h[:6]])
