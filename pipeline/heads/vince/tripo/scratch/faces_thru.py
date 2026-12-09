import numpy as np, json
from mathutils import Vector
from mathutils.bvhtree import BVHTree
D=np.load('out/work/vince_head/head.npz',allow_pickle=True)
V=D['verts']; part=D['part'].astype(str); polys=[tuple(int(i) for i in p if i>=0) for p in D['polys']]
soft=np.isin(part,('skin','mouth_interior')); sp=[p for p in polys if soft[p[0]]]
PR=json.load(open('pipeline/heads/vince/presets.json')); front=Vector((0,-1,0))
def odd(P):
    tree=BVHTree.FromPolygons([tuple(float(x) for x in v) for v in P],sp); out={}
    for name in ('teeth_upper','teeth_lower','tongue'):
        s=set()
        for i in np.where(part==name)[0]:
            o=Vector(tuple(float(x) for x in P[i])); n=0
            while n<12:
                h=tree.ray_cast(o,front,0.3)
                if h[0] is None: break
                n+=1; o=h[0]+front*1e-5
            if n%2: s.add(int(i))
        out[name]=s
    return out
rest=odd(V); res={'rest':{k:len(v) for k,v in rest.items()}}
for nm,mixw in PR['faces'].items():
    P=V.copy()
    for k,w in mixw.items(): P=P+w*D['shape_'+k]
    o=odd(P); res[nm]={k:len(v-rest[k]) for k,v in o.items()}
print(json.dumps(res))
