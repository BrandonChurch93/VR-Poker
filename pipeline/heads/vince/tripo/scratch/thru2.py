import numpy as np, sys
from mathutils import Vector
from mathutils.bvhtree import BVHTree
D=np.load('/home/user/workspace/VR-Poker/out/work/vince_head/head.npz',allow_pickle=True)
V=D['verts']; part=D['part'].astype(str); polys=[tuple(int(i) for i in p if i>=0) for p in D['polys']]
soft=np.isin(part,('skin','mouth_interior'))
sp=[p for p in polys if soft[p[0]]]
tree=BVHTree.FromPolygons([tuple(float(x) for x in v) for v in V],sp)
front=Vector((0,-1,0))
for i in np.where(part=='teeth_upper')[0]:
    o=Vector(tuple(float(x) for x in V[i])); hits=[]
    while len(hits)<12:
        h=tree.ray_cast(o,front,0.3)
        if h[0] is None: break
        hits.append((tuple(round(x,5) for x in h[0]), h[2], part[sp[h[2]][0]])); o=h[0]+front*1e-5
    if len(hits)%2:
        print('POINT',i,V[i].round(5),hits)
        for dx in (-1e-4,1e-4):
            for dz in (-1e-4,1e-4):
                o=Vector((float(V[i][0])+dx,float(V[i][1]),float(V[i][2])+dz)); n=0
                while n<12:
                    h=tree.ray_cast(o,front,0.3)
                    if h[0] is None: break
                    n+=1; o=h[0]+front*1e-5
                print('  jitter',dx,dz,n)
